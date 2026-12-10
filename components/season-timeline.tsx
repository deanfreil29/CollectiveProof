import { formatSeasonDate, timelineState, type TimelineStep } from "@/lib/seasons/rules";

const STATE_LABEL = { done: "Done", now: "Now", later: "Coming up" } as const;

export function SeasonTimeline({ steps, today }: { steps: TimelineStep[]; today: string }) {
  return (
    <section className="card stack" aria-labelledby="season-dates-title">
      <h2 id="season-dates-title">Your dates</h2>
      <ol className="season-timeline">
        {steps.map((step) => {
          const state = timelineState(step, today);
          return (
            <li key={step.key} className={`season-step is-${state}`} aria-current={state === "now" ? "step" : undefined}>
              <span className="season-step-state">{STATE_LABEL[state]}</span>
              <div className="season-step-body">
                <strong>{step.title}</strong>
                <span className="season-step-dates">
                  {step.start === step.end
                    ? formatSeasonDate(step.start)
                    : `${formatSeasonDate(step.start)} to ${formatSeasonDate(step.end)}`}
                </span>
                <p>{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
