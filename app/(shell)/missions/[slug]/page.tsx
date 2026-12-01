import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChallengeForum } from "@/components/challenge-forum";
import { LearnFigure } from "@/components/learn-figure";
import { ChallengeRecord } from "@/components/challenge-record";
import { UpdateChallenge } from "@/components/challenge-update";
import { DayGrid } from "@/components/day-grid";
import { FlagButton } from "@/components/flag-button";
import { FinishMission } from "@/components/finish-mission";
import { CheckInForm, ReminderForm, StartMission } from "@/components/mission-controls";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadChallengePosts } from "@/lib/discussions/load";
import { loadMission, loadMissionHome } from "@/lib/missions/load";
import { checkedToday } from "@/lib/missions/progress";
import { readingOnEnrollment, type ReadingRow } from "@/lib/readings/entries";
import { loadLinkedReadingIds, loadOwnReadings } from "@/lib/readings/load";
import { sourceLabel } from "@/lib/experiments/types";
import { SQL_MESSAGE } from "@/lib/missions/types";
import { emptyScore, gaugesFor, outcomeNote } from "@/lib/reviews/present";
import { figuresForChallenge } from "@/lib/learn/figures";
import { loadReviewCatalog } from "@/lib/reviews/load";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadMission(slug);

  return { title: loaded.detail?.name ?? "Challenge" };
}

