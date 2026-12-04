"use client";

import { useId, useState, type ReactNode } from "react";

import { MealGuideButton } from "@/components/meal-guide";
import type { ChallengeBrief } from "@/lib/missions/briefs";
import type { MealGuide } from "@/lib/missions/meal-guides";

type ExtraTab = "science" | "tips";

export function ChallengeBriefView({ brief, guide = null }: { brief: ChallengeBrief; guide?: MealGuide | null }) {
  const baseId = useId();
  const [tab, setTab] = useState<ExtraTab>("science");
  const scienceId = `${baseId}-science`;
  const tipsId = `${baseId}-tips`;
  const panelId = tab === "science" ? scienceId : tipsId;

  return (
    <section className="daily-instructions" aria-labelledby="daily-instructions" data-instruction-layout="daily">
      <div className="instruction-panel instruction-bundle">
        <div className="instruction-main">
          <h2 id="daily-instructions">Instructions</h2>
          <p>{brief.instruction}</p>
          {guide ? <MealGuideButton guide={guide} /> : null}
        </div>

        <div className="instruction-extras">
          <div className="instruction-tabs" role="tablist" aria-label="Science and Tips">
            <button
              type="button"
              role="tab"
              id={`${baseId}-science-tab`}
              className="instruction-tab"
              aria-selected={tab === "science"}
              aria-controls={scienceId}
              tabIndex={tab === "science" ? 0 : -1}
              onClick={() => setTab("science")}
            >
              Science
            </button>
            <button
              type="button"
              role="tab"
              id={`${baseId}-tips-tab`}
              className="instruction-tab"
              aria-selected={tab === "tips"}
              aria-controls={tipsId}
              tabIndex={tab === "tips" ? 0 : -1}
              onClick={() => setTab("tips")}
            >
              Tips
            </button>
          </div>

          <div
            role="tabpanel"
            id={panelId}
            aria-labelledby={tab === "science" ? `${baseId}-science-tab` : `${baseId}-tips-tab`}
            className="instruction-tabpanel"
          >
            {tab === "science" ? (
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
            ) : (
              <>
                {brief.adviceImage ? (
                  <img className="advice-photo" src={brief.adviceImage.src} alt={brief.adviceImage.alt} />
                ) : null}
                {brief.advice.length > 1 ? (
                  <ul>
                    {brief.advice.map((line) => (
                      <li key={line.slice(0, 32)}>
                        <TipText text={line} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  brief.advice.map((line) => (
                    <p key={line.slice(0, 32)}>
                      <TipText text={line} />
                    </p>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function TipText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  const tipLink = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s)]+)/g;

  while ((match = tipLink.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }

    if (match[1] && match[2]) {
      parts.push(
        <a key={key++} href={match[2]} rel="noopener noreferrer" target="_blank">
          {match[1]}
        </a>,
      );
    } else if (match[3]) {
      parts.push(
        <a key={key++} href={match[3]} rel="noopener noreferrer" target="_blank">
          {match[3]}
        </a>,
      );
    }

    last = match.index + match[0].length;
  }

  if (last < text.length) {
    parts.push(text.slice(last));
  }

  return <>{parts}</>;
}
