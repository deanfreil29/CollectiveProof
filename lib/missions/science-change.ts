import { challengeBrief, type ChallengeBrief } from "./briefs.ts";

export const SCIENCE_BACKED_LABEL = "Science-backed change";
export const SCIENCE_BACKED_NOTE = "From research, not member results.";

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

export function scienceBackedChange(slug: string) {
  const brief = challengeBrief(slug);

  if (!brief) {
    return null;
  }

  const direct = effectPhrase(brief);
  const value = isMeasuredChange(direct) ? direct : qualitativeChange(brief);

  if (!value) {
    return null;
  }

  return capitalize(tidy(value));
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
