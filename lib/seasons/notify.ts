import "server-only";

import { escapeHtml, sendEmail } from "@/lib/email/send";
import { reminderMailReady, siteOrigin } from "@/lib/reminders/config";
import { parseSeasonConfig } from "@/lib/seasons/config";
import { formatSeasonDate, seasonFlair, seasonTimeline } from "@/lib/seasons/rules";
import { missingSeasonFullSql, SEASON_WEEKS, type SeasonCondition, type SeasonRow } from "@/lib/seasons/types";
import { createAdminClient } from "@/lib/supabase/admin";

type Notice = {
  entryId: string;
  kind: string;
  email: string;
  username: string;
  seasonName: string;
  slug: string;
  condition: SeasonCondition;
  marker: string;
  startsOn: string;
  endsOn: string;
  retestStart: string;
  retestEnd: string;
  bpBaselineStart: string;
  bpBaselineEnd: string;
  bpFinalStart: string;
  resultsOn: string;
  minDays: number;
};

function paragraphs(lines: string[]) {
  return lines
    .map((line) => `<p style="font-size:17px;line-height:1.5;color:#222">${escapeHtml(line)}</p>`)
    .join("");
}

function button(href: string, label: string) {
  return `<p><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 18px;background:#0F5C5C;color:#fff;text-decoration:none;border-radius:10px;font-weight:600">${escapeHtml(label)}</a></p>`;
}

function compose(subject: string, lines: string[], href: string, label: string) {
  const footer = "Keep taking prescribed medicines. Talk to your doctor before you change them.";
  return {
    subject,
    text: [...lines, "", `${label}: ${href}`, "", footer].join("\n"),
    html: `${paragraphs(lines)}${button(href, label)}<p style="font-size:14px;color:#555">${escapeHtml(footer)}</p>`,
  };
}

/** Sent once after a new entry, with every date that member needs. */
export async function emailSeasonEntered(input: {
  email: string | undefined;
  slug: string;
  condition: SeasonCondition;
  bibNumber: number;
}) {
  if (!input.email || !reminderMailReady()) {
    return false;
  }

  try {
    const supabase = createAdminClient();
    const [{ data: row }, { data: configRows }] = await Promise.all([
      supabase
        .from("seasons")
        .select(
          "id, slug, name, registration_opens, starts_on, ends_on, ldl_finish_window_start, ldl_finish_window_end, official_results_on",
        )
        .eq("slug", input.slug)
        .maybeSingle(),
      supabase.from("season_config").select("key, value"),
    ]);

    if (!row) {
      return false;
    }

    const season: SeasonRow = {
      id: row.id,
      slug: row.slug,
      name: row.name,
      registrationOpens: String(row.registration_opens).slice(0, 10),
      startsOn: String(row.starts_on).slice(0, 10),
      endsOn: String(row.ends_on).slice(0, 10),
      ldlFinishWindowStart: String(row.ldl_finish_window_start).slice(0, 10),
      ldlFinishWindowEnd: String(row.ldl_finish_window_end).slice(0, 10),
      officialResultsOn: String(row.official_results_on).slice(0, 10),
    };
    const config = parseSeasonConfig((configRows ?? []) as { key: string; value: unknown }[]);
    const steps = seasonTimeline(season, [input.condition], {
      bpBaselineDays: config.bpBaselineDays,
      bpFinishDays: config.bpFinishDays,
      ldlBaselineDays: config.baselineDays,
      bpMinDays: config.bpMinDays,
    }).filter((step) => step.key !== "signup" && step.key !== "lipid-baseline");
    const flair = seasonFlair(season.name, input.bibNumber);
    const lines = [
      `You are entered: ${flair}.`,
      `Here are your dates. Save this email.`,
      ...steps.map((step) =>
        step.start === step.end
          ? `${step.title}: ${formatSeasonDate(step.start)}. ${step.detail}`
          : `${step.title}: ${formatSeasonDate(step.start)} to ${formatSeasonDate(step.end)}. ${step.detail}`,
      ),
      "We will email you when each window opens.",
    ];
    const message = compose(`You're in: ${flair}`, lines, `${siteOrigin()}/seasons/${season.slug}`, "Open your season");
    const result = await sendEmail({ to: [input.email], ...message });
    return result.ok;
  } catch {
    return false;
  }
}

