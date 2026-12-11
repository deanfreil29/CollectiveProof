/** CTT 2010: about 22% fewer major vascular events per 1 mmol/L lower LDL (rate ratio 0.78). */
export const CTT_RATE_RATIO = 0.78;

/** BPLTTC 2021: hazard ratio for major cardiovascular events per 5 mmHg lower systolic. */
export const BPLTTC_HR_PER_5 = 0.91;

export function cttFewerPercent(mmolLower: number) {
  return Math.round((1 - CTT_RATE_RATIO ** mmolLower) * 100);
}

export function bplttcFewerPercent(mmHgLower: number) {
  return Math.round((1 - BPLTTC_HR_PER_5 ** (mmHgLower / 5)) * 100);
}
