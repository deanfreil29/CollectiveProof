const retiredChallenges = new Set(["7-day-bp-baseline"]);

const namesBySlug: Record<string, string> = {
  "cut-sodium": "Reduce Sodium",
  "lift-twice-a-week": "Strength Training",
  "olive-oil-for-butter": "Use Olive or Canola Oil",
  "oats-every-morning": "Eat More Oats or Barley",
  "switch-to-filtered-coffee": "Filtered or Instant Coffee",
  "lose-5-to-10-percent": "Lose 5-10% Weight",
  "low-fat-dairy": "Switch to Low-Fat Dairy",
  "one-serving-of-soy": "Eat More Soy",
  "plant-sterols-2g-a-day": "Eat More Plant Sterols",
  "potassium-rich-foods": "Eat Potassium-Rich Foods",
  "psyllium-10g-a-day": "Psyllium Husk 5-10 Grams",
  "skip-trans-fat": "Avoid Trans Fats",
  "attend-a-fitness-class-once-a-week": "Attend a Fitness Class Once a Week",
  "obtain-150-minutes-exercise-per-week": "Obtain 150 Minutes Exercise Per Week",
  "complete-a-5k": "Complete a 5K",
  "complete-a-10k": "Complete a 10K",
  "complete-a-half-marathon": "Complete a Half Marathon",
  "complete-a-marathon": "Complete a Marathon",
  "sign-up-and-finish-a-race": "Sign Up and Finish a Race",
  "finish-a-charity-walk-5-10-miles": "Finish a Charity Walk (5-10 Miles)",
};

const namesByOldName: Record<string, string> = {
  "Cut Sodium": "Reduce Sodium",
  "Lift Twice a Week": "Strength Training",
  "Olive Oil for Butter": "Use Olive or Canola Oil",
  "Olive or Canola Oil": "Use Olive or Canola Oil",
  "Oats Every Morning": "Eat More Oats or Barley",
  "Oats or Barley": "Eat More Oats or Barley",
  "Switch to Filtered Coffee": "Filtered or Instant Coffee",
  "Lose 5% to 10%": "Lose 5-10% Weight",
  "Low-Fat Dairy": "Switch to Low-Fat Dairy",
  "One Serving of Soy": "Eat More Soy",
  "Plant Sterols 2 g a day": "Eat More Plant Sterols",
  "Potassium-Rich Foods": "Eat Potassium-Rich Foods",
  "Psyllium 10 g a day": "Psyllium Husk 5-10 Grams",
  "Psyllium Husk 5-10 grams": "Psyllium Husk 5-10 Grams",
  "Skip Trans Fat": "Avoid Trans Fats",
};

export function isRetiredChallenge(slug?: string | null) {
  return slug != null && retiredChallenges.has(slug);
}

export function challengeName(name: string, slug?: string | null) {
  if (slug && namesBySlug[slug]) {
    return namesBySlug[slug];
  }

  return namesByOldName[name] ?? name;
}