function noticeMessage(notice: Notice) {
  const seasonHref = `${siteOrigin()}/seasons/${notice.slug}`;
  const logHref = `${siteOrigin()}/missions/log`;
  const lab = notice.marker === "apob" ? "ApoB" : "LDL";
  const days = `Log at least ${notice.minDays} different days.`;

  switch (notice.kind) {
    case "bp_baseline_open":
      return compose(
        "Your starting blood pressure week starts now",
        [
          `Check your blood pressure at home each day from ${formatSeasonDate(notice.bpBaselineStart)} through ${formatSeasonDate(notice.bpBaselineEnd)}.`,
          `The average of these readings is your starting number for ${notice.seasonName}. ${days}`,
          "Sit quietly for 5 minutes first, with your arm supported at heart level.",
        ],
        logHref,
        "Log a reading",
      );
    case "season_started":
      return compose(
        `${notice.seasonName} has started`,
        [
          `Your ${SEASON_WEEKS}-week season runs through ${formatSeasonDate(notice.endsOn)}.`,
          notice.condition === "blood_pressure"
            ? `Final blood pressure week: ${formatSeasonDate(notice.bpFinalStart)} to ${formatSeasonDate(notice.endsOn)}. Log your blood pressure whenever you check it to see live standings.`
            : `Retest window for your finish ${lab} lab: ${formatSeasonDate(notice.retestStart)} to ${formatSeasonDate(notice.retestEnd)}. Book that lab now so it lands in the window.`,
          `Official results: ${formatSeasonDate(notice.resultsOn)}.`,
        ],
        seasonHref,
        "Open your season",
      );
    case "retest_open":
      return compose(
        "Your retest window is open",
        [
          `Get your finish ${lab} lab between ${formatSeasonDate(notice.retestStart)} and ${formatSeasonDate(notice.retestEnd)}.`,
          `Use the same test you started with (${lab}). Then enter the result on your season page.`,
        ],
        seasonHref,
        "Enter your finish lab",
      );
    case "retest_closing":
      return compose(
        `Retest window closes ${formatSeasonDate(notice.retestEnd)}`,
        [
          `We don't have your finish ${lab} lab for ${notice.seasonName} yet.`,
          `Labs drawn through ${formatSeasonDate(notice.retestEnd)} count. Without one, your entry is not ranked.`,
        ],
        seasonHref,
        "Enter your finish lab",
      );
    case "bp_final_open":
      return compose(
        "Your final blood pressure week starts now",
        [
          `Check your blood pressure at home each day from ${formatSeasonDate(notice.bpFinalStart)} through ${formatSeasonDate(notice.endsOn)}.`,
          `The average of these readings is your final number for ${notice.seasonName}. ${days}`,
        ],
        logHref,
        "Log a reading",
      );
    case "results_posted":
      return compose(
        `${notice.seasonName} results are posted`,
        ["Official standings, cohort winners, and the biggest drop awards are up."],
        seasonHref,
        "See results",
      );
    default:
      return null;
  }
}

function pacificNow(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { date: `${read("year")}-${read("month")}-${read("day")}`, hour: Number(read("hour")) };
}

/** Runs from the hourly cron. Sends between 8 a.m. and 8 p.m. Pacific, once per entry and kind. */
export async function runSeasonNotices(now = new Date()) {
  const local = pacificNow(now);

  if (!reminderMailReady()) {
    return { ok: false, message: "Season email is not configured.", sent: 0, failed: 0 };
  }

  if (local.hour < 8 || local.hour >= 20) {
    return { ok: true, message: "Outside season email hours.", sent: 0, failed: 0 };
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("due_season_notices", { p_today: local.date });

  if (error) {
    return {
      ok: false,
      message: missingSeasonFullSql(error) ? "Paste 20261204080000_seasons_full.sql." : "Could not load season notices.",
      sent: 0,
      failed: 0,
    };
  }

  const notices = Array.isArray((data as { notices?: unknown })?.notices)
    ? ((data as { notices: Notice[] }).notices)
    : [];
  let sent = 0;
  let failed = 0;

  for (const notice of notices) {
    const message = noticeMessage(notice);

    if (!message || !notice.email) {
      continue;
    }

    const result = await sendEmail({ to: [notice.email], ...message });

    if (!result.ok) {
      failed += 1;
      continue;
    }

    await supabase.rpc("record_season_notice", { p_entry_id: notice.entryId, p_kind: notice.kind });
    sent += 1;
  }

  return { ok: true, message: `Season notices for ${local.date}.`, sent, failed };
}
