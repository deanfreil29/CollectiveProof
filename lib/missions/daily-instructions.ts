// Pull only the Daily instructions section out of a stored challenge script.
// Evidence, tips, tracking, safety, sources, and the script disclaimer stay off the page.

export type TextRun = {
  text: string;
  strong?: boolean;
  em?: boolean;
};

export type DailyListItem = {
  label: string;
  text: string;
};

export type DailyBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: DailyListItem[] };

export type DailyInstructions = {
  summary: string | null;
  blocks: DailyBlock[];
};

const SECTION_LABELS = [
  "The evidence",
  "Daily instructions",
  "Tips for success",
  "How to track it",
  "Safety",
  "Not medical advice",
  "Sources",
];

const MARKS: { phrase: string; strong?: boolean; em?: boolean; precededBy?: string; followedBy?: string }[] = [
  { phrase: "3.4 grams of psyllium husk at breakfast", strong: true },
  { phrase: "about ½ cup dry rolled oats (about 40 g)", strong: true },
  { phrase: "about ½ cup dry oats", strong: true },
  { phrase: "about ½ to ⅔ cup cooked beans (roughly 130 grams)", strong: true },
  { phrase: "½ cup tofu, ½ cup shelled edamame, or about 1 cup soy milk", strong: true },
  { phrase: "about 1 ounce (28 grams)", strong: true },
  { phrase: "about 2 g of plant sterols or stanols a day", strong: true },
  { phrase: "about 2 g of plant sterols a day", strong: true },
  { phrase: "about 5 to 10 grams of psyllium husk", strong: true },
  { phrase: "about 3.4 grams", strong: true },
  { phrase: "about 3 to 4 ounces", strong: true },
  { phrase: "about 1 cup of milk or yogurt, or about 1½ ounces of cheese", strong: true },
  { phrase: "about 1 tablespoon of oil", strong: true },
  { phrase: "4–5 servings of vegetables, 4–5 of fruit, and 2–3 of low-fat dairy", strong: true },
  { phrase: "4-5 servings of vegetables, 4-5 of fruit, and 2-3 of low-fat dairy", strong: true },
  { phrase: "30 brisk minutes", strong: true },
  { phrase: "150 minutes of moderate aerobic activity", strong: true },
  { phrase: "75 minutes vigorous", strong: true },
  { phrase: "one instructor-led fitness class", strong: true },
  { phrase: "Confirm your race signup and date", strong: true },
  { phrase: "finish the charity walk (about 5 to 10 miles)", strong: true },
  { phrase: "2,300 mg or less", strong: true },
  { phrase: "3 grams of oat beta-glucan each day", strong: true },
  { phrase: "about 3 g across the day", strong: true },
  { phrase: "about 3 grams of oat beta-glucan across the day", strong: true },
  { phrase: "two days with at least one rest day between them", strong: true },
  { phrase: "130 grams of cooked beans, chickpeas, lentils, or split peas", strong: true },
  { phrase: "1 tablespoon of olive oil", strong: true },
  { phrase: "zero alcoholic drinks each day for 30 days", strong: true },
  { phrase: "75% sodium chloride (table salt) and 25% potassium chloride", strong: true },
  { phrase: "before", strong: true, precededBy: "advice ", followedBy: " trying" },
  { phrase: "protein", em: true, precededBy: "grams of ", followedBy: " on the label" },
];

export function dailyInstructionsFrom(instructions: string | null, steps: string[]): DailyInstructions | null {
  const fromInstructions = parseDaily(instructions);

  if (fromInstructions) {
    return fromInstructions;
  }

  const stepText = steps
    .map((step) => step.trim())
    .filter((step) => step.length > 0 && !isHiddenDraft(step))
    .join("\n\n");

  return parseDaily(stepText);
}

export function textRuns(text: string): TextRun[] {
  const found: { start: number; end: number; strong?: boolean; em?: boolean }[] = [];

  for (const mark of MARKS) {
    let from = 0;

    while (from < text.length) {
      const start = text.indexOf(mark.phrase, from);

      if (start === -1) {
        break;
      }

      const before = text.slice(Math.max(0, start - (mark.precededBy?.length ?? 0)), start);
      const after = text.slice(start + mark.phrase.length, start + mark.phrase.length + (mark.followedBy?.length ?? 0));
      const inPlace = (!mark.precededBy || before === mark.precededBy) && (!mark.followedBy || after === mark.followedBy);

      if (inPlace) {
        found.push({ start, end: start + mark.phrase.length, strong: mark.strong, em: mark.em });
      }

      from = start + mark.phrase.length;
    }
  }

  found.sort((a, b) => a.start - b.start || b.end - a.end);

  const runs: TextRun[] = [];
  let cursor = 0;

  for (const mark of found) {
    if (mark.start < cursor) {
      continue;
    }

    if (mark.start > cursor) {
      runs.push({ text: text.slice(cursor, mark.start) });
    }

    runs.push({ text: text.slice(mark.start, mark.end), strong: mark.strong, em: mark.em });
    cursor = mark.end;
  }

  if (cursor < text.length) {
    runs.push({ text: text.slice(cursor) });
  }

  return runs.filter((run) => run.text.length > 0);
}

