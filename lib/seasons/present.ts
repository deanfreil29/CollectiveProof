import { bpBaselineWeek, bpFinalWeek, formatSeasonDate } from "@/lib/seasons/rules";
import { MARKER_LABEL, type SeasonMine, type SeasonRow } from "@/lib/seasons/types";

export function formatPercentDrop(dropPct: number | null) {
  if (dropPct === null) {
    return "";
  }

  if (dropPct === 0) {
    return "No change";
  }

  return dropPct > 0 ? `Down ${dropPct.toFixed(1)}%` : `Up ${Math.abs(dropPct).toFixed(1)}%`;
}

function round(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
}

/** The member's own numbers. Never rendered for anyone else. */
export function formatEntryValue(entry: SeasonMine, which: "baseline" | "latest") {
  const value = which === "baseline" ? entry.baseline : entry.latest;
  const diastolic = which === "baseline" ? entry.baselineDiastolic : entry.latestDiastolic;

  if (value === null) {
    return null;
  }

  if (entry.marker === "bp") {
    return `${round(value)}/${diastolic === null ? "?" : round(diastolic)} mmHg`;
  }

  return `${MARKER_LABEL[entry.marker]} ${round(value)} mg/dL`;
}

export function formatOwnDrop(entry: SeasonMine) {
  if (entry.dropAbs === null || entry.dropPct === null) {
    return null;
  }

  const unit = entry.marker === "bp" ? "mmHg" : "mg/dL";
  const amount = round(Math.abs(entry.dropAbs));

  if (entry.dropAbs === 0) {
    return "No change yet";
  }

  return entry.dropAbs > 0
    ? `Down ${amount} ${unit} (${entry.dropPct.toFixed(1)}%)`
    : `Up ${amount} ${unit} (${Math.abs(entry.dropPct).toFixed(1)}%)`;
}

export function entryStatusCopy(
  entry: SeasonMine,
  season: SeasonRow,
  today: string,
  days: { bpBaselineDays: number; bpFinishDays: number; bpMinDays: number },
  tgDirectText: string | null,
) {
  const lab = entry.marker === "apob" ? "ApoB" : "LDL";

  if (entry.status === "placed") {
    const where = `#${entry.rank} of ${entry.placedCount} on the season board. #${entry.cohortRank} in your cohort.`;
    return entry.official ? where : `${where} Live standings, not final.`;
  }

  if (entry.status === "outlier_review") {
    return "Your drop is big enough that an admin checks it before it shows on the board. This is routine.";
  }

  if (entry.status === "not_rankable") {
    return tgDirectText ?? "This entry can finish the season but is not ranked.";
  }

  if (entry.marker === "bp") {
    const starting = bpBaselineWeek(season.startsOn, days.bpBaselineDays);
    const final = bpFinalWeek(season.endsOn, days.bpFinishDays);
    const logged = entry.baselineDays ?? 0;

    if (entry.status === "no_baseline") {
      if (today <= starting.end) {
        return `Log your blood pressure on at least ${days.bpMinDays} different days from ${formatSeasonDate(starting.start)} through ${formatSeasonDate(starting.end)}. Days logged so far: ${logged}.`;
      }

      return `Your starting week had ${logged} ${logged === 1 ? "day" : "days"} of readings. ${days.bpMinDays} are needed, so this entry is not ranked.`;
    }

    if (today < season.startsOn) {
      return "Live standings start when the season starts.";
    }

    if (today < final.start) {
      return `Log your blood pressure on at least ${days.bpMinDays} days in any week to show on live standings. Final week: ${formatSeasonDate(final.start)} to ${formatSeasonDate(final.end)}.`;
    }

    if (today <= final.end) {
      return `Final week. Log your blood pressure on at least ${days.bpMinDays} different days through ${formatSeasonDate(final.end)}. Days logged this week: ${entry.latestDays ?? 0}.`;
    }

    return `Your final week had ${entry.latestDays ?? 0} ${entry.latestDays === 1 ? "day" : "days"} of readings. ${days.bpMinDays} are needed, so this entry is not ranked.`;
  }

  if (entry.status === "no_baseline") {
    return `We do not have your starting ${lab} lab.`;
  }

  if (today < season.startsOn) {
    return `Live standings start when the season starts. Log any ${lab} you get during the season to see where you stand.`;
  }

  if (today < season.ldlFinishWindowStart) {
    return `Log any ${lab} you get during the season to see live standings. Your retest window is ${formatSeasonDate(season.ldlFinishWindowStart)} to ${formatSeasonDate(season.ldlFinishWindowEnd)}.`;
  }

  if (today <= season.ldlFinishWindowEnd) {
    return `Enter your finish ${lab} lab by ${formatSeasonDate(season.ldlFinishWindowEnd)}.`;
  }

  return `No finish ${lab} lab came in during the retest window, so this entry is not ranked.`;
}
