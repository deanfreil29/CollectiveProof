"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

type Condition = "blood_pressure" | "cholesterol";

const conditions: { id: Condition; label: string }[] = [
  { id: "blood_pressure", label: "Blood pressure" },
  { id: "cholesterol", label: "Cholesterol" },
];

export function ConditionToggle({
  condition,
  onChange,
}: {
  condition: Condition;
  onChange: (condition: Condition) => void;
}) {
  const tabs = useRef<Partial<Record<Condition, HTMLButtonElement>>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = conditions.findIndex((item) => item.id === condition);
    const nextIndex =
      event.key === "ArrowRight"
        ? (current + 1) % conditions.length
        : event.key === "ArrowLeft"
          ? (current - 1 + conditions.length) % conditions.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? conditions.length - 1
              : -1;

    if (nextIndex < 0) {
      return;
    }

    event.preventDefault();
    const next = conditions[nextIndex].id;
    onChange(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="condition-tabs">
      <div className="condition-tabs-list" role="tablist" aria-label="Condition" onKeyDown={onKeyDown}>
        {conditions.map((item) => {
          const selected = condition === item.id;

          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) {
                  tabs.current[item.id] = node;
                }
              }}
              type="button"
              className="condition-tab"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
            >
              {item.id === "blood_pressure" ? <PulseIcon /> : <DropIcon />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <ComingSoonConditionPill className="condition-tab" icon={<GlucoseIcon />} />
    </div>
  );
}

export function ConditionFolder({
  condition,
  onChange,
  children,
}: {
  condition: Condition;
  onChange: (condition: Condition) => void;
  children: ReactNode;
}) {
  const tabs = useRef<Partial<Record<Condition, HTMLButtonElement>>>({});

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = conditions.findIndex((item) => item.id === condition);
    const nextIndex =
      event.key === "ArrowRight"
        ? (current + 1) % conditions.length
        : event.key === "ArrowLeft"
          ? (current - 1 + conditions.length) % conditions.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? conditions.length - 1
              : -1;

    if (nextIndex < 0) {
      return;
    }

    event.preventDefault();
    const next = conditions[nextIndex].id;
    onChange(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={`condition-folder is-${condition}`}>
      <div className="folder-tabs">
        <div className="folder-tabs-list" role="tablist" aria-label="Condition" onKeyDown={onKeyDown}>
          {conditions.map((item) => {
            const selected = condition === item.id;

            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) {
                    tabs.current[item.id] = node;
                  }
                }}
                id={`condition-tab-${item.id}`}
                className="folder-tab"
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="condition-folder-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(item.id)}
              >
                {item.id === "blood_pressure" ? <PulseIcon /> : <DropIcon />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <ComingSoonConditionPill className="folder-tab is-coming-soon" icon={<GlucoseIcon />} />
      </div>
      <div
        id="condition-folder-panel"
        className="folder-body"
        role="tabpanel"
        aria-labelledby={`condition-tab-${condition}`}
      >
        {children}
      </div>
    </div>
  );
}

function ComingSoonConditionPill({
  className,
  icon,
}: {
  className: string;
  icon: ReactNode;
}) {
  return (
    <span className={`${className} is-coming-soon`} aria-disabled="true" aria-label="Diabetes, coming soon">
      <span className="coming-soon-badge" aria-hidden="true">
        Coming soon
      </span>
      {icon}
      <span>Diabetes</span>
    </span>
  );
}

function PulseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M3 12h4.2l1.8-4.2 3.2 8.4 2-4.2H21"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DropIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.2s5.2 5.5 5.2 9.1a5.2 5.2 0 0 1-10.4 0C6.8 8.7 12 3.2 12 3.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlucoseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.5 18.5 7v10L12 20.5 5.5 17V7L12 3.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 8.5v7M9 12h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
