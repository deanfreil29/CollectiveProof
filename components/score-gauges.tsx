import type { GaugeView } from "@/lib/reviews/present";

export function ScoreGauges({
  gauges,
  layout = "meters",
}: {
  gauges: GaugeView[];
  layout?: "meters" | "cards" | "rows";
}) {
  if (layout === "rows") {
    return (
      <div className="score-rows">
        {gauges.map((gauge) => (
          <ScoreRow key={gauge.label} gauge={gauge} />
        ))}
      </div>
    );
  }

  if (layout === "cards") {
    return (
      <div className="score-cards">
        {gauges.map((gauge) => (
          <ScoreCard key={gauge.label} gauge={gauge} />
        ))}
      </div>
    );
  }

  return (
    <div className="gauge-row">
      {gauges.map((gauge) => (
        <Gauge key={gauge.label} gauge={gauge} />
      ))}
    </div>
  );
}

function ScoreRow({ gauge }: { gauge: GaugeView }) {
  const place = gauge.place === null ? null : Math.min(1, Math.max(0, gauge.place));
  const value = inlineScore(gauge.value);

  return (
    <figure className="score-row">
      <p className="score-row-line" aria-hidden="true">
        <span className="score-row-label">{gauge.label}:</span>{" "}
        <strong className="score-row-value">{value}</strong>
      </p>
      <div className="meter" aria-hidden="true">
        <div className="meter-track">
          {gauge.worseZone ? <span className="meter-worse" /> : null}
        </div>
        {place !== null ? <span className="meter-tick" style={{ left: `${place * 100}%` }} /> : null}
      </div>
      <figcaption className="sr-only">
        {gauge.label}: {spokenScore(value)}
      </figcaption>
    </figure>
  );
}

function ScoreCard({ gauge }: { gauge: GaugeView }) {
  const parts = cardParts(gauge);

  return (
    <figure className="score-card">
      <div className="score-card-top">
        <span className="score-card-label">{gauge.label}</span>
        {parts.pill ? (
          <span className="score-card-pill" aria-hidden="true">
            {parts.pill}
          </span>
        ) : null}
      </div>
      <div className="score-card-main">
        <strong className={parts.value.includes("\n") ? "score-card-value score-card-value-stack" : "score-card-value"}>
          {parts.value}
        </strong>
        {parts.caption ? <span className="score-card-caption">{parts.caption}</span> : null}
      </div>
    </figure>
  );
}

function cardParts(gauge: GaugeView) {
  if (gauge.label === "Community grade") {
    const match = /^★\s+(\S+)\s+·\s+(\d+\s+ratings?)$/.exec(gauge.value);

    if (match) {
      return {
        pill: `★ ${match[1]} / ${gauge.high}`,
        value: match[1],
        caption: match[2],
      };
    }
  }

  return { pill: null, value: gauge.value, caption: null };
}

export function MiniGauges({ gauges }: { gauges: GaugeView[] }) {
  return (
    <div className="mini-gauges">
      {gauges.map((gauge) => (
        <Gauge key={gauge.label} gauge={gauge} mini />
      ))}
    </div>
  );
}

function Gauge({ gauge, mini = false }: { gauge: GaugeView; mini?: boolean }) {
  const place = gauge.place === null ? null : Math.min(1, Math.max(0, gauge.place));

  if (mini) {
    return (
      <figure className="mini-gauge">
        <span className="mini-gauge-label" aria-hidden="true">
          {gauge.label}
        </span>
        <span
          className={`mini-gauge-icon mini-gauge-icon-${miniKind(gauge.label)}`}
          title={miniLabel(gauge.label)}
          aria-hidden="true"
        >
          <MiniGaugeIcon kind={miniKind(gauge.label)} />
        </span>
        <div className="meter" aria-hidden="true">
          <div className="meter-track">
            {gauge.worseZone ? <span className="meter-worse" /> : null}
          </div>
          {place !== null ? <span className="meter-tick" style={{ left: `${place * 100}%` }} /> : null}
        </div>
        <strong className="mini-gauge-value" aria-hidden="true">
          {gauge.value}
        </strong>
        <figcaption className="sr-only">
          {miniLabel(gauge.label)}: {spokenScore(gauge.value)}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="gauge">
      <div className="meter" aria-hidden="true">
        <div className="meter-track">
          {gauge.worseZone ? <span className="meter-worse" /> : null}
        </div>
        {place !== null ? <span className="meter-tick" style={{ left: `${place * 100}%` }} /> : null}
      </div>
      <div className="gauge-scale">
        <span>{gauge.low}</span>
        <span>{gauge.high}</span>
      </div>
      <figcaption>
        <span>{gauge.label}</span>
        <strong>{gauge.value}</strong>
      </figcaption>
    </figure>
  );
}

function inlineScore(value: string) {
  return value
    .replace(/\n+/g, ", ")
    .replace(/([^,\s])\s+(LDL:|TG:|HDL:)/g, "$1, $2")
    .trim();
}

function spokenScore(value: string) {
  return value.replaceAll("↓", "down ").replaceAll("↑", "up ");
}

function miniLabel(label: string) {
  return label;
}

function miniKind(label: string) {
  if (label === "Science grade") {
    return "science";
  }

  if (label === "Science outcome") {
    return "research";
  }

  if (label === "Community outcome") {
    return "effect";
  }

  return "community";
}

function MiniGaugeIcon({ kind }: { kind: string }) {
  if (kind === "science") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M9 3h6M10 3v6l-5 8.5A2.3 2.3 0 0 0 7 21h10a2.3 2.3 0 0 0 2-3.5L14 9V3" />
        <path d="M7.5 16h9" />
      </svg>
    );
  }

  if (kind === "research") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M8 4h8M10 4v5L6.5 16A2.4 2.4 0 0 0 8.7 20h6.6a2.4 2.4 0 0 0 2.2-4L14 9V4" />
        <path d="M9 14h6" />
      </svg>
    );
  }

  if (kind === "effect") {
    return (
      <svg viewBox="0 0 24 24">
        <path d="M3 13h4l2-5 3.5 10 2.5-6h6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24">
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}
