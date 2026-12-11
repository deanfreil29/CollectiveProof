import type { GuideChart, GuideStack } from "@/lib/learn/guides/types";

export function GuideBarChart({ chart }: { chart: GuideChart }) {
  return (
    <div className="guide-chart">
      <p className="guide-chart-unit">{chart.unit}</p>
      <ul className="guide-bars" aria-label={chart.aria}>
        {chart.bars.map((bar) => {
          const height = chart.max <= 0 || bar.value <= 0 ? 2 : Math.max(8, (bar.value / chart.max) * 100);

          return (
            <li key={bar.label} className="guide-bar-col">
              <span className="guide-bar-value">{bar.display}</span>
              <span className="guide-bar-track">
                <span className="guide-bar" style={{ height: `${height}%` }} />
              </span>
              <span className="guide-bar-label">{bar.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function GuideStackBar({ stack }: { stack: GuideStack }) {
  const total = stack.segments.reduce((sum, segment) => sum + segment.value, 0);

  return (
    <div className="guide-stack">
      <p className="guide-stack-total">
        <strong>{stack.totalDisplay}</strong>
        <span>{stack.totalLabel}</span>
      </p>
      <div className="guide-stack-track" role="img" aria-label={stack.aria}>
        {stack.segments.map((segment) => (
          <span
            key={segment.id}
            className={`guide-stack-seg guide-stack-${segment.tone}`}
            style={{ flex: Math.max(segment.value / total, 0.04) }}
          />
        ))}
      </div>
      <ul className="guide-stack-legend">
        {stack.segments.map((segment) => (
          <li key={segment.id} className={`guide-stack-item guide-stack-${segment.tone}`}>
            <i className="guide-stack-swatch" aria-hidden="true" />
            <strong>{segment.label}</strong>
            <span>{segment.display}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
