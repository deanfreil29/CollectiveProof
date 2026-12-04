import assert from "node:assert/strict";

import { challengeCheckInCta } from "../lib/missions/check-in-cta.ts";

const cases: { slug: string; name: string; label: string; kind: "complete" | "log" }[] = [
  { slug: "handful-of-nuts-daily", name: "Handful of Nuts Daily", label: "Mark Complete", kind: "complete" },
  { slug: "cut-sodium", name: "Reduce Sodium", label: "Mark Complete", kind: "complete" },
  { slug: "psyllium-10g-a-day", name: "Psyllium Husk 5-10 Grams", label: "Mark Complete", kind: "complete" },
  { slug: "quit-smoking", name: "Quit Smoking", label: "Mark Complete", kind: "complete" },
  { slug: "sleep-7-9-hours", name: "Sleep 7-9 Hours", label: "Mark Complete", kind: "complete" },
  { slug: "obtain-150-minutes-exercise-per-week", name: "Obtain 150 Minutes Exercise Per Week", label: "Log Minutes", kind: "log" },
  { slug: "attend-a-fitness-class-once-a-week", name: "Attend a Fitness Class Once a Week", label: "Log Class", kind: "log" },
  { slug: "30-minute-daily-walk", name: "30-Minute Daily Walk", label: "Log Walk", kind: "log" },
  { slug: "finish-a-charity-walk-5-10-miles", name: "Finish a Charity Walk (5-10 Miles)", label: "Log Walk", kind: "log" },
  { slug: "sign-up-and-finish-a-race", name: "Sign Up and Finish a Race", label: "Log Race", kind: "log" },
  { slug: "complete-a-5k", name: "Complete a 5K", label: "Log Race", kind: "log" },
  { slug: "complete-a-marathon", name: "Complete a Marathon", label: "Log Race", kind: "log" },
  { slug: "wall-sits", name: "Wall Sits", label: "Log Wall Sits", kind: "log" },
  { slug: "lift-twice-a-week", name: "Strength Training", label: "Log Session", kind: "log" },
  { slug: "yoga-or-tai-chi", name: "Yoga or Tai Chi", label: "Log Session", kind: "log" },
];

for (const item of cases) {
  const cta = challengeCheckInCta({ slug: item.slug, name: item.name });
  assert.equal(cta.kind, item.kind, `${item.slug} kind`);
  assert.equal(cta.label, item.label, `${item.slug} label`);
}

// Infer from title when slug is unknown.
assert.equal(challengeCheckInCta({ name: "Wall Sits Twice a Week" }).label, "Log Wall Sits");
assert.equal(challengeCheckInCta({ name: "Mystery Food Habit" }).label, "Mark Complete");

console.log(`check-check-in-cta: ${cases.length + 2} assertions passed`);
