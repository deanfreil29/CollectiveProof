import { withSharedSafetyCopy } from "../readings/safety.ts";

const learnFigure = /^!\[([\s\S]+)\]\((\/learn\/[a-z0-9-]+\.svg)\)$/;

const abbreviations = ["U.S.", "U.K.", "e.g.", "i.e.", "Dr.", "Mr.", "Mrs.", "Ms.", "vs.", "Fig.", "St."];

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "points"; items: string[] }
  | { type: "note"; text: string }
  | { type: "figure"; src: string; alt: string };

export function articleParagraphs(body: string) {
  return body
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function articleBlocks(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  const points: string[] = [];
  let seenHeading = false;

  function flushPoints() {
    if (points.length >= 2) {
      blocks.push({ type: "points", items: [...points] });
    } else if (points.length === 1) {
      blocks.push({ type: "paragraph", text: points[0] });
    }

    points.length = 0;
  }

  for (const paragraph of articleParagraphs(withSharedSafetyCopy(body))) {
    const figure = learnFigure.exec(paragraph);

    if (figure && !figure[2].includes("..")) {
      flushPoints();
      blocks.push({ type: "figure", src: figure[2], alt: figure[1] });
      continue;
    }

    if (isNote(paragraph)) {
      flushPoints();
      blocks.push({ type: "note", text: paragraph });
      continue;
    }

    if (isHeading(paragraph)) {
      flushPoints();
      seenHeading = true;
      blocks.push({ type: "heading", text: paragraph });
      continue;
    }

    if (!seenHeading && isLead(paragraph)) {
      points.push(paragraph);
      continue;
    }

    flushPoints();

    for (const chunk of splitParagraph(paragraph)) {
      blocks.push({ type: "paragraph", text: chunk });
    }
  }

  flushPoints();
  return blocks;
}

function isHeading(text: string) {
  if (text.length < 12 || text.length > 80) {
    return false;
  }

  const words = text.split(/\s+/);

  if (words.length < 3 || words.length > 12) {
    return false;
  }

  return !/[.!:]/.test(withoutAbbreviations(text));
}

function isNote(text: string) {
  return /^related challenges?:/i.test(text) || /^keep taking prescribed medicines\./i.test(text);
}

function isLead(text: string) {
  return text.length <= 160 && /[.!?]$/.test(text);
}

function withoutAbbreviations(text: string) {
  let next = text;

  for (const abbreviation of abbreviations) {
    next = next.split(abbreviation).join(abbreviation.replaceAll(".", "\u0000"));
  }

  return next;
}

export function splitSentences(text: string) {
  const protectedText = withoutAbbreviations(text);

  return protectedText
    .split(/(?<=[.!?])\s+(?=[A-Z“"‘])/)
    .map((sentence) => sentence.replaceAll("\u0000", ".").trim())
    .filter(Boolean);
}

export function splitParagraph(text: string) {
  const sentences = splitSentences(text);

  if (sentences.length <= 2) {
    return [text.trim()];
  }

  const chunks: string[] = [];
  let current: string[] = [];
  let length = 0;

  for (const sentence of sentences) {
    if (current.length >= 2 || (current.length === 1 && length > 160 && sentence.length > 90)) {
      chunks.push(current.join(" "));
      current = [sentence];
      length = sentence.length;
      continue;
    }

    current.push(sentence);
    length += sentence.length;
  }

  if (current.length > 0) {
    chunks.push(current.join(" "));
  }

  return chunks;
}
