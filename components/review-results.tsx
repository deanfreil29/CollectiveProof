import { challengeBrief } from "@/lib/missions/briefs";
import { scienceBackedChange } from "@/lib/missions/science-change";
import {
  communityGradeCell,
  communityMetricCell,
  researchGrade,
  scienceResultRows,
} from "@/lib/reviews/present";
import type { ReviewListItem } from "@/lib/reviews/types";

export function ReviewResults({ item }: { item: ReviewListItem }) {
  const grade = researchGrade(item.score.science);
  const communityGrade = communityGradeCell(item.score.stars, item.score.starCount);
  const researchLabel =
    item.kind === "mission" ? scienceBackedChange(item.slug) ?? item.score.scienceOutcome?.label : item.score.scienceOutcome?.label;
  const metrics = scienceResultRows(researchLabel);
  const researchHref = item.kind === "mission" ? challengeBrief(item.slug)?.scienceHref : null;
  const communityReady = item.score.clean.ready;

  return (
    <section className="results-card">
      <h2>Results</h2>
      <table className="results-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Measure</span>
            </th>
            <th scope="col">Research</th>
            {communityReady ? <th scope="col">Community</th> : null}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Grade</th>
            <td>
              {grade ? <span className="results-grade">{grade}</span> : <span className="results-empty">—</span>}
            </td>
            {communityReady ? (
              <td>
                <span className={communityGrade === "Pending" ? "results-pending" : "results-community"}>
                  {communityGrade}
                </span>
              </td>
            ) : null}
          </tr>
          {metrics.map((metric) => {
            const community = communityMetricCell(metric.id, item);

            return (
              <tr key={metric.id}>
                <th scope="row">{metric.name}</th>
                <td className="results-research">{metric.research}</td>
                {communityReady ? (
                  <td>
                    {community ? (
                      <span className="results-community">{community}</span>
                    ) : (
                      <span className="results-empty">—</span>
                    )}
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
      {researchHref ? (
        <a className="results-link" href={researchHref} rel="noopener noreferrer" target="_blank">
          <span className="results-link-book">
            <ResearchBookIcon />
          </span>
          View research
          <span className="results-link-arrow" aria-hidden="true">
            →
          </span>
        </a>
      ) : null}
    </section>
  );
}

function ResearchBookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 5.2c1.6-.9 3.4-.9 5 0v13.1c-1.6-.9-3.4-.9-5 0V5.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M19 5.2c-1.6-.9-3.4-.9-5 0v13.1c1.6-.9 3.4-.9 5 0V5.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
