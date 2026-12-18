import Link from "next/link";

import { challengeName } from "@/lib/missions/names";

export function RecommendedChallenge({
  slug,
  name,
  trials,
}: {
  slug: string;
  name: string;
  trials: string;
}) {
  return (
    <section className="ldl-recommend" aria-labelledby="ldl-recommend-title">
      <h2 id="ldl-recommend-title">Recommended challenge</h2>
      <Link className="ldl-challenge card" href={`/missions/${slug}`}>
        <strong>{challengeName(name, slug)}</strong>
        <span>Trials: {trials}</span>
      </Link>
    </section>
  );
}
