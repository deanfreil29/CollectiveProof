"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { LogReadingButton } from "@/components/log-reading-button";
import { historyLabels } from "@/lib/readings/history";
import { readingAlerts } from "@/lib/readings/safety";
import { cholesterolSummary, pressureSummary, type SummaryReading } from "@/lib/readings/summary";

export type ReadingRow = SummaryReading;

export function NumbersCard({
  condition,
  onCondition,
  readings,
  asOf,
  unitPreference,
  challenges,
  locked = false,
  keepPrivateDefault = false,
  className,
}: {
  condition: "blood_pressure" | "cholesterol";
  onCondition: (condition: "blood_pressure" | "cholesterol") => void;
  readings: ReadingRow[];
  asOf: string;
  unitPreference: "mg_dl" | "mmol_l";
  challenges: { id: string; name: string; target: string }[];
  locked?: boolean;
  keepPrivateDefault?: boolean;
  className?: string;
}) {
  const rows = Array.isArray(readings) ? readings : [];
  const now = new Date(asOf).getTime();
  const alerts = readingAlerts(rows, condition);
  const pressure = pressureSummary(rows, now);
  const lipids = cholesterolSummary(rows, unitPreference);
  const lipidPreferred = lipids.rows.filter((row) =>
    row.metric === "ldl" || row.metric === "hdl" || row.metric === "triglycerides" || row.metric === "apob",
  );
  const lipidShown = lipidPreferred.length > 0 ? lipidPreferred : lipids.rows;
  const logButton = useRef<HTMLButtonElement>(null);
  const logName = condition === "blood_pressure" ? "blood pressure" : "cholesterol";
  const signup = "/signup";

  function openReadingLog() {
    logButton.current?.click();
  }

  return (
    <section className={["numbers-panel", className].filter(Boolean).join(" ")} aria-labelledby="your-numbers">
      <h2 id="your-numbers" className="numbers-title">
        {locked ? "Sample numbers" : "Your numbers"}
      </h2>
      <div className="stat-card">
        <ConditionToggle condition={condition} onChange={onCondition} />
        {condition === "blood_pressure" ? (
          pressure.latest || pressure.average ? (
            <div className="stat-pair">
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. Latest ${pressure.latest ?? "unavailable"} millimeters of mercury.`}
              >
                <span className="stat-figure">{pressure.latest ?? "—"}</span>
                <span className="stat-note">
                  Latest <span className="stat-unit">mmHg</span>
                </span>
              </StatOpen>
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. 7-day average ${pressure.average ?? "unavailable"} millimeters of mercury.`}
              >
                <span className="stat-figure">{pressure.average ?? "—"}</span>
                <span className="stat-note">7-day average</span>
              </StatOpen>
            </div>
          ) : (
            <StatOpen
              locked={locked}
              href={signup}
              onOpen={openReadingLog}
              label={`Open the ${logName} log. No reading yet.`}
            >
              <span className="stat-note">No reading yet</span>
            </StatOpen>
          )
        ) : lipids.rows.length === 0 ? (
          <StatOpen
            locked={locked}
            href={signup}
            onOpen={openReadingLog}
            label={`Open the ${logName} log. No reading yet.`}
          >
            <span className="stat-note">No reading yet</span>
          </StatOpen>
        ) : (
          <div className={lipidGridClass(lipidShown.length)}>
            {lipidShown.map((row) => (
              <StatOpen
                key={row.metric}
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. Latest ${historyLabels[row.metric]} ${row.value} ${row.unit}.`}
              >
                <span className="stat-figure">{row.value}</span>
                <span className="stat-note">
                  Latest {historyLabels[row.metric]} <span className="stat-unit">{row.unit}</span>
                </span>
              </StatOpen>
            ))}
          </div>
        )}
        {locked ? (
          <Link className="btn-primary" href={signup}>
            + Log reading
          </Link>
        ) : (
          <LogReadingButton
            condition={condition}
            unitPreference={unitPreference}
            challenges={challenges}
            readings={rows}
            buttonRef={logButton}
            label="+ Log reading"
            title="Log reading"
            keepPrivateDefault={keepPrivateDefault}
          />
        )}
        {alerts.map((message) => (
          <p key={message} className="alert-flag">
            {message}
          </p>
        ))}
      </div>
    </section>
  );
}

function lipidGridClass(count: number) {
  if (count <= 1) {
    return "stat-pair is-single";
  }

  return count > 2 ? "stat-pair is-dense" : "stat-pair";
}

function StatOpen({
  locked,
  href,
  onOpen,
  label,
  children,
}: {
  locked: boolean;
  href: string;
  onOpen: () => void;
  label: string;
  children: ReactNode;
}) {
  if (locked) {
    return (
      <Link className="stat-open" href={href} aria-label={`${label} Create an account to log a reading.`}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className="stat-open" onClick={onOpen} aria-label={label}>
      {children}
    </button>
  );
}
