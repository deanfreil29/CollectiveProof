function Bones({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <span key={index} className="skeleton-bone skeleton-line skeleton-line-md" aria-hidden="true" />
  ));
}

export function CatalogSkeleton() {
  return (
    <div className="dash" aria-busy="true">
      <p className="sr-only" role="status">
        Loading challenges
      </p>
      <div className="catalog-page">
        <header className="catalog-hero-copy" aria-hidden="true">
          <span className="skeleton-bone skeleton-page-title" />
        </header>
        <div className="catalog-scope" aria-hidden="true">
          <span className="skeleton-bone skeleton-tabs" />
        </div>
        <div className="catalog-toolbar-row" aria-hidden="true">
          <span className="skeleton-bone skeleton-tabs" />
        </div>
        <div className="catalog-grid catalog-grid-squares" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <article key={index} className="protocol-tile">
              <span className="protocol-tile-main">
                <span className="protocol-art">
                  <span className="skeleton-bone skeleton-photo skeleton-fill" />
                </span>
                <span className="protocol-body">
                  <span className="skeleton-bone skeleton-line skeleton-line-md" />
                  <span className="skeleton-bone skeleton-line skeleton-line-sm" />
                </span>
              </span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProofBoardSkeleton() {
  return (
    <div className="stack proof-page" aria-busy="true">
      <p className="sr-only" role="status">
        Loading Proof Board
      </p>
      <div className="review-page">
        <div className="proof-title-row" aria-hidden="true">
          <span className="skeleton-bone skeleton-page-title" />
        </div>
        <span className="skeleton-bone skeleton-tabs" aria-hidden="true" />
        <ul className="proof-rank-list" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <div className="proof-rank-card">
                <span className="proof-rank-hero">
                  <span className="skeleton-bone skeleton-photo skeleton-fill" />
                </span>
                <span className="proof-rank-stats">
                  <span className="proof-rank-stat">
                    <span className="skeleton-bone skeleton-line skeleton-line-sm" />
                    <span className="skeleton-bone skeleton-line skeleton-line-md" />
                  </span>
                  <span className="proof-rank-stat">
                    <span className="skeleton-bone skeleton-line skeleton-line-sm" />
                    <span className="skeleton-bone skeleton-line skeleton-line-md" />
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function LearnBoardSkeleton() {
  return (
    <div className="stack learn-page" aria-busy="true">
      <p className="sr-only" role="status">
        Loading Learn
      </p>
      <div className="review-page">
        <div className="page-head" aria-hidden="true">
          <span className="skeleton-bone skeleton-page-title" />
          <span className="skeleton-bone skeleton-line skeleton-line-md" />
        </div>
        <span className="skeleton-bone skeleton-tabs" aria-hidden="true" />
        <div className="learn-list" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <article key={index} className="learn-card">
              <span className="learn-card-visual">
                <span className="skeleton-bone skeleton-photo skeleton-fill" />
              </span>
              <span className="learn-card-copy">
                <span className="skeleton-bone skeleton-line skeleton-line-title" />
                <span className="skeleton-bone skeleton-line skeleton-line-md" />
              </span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GuideSkeleton() {
  return (
    <div className="learn-article stack" aria-busy="true">
      <p className="sr-only" role="status">
        Loading guide
      </p>
      <span className="skeleton-bone skeleton-page-title" aria-hidden="true" />
      <span className="skeleton-bone skeleton-photo" aria-hidden="true" />
      <Bones count={4} />
    </div>
  );
}

export function ProofDetailSkeleton() {
  return (
    <div className="stack proof-page" aria-busy="true">
      <p className="sr-only" role="status">
        Loading challenge
      </p>
      <span className="skeleton-bone skeleton-page-title" aria-hidden="true" />
      <span className="skeleton-bone skeleton-photo" aria-hidden="true" />
      <Bones count={3} />
    </div>
  );
}
