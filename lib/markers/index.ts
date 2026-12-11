import { APOB_SPEC } from "./apob.ts";
import { HDL_SPEC } from "./hdl.ts";
import { LPA_SPEC, lpaToCanonicalNmol } from "./lpa.ts";
import { isWholeInRange } from "./shared.ts";
import { TG_SPEC } from "./tg.ts";
import type { MarkerBand, MarkerId, MarkerSpec } from "./types.ts";

export const MARKER_SPECS: Record<MarkerId, MarkerSpec> = {
  tg: TG_SPEC,
  apob: APOB_SPEC,
  hdl: HDL_SPEC,
  lpa: LPA_SPEC,
};

export const MARKER_LIST = [TG_SPEC, APOB_SPEC, HDL_SPEC, LPA_SPEC] as const;

export function markerSpec(id: MarkerId) {
  return MARKER_SPECS[id];
}

export function bandFor(value: number, bands: readonly MarkerBand[]) {
  const last = bands[bands.length - 1];
  return bands.find((band, index) => {
    if (index === bands.length - 1) {
      return value >= band.from;
    }

    return value >= band.from && value < band.to;
  }) ?? last;
}

export function isMarkerValue(spec: MarkerSpec, value: number, unitId = spec.defaultUnit) {
  const unit = spec.units.find((item) => item.id === unitId) ?? spec.units[0];
  return isWholeInRange(value, unit.min, unit.max);
}

export function toPageValue(spec: MarkerSpec, value: number, unitId: string) {
  if (spec.id === "lpa") {
    return lpaToCanonicalNmol(value, unitId);
  }

  return value;
}

export type { MarkerId, MarkerSpec, MarkerBand } from "./types.ts";
export {
  GUIDELINE_FULL,
  GUIDELINE_SHORT,
  GUIDELINE_URL,
  MARKER_UPDATED,
  MARKER_UPDATED_ISO,
  MEMBERS_NEEDED,
  displayedPercentile,
  scalePosition,
} from "./shared.ts";
