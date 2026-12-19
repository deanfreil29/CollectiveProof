import { catalogCard, challengeEffect } from "../evidence/effects.ts";
import { challengeBrief, type ChallengeBrief } from "./briefs.ts";

export const SCIENCE_BACKED_LABEL = "Science outcome";

type MemberChangeScore = {
  clean: {
    ready: boolean;
    medianPercent?: number;
    medianAbsolute?: number;
  };
};

export function hasMemberReportedChange(score: MemberChangeScore | undefined) {
  const clean = score?.clean;

  return Boolean(clean?.ready && clean.medianPercent !== undefined && clean.medianAbsolute !== undefined);
}

const lipidTargets = new Set(["ldl", "hdl", "triglycerides", "total_cholesterol", "apob"]);

export type CatalogOutcome = {
  amount: string;
  metric: string;
};

export function catalogOutcomeParts(slug: string, target: string): CatalogOutcome | null {
  const effect = challengeEffect(slug);

  if (effect && effect.card === null) {
    return null;
  }

  const shared = catalogCard(slug);
  const raw = effect?.proof ?? parsedScienceChange(slug);
  const lipid = lipidTargets.has(target);
  const cardIsBp = Boolean(shared && (shared.metric === "SBP" || /mmHg/i.test(shared.amount)));
  const cardIsLipid = Boolean(
    shared && (shared.metric === "LDL" || shared.metric === "TG" || /LDL|TG|mg\/dL|%/i.test(shared.amount)),
  );

  if (shared && lipid && cardIsLipid && !cardIsBp) {
    return shared;
  }

  if (shared && !lipid && cardIsBp) {
    return shared;
  }

  if (shared && !cardIsLipid && !cardIsBp) {
    return shared;
  }

  if (raw) {
    return formatCatalogOutcome(raw, target);
  }

  return shared;
}

export function catalogOutcomeLine(slug: string, target: string) {
  const parts = catalogOutcomeParts(slug, target);

  if (!parts) {
    return null;
  }

  return parts.metric ? `${parts.metric} ${parts.amount}` : parts.amount;
}

export function formatCatalogOutcome(raw: string, target: string): CatalogOutcome {
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const preferLipid = lipidTargets.has(target);
  const picked = pickCatalogLine(lines, preferLipid) ?? lines[0] ?? "";

  return compactCatalogParts(picked);
}

function pickCatalogLine(lines: string[], preferLipid: boolean) {
  const lipidLine = lines.find((line) => /LDL|TG|triglyceride|mg\/dL|%/i.test(line) && !/mmHg/i.test(line));
  const bpLine =
    lines.find((line) => /mmHg/i.test(line) && !/per\s+kg/i.test(line)) ??
    lines.find((line) => /mmHg/i.test(line));

  return preferLipid ? lipidLine ?? bpLine : bpLine ?? lipidLine;
}

function compactCatalogParts(line: string): CatalogOutcome {
  const dual = line.match(/(?:BP:\s*)?↓?(\d+(?:\.\d+)?)\/↓?(\d+(?:\.\d+)?)\s*mmHg/i);

  if (dual) {
    return { amount: `↓ ${dual[1]} mmHg`, metric: "SBP" };
  }

  const range = line.match(/(?:BP:\s*)?↓?(\d+(?:\.\d+)?)\s*to\s*↓?(\d+(?:\.\d+)?)\s*mmHg/i);

  if (range) {
    return { amount: `↓ ${range[1]}–${range[2]} mmHg`, metric: "SBP" };
  }

  const perKg = line.match(/(?:BP:\s*)?↓?(\d+(?:\.\d+)?)\s*mmHg\s+per\s+kg/i);

  if (perKg) {
    return { amount: `↓ ${perKg[1]} mmHg per kg`, metric: "SBP" };
  }

  const singleBp = line.match(/(?:BP:\s*)?↓?(\d+(?:\.\d+)?)\s*mmHg/i);

  if (singleBp) {
    return { amount: `↓ ${singleBp[1]} mmHg`, metric: "SBP" };
  }

  const ldlRange = line.match(/(?:LDL:\s*)?↓?(\d+(?:\.\d+)?)\s*to\s*↓?(\d+(?:\.\d+)?)\s*(mg\/dL|%)(?:\s*LDL)?/i);

  if (ldlRange && /LDL/i.test(line)) {
    const unit = ldlRange[3] === "%" ? "%" : " mg/dL";
    return { amount: `↓ ${ldlRange[1]}–${ldlRange[2]}${unit}`, metric: "LDL" };
  }

  const ldl = line.match(/(?:LDL:\s*)?↓?(\d+(?:\.\d+)?)\s*(mg\/dL|%)(?:\s*LDL)?/i);

  if (ldl && /LDL/i.test(line)) {
    const unit = ldl[2] === "%" ? "%" : " mg/dL";
    return { amount: `↓ ${ldl[1]}${unit}`, metric: "LDL" };
  }

  const tgRange = line.match(/(?:TG:\s*)?↓?(\d+(?:\.\d+)?)\s*to\s*↓?(\d+(?:\.\d+)?)\s*(%|mg\/dL)/i);

  if (tgRange && /TG|triglyceride/i.test(line)) {
    const unit = tgRange[3] === "%" ? "%" : " mg/dL";
    return { amount: `↓ ${tgRange[1]}–${tgRange[2]}${unit}`, metric: "TG" };
  }

  const cleaned = line.replace(/^BP:\s*/i, "").replace(/↓(?=\S)/g, "↓ ").replace(/\s+/g, " ").trim();
  const metric = /^SBP\b/i.test(line) ? "SBP" : /^LDL\b/i.test(line) ? "LDL" : /^TG\b/i.test(line) ? "TG" : "";

  return { amount: cleaned.replace(/^(SBP|LDL|TG)\s+/i, ""), metric };
}

