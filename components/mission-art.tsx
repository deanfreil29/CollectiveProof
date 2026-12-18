import { Photo } from "@/components/photo";

const challengePhotos: Record<string, string> = {
  "30-minute-daily-walk": "A tree-lined walking path",
  "7-day-bp-baseline": "A home blood pressure cuff on a table",
  "cut-sodium": "A salt cellar beside herbs and lemon",
  "handful-of-nuts-daily": "Walnuts and almonds on linen",
  "mediterranean-diet": "A Mediterranean plate with greens, tomatoes, and fish",
  "build-a-dash-plate": "A DASH plate with vegetables, fruit, lean protein, and low-fat dairy",
  "try-the-portfolio-diet": "Nuts, tofu, oats, and a plant spread on a table",
  "oats-every-morning": "A bowl of oats with blueberries",
  "olive-oil-for-butter": "A glass cruet of olive oil",
  "plant-sterols-2g-a-day": "Plant spread with whole-grain bread",
  "psyllium-10g-a-day": "Psyllium husk beside a glass of water",
  "switch-to-filtered-coffee": "Pour-over coffee with a paper filter",
  "wall-sits": "A person holding a wall sit",
  "lose-5-to-10-percent": "A modest plate of fish, vegetables, and a glass of water",
  "fish-poultry-or-beans": "Grilled fish, skinless chicken, and a bowl of beans",
  "low-fat-dairy": "A glass of milk, yogurt, and pale cheese",
  "skip-trans-fat": "A simple loaf, an egg, and flour",
  "one-serving-of-soy": "Tofu, edamame, and a glass of soy milk",
  "potassium-rich-foods": "A banana, leafy greens, a potato, beans, and yogurt",
  "daily-meditation": "A person sitting quietly on a floor cushion",
  "slow-breathing": "A person seated by a window with a hand on the chest",
  "yoga-or-tai-chi": "A person practicing tai chi on a park path",
  "check-for-sleep-apnea": "A CPAP mask on a bedside table",
  "sleep-7-9-hours": "A made bed with a bedside lamp and clock",
  "avoid-sugar-sweetened-drinks": "A pitcher of water with lemon and mint",
  "quit-smoking": "An open window with a houseplant and clean dish",
  "quit-vaping": "An open window with a water bottle and mint",
  "attend-a-fitness-class-once-a-week": "People in a fitness class on mats",
  "obtain-150-minutes-exercise-per-week": "A person training with straps in a gym",
  "complete-a-5k": "A runner’s blue shoes mid-stride on pavement",
  "complete-a-10k": "Runners silhouetted on a track at dusk",
  "complete-a-half-marathon": "A runner on a long open country road",
  "complete-a-marathon": "Runners with race bibs in a crowded road race",
  "sign-up-and-finish-a-race": "A runner crouched at a track starting line",
  "finish-a-charity-walk-5-10-miles": "Walkers in matching shirts with race bibs on a track",
};

export function challengePhoto(slug: string) {
  const alt = challengePhotos[slug];

  if (!alt) {
    return null;
  }

  return { src: `/challenges/${slug}.jpg`, alt };
}

export function MissionArt({
  slug,
  variant = "default",
}: {
  slug: string;
  variant?: "default" | "feature";
}) {
  const photo = variant === "feature" ? challengePhoto(slug) : null;

  if (photo) {
    return <Photo className="mission-photo" src={photo.src} alt="" />;
  }

  return (
    <svg
      className={variant === "feature" ? "mission-art mission-art-feature" : "mission-art"}
      viewBox="0 0 88 88"
      aria-hidden="true"
    >
      <rect width="88" height="88" rx={variant === "feature" ? "0" : "22"} fill={variant === "feature" ? "#eef2ea" : "#e7ebe3"} />
      {variant === "feature" ? <ellipse cx="43" cy="78" rx="36" ry="12" fill="#d5ddd0" opacity="0.72" /> : null}
      <Scene slug={slug} />
    </svg>
  );
}