export default async function MissionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ held?: string }>;
}) {
  const session = await getSessionState();

  if (session.status !== "ready") {
    return null;
  }

  const { slug } = await params;
  const query = await searchParams;
  const [loaded, catalog, home] = await Promise.all([loadMission(slug), loadReviewCatalog(), loadMissionHome()]);

  if (loaded.needsSql) {
    return <p className="card">{SQL_MESSAGE}</p>;
  }

  if (loaded.missing || !loaded.detail) {
    notFound();
  }

  const mission = loaded.detail;
  const enrollment = loaded.enrollment;
  const active = enrollment?.status === "active";
  const steps =
    mission.type === "community"
      ? mission.steps
      : mission.copyApproved
        ? mission.steps.filter((step) => !/draft/i.test(step))
        : [];
  const warning =
    mission.copyApproved && mission.doctorWarning && !/draft/i.test(mission.doctorWarning)
      ? mission.doctorWarning
      : null;
  const note = mission.scienceNote && !/draft|sample/i.test(mission.scienceNote) ? mission.scienceNote : null;
  const canStart = !mission.status || mission.status === "live" || mission.status === "unlisted";
  const showFlag =
    mission.type === "community" && Boolean(mission.proposer) && mission.proposer !== session.profile.username;
  const listed = catalog.items.find((item) => item.kind === "mission" && item.slug === mission.slug);
  const scored = listed ?? {
    kind: "mission" as const,
    target: mission.target,
    score: mission.copyApproved && mission.scienceGrade ? { ...emptyScore(mission.target !== "hdl"), science: mission.scienceGrade } : emptyScore(mission.target !== "hdl"),
  };
  let challengeRows: ReadingRow[] = [];
  const discussion = await loadChallengePosts(mission.id);

  if (active && enrollment) {
    const [rows, linkedIds] = await Promise.all([loadOwnReadings(), loadLinkedReadingIds(enrollment.id)]);
    challengeRows = rows.filter((reading) => readingOnEnrollment(reading, enrollment, linkedIds));
  }

  const showStart = !enrollment && canStart;
  const instruction = instructionCopy(steps);
  const sourceArt = figuresForChallenge(mission.slug);
  const guide = (
    <>
      {mission.amount ? <p>How much: {mission.amount}</p> : null}
      {mission.ideaSource ? <p>Idea from {sourceLabel(mission.ideaSource)}.</p> : null}
      {warning ? (
        <section className="card stack">
          <h2>Check with your doctor first if</h2>
          <p>{warning}</p>
        </section>
      ) : null}
    </>
  );

  return (
    <div className="challenge-page">
      <div className="protocol-hero">
        <Link className="protocol-back" href="/missions?view=find">
          ← Back to Challenges
        </Link>
        <div className="protocol-head">
          <div className="protocol-copy">
            <h1 className="page-title">{mission.name}</h1>
            <p className="challenge-instruction">{instruction}</p>
          </div>
          <div className="protocol-scores">
            <ScoreGauges gauges={gaugesFor(scored)} layout="cards" />
          </div>
        </div>
        {listed ? <p className="challenge-outcome-note">{outcomeNote(listed)}</p> : null}
        {note ? <p className="protocol-summary">{note}</p> : null}
      </div>
      {mission.proposer ? <p>Proposed by {mission.proposer}</p> : null}
      {query.held === "1" ? (
        <p className="card">
          Your rating was saved. The written note is held for a reviewer because it may tell people to change a
          prescription.
        </p>
      ) : null}
      {query.held === "0" ? (
        <p className="card">
          Your rating was saved. The written note could not be held for a reviewer. Remove any sentence about changing
          a prescription.
        </p>
      ) : null}
      {mission.type === "community" && mission.status === "unlisted" ? (
        <p>Unlisted until 10 members join. {mission.memberCount} so far.</p>
      ) : null}
      {mission.type === "community" && mission.status === "draft" ? (
        <p>This experiment is paused while a reviewer checks it.</p>
      ) : null}
      {mission.type === "community" && mission.status === "hidden" ? (
        <p>This experiment is hidden while a reviewer checks a report.</p>
      ) : null}

      {sourceArt.length > 0 ? (
        <div className="challenge-figures">
          {sourceArt.map((figure) => (
            <LearnFigure key={figure.src} src={figure.src} alt={figure.alt} />
          ))}
        </div>
      ) : null}
      <div className="challenge-columns">
        <div className="challenge-main">
      {enrollment ? (
        <DayGrid
          startedAt={enrollment.startedAt}
          duration={mission.days}
          logDates={enrollment.logDates}
          alsoDone={challengeRows.map((row) => row.measured_at)}
          title={`${mission.days}-Day Challenge`}
          actions={
            active ? (
              <FinishMission
                enrollmentId={enrollment.id}
                checkedIn={checkedToday(enrollment.logDates)}
                reminder={<ReminderForm initial={loaded.reminder} />}
              />
            ) : null
          }
        />
      ) : (
        <DayGrid
          duration={mission.days}
          title={`${mission.days}-Day Challenge`}
          startFormId={canStart ? `start-${mission.id}` : undefined}
          actions={showStart ? <StartMission missionId={mission.id} hero formId={`start-${mission.id}`} /> : null}
        />
      )}
      {active && enrollment ? (
        <ChallengeRecord
          readings={challengeRows}
          startedAt={enrollment.startedAt}
          duration={mission.days}
          logDates={enrollment.logDates}
          target={mission.target}
          update={
            <UpdateChallenge
              enrollmentId={enrollment.id}
              name={mission.name}
              done={checkedToday(enrollment.logDates)}
              challenges={shareChallenges(home.enrollments, enrollment.id, mission.name, mission.target)}
              unitPreference={session.profile.unit_preference}
              suggested={mission.target}
              label="Log Numbers"
            />
          }
        />
      ) : null}
      {active && enrollment ? (
        <CheckInForm enrollmentId={enrollment.id} startedAt={enrollment.startedAt} weeks={enrollment.checkInWeeks} />
      ) : null}
      {guide}
      {enrollment && !active ? (
        <p className="card">
          {enrollment.status === "completed" ? "You completed this challenge." : "You ended this challenge early."}{" "}
          {enrollment.resultTag === "combo" ? "Result: Combo." : "Result: Clean."}
        </p>
      ) : null}
      {showFlag ? <FlagButton targetType="mission" targetId={mission.id} flagged={mission.flaggedByMe} /> : null}
        </div>
        <ChallengeForum
          missionId={mission.id}
          posts={discussion.posts}
          needsSql={discussion.needsSql}
          failed={discussion.failed}
        />
      </div>
      <MedicalDisclaimer />
    </div>
  );
}

function instructionCopy(steps: string[]) {
  const lines = steps.map((step) => step.trim()).filter(Boolean);

  if (lines.length === 0) {
    return "The instructions for this challenge are in review.";
  }

  return lines.map((step) => (/[.!?]$/.test(step) ? step : `${step}.`)).join(" ");
}

function shareChallenges(
  enrollments: { id: string; name: string; target: string; status: string }[],
  enrollmentId: string,
  name: string,
  target: string,
) {
  const active = enrollments
    .filter((item) => item.status === "active")
    .map((item) => ({ id: item.id, name: item.name, target: item.target }));

  if (active.some((item) => item.id === enrollmentId)) {
    return active;
  }

  return [{ id: enrollmentId, name, target }, ...active];
}