export function scienceBackedChange(slug: string) {
  return challengeEffect(slug)?.proof ?? parsedScienceChange(slug);
}

function parsedScienceChange(slug: string) {
  const brief = challengeBrief(slug);

  if (!brief) {
    return null;
  }

  const direct = effectPhrase(brief);
  const raw = isMeasuredChange(direct) ? direct : qualitativeChange(brief);
  const value = bothReductions(scienceCorpus(brief)) ?? compactMetric(raw ?? "");

  if (!value) {
    return null;
  }

  return value;
}

function scienceCorpus(brief: ChallengeBrief) {
  return tidy(
    [
      brief.scienceLink,
      brief.scienceAfter,
      brief.scienceAlso?.link,
      brief.scienceAlso?.after,
      ...(brief.scienceMore ?? []).flatMap((item) => [item.link, item.after]),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function bothReductions(text: string) {
  const withoutRates = text.replace(/\d+(?:\.\d+)?\s*mmHg[\s\S]{0,80}?per\s+(?:kilogram|kg)\b/gi, "");
  const pressure = bloodPressureLabel(withoutRates) ?? bloodPressureRate(text);
  const lipid = ldlLabel(text) ?? triglycerideLabel(text);

  if (!pressure || !lipid) {
    return null;
  }

  return pressure.includes("per kg") ? `${lipid}\n${pressure}` : `${pressure}\n${lipid}`;
}

function bloodPressureRate(text: string) {
  const match = text.match(/(\d+(?:\.\d+)?)\s*mmHg\s+lower\s+blood\s+pressure\s+per\s+kilogram/i);

  return match ? `BP: ↓${match[1]} mmHg per kg` : null;
}

function bloodPressureLabel(cleaned: string) {
  const dual = cleaned.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*mmHg/i);

  if (dual) {
    return `BP: ↓${dual[1]}/↓${dual[2]} mmHg`;
  }

  const topBottom = cleaned.match(
    /(\d+(?:\.\d+)?)\s*mmHg\s+lower\s+blood\s+pressure\s+on\s+the\s+top\s+number\s+and\s+about\s+(\d+(?:\.\d+)?)\s*mmHg\s+on\s+the\s+bottom/i,
  );

  if (topBottom) {
    return `BP: ↓${topBottom[1]}/↓${topBottom[2]} mmHg`;
  }

  const range = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s*mmHg/i);

  if (range) {
    return `BP: ↓${range[1]} to ↓${range[2]} mmHg`;
  }

  const single = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*mmHg/i);

  if (single) {
    return `BP: ↓${single[1]} mmHg`;
  }

  return null;
}

function ldlLabel(cleaned: string) {
  const range = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s*(mg\/dL|%)\s+(?:lower|higher)\s+LDL/i);

  if (range) {
    const unit = range[3] === "%" ? "%" : " mg/dL";
    const sign = /higher\s+LDL/i.test(range[0]) ? "↑" : "↓";
    return `LDL: ${sign}${range[1]} to ${sign}${range[2]}${unit}`;
  }

  const single = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*(mg\/dL|%)\s+(?:lower|higher)\s+LDL/i);

  if (single) {
    const unit = single[2] === "%" ? "%" : " mg/dL";
    const sign = /higher\s+LDL/i.test(single[0]) ? "↑" : "↓";
    return `LDL: ${sign}${single[1]}${unit}`;
  }

  return null;
}

