export type ScaleBand = {
  id: string;
  /** Color tone class shared by the LDL and blood pressure pages. */
  tone: string;
  from: number;
  to: number;
  label: string;
  range: string;
};

export function BandScale({
  value,
  currentId,
  bands,
  ticks,
  position,
}: {
  value?: number;
  currentId?: string;
  bands: readonly ScaleBand[];
  ticks: readonly number[];
  position: (value: number) => number;
}) {
  const current = currentId ? bands.find((band) => band.id === currentId) : undefined;
  const shares = bandShares(bands, position);

  return (
    <div className="ldl-scale">
      {current ? (
        <p className={`ldl-scale-current ldl-scale-label ldl-scale-${current.tone} is-on`}>
          {current.label} ({current.range})
        </p>
      ) : null}
      <div className="ldl-scale-labels" data-count={bands.length}>
        {bands.map((band) => (
          <span
            key={band.id}
            className={`ldl-scale-label ldl-scale-${band.tone}${band.id === currentId ? " is-on" : ""}`}
          >
            <i className="ldl-scale-swatch" aria-hidden="true" />
            <strong>{band.label}</strong>
            <span>{band.range}</span>
          </span>
        ))}
      </div>
      <div className="ldl-scale-track">
        {bands.map((band, index) => (
          <span key={band.id} className={`ldl-scale-seg ldl-scale-${band.tone}`} style={{ flex: shares[index] }} />
        ))}
        {value != null ? (
          <span className="ldl-scale-marker" style={{ left: `${(position(value) * 100).toFixed(3)}%` }} />
        ) : null}
      </div>
      <div className="ldl-scale-ticks">
        {ticks.map((tick) => (
          <span key={tick} style={{ left: `${(position(tick) * 100).toFixed(3)}%` }}>
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}

function bandShares(bands: readonly ScaleBand[], position: (value: number) => number) {
  return bands.map((band, index) => {
    const start = position(band.from);
    const end = position(index === bands.length - 1 ? band.to : (bands[index + 1]?.from ?? band.to));
    return Math.max(end - start, 0.001);
  });
}
