export function DashboardSkeleton() {
  return (
    <div className="dash" aria-busy="true">
      <p className="sr-only" role="status">
        Loading dashboard
      </p>
      <div className="home-screen">
        <div className="home-dashboard">
          <div className="home-side">
            <section className="numbers-panel home-numbers" aria-hidden="true">
              <span className="skeleton-bone skeleton-line skeleton-line-xs" />
              <span className="skeleton-bone skeleton-line skeleton-line-title" />
              <div className="stat-card">
                <span className="skeleton-bone skeleton-tabs" />
                <span className="skeleton-stat-pair">
                  <span className="skeleton-bone skeleton-stat" />
                  <span className="skeleton-bone skeleton-stat" />
                </span>
                <span className="skeleton-bone skeleton-btn" />
              </div>
            </section>
            <aside className="home-leader" aria-hidden="true">
              <span className="skeleton-bone skeleton-line skeleton-line-title" />
              <span className="skeleton-stat-pair">
                <span className="skeleton-bone skeleton-stat" />
                <span className="skeleton-bone skeleton-stat" />
              </span>
              <span className="skeleton-bone skeleton-line skeleton-line-md" />
              <span className="skeleton-bone skeleton-badge-row" />
            </aside>
          </div>
          <section className="home-main" aria-hidden="true">
            <span className="skeleton-bone skeleton-line skeleton-line-xs" />
            <span className="skeleton-bone skeleton-line skeleton-line-title" />
            <div className="home-bottom">
              <span className="skeleton-bone skeleton-tile" />
              <span className="skeleton-bone skeleton-tile" />
            </div>
            <article className="home-mission">
              <span className="home-mission-visual">
                <span className="skeleton-bone skeleton-photo" />
              </span>
              <span className="home-copy">
                <span className="skeleton-bone skeleton-line skeleton-line-md" />
                <span className="skeleton-bone skeleton-line skeleton-line-sm" />
              </span>
              <span className="home-action">
                <span className="skeleton-bone skeleton-btn" />
              </span>
            </article>
            <article className="home-mission">
              <span className="home-mission-visual">
                <span className="skeleton-bone skeleton-photo" />
              </span>
              <span className="home-copy">
                <span className="skeleton-bone skeleton-line skeleton-line-md" />
                <span className="skeleton-bone skeleton-line skeleton-line-sm" />
              </span>
              <span className="home-action">
                <span className="skeleton-bone skeleton-btn" />
              </span>
            </article>
          </section>
        </div>
      </div>
    </div>
  );
}
