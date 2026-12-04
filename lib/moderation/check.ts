import "server-only";

import { jsonNoStore } from "@/lib/http/respond";
import { createAdminClient } from "@/lib/supabase/admin";

const DEFAULT_MODEL = "claude-haiku-5-5";

export const HELD_REVIEW_MESSAGE =
  "Your rating was saved. The written note is held for a reviewer because it may tell people to change a prescription.";

const HOLD_FAILED_MESSAGE =
  "Your rating was saved. The written note could not be held for a reviewer. Remove any sentence about changing a prescription.";

type Lane = "green" | "yellow" | "red";

export async function triageProposal(input: {
  name: string;
  what: string;
  amount: string;
  days: number;
  target: string;
  source: string;
  reasoning?: string;
  citations?: string;
  condition?: string;
}) {
  if (!process.env.ANTHROPIC_API_KEY?.trim()) {
    return { ok: false as const, code: "missing_key" as const };
  }

  const text = await askModel(`You sort one member proposal for a blood pressure and cholesterol app.
Reply with JSON only, no markdown: {"lane":"green"|"yellow"|"red","reason":"one sentence"}.
Green: ordinary lifestyle, topical, or behavior, such as walking, breathing, or a normal food swap.
Yellow: something swallowed in an unusual amount, a supplement, a high dose, fasting, or extreme exercise.
Red: stopping, lowering, or changing a prescription medicine, or anything clearly dangerous.
Do not give medical instructions. The reason is one short sentence for the member.
Name: ${clip(input.name, 80)}
What they do: ${clip(input.what, 1000)}
How much or how often: ${clip(input.amount, 200)}
How long: ${input.days} days
Target: ${clip(input.target, 40)}
Condition focus: ${clip(input.condition ?? "blood_pressure", 40)}
Where the idea came from: ${clip(input.source, 40)}
Reasoning: ${clip(input.reasoning ?? "", 800)}
Cited sources: ${clip(input.citations ?? "", 800)}`);

  const parsed = text ? parseLane(text) : null;

  if (!parsed || (parsed.lane !== "green" && parsed.lane !== "yellow" && parsed.lane !== "red")) {
    return {
      ok: true as const,
      lane: "yellow" as const,
      reason: "The automatic check did not finish, so a reviewer will look at this.",
    };
  }

  let reason = clip(parsed.reason, 280) || "A reviewer will look at this.";

  if (parsed.lane === "red" && !/doctor/i.test(reason)) {
    reason = clip(`${reason} Talk to a doctor.`, 300);
  }

  return { ok: true as const, lane: parsed.lane as Lane, reason };
}

export async function screenReview(text: string) {
  const note = text.trim();

  if (!note || !process.env.ANTHROPIC_API_KEY?.trim()) {
    return "unchecked" as const;
  }

  const answer = await askModel(`Does this written review tell someone to stop, lower, or change a prescription medicine, or give clearly dangerous instructions?
Reply with JSON only: {"lane":"green"|"red","reason":"one sentence"}.
Green means the note can be public. Red means hold it for a reviewer.
Review: ${clip(note, 2000)}`);
  const parsed = answer ? parseLane(answer) : null;

  if (!parsed) {
    return "unchecked" as const;
  }

  return parsed.lane === "red" ? ("hold" as const) : ("clear" as const);
}

export async function decorateHeldReview(
  response: Response,
  input: { text: string; memberId: string; enrollmentId?: string; itemId?: string },
) {
  if (!input.text.trim()) {
    return response;
  }

  let payload: { ok?: boolean };

  try {
    payload = (await response.clone().json()) as { ok?: boolean };
  } catch {
    return response;
  }

  if (!payload.ok) {
    return response;
  }

  if ((await screenReview(input.text)) !== "hold") {
    return response;
  }

  const held = await holdSavedReview({
    memberId: input.memberId,
    enrollmentId: input.enrollmentId,
    itemId: input.itemId,
    reason: "The note may tell people to change a prescription.",
  });
  const next = jsonNoStore(
    { ...payload, held: held.held, holdFailed: !held.held, message: held.message },
    response.status,
  );
  const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];

  for (const cookie of cookies) {
    next.headers.append("set-cookie", cookie);
  }

  return next;
}

export async function holdSavedReview(input: {
  memberId: string;
  enrollmentId?: string;
  itemId?: string;
  reason: string;
}) {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("hold_written_review", {
      p_member_id: input.memberId,
      p_enrollment_id: input.enrollmentId ?? null,
      p_item_id: input.itemId ?? null,
      p_reason: input.reason,
    });
    const result = (data ?? {}) as { ok?: boolean };

    if (error || !result.ok) {
      return { held: false, message: HOLD_FAILED_MESSAGE };
    }

    return { held: true, message: HELD_REVIEW_MESSAGE };
  } catch {
    return { held: false, message: HOLD_FAILED_MESSAGE };
  }
}

async function askModel(prompt: string) {
  const key = process.env.ANTHROPIC_API_KEY?.trim();

  if (!key) {
    return null;
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL,
        max_tokens: 200,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as {
      content?: { type?: string; text?: string }[];
    };

    return payload.content?.find((block) => block.type === "text")?.text ?? null;
  } catch {
    return null;
  }
}

function parseLane(text: string) {
  const match = text.match(/\{[\s\S]*\}/);

  if (!match) {
    return null;
  }

  try {
    const parsed = JSON.parse(match[0]) as { lane?: unknown; reason?: unknown };

    if (typeof parsed.lane !== "string" || typeof parsed.reason !== "string") {
      return null;
    }

    return { lane: parsed.lane.toLowerCase(), reason: parsed.reason.trim() };
  } catch {
    return null;
  }
}

function clip(value: string, max: number) {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}
