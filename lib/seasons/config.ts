import {
  DRAFT_REVIEW_LABEL,
  type SeasonConfig,
} from "@/lib/seasons/types";

function record(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function readNumber(value: unknown, field: string) {
  const row = record(value);

  if (!row) {
    return null;
  }

  const raw = row[field];

  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }

  if (typeof raw === "string" && raw.trim() && Number.isFinite(Number(raw))) {
    return Number(raw);
  }

  return null;
}

function readWholeNumber(value: unknown, field: string) {
  const number = readNumber(value, field);
  return number !== null && Number.isInteger(number) ? number : null;
}

function readText(value: unknown, field = "text") {
  const row = record(value);
  const raw = row?.[field];
  return typeof raw === "string" && raw.trim() ? raw.trim() : null;
}

export function emptySeasonConfig(): SeasonConfig {
  return {
    reviewLabel: DRAFT_REVIEW_LABEL,
    baselineDays: null,
    ldlHighMgDl: null,
    tgDirectMgDl: null,
    ldlFactor: null,
    tgFactor: null,
    ldlPlausibleMin: null,
    ldlPlausibleMax: null,
    ldlPlausibleText: null,
    ldlHighText: null,
    tgDirectText: null,
    paymentText: null,
    bpLaterText: null,
    registrationClosedText: null,
    ageBlockText: null,
    minimumAge: null,
    bpSystolic: null,
    bpDiastolic: null,
    bpBaselineDays: null,
    bpFinishDays: null,
    bpMinDays: null,
    ldlTargets: [],
    apobTargets: [],
    bpTargets: [],
  };
}

function lipidTargets(value: unknown, name: "LDL" | "ApoB") {
  const row = record(value);

  if (!row) {
    return [];
  }

  const seen = new Set<number>();

  return (["goalUnder", "optimalUnder", "eliteUnder"] as const).flatMap((field) => {
    const under = readNumber(row, field);

    if (under === null || seen.has(under)) {
      return [];
    }

    seen.add(under);
    return [{ id: `${name.toLowerCase()}-${under}`, label: `Under ${name} ${under}` }];
  });
}

function bpTargets(value: unknown) {
  const tiers = record(value)?.tiers;

  if (!Array.isArray(tiers)) {
    return [];
  }

  return tiers.flatMap((item, index) => {
    const systolic = readNumber(item, "systolic");
    const diastolic = readNumber(item, "diastolic");

    if (systolic === null || diastolic === null) {
      return [];
    }

    return [{ id: `bp-${index}-${systolic}-${diastolic}`, label: `Under ${systolic}/${diastolic}` }];
  });
}

export function parseSeasonConfig(rows: { key: string; value: unknown }[]) {
  const byKey = new Map(rows.map((row) => [row.key, row.value]));
  const config = emptySeasonConfig();
  config.reviewLabel = readText(byKey.get("copy_draft_label")) ?? DRAFT_REVIEW_LABEL;
  config.baselineDays = readWholeNumber(byKey.get("ldl_baseline_days"), "value");
  config.ldlHighMgDl = readNumber(byKey.get("ldl_high_mg_dl"), "value");
  config.ldlHighText = readText(byKey.get("ldl_high_mg_dl"));
  config.tgDirectMgDl = readNumber(byKey.get("triglycerides_direct_ldl_mg_dl"), "value");
  config.tgDirectText = readText(byKey.get("triglycerides_direct_ldl_mg_dl"));
  config.ldlFactor = readNumber(byKey.get("ldl_mg_dl_per_mmol"), "value");
  config.tgFactor = readNumber(byKey.get("triglycerides_mg_dl_per_mmol"), "value");
  config.ldlPlausibleMin = readNumber(byKey.get("ldl_plausible_mg_dl"), "min");
  config.ldlPlausibleMax = readNumber(byKey.get("ldl_plausible_mg_dl"), "max");
  config.ldlPlausibleText = readText(byKey.get("ldl_plausible_mg_dl"));
  config.paymentText = readText(byKey.get("copy_payment_testing"));
  config.bpLaterText = readText(byKey.get("copy_bp_later"));
  config.registrationClosedText = readText(byKey.get("copy_registration_closed"));
  config.ageBlockText = readText(byKey.get("copy_age_block"));
  config.minimumAge = readWholeNumber(byKey.get("minimum_age_years"), "value");
  config.bpSystolic = readNumber(byKey.get("bp_systolic_threshold_mmhg"), "value");
  config.bpDiastolic = readNumber(byKey.get("bp_diastolic_threshold_mmhg"), "value");
  config.bpBaselineDays = readWholeNumber(byKey.get("bp_baseline_days"), "value");
  config.bpFinishDays = readWholeNumber(byKey.get("bp_finish_days"), "value");
  config.bpMinDays = readWholeNumber(byKey.get("bp_min_reading_days"), "value");
  config.ldlTargets = lipidTargets(byKey.get("ldl_finish_tiers"), "LDL");
  config.apobTargets = lipidTargets(byKey.get("apob_finish_tiers"), "ApoB");
  config.bpTargets = bpTargets(byKey.get("bp_finish_tiers"));
  return config;
}
