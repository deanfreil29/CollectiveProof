import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { SeasonBoards, type SeasonBoardView } from "@/components/season-boards";
import { SeasonEntryCard } from "@/components/season-entry-card";
import { SeasonFinishForm } from "@/components/season-finish-form";
import { LeaveSeasonButton } from "@/components/leave-season-button";
import { SeasonTimeline } from "@/components/season-timeline";
import { CalendarSqlPaste, SqlPaste } from "@/components/sql-paste";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadSeasonBoard, loadSeasonBundle } from "@/lib/seasons/load";
import { countdownCopy, seasonPhase, seasonTimeline, seasonToday } from "@/lib/seasons/rules";
import { shareMeta } from "@/lib/seo";
import { SEASONS_VISIBLE } from "@/lib/seasons/visible";
import { adminSetupNotice } from "@/lib/setup/notice";
import {
  PHASE_LABEL,
  SEASONS_FULL_SQL_FILE,
  SEASONS_FULL_SQL_MESSAGE,
  type SeasonCondition,
} from "@/lib/seasons/types";

export const metadata: Metadata = shareMeta(
  "Season",
  "A Collective Proof 12-week season for lowering blood pressure, cholesterol, or both.",
);

export default async function SeasonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (!SEASONS_VISIBLE) {
    notFound();
  }

  const { slug } = await params;
  const query = await searchParams;
  const session = await getSessionState();

  if (session.status === "anonymous") {
    return (
      <AccountGate
        title="Create an account to open this season"
        detail="Starting a Season needs an account."
        next={`/seasons/${slug}`}
      />
    );
  }

  if (session.status !== "ready") {
    return null;
  }

  const setup = process.env.NEXT_PUBLIC_APP_ENV !== "live";
  const [bundle, loaded] = await Promise.all([loadSeasonBundle(), loadSeasonBoard(slug)]);

  if (bundle.needsSql) {
    return (
      <div className="stack">
        <SqlPaste setup={setup} />
        <MedicalDisclaimer />
      </div>
    );
  }

  const season = bundle.seasons.find((item) => item.slug === slug);

  if (bundle.failed || !season) {
    return (
      <div className="stack">
        <Link className="back-link" href="/seasons">
          ← Seasons
        </Link>
        {bundle.needsCalendarSql ? <CalendarSqlPaste setup={setup} /> : null}
        <p className="card">{bundle.failed ? "Seasons could not be loaded. Refresh and try again." : "That season is not on the list."}</p>
        <MedicalDisclaimer />
      </div>
    );
  }

  const today = seasonToday();
  const phase = seasonPhase(season, today);
  const entered = bundle.entries
    .filter((item) => item.seasonId === season.id)
    .map((item): SeasonCondition => (item.condition === "blood_pressure" ? "blood_pressure" : "cholesterol"));
  const steps = seasonTimeline(season, entered, {
    bpBaselineDays: bundle.config.bpBaselineDays,
    bpFinishDays: bundle.config.bpFinishDays,
    ldlBaselineDays: bundle.config.baselineDays,
    bpMinDays: bundle.config.bpMinDays,
  });
  const board = loaded.state === "ready" ? loaded.board : null;
  const requested = typeof query.board === "string" ? query.board : null;
  const views = board ? board.boards.map((item) => item.condition) : [];
  const view: SeasonBoardView =
    requested === "points" || requested === "cholesterol" || requested === "blood_pressure"
      ? requested
      : (board?.mine[0]?.condition ?? views[0] ?? "points");
  const cohort = typeof query.cohort === "string" ? query.cohort : null;
  const canAdd = phase === "registration" && entered.length === 1;
  const retestOpen = today >= season.ldlFinishWindowStart && today <= season.ldlFinishWindowEnd;

  return (
    <div className="stack">
      <Link className="back-link" href="/seasons">
        ← Seasons
      </Link>
      <h1 className="page-title">{season.name}</h1>
      <p>
        <strong>{PHASE_LABEL[phase]}.</strong> {countdownCopy(season, today)}
      </p>
      {loaded.state === "sql" ? (
        <section className="card stack">
          <p>{adminSetupNotice(SEASONS_FULL_SQL_MESSAGE)}</p>
          {setup ? (
            <p>
              <code>{SEASONS_FULL_SQL_FILE}</code>
            </p>
          ) : null}
        </section>
      ) : null}
      {loaded.state === "error" ? <p className="card">The season board could not be loaded. Refresh and try again.</p> : null}
      {entered.length === 0 ? (
        <section className="card stack">
          <h2>You are not entered</h2>
          {phase === "registration" ? (
            <>
              <p>Registration is open until the season starts. Choose blood pressure, cholesterol, or both.</p>
              <p>
                Season entry is public by default. Other people in this season can see your username, bib number, finish
                line, and percent change. Readings, your goal, and medications stay visible only to you.
              </p>
              <Link className="btn-primary btn-block" href={`/seasons/${season.slug}/register`}>
                Sign up
              </Link>
            </>
          ) : (
            <p>{bundle.config.registrationClosedText ?? "Registration closed when this season started."}</p>
          )}
        </section>
      ) : null}
      {board?.mine.map((entry) => (
        <SeasonEntryCard
          key={entry.entryId}
          entry={entry}
          season={season}
          board={board}
          tgDirectText={bundle.config.tgDirectText}
          reviewLabel={bundle.config.reviewLabel}
        >
          {entry.condition === "cholesterol" && entry.marker !== "bp" && retestOpen ? (
            <SeasonFinishForm
              slug={season.slug}
              marker={entry.marker}
              earliest={season.ldlFinishWindowStart}
              latest={today < season.ldlFinishWindowEnd ? today : season.ldlFinishWindowEnd}
              replacing={entry.official}
            />
          ) : null}
        </SeasonEntryCard>
      ))}
      {canAdd ? (
        <Link className="btn-secondary btn-block" href={`/seasons/${season.slug}/register`}>
          Add {entered.includes("cholesterol") ? "blood pressure" : "cholesterol"} to this season
        </Link>
      ) : null}
      {entered.length > 0 && phase !== "final" ? (
        <section className="card stack">
          <h2>Leave this season</h2>
          <LeaveSeasonButton slug={season.slug} seasonName={season.name} canRejoin={phase === "registration"} />
        </section>
      ) : null}
      <SeasonTimeline steps={steps} today={today} />
      {board ? <SeasonBoards slug={season.slug} seasonName={season.name} board={board} view={view} cohort={cohort} /> : null}
      <MedicalDisclaimer />
    </div>
  );
}
