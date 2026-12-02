import type { ChallengeBrief } from "@/lib/missions/briefs";

export function ChallengeBriefView({ brief }: { brief: ChallengeBrief }) {
  return (
    <section className="daily-instructions" aria-labelledby="daily-instructions">
      <section className="instruction-panel">
        <h2 id="daily-instructions">Instructions</h2>
        <p>{brief.instruction}</p>
      </section>
      <section className="instruction-panel">
        <h3>Science support</h3>
        <p>
          {brief.scienceBefore}
          <a href={brief.scienceHref} rel="noopener noreferrer" target="_blank">
            <strong>{brief.scienceLink}</strong>
          </a>
          {brief.scienceAfter}
          {brief.scienceAlso ? (
            <>
              {brief.scienceAlso.before}
              <a href={brief.scienceAlso.href} rel="noopener noreferrer" target="_blank">
                <strong>{brief.scienceAlso.link}</strong>
              </a>
              {brief.scienceAlso.after}
            </>
          ) : null}
          {brief.scienceMore?.map((item) => (
            <span key={`${item.link}-${item.after}`}>
              {item.before}
              <a href={item.href} rel="noopener noreferrer" target="_blank">
                <strong>{item.link}</strong>
              </a>
              {item.after}
            </span>
          ))}
        </p>
        {brief.sources?.length ? (
          <ul className="instruction-sources">
            {brief.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} rel="noopener noreferrer" target="_blank">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <section className="instruction-panel">
        <h3>Advice</h3>
        {brief.adviceImage ? (
          <img className="advice-photo" src={brief.adviceImage.src} alt={brief.adviceImage.alt} />
        ) : null}
        {brief.advice.length > 1 ? (
          <ul>
            {brief.advice.map((line) => (
              <li key={line.slice(0, 32)}>{line}</li>
            ))}
          </ul>
        ) : (
          brief.advice.map((line) => <p key={line.slice(0, 32)}>{line}</p>)
        )}
      </section>
    </section>
  );
}
