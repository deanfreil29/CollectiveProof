import type { ReactNode } from "react";

import { MealGuideButton } from "@/components/meal-guide";
import { textRuns, type DailyInstructions, type TextRun } from "@/lib/missions/daily-instructions";
import type { MealGuide } from "@/lib/missions/meal-guides";

export function DailyInstructionsView({ daily, guide = null }: { daily: DailyInstructions; guide?: MealGuide | null }) {
  return (
    <section className="daily-instructions" aria-labelledby="daily-instructions" data-instruction-layout="daily">
      <div className="instruction-panel instruction-bundle">
        <div className="instruction-main">
          <h2 id="daily-instructions">Instructions</h2>
          {daily.blocks.map((block, index) =>
            block.type === "list" ? (
              <ul key={`list-${index}`}>
                {block.items.map((item) => (
                  <li key={`${item.label}-${item.text.slice(0, 24)}`}>
                    <strong>{item.label}</strong>
                    {" — "}
                    <RichText text={item.text} />
                  </li>
                ))}
              </ul>
            ) : (
              <p key={`${index}-${block.text.slice(0, 24)}`}>
                <RichText text={block.text} />
              </p>
            ),
          )}
          {guide ? <MealGuideButton guide={guide} /> : null}
        </div>
      </div>
    </section>
  );
}

function RichText({ text }: { text: string }) {
  return (
    <>
      {textRuns(text).map((run, index) => (
        <TextRunView key={`${index}-${run.text.slice(0, 12)}`} run={run} />
      ))}
    </>
  );
}

function TextRunView({ run }: { run: TextRun }) {
  let node: ReactNode = run.text;

  if (run.em) {
    node = <em>{node}</em>;
  }

  if (run.strong) {
    node = <strong>{node}</strong>;
  }

  return node;
}
