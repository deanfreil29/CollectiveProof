import Link from "next/link";

import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { challengeName } from "@/lib/missions/names";

export function RecommendedChallenge({
  items,
}: {
  items: { slug: string; name: string; trials: string }[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="ldl-recommend" aria-labelledby="ldl-recommend-title">
      <h2 id="ldl-recommend-title">Suggested challenges</h2>
      <div className="ldl-recommend-list">
        {items.map((item) => {
          const photo = challengePhoto(item.slug);

          return (
            <Link key={item.slug} className="ldl-recommend-btn" href={`/missions/${item.slug}`}>
              {photo ? <Photo className="ldl-recommend-photo" src={photo.src} alt="" /> : null}
              <span className="ldl-recommend-copy">
                <strong>{challengeName(item.name, item.slug)}</strong>
                <span>Trials: {item.trials}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
