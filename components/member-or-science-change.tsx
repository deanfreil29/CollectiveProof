import { SCIENCE_BACKED_LABEL } from "@/lib/missions/science-change";
import type { GaugeView } from "@/lib/reviews/present";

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
