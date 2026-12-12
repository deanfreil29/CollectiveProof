import type { PublicReview } from "@/lib/reviews/types";

const walkReviews: PublicReview[] = [
  {
    id: "sample-walk-1",
    username: "jordanwalks",
    stars: 5,
    text: "I walked 30 minutes most mornings for six weeks. Blood pressure at home went from 138/84 to 130/78. The first week felt long. After that it was just part of getting the kids to school.",
    verified: true,
    helpful: 8,
    mine: false,
    voted: false,
    createdAt: "2026-11-18T16:00:00.000Z",
  },
  {
    id: "sample-walk-2",
    username: "step44",
    stars: 4,
    text: "Lunch loop around the office park. I missed days when it rained. Still easier to keep than a gym plan. Knees were cranky the first week, then fine.",
    verified: false,
    helpful: 3,
    mine: false,
    voted: false,
    createdAt: "2026-11-02T16:00:00.000Z",
  },
  {
    id: "sample-walk-3",
    username: "nia_lee",
    stars: 5,
    text: "Brisk 30 minutes after dinner with a podcast. I already walked some days; making it a challenge kept me honest. Home systolic dropped about 6 points over a month.",
    verified: true,
    helpful: 5,
    mine: false,
    voted: false,
    createdAt: "2026-10-21T16:00:00.000Z",
  },
];

export function sampleReviewsFor(kind: string, slug: string): PublicReview[] {
  if (kind === "mission" && slug === "30-minute-daily-walk") {
    return walkReviews;
  }

  return [];
}
