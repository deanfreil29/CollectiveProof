"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { MealGuideButton } from "@/components/meal-guide";
import { Photo } from "@/components/photo";
import type { ChallengeBrief } from "@/lib/missions/briefs";
import type { MealGuide } from "@/lib/missions/meal-guides";
import type { EffectSource } from "@/lib/evidence/effects";

type BriefTab = "instructions" | "science" | "tips";

const tabs: { id: BriefTab; label: string }[] = [
  { id: "instructions", label: "Instructions" },
  { id: "science", label: "Science" },
  { id: "tips", label: "Tips" },
];

export function ChallengeBriefView({
  brief,
  guide = null,
  sections = ["instructions", "science", "tips"],
}: {
  brief: ChallengeBrief;
  guide?: MealGuide | null;
  sections?: BriefTab[];
}) {
  const visible = tabs.filter((item) => sections.includes(item.id));
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const [tab, setTab] = useState<BriefTab>(visible[0]?.id ?? "instructions");
  const tabRefs = useRef<Partial<Record<BriefTab, HTMLButtonElement | null>>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = visible.findIndex((item) => item.id === tab);
    const nextIndex =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? (index + 1) % visible.length
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? (index - 1 + visible.length) % visible.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? visible.length - 1
              : -1;

    if (nextIndex < 0) {
      return;
    }

    event.preventDefault();
    const next = visible[nextIndex].id;
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="daily-instructions challenge-folder" aria-label="Challenge guide" data-instruction-layout="daily">
      <div className="folder-tabs">
        <div className="folder-tabs-list" role="tablist" aria-label={visible.map((item) => item.label).join(", ")} onKeyDown={onKeyDown}>
          {visible.map((item) => {
            const selected = tab === item.id;

            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[item.id] = node;
                }}
                id={`${baseId}-${item.id}`}
                className="folder-tab"
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(item.id)}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div id={panelId} className="folder-body challenge-folder-body" role="tabpanel" aria-labelledby={`${baseId}-${tab}`}>
        {tab === "instructions" ? (
          <div className="instruction-main">
            <h2 id="daily-instructions" className="sr-only">
              Instructions
            </h2>
            <p>{brief.instruction}</p>
            {brief.instructionWarning ? (
              <p className="challenge-clinician-note" role="note">
                {brief.instructionWarning}
              </p>
            ) : null}
            {guide ? <MealGuideButton guide={guide} /> : null}
          </div>
        ) : null}
        {tab === "science" ? (
          <div className="instruction-main">
            <h2 className="sr-only">Science</h2>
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
            {brief.guidelineNote ? <p>{brief.guidelineNote}</p> : null}
            <ScienceSources sources={brief.sources} />
          </div>
        ) : null}
        {tab === "tips" ? (
          <div className="instruction-main">
            <h2 className="sr-only">Tips</h2>
            {brief.adviceImage ? (
              <Photo className="advice-photo" src={brief.adviceImage.src} alt={brief.adviceImage.alt} />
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
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ScienceSources({ sources }: { sources?: EffectSource[] }) {
  if (!sources?.length) {
    return null;
  }

  return (
    <ul className="challenge-science-sources">
      {sources.map((source) => (
        <li key={`${source.href}-${source.claim}`}>
          <a href={source.href} rel="noopener noreferrer" target="_blank">
            {source.title ?? source.label}
          </a>
          {source.claim ? <span> — {source.claim}</span> : null}
          {!source.title ? <span> (title not opened)</span> : null}
        </li>
      ))}
    </ul>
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