function parseDaily(raw: string | null): DailyInstructions | null {
  const text = raw?.replace(/\r\n/g, "\n").trim() ?? "";

  if (!text || isHiddenDraft(text) || !/daily instructions\b/i.test(text)) {
    return null;
  }

  const chunks = explode(text);
  let summary: string | null = null;
  const parts: string[] = [];
  let mode: "seek" | "daily" | "done" = "seek";

  for (const chunk of chunks) {
    const labeled = labelAtStart(chunk);

    if (mode === "seek") {
      if (labeled?.name === "daily instructions") {
        mode = "daily";

        if (labeled.rest) {
          parts.push(labeled.rest);
        }
      } else if (!labeled && !summary) {
        summary = chunk;
      }

      continue;
    }

    if (mode === "daily") {
      if (labeled) {
        mode = "done";
        continue;
      }

      parts.push(chunk);
    }
  }

  const blocks = blocksFrom(parts.flatMap(splitEmbeddedList));

  if (blocks.length === 0) {
    return null;
  }

  return { summary, blocks };
}

function blocksFrom(parts: string[]): DailyBlock[] {
  const blocks: DailyBlock[] = [];
  let items: DailyListItem[] | null = null;

  const flush = () => {
    if (items && items.length > 0) {
      blocks.push({ type: "list", items });
    }

    items = null;
  };

  for (const part of parts) {
    const item = asListItem(part);

    if (item) {
      items = items ?? [];
      items.push(item);
      continue;
    }

    flush();
    blocks.push({ type: "paragraph", text: part });
  }

  flush();
  return blocks;
}

function splitEmbeddedList(part: string) {
  const dashes = [...part.matchAll(/\s+(?:—|–)\s+/g)].map((match) => match.index ?? -1).filter((index) => index >= 0);
  const starts = dashes
    .map((dash) => {
      const before = part.slice(0, dash);
      const sentence = Math.max(before.lastIndexOf(". "), before.lastIndexOf("? "), before.lastIndexOf("! "));
      const start = sentence === -1 ? 0 : sentence + 2;
      const label = part.slice(start, dash).trim();

      if (!label || label.length > 60 || label.includes(".")) {
        return -1;
      }

      return start;
    })
    .filter((start) => start >= 0);

  const points = [...new Set(starts)].sort((a, b) => a - b);

  if (points.length === 0) {
    return [part];
  }

  const pieces: string[] = [];

  if (points[0] > 0) {
    pieces.push(part.slice(0, points[0]).trim());
  }

  for (let index = 0; index < points.length; index += 1) {
    const end = index + 1 < points.length ? points[index + 1] : part.length;
    pieces.push(part.slice(points[index], end).trim());
  }

  return pieces.filter(Boolean);
}

function asListItem(chunk: string): DailyListItem | null {
  const match = chunk.match(/^([^.—–]{1,60}?)\s*(—|–)\s+(\S[\s\S]*)$/);

  if (!match) {
    return null;
  }

  const label = match[1].trim();
  const text = match[3].trim();

  if (!label || !text || label.includes(".")) {
    return null;
  }

  return { label, text };
}

function explode(text: string) {
  const paragraphs = text.includes("\n\n")
    ? text.split(/\n\n+/)
    : text.includes("\n")
      ? text.split(/\n+/)
      : [text];

  return paragraphs.flatMap((paragraph) => splitOnLabels(paragraph.trim())).filter(Boolean);
}

function splitOnLabels(text: string) {
  const lower = text.toLowerCase();
  const indexes = SECTION_LABELS.map((label) => lower.indexOf(`${label.toLowerCase()}.`)).filter((index) => index >= 0);
  const points = [...new Set(indexes)].sort((a, b) => a - b);

  if (points.length === 0) {
    return [text];
  }

  const chunks: string[] = [];

  if (points[0] > 0) {
    chunks.push(text.slice(0, points[0]).trim());
  }

  for (let index = 0; index < points.length; index += 1) {
    const end = index + 1 < points.length ? points[index + 1] : text.length;
    chunks.push(text.slice(points[index], end).trim());
  }

  return chunks.filter(Boolean);
}

function labelAtStart(chunk: string) {
  for (const label of SECTION_LABELS) {
    const pattern = new RegExp(`^${escapeRegExp(label)}\\.?\\s*`, "i");

    if (pattern.test(chunk)) {
      return { name: label.toLowerCase(), rest: chunk.replace(pattern, "").trim() };
    }
  }

  return null;
}

function isHiddenDraft(text: string) {
  return /^DRAFT, needs review\b/i.test(text.trim()) || /\bplaceholder\b/i.test(text);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
