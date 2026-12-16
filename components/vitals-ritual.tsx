import { LogReadingButton } from "@/components/log-reading-button";
import type { DashboardSeason } from "@/lib/seasons/rules";

export function VitalsRitual({
  condition,
  unitPreference,
  challenges,
  seasons,
  keepPrivateDefault = false,
}: {
  condition: "blood_pressure" | "cholesterol";
  unitPreference: "mg_dl" | "mmol_l";
  challenges: { id: string; name: string; target: string }[];
  seasons: DashboardSeason[];
  keepPrivateDefault?: boolean;
}) {
  const focus = seasons[0] ?? null;

  return (
    <section className="vitals-ritual card stack" aria-labelledby="vitals-ritual-title">
      <div>
        <p className="home-kicker">Vitals ritual</p>
        <h2 id="vitals-ritual-title">Update numbers</h2>
        <p className="stat-note">
          A short reading keeps your season score honest and shows whether a challenge is moving your numbers.
        </p>
      </div>
      {focus ? (
        <div className="vitals-season">
          <strong>{focus.flair}</strong>
          {focus.nextReadingLabel ? <p>{focus.nextReadingLabel}</p> : null}
          {focus.daysLeft !== null ? (
            <p className="stat-note">
              {focus.daysLeft === 0 ? "Last day of this phase." : `${focus.daysLeft} days left in this phase.`}
            </p>
          ) : null}
          {focus.enrolled && focus.enrolled > 1 ? (
            <p className="stat-note">{focus.enrolled} people enrolled in this season.</p>
          ) : null}
        </div>
      ) : (
        <p className="stat-note">No season enrollment yet. You can still log numbers for your challenges.</p>
      )}
      <LogReadingButton
        condition={condition}
        unitPreference={unitPreference}
        challenges={challenges}
        label="Update numbers"
        title="Update numbers"
        detail="Saved readings can count toward your season when you are enrolled. Keep taking prescribed medicines."
        confirmCopy="Saved. That reading is on your record for challenges and, when enrolled, for your season."
        keepPrivateDefault={keepPrivateDefault}
      />
    </section>
  );
}
