"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

import { BloodPressureCuffIcon, BloodTestTubeIcon, SugarPileIcon } from "@/components/condition-icons";

type Condition = "blood_pressure" | "cholesterol";

const conditions: { id: Condition; label: string }[] = [
  { id: "blood_pressure", label: "Blood pressure" },
  { id: "cholesterol", label: "Cholesterol" },
];

function conditionIcon(id: Condition) {
  return id === "blood_pressure" ? <BloodPressureCuffIcon /> : <BloodTestTubeIcon />;
}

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
              {conditionIcon(item.id)}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <ComingSoonConditionPill className="condition-tab" icon={<SugarPileIcon />} />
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
                {conditionIcon(item.id)}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
        <ComingSoonConditionPill className="folder-tab is-coming-soon" icon={<SugarPileIcon />} />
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
