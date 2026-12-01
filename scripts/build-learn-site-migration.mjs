/**
 * Builds the Learn-site copy migration from the source folder.
 * Run from cp-app: node scripts/build-learn-site-migration.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = join(root, "collective-proof-learn-site");
const articlesMd = readFileSync(join(sourceDir, "collective-proof-learn-articles-01-24.md"), "utf8");
const challengesMd = readFileSync(join(sourceDir, "challenges.md"), "utf8");
const learnContentSql = readFileSync(join(root, "supabase/migrations/20261126020000_learn_content.sql"), "utf8");
const learnLibrarySql = readFileSync(join(root, "supabase/migrations/20261126030000_learn_library.sql"), "utf8");
const foundationSql = readFileSync(join(root, "supabase/migrations/20261123160000_foundation.sql"), "utf8");

const KEEP_TAKING = "Keep taking prescribed medicines. Do not stop or change them.";
const STOP_MEDS =
  /(stop|discontinue|quit|taper|halve).{0,80}(prescription|prescribed|medication|medicine|statin|dose)/i;

const articleHomes = {
  "02": { slug: "your-lipid-panel-decoded", section: "start_here", condition: "cholesterol" },
  "03": { slug: "what-blood-pressure-numbers-mean", section: "start_here", condition: "blood_pressure" },
  "04": { slug: "measuring-bp-at-home", section: "start_here", condition: "blood_pressure" },
  "06": { slug: "sodium-and-blood-pressure", section: "mission_guide", condition: "blood_pressure" },
  "09": { slug: "dash-style-eating", section: "mission_guide", condition: "blood_pressure" },
  "11": { slug: "walking-for-blood-pressure", section: "mission_guide", condition: "blood_pressure" },
  "14": { slug: "soluble-fiber-and-ldl", section: "mission_guide", condition: "cholesterol" },
  "20": { slug: "why-french-press-coffee-raises-ldl", section: "mission_guide", condition: "cholesterol" },
  "22": { slug: "plant-sterols-and-ldl", section: "mission_guide", condition: "cholesterol" },
};

const newArticleMeta = {
  "01": { slug: "how-ldl-leads-to-plaque-in-your-arteries", section: "start_here", condition: "cholesterol" },
  "05": { slug: "how-to-average-a-week-of-blood-pressure-readings", section: "start_here", condition: "blood_pressure" },
  "07": { slug: "how-to-spot-the-lower-sodium-choice-on-a-label", section: "mission_guide", condition: "blood_pressure" },
  "08": { slug: "is-potassium-salt-a-good-fit-for-your-kitchen", section: "mission_guide", condition: "blood_pressure" },
  "10": { slug: "order-a-lower-sodium-meal-you-still-look-forward-to", section: "mission_guide", condition: "blood_pressure" },
  "12": { slug: "strength-training-for-blood-pressure-one-set-at-a-time", section: "mission_guide", condition: "blood_pressure" },
  "13": { slug: "alcohol-and-blood-pressure-what-changes-when-you-cut-back", section: "mission_guide", condition: "blood_pressure" },
  "15": { slug: "taking-psyllium-for-ldl-dose-water-and-timing", section: "mission_guide", condition: "cholesterol" },
  "16": { slug: "do-your-oats-have-enough-beta-glucan", section: "mission_guide", condition: "cholesterol" },
  "17": { slug: "a-scoop-of-beans-for-ldl-without-rushing-your-gut", section: "mission_guide", condition: "cholesterol" },
  "18": { slug: "lowering-saturated-fat-what-takes-its-place", section: "mission_guide", condition: "cholesterol" },
  "19": { slug: "olive-canola-or-coconut-pick-a-cooking-fat-for-the-job", section: "mission_guide", condition: "cholesterol" },
  "21": { slug: "nuts-and-soy-two-practical-swaps-for-ldl", section: "mission_guide", condition: "cholesterol" },
  "23": { slug: "the-portfolio-diet-four-ways-to-work-on-ldl", section: "mission_guide", condition: "cholesterol" },
  "24": { slug: "did-your-challenge-work-read-your-own-results-fairly", section: "start_here", condition: null },
};

const challengeSlugs = {
  1: "psyllium-10g-a-day",
  2: "build-a-dash-plate",
  3: "30-minute-daily-walk",
  4: "switch-to-filtered-coffee",
  5: "cut-sodium",
  6: "oats-every-morning",
  7: "lift-twice-a-week",
  8: "add-a-scoop-of-beans",
  9: "olive-oil-for-butter",
  10: "take-an-alcohol-break",
  11: "switch-your-cooking-salt",
  12: "try-the-portfolio-diet",
};

const existingChallengeSeeds = {
  "psyllium-10g-a-day":
    "DRAFT, needs review. Take 10 g of psyllium a day with water, often split across meals. Take other medicines a couple of hours apart. Keep taking prescribed medicines. Do not stop or change them.",
  "30-minute-daily-walk":
    "DRAFT, needs review. Walk for 30 minutes on most days at a pace where you can talk but not sing. Keep taking prescribed medicines. Do not stop or change them.",
  "switch-to-filtered-coffee":
    "DRAFT, needs review. If you drink French press, boiled, or other unfiltered coffee, switch to coffee made through a paper filter. Keep taking prescribed medicines. Do not stop or change them.",
  "cut-sodium":
    "DRAFT, needs review. Cut back on salty packaged food and restaurant meals, and taste food before you add salt. Do not change a sodium limit your doctor already set. Keep taking prescribed medicines. Do not stop or change them.",
  "oats-every-morning":
    "DRAFT, needs review. Eat a bowl of oats most mornings. Keep taking prescribed medicines. Do not stop or change them.",
  "olive-oil-for-butter":
    "DRAFT, needs review. Use olive oil where you would have used butter. Keep taking prescribed medicines. Do not stop or change them.",
};

for (const text of Object.values(existingChallengeSeeds)) {
  if (!foundationSql.includes(text)) {
    throw new Error(`Seed instruction missing from foundation SQL: ${text.slice(0, 80)}`);
  }
}

const omitted = [];

function scrubParagraph(text, where) {
  const parts = text.split(/(?<=[.!?])\s+/);
  const kept = [];
  for (const part of parts) {
    if (STOP_MEDS.test(part) && !/do not (stop|discontinue|change|quit)/i.test(part)) {
      omitted.push({ where, sentence: part });
      continue;
    }
    kept.push(part);
  }
  return kept.join(" ").trim();
}

function plain(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function parseArticles(markdown) {
  const articles = [];
  const blurbs = new Map();
  for (const chunk of markdown.split(/\n## /).slice(1)) {
    const titleLine = chunk.split("\n", 1)[0].trim();
    const articleMatch = titleLine.match(/^(\d{2})\. (.+)$/);
    if (!articleMatch) {
      const directory = chunk.match(/^Challenge directory\n([\s\S]*)$/);
      if (directory) {
        for (const block of directory[1].split(/\n### /).slice(1)) {
          const heading = block.split("\n", 1)[0].trim();
          const blurbMatch = heading.match(/^Challenge (\d+)\. /);
          const body = block.split("\n").slice(1).join("\n").trim();
          const sentence = body.replace(/^\*\*[^*]+\*\*\s*/, "").trim();
          if (blurbMatch && sentence) {
            blurbs.set(Number(blurbMatch[1]), plain(sentence));
          }
        }
      }
      continue;
    }

    const number = articleMatch[1];
    let rest = chunk.slice(titleLine.length).replace(/<details>[\s\S]*?<\/details>/g, "");
    rest = rest.split(/\n---\n/)[0];
    const dekMatch = rest.match(/\n\*([^*\n]+)\*\n/);
    if (!dekMatch) {
      throw new Error(`Missing summary for article ${number}`);
    }

    const takeaways = [];
    const takeawayBlock = rest.match(/> \*\*Key takeaways\*\*\n([\s\S]*?)\n\n### /);
    if (!takeawayBlock) {
      throw new Error(`Missing key takeaways for article ${number}`);
    }
    for (const line of takeawayBlock[1].split("\n")) {
      const item = line.match(/^> - (.+)$/);
      if (item) {
        takeaways.push(plain(item[1]));
      }
    }
    if (takeaways.length === 0) {
      throw new Error(`No takeaways parsed for article ${number}`);
    }

    const figure = rest.match(/!\[([^\]]+)\]\((infographics\/([a-z0-9-]+\.svg))\)/);
    if (!figure) {
      throw new Error(`Missing figure for article ${number}`);
    }

    const linked = [...rest.matchAll(/\[([^\]]+)\]\(#challenge-\d+/g)].map((match) => plain(match[1]));
    const linkedNumbers = [...rest.matchAll(/#challenge-(\d+)/g)].map((match) => Number(match[1]));

    const sources = [];
    const sourceBlock = rest.split("\n**Sources**\n")[1];
    if (!sourceBlock) {
      throw new Error(`Missing sources for article ${number}`);
    }
    for (const line of sourceBlock.split("\n")) {
      const item = line.match(/^- (.+)$/);
      if (!item) {
        continue;
      }
      const link = item[1].match(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/);
      if (!link) {
        throw new Error(`Source without https link in article ${number}: ${item[1]}`);
      }
      sources.push(sourceLabel(item[1], link[1], link[2]));
    }

    const bodyParts = [];
    const prose = rest.split("\n**Linked challenges**")[0];
    const afterDek = prose.split(/\n\*([^*\n]+)\*\n/).slice(2).join("\n");
    const withoutTakeaways = afterDek.replace(/> \*\*Key takeaways\*\*\n(?:> .*\n)+/, "");
    const blocks = withoutTakeaways.split(/\n### /).map((block) => block.trim()).filter(Boolean);
    bodyParts.push(...takeaways);
    for (const block of blocks) {
      const lines = block.split("\n");
      const heading = lines[0].trim();
      if (!heading.startsWith("![") && !heading.startsWith(">")) {
        bodyParts.push(heading);
      }
      const remainder = lines.slice(1).join("\n").trim();
      for (const paragraph of remainder.split(/\n{2,}/)) {
        const trimmed = paragraph.trim();
        if (!trimmed || trimmed.startsWith(">")) {
          continue;
        }
        const image = trimmed.match(/^!\[([^\]]+)\]\(infographics\/([a-z0-9-]+\.svg)\)$/);
        if (image) {
          bodyParts.push(`![${image[1]}](/learn/${image[2]})`);
          continue;
        }
        bodyParts.push(plain(trimmed));
      }
    }

    if (!bodyParts.some((part) => part.startsWith("!["))) {
      bodyParts.push(`![${figure[1]}](/learn/${figure[3]})`);
    }
    if (linked.length > 0) {
      const label = linked.length === 1 ? "Related challenge" : "Related challenges";
      bodyParts.push(`${label}: ${listPhrase(linked)}.`);
    }
    bodyParts.push(KEEP_TAKING);

    const body = bodyParts
      .map((part) => scrubParagraph(part, `article ${number}`))
      .filter(Boolean)
      .join("\n\n");

    articles.push({
      number,
      title: articleMatch[2].trim(),
      dek: plain(dekMatch[1]),
      takeaways,
      figure: figure[3],
      alt: figure[1],
      linkedNumbers,
      sources,
      body,
    });
  }
  return { articles, blurbs };
}

function listPhrase(items) {
  if (items.length === 1) {
    return items[0];
  }
  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

function sourceLabel(raw, linkText, url) {
  const before = raw.slice(0, raw.indexOf("[")).replace(/\*/g, "").replace(/\s+/g, " ").trim();
  const full = [before.replace(/[.\s]+$/, ""), linkText].filter(Boolean).join(". ");
  if (full.length <= 120 && url.length <= 300) {
    return { label: full, url };
  }
  const years = [...before.matchAll(/\b(?:19|20)\d{2}\b/g)];
  const year = years.at(-1);
  const lead = before.split(". ")[0].replace(/[.\s]+$/, "");
  const parts = [lead];
  if (year && !lead.includes(year[0])) {
    parts.push(year[0]);
  }
  if (linkText && !parts.join(" ").includes(linkText)) {
    parts.push(linkText);
  }
  let label = parts.join(". ");
  if (label.length > 120) {
    label = `${label.slice(0, 117).replace(/\s+\S*$/, "")}...`;
  }
  if (!label || url.length > 300 || !url.startsWith("https://")) {
    throw new Error(`Bad source label: ${raw}`);
  }
  return { label, url, shortened: true };
}

function keyNumber(takeaways) {
  const withDigit = takeaways.filter((item) => /\d/.test(item) && item.length <= 160);
  const pick = withDigit[0] ?? takeaways.find((item) => item.length <= 160);
  if (!pick || pick.length < 3) {
    throw new Error(`No key line fits: ${takeaways.join(" | ")}`);
  }
  return pick;
}

function minutesFor(body) {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.min(12, Math.max(4, Math.round(words / 200)));
}

function parseChallenges(markdown) {
  const challenges = [];
  for (const chunk of markdown.split(/\n## Challenge /).slice(1)) {
    const number = Number(chunk.match(/^(\d+)/)[1]);
    const fields = new Map();
    const parts = chunk.split(/\n(?=\d+\. \*\*)/);
    for (const part of parts) {
      const match = part.match(/^\d+\. \*\*(.+?)\*\*(?: — ?|\s*)([\s\S]*)$/);
      if (!match) {
        continue;
      }
      fields.set(match[1].trim(), match[2].trim());
    }
    const required = ["Title", "Target", "Duration", "One-sentence summary", "The evidence", "Daily instructions", "Tips for success", "How to track it", "Safety", "Sources"];
    for (const name of required) {
      if (!fields.has(name)) {
        throw new Error(`Challenge ${number} missing ${name}`);
      }
    }
    const bullets = (text) =>
      text
        .split("\n")
        .map((line) => line.match(/^\s*- (.+)$/)?.[1])
        .filter(Boolean)
        .map((line) => plain(line));
    const proseAndBullets = (text) => {
      const lines = text.split("\n");
      const lead = [];
      const items = [];
      for (const line of lines) {
        const bullet = line.match(/^\s*- (.+)$/);
        if (bullet) {
          items.push(plain(bullet[1]));
        } else if (line.trim()) {
          lead.push(line.trim());
        }
      }
      const paragraphs = plain(lead.join(" "));
      return [paragraphs, ...items].filter(Boolean);
    };
    const sources = [];
    for (const line of fields.get("Sources").split("\n")) {
      const item = line.match(/^\s*- (.+)$/);
      if (!item) {
        continue;
      }
      const link = item[1].match(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/);
      if (!link) {
        throw new Error(`Challenge ${number} source missing https link: ${item[1]}`);
      }
      sources.push(sourceLabel(item[1], link[1], link[2]));
    }
    const days = Number(fields.get("Duration").match(/(\d+)/)[1]);
    challenges.push({
      number,
      title: plain(fields.get("Title")),
      target: plain(fields.get("Target")),
      days,
      summary: scrubParagraph(plain(fields.get("One-sentence summary")), `challenge ${number} summary`),
      evidence: scrubParagraph(plain(fields.get("The evidence")), `challenge ${number} evidence`),
      daily: proseAndBullets(fields.get("Daily instructions")).map((line) =>
        scrubParagraph(line, `challenge ${number} daily`),
      ),
      tips: bullets(fields.get("Tips for success")).map((line) => scrubParagraph(line, `challenge ${number} tip`)),
      track: scrubParagraph(plain(fields.get("How to track it")), `challenge ${number} track`),
      safety: scrubParagraph(plain(fields.get("Safety")), `challenge ${number} safety`),
      sources,
    });
  }
  return challenges;
}

function dollar(text, tag) {
  if (text.includes(`$${tag}$`)) {
    throw new Error(`Dollar-quote collision for ${tag}`);
  }
  return `$${tag}$${text}$${tag}$`;
}

function sqlSources(sources, tag) {
  const rows = sources.map((source, index) => {
    return `jsonb_build_object('label', ${dollar(source.label, `${tag}l${index}`)}, 'url', ${dollar(source.url, `${tag}u${index}`)})`;
  });
  return `jsonb_build_array(\n    ${rows.join(",\n    ")}\n  )`;
}

function extractTaggedBodies(sql, tag) {
  const bodies = [];
  const pattern = new RegExp(`\\$${tag}\\$([\\s\\S]*?)\\$${tag}\\$`, "g");
  for (const match of sql.matchAll(pattern)) {
    bodies.push(match[1]);
  }
  return bodies;
}

function oldArticleBodies() {
  const contentBodies = extractTaggedBodies(learnContentSql, "body");
  const contentSlugs = [...learnContentSql.matchAll(/where slug = '([a-z0-9-]+)'/g)].map((match) => match[1]);
  if (contentBodies.length !== contentSlugs.length) {
    throw new Error(`learn_content body count ${contentBodies.length} != slugs ${contentSlugs.length}`);
  }
  const found = new Map();
  contentSlugs.forEach((slug, index) => {
    const list = found.get(slug) ?? [];
    list.push(contentBodies[index]);
    found.set(slug, list);
  });

  const libraryBodies = extractTaggedBodies(learnLibrarySql, "article");
  const librarySlugs = [
    ...learnLibrarySql.matchAll(
      /\(\n\s+'([a-z0-9-]+)',\n\s+'[^'\n]+',\n\s+'[a-z_]+',\n\s+'[a-z_]+',\n\s+\$article\$/g,
    ),
  ].map((match) => match[1]);
  if (libraryBodies.length !== librarySlugs.length) {
    throw new Error(`learn_library body count ${libraryBodies.length} != slugs ${librarySlugs.length}`);
  }
  librarySlugs.forEach((slug, index) => {
    const list = found.get(slug) ?? [];
    list.push(libraryBodies[index]);
    found.set(slug, list);
  });
  return found;
}

function conditionSql(condition) {
  if (!condition) {
    return "null";
  }
  return `(select id from public.conditions where slug = '${condition}')`;
}

function articleUpdate(article, meta, previousBodies) {
  const tag = `a${article.number}`;
  const previous = (previousBodies.get(meta.slug) ?? [])
    .map((body, index) => `btrim(${dollar(body, `${tag}old${index}`)})`)
    .join(",\n    ");
  if (!previous) {
    throw new Error(`No previous body for ${meta.slug}`);
  }
  return `-- ${article.number}. ${article.title}
-- Fills ${meta.slug} only while it is still an untouched draft.
update public.articles
set
  title = ${dollar(article.title, `${tag}title`)},
  section = '${meta.section}'::public.article_section,
  condition_id = ${conditionSql(meta.condition)},
  body = ${dollar(article.body, `${tag}body`)},
  key_number = ${dollar(keyNumber(article.takeaways), `${tag}key`)},
  bottom_line = ${dollar(article.dek, `${tag}bottom`)},
  minutes = ${minutesFor(article.body)},
  sources = ${sqlSources(article.sources, `${tag}s`)},
  action_type = 'start_mission',
  action_target = '${challengeSlugs[article.linkedNumbers[0]]}'
where slug = '${meta.slug}'
  and published is false
  and content_review_status = 'draft'
  and (
    body ilike '%placeholder%'
    or body ilike '%DRAFT, needs review%'
    or btrim(body) in (
    ${previous}
    )
  );
`;
}

function articleInsert(article, meta) {
  const tag = `n${article.number}`;
  const slug = meta.slug;
  return `-- ${article.number}. ${article.title}
insert into public.articles (
  slug, title, section, condition_id, body, key_number, bottom_line, minutes,
  sources, action_type, action_target, published, content_review_status, content_review_label
)
select
  '${slug}',
  ${dollar(article.title, `${tag}title`)},
  '${meta.section}'::public.article_section,
  ${conditionSql(meta.condition)},
  ${dollar(article.body, `${tag}body`)},
  ${dollar(keyNumber(article.takeaways), `${tag}key`)},
  ${dollar(article.dek, `${tag}bottom`)},
  ${minutesFor(article.body)},
  ${sqlSources(article.sources, `${tag}s`)},
  'start_mission',
  '${challengeSlugs[article.linkedNumbers[0]]}',
  false,
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.articles where slug = '${slug}'
);

update public.articles
set
  title = ${dollar(article.title, `${tag}titleb`)},
  section = '${meta.section}'::public.article_section,
  condition_id = ${conditionSql(meta.condition)},
  body = ${dollar(article.body, `${tag}bodyb`)},
  key_number = ${dollar(keyNumber(article.takeaways), `${tag}keyb`)},
  bottom_line = ${dollar(article.dek, `${tag}bottomb`)},
  minutes = ${minutesFor(article.body)},
  sources = ${sqlSources(article.sources, `${tag}sb`)},
  action_type = 'start_mission',
  action_target = '${challengeSlugs[article.linkedNumbers[0]]}',
  published = false,
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = '${slug}'
  and published is false
  and content_review_status = 'draft'
  and (body ilike '%placeholder%' or body ilike '%DRAFT, needs review%');
`;
}

function challengeCopy(challenge, blurb) {
  const steps = [challenge.summary];
  if (blurb && !challenge.summary.includes(blurb) && !challenge.daily.join(" ").includes(blurb)) {
    steps.push(blurb);
  }
  steps.push(challenge.evidence, ...challenge.daily, ...challenge.tips, challenge.track, KEEP_TAKING);
  const cleaned = steps.map((step) => step.trim()).filter(Boolean);
  const instructions = [
    challenge.summary,
    blurb && !challenge.summary.includes(blurb) ? blurb : "",
    challenge.evidence,
    ...challenge.daily,
    ...challenge.tips,
    challenge.track,
    challenge.safety,
    KEEP_TAKING,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n\n");
  return { steps: cleaned, instructions, warning: `${challenge.safety} ${KEEP_TAKING}` };
}

function challengeUpdate(challenge, blurb) {
  const slug = challengeSlugs[challenge.number];
  const seed = existingChallengeSeeds[slug];
  if (!seed) {
    throw new Error(`No existing challenge for ${challenge.title}`);
  }
  const copy = challengeCopy(challenge, blurb);
  const tag = `c${challenge.number}`;
  return `-- Challenge ${challenge.number}. ${challenge.title}
-- Updates ${slug} only while its instructions are still the untouched draft.
update public.missions
set
  instructions = ${dollar(copy.instructions, `${tag}ins`)},
  how_it_works = case
    when how_it_works::text ilike '%DRAFT, needs review%' then ${dollar(JSON.stringify(copy.steps), `${tag}steps`)}::jsonb
    else how_it_works
  end,
  doctor_warning = case
    when doctor_warning is null or doctor_warning ilike '%DRAFT, needs review%' then ${dollar(copy.warning, `${tag}warn`)}
    else doctor_warning
  end,
  duration_days = ${challenge.days},
  sources = case
    when sources::text ilike '%DRAFT%' or sources = '[]'::jsonb then ${sqlSources(challenge.sources, `${tag}src`)}
    else sources
  end
where slug = '${slug}'
  and content_review_status = 'draft'
  and (
    instructions ilike '%placeholder%'
    or instructions = ${dollar(seed, `${tag}seed`)}
  );
`;
}

function newChallenge(challenge, blurb) {
  const slug = challengeSlugs[challenge.number];
  const copy = challengeCopy(challenge, blurb);
  const tag = `m${challenge.number}`;
  const target = challenge.target === "Blood pressure" || challenge.target === "Both" && challenge.number === 2
    ? "blood_pressure"
    : "ldl";
  const actualTarget = challenge.number === 12 ? "ldl" : challenge.target === "Blood pressure" ? "blood_pressure" : challenge.number === 2 ? "blood_pressure" : "ldl";
  const conditions = challenge.target === "Both" ? ["blood_pressure", "cholesterol"] : challenge.target === "Blood pressure" ? ["blood_pressure"] : ["cholesterol"];
  const rows =
    challenge.number === 7 ? "array['movement']" : challenge.number === 10 ? "'{}'" : "array['food_swaps']";
  if (actualTarget !== target && challenge.number !== 12 && challenge.number !== 2) {
    throw new Error(`Target check failed for ${challenge.title}`);
  }
  const conditionRows = conditions
    .map(
      (condition) => `  select missions.id, conditions.id
  from public.missions
  join public.conditions on conditions.slug = '${condition}'
  where missions.slug = '${slug}'
    and not exists (
      select 1 from public.mission_conditions existing
      where existing.mission_id = missions.id and existing.condition_id = conditions.id
    )`,
    )
    .join("\n  union all\n");
  return `-- Challenge ${challenge.number}. ${challenge.title}
-- New draft. It is not listed and its instructions are not approved.
insert into public.missions (
  slug, name, type, category, browse_rows, target_metric, instructions, how_it_works,
  duration_days, doctor_warning, science_grade, science_note, sources, status,
  content_review_status, content_review_label
)
select
  '${slug}',
  ${dollar(challenge.title, `${tag}name`)},
  'science_backed',
  'lifestyle',
  ${rows},
  '${actualTarget}',
  ${dollar(copy.instructions, `${tag}ins`)},
  ${dollar(JSON.stringify(copy.steps), `${tag}steps`)}::jsonb,
  ${challenge.days},
  ${dollar(copy.warning, `${tag}warn`)},
  'not_yet_studied',
  'DRAFT, needs review.',
  ${sqlSources(challenge.sources, `${tag}src`)},
  'draft',
  'draft',
  'DRAFT, needs review'
where not exists (
  select 1 from public.missions where slug = '${slug}'
);

update public.missions
set
  instructions = ${dollar(copy.instructions, `${tag}insb`)},
  how_it_works = ${dollar(JSON.stringify(copy.steps), `${tag}stepsb`)}::jsonb,
  doctor_warning = ${dollar(copy.warning, `${tag}warnb`)},
  duration_days = ${challenge.days},
  sources = ${sqlSources(challenge.sources, `${tag}srcb`)},
  status = 'draft',
  content_review_status = 'draft',
  content_review_label = 'DRAFT, needs review'
where slug = '${slug}'
  and status = 'draft'
  and content_review_status = 'draft'
  and (instructions ilike '%placeholder%' or instructions ilike '%DRAFT, needs review%');

insert into public.mission_conditions (mission_id, condition_id)
${conditionRows};
`;
}

const { articles, blurbs } = parseArticles(articlesMd);
const challenges = parseChallenges(challengesMd);
if (articles.length !== 24) {
  throw new Error(`Expected 24 articles, got ${articles.length}`);
}
if (challenges.length !== 12) {
  throw new Error(`Expected 12 challenges, got ${challenges.length}`);
}
if (blurbs.size !== 12) {
  throw new Error(`Expected 12 blurbs, got ${blurbs.size}`);
}

const previousBodies = oldArticleBodies();
const pieces = [];
pieces.push(`-- Learn site copy from collective-proof-learn-site.
-- Testing project id starts with mwxc and ends with kiyv.
-- Paste this whole file into the SQL editor and click Run with nothing highlighted.
-- Safe to re-run.
--
-- Articles stay unpublished. This file only fills a draft whose body is still
-- the placeholder or the untouched text from the earlier Learn migrations.
-- Challenge instructions stay unapproved. This file only replaces an existing
-- challenge when its instructions are still the original draft sentence.
-- New challenges are inserted as drafts and are not listed.
-- Re-running this file does not publish an article or approve challenge copy.

`);

for (const article of articles) {
  const home = articleHomes[article.number];
  const created = newArticleMeta[article.number];
  if (!home && !created) {
    throw new Error(`No destination for article ${article.number}`);
  }
  if (home && created) {
    throw new Error(`Article ${article.number} has two destinations`);
  }
  if (article.title.length > 120 || article.dek.length > 500 || article.dek.length < 3) {
    throw new Error(`Title or bottom line out of range for ${article.number}`);
  }
  if (!article.linkedNumbers[0] || !challengeSlugs[article.linkedNumbers[0]]) {
    throw new Error(`Article ${article.number} has no linked challenge`);
  }
  pieces.push(home ? articleUpdate(article, home, previousBodies) : articleInsert(article, created));
}

const existingNumbers = new Set([1, 3, 4, 5, 6, 9]);
for (const challenge of challenges) {
  const blurb = blurbs.get(challenge.number);
  if (!blurb) {
    throw new Error(`Missing blurb ${challenge.number}`);
  }
  if (challenge.days < 1 || challenge.days > 3650) {
    throw new Error(`Bad duration for ${challenge.title}`);
  }
  pieces.push(existingNumbers.has(challenge.number) ? challengeUpdate(challenge, blurb) : newChallenge(challenge, blurb));
}

const slugs = articles.map((article) => articleHomes[article.number]?.slug ?? newArticleMeta[article.number].slug);
const missionSlugs = Object.values(challengeSlugs);
pieces.push(`notify pgrst, 'reload schema';

select slug, published, content_review_status
from public.articles
where slug in (
  ${slugs.map((slug) => `'${slug}'`).join(",\n  ")}
)
order by slug;

select slug, status, content_review_status
from public.missions
where slug in (
  ${missionSlugs.map((slug) => `'${slug}'`).join(",\n  ")}
)
order by slug;
`);

const sql = pieces.join("\n");
if (/\bpublished\s*=\s*true\b/.test(sql) || /content_review_status\s*=\s*'approved'/.test(sql) || /status\s*=\s*'live'/.test(sql)) {
  throw new Error("Generated SQL would publish or approve copy");
}

const out = join(root, "supabase/migrations/20261130210000_learn_site_copy.sql");
writeFileSync(out, sql);
const shortened = [...articles, ...challenges].flatMap((item) =>
  item.sources.filter((source) => source.shortened).map((source) => source.label),
);
console.log(`Wrote ${out} (${sql.length} bytes)`);
console.log(`Omitted sentences: ${omitted.length}`);
for (const item of omitted) {
  console.log(`- ${item.where}: ${item.sentence}`);
}
console.log(`Shortened source labels: ${shortened.length}`);
for (const label of shortened) {
  console.log(`- ${label}`);
}
