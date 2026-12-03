import type { ChallengeBrief } from "@/lib/missions/briefs";

export function ChallengeBriefView({ brief }: { brief: ChallengeBrief }) {
  return (
    <section className="daily-instructions" aria-labelledby="daily-instructions" data-instruction-layout="daily">
      <section className="instruction-panel">
        <h2 id="daily-instructions">Instructions</h2>
        {brief.adviceImage ? (
          <img className="advice-photo" src={brief.adviceImage.src} alt={brief.adviceImage.alt} />
        ) : null}
        <p>{brief.instruction}</p>
      </section>
    </section>
  );
}
