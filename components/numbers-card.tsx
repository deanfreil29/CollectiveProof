"use client";

import { useRef } from "react";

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
}: {
  condition: "blood_pressure" | "cholesterol";
  readings: ReadingRow[];
  asOf: string;
  unitPreference: "mg_dl" | "mmol_l";
  challenges: { id: string; name: string; target: string }[];
}) {
  const now = new Date(asOf).getTime();
  const alerts = readingAlerts(readings, condition);
  const pressure = pressureSummary(readings, now);
  const lipids = cholesterolSummary(readings, unitPreference);
  const singleLipid = lipids.rows.length === 1 ? lipids.rows[0] : null;
  const logButton = useRef<HTMLButtonElement>(null);
  const logName = condition === "blood_pressure" ? "blood pressure" : "cholesterol";

  function openReadingLog() {
    logButton.current?.click();
  }

  return (
    <section className="numbers-panel" aria-labelledby="your-numbers">
      <p className="dashboard-date">{headingDate(asOf)}</p>
      <h2 id="your-numbers" className="numbers-title">
        Your numbers
      </h2>
      <div className="stat-card">
        {condition === "blood_pressure" ? (
          <div className="stat-block stat-block-bp">
            <p className="stat-label">
              <HeartIcon /> Blood pressure
            </p>
            {pressure.text ? (
              <button
                type="button"
                className="stat-open"
                onClick={openReadingLog}
                aria-label={`Open the ${logName} log. ${pressure.averaged ? "7-day average" : "Latest"} ${pressure.text} millimeters of mercury.`}
              >
                <span className="stat-note">{pressure.averaged ? "7-day average" : "Latest"}</span>
                <span className="stat-value stat-value-bp">
                  {pressure.text} <span className="stat-note">mmHg</span>
                </span>
              </button>
            ) : (
              <button type="button" className="stat-open" onClick={openReadingLog} aria-label={`Open the ${logName} log. No reading yet.`}>
                <span className="stat-note">No reading yet</span>
              </button>
            )}
            {pressure.weeklyDelta ? (
              <p className="stat-change">
                <span>vs last week</span>
                <strong>{pressure.weeklyDelta}</strong>
              </p>
            ) : null}
          </div>
        ) : (
          <div className="stat-block">
            <p className="stat-label">
              <DropletIcon /> Cholesterol
            </p>
            {lipids.rows.length === 0 ? (
              <button type="button" className="stat-open" onClick={openReadingLog} aria-label={`Open the ${logName} log. No reading yet.`}>
                <span className="stat-note">No reading yet</span>
              </button>
            ) : (
              <button
                type="button"
                className="stat-open"
                onClick={openReadingLog}
                aria-label={`Open the ${logName} log. ${lipids.rows.map((row) => `${historyLabels[row.metric]} ${row.value} ${row.unit}`).join(", ")}.`}
              >
                <span className="stat-note">Latest</span>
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
              </button>
            )}
            {lipids.change ? (
              <p className="stat-change">
                <span>Change</span>
                <strong>{lipids.change}</strong>
              </p>
            ) : null}
          </div>
        )}
        <ReadingHistory condition={condition} readings={readings} asOf={asOf} />
        <LogReadingButton
          condition={condition}
          unitPreference={unitPreference}
          challenges={challenges}
          readings={readings}
          buttonRef={logButton}
        />
        {alerts.map((message) => (
          <p key={message} className="alert-flag">
            {message}
          </p>
        ))}
      </div>
    </section>
  );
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