function triglycerideLabel(cleaned: string) {
  const range = cleaned.match(
    /(?:about\s+)?(\d+(?:\.\d+)?)\s*(?:%|mg\/dL)?\s+to\s+(\d+(?:\.\d+)?)\s*(%|mg\/dL)\s+lower\s+triglycerides/i,
  );

  if (range) {
    const unit = range[3] === "%" ? "%" : " mg/dL";
    return `TG: ↓${range[1]} to ↓${range[2]}${unit}`;
  }

  const single = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*(%|mg\/dL)\s+lower\s+triglycerides/i);

  if (single) {
    const unit = single[2] === "%" ? "%" : " mg/dL";
    return `TG: ↓${single[1]}${unit}`;
  }

  return null;
}

function compactMetric(text: string) {
  const cleaned = tidy(text);

  if (!cleaned) {
    return null;
  }

  const dual = cleaned.match(
    /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*mmHg(?:\s+lower\s+blood\s+pressure)?/i,
  );

  if (dual) {
    return `↓${dual[1]}/↓${dual[2]} mmHg`;
  }

  const topBottom = cleaned.match(
    /(\d+(?:\.\d+)?)\s*mmHg\s+lower\s+blood\s+pressure\s+on\s+the\s+top\s+number\s+and\s+about\s+(\d+(?:\.\d+)?)\s*mmHg\s+on\s+the\s+bottom/i,
  );

  if (topBottom) {
    return `↓${topBottom[1]}/↓${topBottom[2]} mmHg`;
  }

  const bpRange = cleaned.match(
    /(?:about\s+)?(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s*mmHg(?:\s+lower\s+blood\s+pressure)?/i,
  );

  if (bpRange && /mmHg/i.test(cleaned)) {
    return `↓${bpRange[1]} to ↓${bpRange[2]} mmHg`;
  }

  const bpSingle = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*mmHg(?:\s+lower\s+blood\s+pressure)?/i);

  if (bpSingle && /mmHg/i.test(cleaned) && !/mg\/dL|%/i.test(cleaned.split(/and/i)[0] ?? "")) {
    const per = cleaned.match(/per\s+([^.,]+)/i);
    return per ? `↓${bpSingle[1]} mmHg / ${tidy(per[1])}` : `↓${bpSingle[1]} mmHg`;
  }

  const ldlRange = cleaned.match(
    /(?:about\s+)?(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)\s*(mg\/dL|%)\s+(?:lower|higher)\s+LDL/i,
  );

  if (ldlRange) {
    const unit = ldlRange[3] === "%" ? "%" : "mg/dL";
    const sign = /higher/i.test(cleaned) ? "↑" : "↓";
    return `${sign}${ldlRange[1]} to ${sign}${ldlRange[2]}${unit === "%" ? "%" : ` ${unit}`} LDL`;
  }

  const ldlSingle = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*(mg\/dL|%)\s+(?:lower|higher)\s+LDL/i);

  if (ldlSingle) {
    const unit = ldlSingle[2] === "%" ? "%" : "mg/dL";
    const sign = /higher/i.test(cleaned) ? "↑" : "↓";
    // Filtered-coffee briefs describe unfiltered as higher; tile shows the filtered benefit.
    if (/higher/i.test(cleaned) && /filter/i.test(cleaned)) {
      return `↓${ldlSingle[1]}${unit === "%" ? "%" : ` ${unit}`} LDL`;
    }
    return `${sign}${ldlSingle[1]}${unit === "%" ? "%" : ` ${unit}`} LDL`;
  }

  const triRange = cleaned.match(
    /(?:about\s+)?(\d+(?:\.\d+)?)\s*(?:%|mg\/dL)?\s+to\s+(\d+(?:\.\d+)?)\s*(%|mg\/dL)\s+lower\s+triglycerides/i,
  );

  if (triRange) {
    const unit = triRange[3] === "%" ? "%" : "mg/dL";
    return `↓${triRange[1]} to ↓${triRange[2]}${unit === "%" ? "%" : ` ${unit}`} TG`;
  }

  const triSingle = cleaned.match(/(?:about\s+)?(\d+(?:\.\d+)?)\s*(%|mg\/dL)\s+lower\s+triglycerides/i);

  if (triSingle) {
    const unit = triSingle[2] === "%" ? "%" : "mg/dL";
    return `↓${triSingle[1]}${unit === "%" ? "%" : ` ${unit}`} TG`;
  }

  if (/large drop in heart attack and stroke risk/i.test(cleaned)) {
    return "Large CV risk drop";
  }

  if (/lower cardiovascular risk/i.test(cleaned)) {
    return "Lower CV risk";
  }

  if (/linked with/i.test(cleaned)) {
    const linked = cleaned.match(/linked with\s+(.+)/i);
    if (linked) {
      const short = tidy(linked[1]).replace(/\s+when\s+.*/i, "");
      if (short.length <= 28) {
        return capitalize(short);
      }
    }
  }

  if (cleaned.length <= 28) {
    return capitalize(cleaned);
  }

  return capitalize(cleaned.slice(0, 28).replace(/\s+\S*$/, "").trim());
}

