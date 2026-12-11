"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

import { DropletIcon, HeartIcon } from "@/components/icons";
import { LogReadingButton } from "@/components/log-reading-button";
import { ReadingHistory } from "@/components/reading-history";
import { historyLabels } from "@/lib/readings/history";
import { readingAlerts } from "@/lib/readings/safety";
import { cholesterolSummary, pressureSummary, type SummaryReading } from "@/lib/readings/summary";

export type ReadingRow = SummaryReading;

export function NumbersCard({
  condition,
  readings,
  asOf,
  unitPreference,
  challenges,
  locked = false,
}: {
  condition: "blood_pressure" | "cholesterol";
  readings: ReadingRow[];
  asOf: string;
  unitPreference: "mg_dl" | "mmol_l";
  challenges: { id: string; name: string; target: string }[];
  locked?: boolean;
}) {
  const rows = Array.isArray(readings) ? readings : [];
  const now = new Date(asOf).getTime();
  const alerts = readingAlerts(rows, condition);
  const pressure = pressureSummary(rows, now);
  const lipids = cholesterolSummary(rows, unitPreference);
  const singleLipid = lipids.rows.length === 1 ? lipids.rows[0] : null;
  const logButton = useRef<HTMLButtonElement>(null);
  const logName = condition === "blood_pressure" ? "blood pressure" : "cholesterol";
  const signup = "/signup";

  function openReadingLog() {
    logButton.current?.click();
  }

  return (
    <section className="numbers-panel" aria-labelledby="your-numbers">
      <p className="dashboard-date">{headingDate(asOf)}</p>
      <h2 id="your-numbers" className="numbers-title">
        {locked ? "Sample numbers" : "Your numbers"}
      </h2>
      <div className="stat-card">
        {condition === "blood_pressure" ? (
          <div className="stat-block stat-block-bp">
            <p className="stat-label">
              <HeartIcon /> Blood pressure
            </p>
            {pressure.text ? (
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. ${pressure.text} millimeters of mercury. ${pressure.averaged ? "7-day average" : "Latest"}.`}
              >
                <span className="stat-value stat-value-bp">
                  {pressure.text} <span className="stat-note">mmHg</span>
                </span>
                <span className="stat-note">{pressure.averaged ? "7-day average" : "Latest"}</span>
              </StatOpen>
            ) : (
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. No reading yet.`}
              >
                <span className="stat-note">No reading yet</span>
              </StatOpen>
            )}
            {pressure.weeklyDelta ? (
              <p className="stat-change">
                {weeklyDeltaLines(pressure.weeklyDelta).map((line) => (
                  <strong key={line.spoken} aria-label={line.spoken}>
                    {line.visual}
                  </strong>
                ))}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="stat-block stat-block-chol">
            <p className="stat-label">
              <DropletIcon /> Cholesterol
            </p>
            {lipids.rows.length === 0 ? (
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. No reading yet.`}
              >
                <span className="stat-note">No reading yet</span>
              </StatOpen>
            ) : (
              <StatOpen
                locked={locked}
                href={signup}
                onOpen={openReadingLog}
                label={`Open the ${logName} log. ${lipids.rows.map((row) => `${historyLabels[row.metric]} ${row.value} ${row.unit}`).join(", ")}. Latest.`}
              >
                {singleLipid ? (
                  <>
                    <span className="stat-value">
                      {singleLipid.value} <span className="stat-note">{singleLipid.unit}</span>
                    </span>
                    <span className="stat-note">{historyLabels[singleLipid.metric]}</span>
                  </>
                ) : (
                  <span className="lipid-rows">
                    {lipids.rows.map((row) => (
                      <span key={row.metric} className="lipid-row">
                        <span className="lipid-name">{historyLabels[row.metric]}</span>
                        <span className="lipid-value">
                          {row.value} <span>{row.unit}</span>
                        </span>
                      </span>
                    ))}
                  </span>
                )}
                <span className="stat-note">Latest</span>
              </StatOpen>
            )}
            {lipids.change ? (
              <p className="stat-change">
                <span>Change</span>
                <strong>{lipids.change}</strong>
              </p>
            ) : null}
          </div>
        )}
        <ReadingHistory condition={condition} readings={rows} asOf={asOf} />
        {locked ? (
          <Link className="btn-primary" href={signup}>
            + Add reading
          </Link>
        ) : (
          <LogReadingButton
            condition={condition}
            unitPreference={unitPreference}
            challenges={challenges}
            readings={rows}
            buttonRef={logButton}
            label="+ Add reading"
            title="Add reading"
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

function weeklyDeltaLines(delta: string) {
  return delta.split(" · ").map((line) => {
    if (line.includes(" Down ")) {
      return { spoken: line, visual: line.replace(" Down ", " ↓ ") };
    }

    if (line.includes(" Up ")) {
      return { spoken: line, visual: line.replace(" Up ", " ↑ ") };
    }

    return { spoken: line, visual: line };
  });
}

function headingDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "America/Los_Angeles",
    })
    .toUpperCase();
}
