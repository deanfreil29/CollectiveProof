import type { ProofWin } from "@/lib/engagement/types";

function withYouCount(count: number | null | undefined, enrolled = false) {
  const total = Number(count) || 0;
  const others = enrolled ? total - 1 : total;

  if (others <= 0) {
    return null;
  }

  return others;
}

export function withYouCopy(count: number | null | undefined, enrolled = false) {
  const others = withYouCount(count, enrolled);

  if (others == null) {
    return null;
  }

  const noun = others === 1 ? "person" : "people";

  return `${others} other ${noun} doing this with you`;
}

export function withYouShortCopy(count: number | null | undefined, enrolled = false) {
  const others = withYouCount(count, enrolled);

  if (others == null) {
    return null;
  }

  const noun = others === 1 ? "person" : "people";

  return `${others} ${noun} with you`;
}

export function checkedInTodayCopy(count: number | null | undefined) {
  const n = Number(count) || 0;

  if (n <= 0) {
    return null;
  }

  if (n === 1) {
    return "You’re the first to check in today.";
  }

  return `You’re one of ${n} who checked in today.`;
}

export function formatProofWin(win: ProofWin) {
  const abs = Math.abs(Math.round(win.absolute));
  const sign = win.absolute <= 0 ? "−" : "+";

  if (win.target === "blood_pressure") {
    const dia =
      win.diastolicAbsolute !== null && Number.isFinite(win.diastolicAbsolute)
        ? `/${Math.abs(Math.round(win.diastolicAbsolute))}`
        : "";
    return `${sign}${abs}${dia} mmHg after ${win.missionName}`;
  }

  const unit = win.target === "weight" ? " lb" : " mg/dL";
  return `${sign}${abs}${unit} ${labelFor(win.target)} after ${win.missionName}`;
}

function labelFor(target: string) {
  if (target === "ldl") {
    return "LDL";
  }

  if (target === "hdl") {
    return "HDL";
  }

  if (target === "triglycerides") {
    return "triglycerides";
  }

  if (target === "total_cholesterol") {
    return "total cholesterol";
  }

  return "change";
}