function effectPhrase(brief: ChallengeBrief) {
  const after = brief.scienceAfter.trim();
  const clause = leadingBecause(after) ? "" : firstClause(after);
  let phrase = join(brief.scienceLink, clause);

  if (endsOpen(clause)) {
    const next = nextPiece(brief);

    if (next) {
      phrase = join(phrase, next);
    }
  }

  phrase = tidy(phrase).replace(/\s+(?:and|about)$/i, "");
  phrase = withAbout(brief.scienceBefore, phrase);

  if (/combined pattern/i.test(brief.scienceBefore) && /portfolio pattern/i.test(brief.scienceBefore)) {
    phrase = `${phrase} for the combined Portfolio pattern`;
  }

  if (/\bhigher\b/i.test(phrase)) {
    const subject = higherSubject(brief.scienceBefore);

    if (subject && !phrase.toLowerCase().includes(subject.toLowerCase())) {
      phrase = `${subject}: ${phrase}`;
    }
  }

  return tidy(phrase);
}

function qualitativeChange(brief: ChallengeBrief) {
  const before = brief.scienceBefore.trim();
  const link = tidy(brief.scienceLink);
  const tail = firstClause(brief.scienceAfter);
  const drinks = brief.scienceAfter.match(/linked with ([^.]+)/i);

  if (drinks && /these drinks/i.test(brief.scienceAfter)) {
    return `These drinks are linked with ${tidy(drinks[1])}`;
  }

  if (/can support\s*$/i.test(before)) {
    return join("Can support", link, tail);
  }

  if (/supports?\s*$/i.test(before)) {
    return join("Supports", link, tail);
  }

  const supportsLinked = before.match(/\bsupports\s+(.+?)\s+linked with\s*$/i);

  if (supportsLinked) {
    return join("Supports", tidy(supportsLinked[1]), "linked with", link, tail.replace(/\s+when\s+.*/i, ""));
  }

  const recommended = before.match(/recommended\s+(for|in)\s*$/i);

  if (recommended) {
    return join("Recommended", recommended[1].toLowerCase(), link);
  }

  const supports = brief.scienceAfter.match(/\bsupports\s+([^.]+)/i);

  if (supports) {
    return `Supports ${tidy(supports[1])}`;
  }

  const linked = brief.scienceAfter.match(/linked with ([^.]+)/i);

  if (linked) {
    return `Linked with ${tidy(linked[1])}`;
  }

  return link;
}

function nextPiece(brief: ChallengeBrief) {
  if (brief.scienceAlso) {
    return join(brief.scienceAlso.link, firstClause(brief.scienceAlso.after));
  }

  const more = brief.scienceMore?.[0];

  if (!more) {
    return "";
  }

  return join(more.link, firstClause(more.after));
}

function higherSubject(before: string) {
  const matched = before.trim().match(/^(.*)\s+is associated with\s*$/i);

  if (!matched) {
    return null;
  }

  let subject = tidy(matched[1]);

  if (subject.length > 36) {
    subject = subject.split(/\s+/).slice(-2).join(" ");
  }

  return capitalize(subject);
}

function withAbout(before: string, value: string) {
  if (/^about\b/i.test(value)) {
    return value;
  }

  if (/(?:^|\s)about$/i.test(before.trim())) {
    return `about ${value}`;
  }

  return value;
}

function isMeasuredChange(value: string) {
  return /\d/.test(value) || /\b(?:lower|higher|drop)\b/i.test(value);
}

function leadingBecause(text: string) {
  return /^because\b/i.test(text.trim());
}

function endsOpen(clause: string) {
  return /\b(?:and|about)$/i.test(clause.trim());
}

function firstClause(text: string) {
  const trimmed = text.trim();

  if (!trimmed || leadingBecause(trimmed)) {
    return "";
  }

  return tidy(trimmed.split(/[.,]/)[0] ?? "");
}

function join(...parts: string[]) {
  return tidy(parts.filter(Boolean).join(" "));
}

function tidy(text: string) {
  return text.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
}

function capitalize(text: string) {
  if (!text) {
    return text;
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
}