function Scene({ slug }: { slug: string }) {
  if (slug === "30-minute-daily-walk") {
    return (
      <>
        <path d="M18 62c8-14 18-18 28-10" fill="none" stroke="#b7c2ae" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 58c10 2 16 8 18 16" fill="none" stroke="#d5ddd0" strokeWidth="3" strokeLinecap="round" />
        <path d="M28 50c8-2 22-1 30 8l8 6H34c-6 0-10-4-8-10 1-3 2-4 2-4Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M36 50c2 6 8 10 16 12" fill="none" stroke="#5f6b58" strokeWidth="2" />
        <circle cx="58" cy="40" r="4" fill="#5f6b58" />
      </>
    );
  }

  if (slug === "psyllium-10g-a-day") {
    return (
      <>
        <path d="M30 28c8 8 10 16 8 28" fill="none" stroke="#5f6b58" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="46" cy="50" rx="16" ry="10" fill="#e7ebe3" stroke="#5f6b58" strokeWidth="2.2" />
        <circle cx="40" cy="48" r="2" fill="#8b977f" />
        <circle cx="48" cy="46" r="2.2" fill="#b85c38" />
        <circle cx="52" cy="52" r="1.8" fill="#b7c2ae" />
        <circle cx="44" cy="54" r="1.6" fill="#b85c38" />
        <circle cx="36" cy="64" r="1.5" fill="#D6D3D1" />
        <circle cx="42" cy="68" r="1.3" fill="#D6D3D1" />
      </>
    );
  }

  if (slug === "switch-to-filtered-coffee") {
    return (
      <>
        <path d="M34 34h16l-2 10a8 8 0 0 1-12 0l-2-10Z" fill="#e7ebe3" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M38 28c1 3 1 3 0 6M44 27c1 3 1 3 0 6" fill="none" stroke="#8b977f" strokeWidth="2" strokeLinecap="round" />
        <path d="M30 58h28c-1 8-6 12-14 12s-13-4-14-12Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M40 48c2 3 6 3 8 0" fill="none" stroke="#5f6b58" strokeWidth="2" strokeLinecap="round" />
      </>
    );
  }

  if (slug === "oats-every-morning") {
    return (
      <>
        <path d="M24 52h40c-1 10-8 16-20 16S25 62 24 52Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <ellipse cx="44" cy="50" rx="18" ry="7" fill="#e7ebe3" />
        <circle cx="36" cy="46" r="4" fill="#3f4a38" />
        <circle cx="48" cy="44" r="3.5" fill="#b85c38" />
        <circle cx="54" cy="49" r="3" fill="#b7c2ae" />
      </>
    );
  }

  if (slug === "handful-of-nuts-daily") {
    return (
      <>
        <ellipse cx="36" cy="48" rx="8" ry="6" transform="rotate(-20 36 48)" fill="#e7ebe3" stroke="#5f6b58" strokeWidth="2" />
        <ellipse cx="50" cy="44" rx="8" ry="6" transform="rotate(18 50 44)" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2" />
        <ellipse cx="48" cy="58" rx="8" ry="6" transform="rotate(-8 48 58)" fill="#d5ddd0" stroke="#5f6b58" strokeWidth="2" />
      </>
    );
  }

  if (slug === "olive-oil-for-butter") {
    return (
      <>
        <path d="M40 24h8l2 8H38l2-8Z" fill="#5f6b58" />
        <path d="M34 34h20l-2 22a8 8 0 0 1-16 0l-2-22Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M36 46h16" stroke="#b7c2ae" strokeWidth="3" />
      </>
    );
  }

  if (slug === "cut-sodium") {
    return (
      <>
        <path d="M36 30h16v6H36z" fill="#5f6b58" />
        <path d="M34 36h20l-2 22H36l-2-22Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <circle cx="40" cy="46" r="1.4" fill="#8b977f" />
        <circle cx="48" cy="50" r="1.4" fill="#8b977f" />
        <circle cx="43" cy="54" r="1.4" fill="#8b977f" />
      </>
    );
  }

  if (slug === "7-day-bp-baseline") {
    return (
      <>
        <rect x="24" y="30" width="40" height="28" rx="8" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M30 44h6l3-6 4 12 3-6h8" fill="none" stroke="#3f4a38" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    );
  }

  if (slug === "plant-sterols-2g-a-day") {
    return (
      <>
        <rect x="28" y="36" width="32" height="16" rx="8" transform="rotate(-28 44 44)" fill="#e7ebe3" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M38 50l12-12" stroke="#5f6b58" strokeWidth="2" />
      </>
    );
  }

  if (slug === "mediterranean-diet") {
    return (
      <>
        <path d="M24 48h40c0 10-8 16-20 16S24 58 24 48Z" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
        <path d="M34 46c2-8 6-12 10-12 2 6 2 10 0 14" fill="#d5ddd0" stroke="#5f6b58" strokeWidth="2" />
        <circle cx="52" cy="42" r="4" fill="#b85c38" />
      </>
    );
  }

  return (
    <path d="M34 28h20M36 28v10l-8 16a6 6 0 0 0 5 8h22a6 6 0 0 0 5-8l-8-16V28" fill="#f4f7f1" stroke="#5f6b58" strokeWidth="2.2" />
  );
}
