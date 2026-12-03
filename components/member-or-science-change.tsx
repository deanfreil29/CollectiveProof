import {
  SCIENCE_BACKED_LABEL,
  SCIENCE_BACKED_NOTE,
  hasMemberReportedChange,
  scienceBackedChange,
} from "@/lib/missions/science-change";
import { emptyScore, gaugesFor, type GaugeView } from "@/lib/reviews/present";
import type { Scorecard } from "@/lib/reviews/types";

export function memberOrScienceGauges(gauges: GaugeView[], scienceValue: string | null) {
  if (!scienceValue) {
    return gauges;
  }

  return gauges.map((gauge) =>
    gauge.label === "Community outcome"
      ? { ...gauge, label: SCIENCE_BACKED_LABEL, value: scienceValue, place: null }
      : gauge,
  );
}

export function MemberOrScienceChange({
  slug,
  target,
  score,
}: {
  slug: string;
  target: string;
  score: Scorecard | undefined;
}) {
  const ready = hasMemberReportedChange(score);
  const science = ready ? null : scienceBackedChange(slug);
  const outcome = gaugesFor(
    { target, score: score ?? emptyScore(target !== "hdl") },
    true,
  ).find((gauge) => gauge.label === "Community outcome");

  return (
    <span className="impact-box">
      <span>{ready || !science ? "Member-reported change" : SCIENCE_BACKED_LABEL}</span>
      <strong>{ready ? (outcome?.value ?? "Not enough results yet") : science ? science : "Not enough results yet"}</strong>
      <span>
        {ready && score
          ? `${score.clean.count} member results`
          : science
            ? SCIENCE_BACKED_NOTE
            : "Shows after 10 finished results."}
      </span>
    </span>
  );
}
