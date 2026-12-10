import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChallengeForum } from "@/components/challenge-forum";
import { GuestChallenge } from "@/components/guest-challenge";
import { ChallengeBriefView } from "@/components/challenge-brief";
import { DailyInstructionsView } from "@/components/daily-instructions";
import { DayGrid } from "@/components/day-grid";
import { FlagButton } from "@/components/flag-button";
import { FinishMission } from "@/components/finish-mission";
import { MilestoneBoard } from "@/components/milestone-board";
import { ReminderForm, StartMission } from "@/components/mission-controls";
import { PrivatePlan } from "@/components/private-plan";
import { RepeatChallenge } from "@/components/repeat-challenge";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { getSessionState } from "@/lib/auth/session";
import { loadChallengePosts } from "@/lib/discussions/load";
import { challengeCheckInCta } from "@/lib/missions/check-in-cta";
import { homeChallengeCopy } from "@/lib/missions/home-card";
import { loadMission } from "@/lib/missions/load";
import { loadPublicMission } from "@/lib/missions/public";
import { milestonePlanFor } from "@/lib/missions/milestones";
import { checkedToday } from "@/lib/missions/progress";
import { sourceLabel } from "@/lib/experiments/types";
import { challengeBrief } from "@/lib/missions/briefs";
import { dailyInstructionsFrom } from "@/lib/missions/daily-instructions";
import { mealGuide } from "@/lib/missions/meal-guides";
import { challengePhoto } from "@/components/mission-art";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";
import { hasMemberReportedChange } from "@/lib/missions/science-change";
import { publishScienceScore } from "@/lib/missions/science-grades";
import { emptyScore, gaugesFor, outcomeNote } from "@/lib/reviews/present";
import { loadReviewCatalog } from "@/lib/reviews/load";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const session = await getSessionState();
  const loaded = session.status === "anonymous" ? await loadPublicMission(slug) : await loadMission(slug);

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
  const { slug } = await params;

  if (session.status === "anonymous") {
    return <GuestChallenge slug={slug} />;
  }

  if (session.status !== "ready") {
    return null;
  }
  const query = await searchParams;
  const [loaded, catalog] = await Promise.all([loadMission(slug), loadReviewCatalog()]);

  if (loaded.needsSql) {
    return <p className="card">{MEMBER_UNAVAILABLE}</p>;
  }

  if (loaded.missing || !loaded.detail) {
    notFound();
  }

  const mission = loaded.detail;
  const enrollment = loaded.enrollment;
  const active = enrollment?.status === "active";
  const dailyAction = challengeCheckInCta({ slug: mission.slug, name: mission.name });
  const milestones = milestonePlanFor({ slug: mission.slug, name: mission.name });
  const finishedRun = Boolean(enrollment && enrollment.status === "active" && homeChallengeCopy(enrollment).done);
  const canRepeat = Boolean(
    enrollment && (finishedRun || enrollment.status === "completed" || enrollment.status === "ended_early"),
  );
  const scriptParagraphs = readableScript(mission.instructions, mission.type);
  const steps =
    mission.type === "community"
      ? mission.steps
      : mission.copyApproved
        ? mission.steps.filter((step) => !/draft/i.test(step))
        : [];
  const daily = mission.type === "community" ? null : dailyInstructionsFrom(mission.instructions, steps);
  const brief = challengeBrief(mission.slug);
  const meals = mealGuide(mission.slug);
  const warning =
    !daily &&
    scriptParagraphs.length === 0 &&
    mission.copyApproved &&
    mission.doctorWarning &&
    !/draft/i.test(mission.doctorWarning)
      ? mission.doctorWarning
      : null;
  const note = mission.scienceNote && !/draft|sample/i.test(mission.scienceNote) ? mission.scienceNote : null;
  const canStart = !mission.status || mission.status === "live" || mission.status === "unlisted";
  const showFlag =
    mission.type === "community" && Boolean(mission.proposer) && mission.proposer !== session.profile.username;
  const listed = catalog.items.find((item) => item.kind === "mission" && item.slug === mission.slug);
  const score = publishScienceScore(
    mission.slug,
    mission.type,
    listed?.score ??
      (mission.copyApproved && mission.scienceGrade
        ? { ...emptyScore(mission.target !== "hdl"), science: mission.scienceGrade }
        : emptyScore(mission.target !== "hdl")),
  );
  const scored = { kind: "mission" as const, target: mission.target, score };
  const memberReady = Boolean(listed && hasMemberReportedChange(listed.score));
  const gauges = gaugesFor(scored);
  const discussion = await loadChallengePosts(mission.id);

  const showStart = !enrollment && canStart;
  const photo = challengePhoto(mission.slug);
  const pending = daily ? null : pendingInstructions(scriptParagraphs, steps);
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
        {photo ? <img className="challenge-photo" src={photo.src} alt={photo.alt} /> : null}
        <div className="protocol-head">
          <div className="protocol-copy">
            <h1 className="page-title">{mission.name}</h1>
          </div>
          <div className="protocol-scores">
            <ScoreGauges gauges={gauges} layout="cards" />
          </div>
        </div>
        {memberReady && listed ? <p className="challenge-outcome-note">{outcomeNote(listed)}</p> : null}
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
      {mission.memberCount > 1 ? (
        <p className="belonging-note">{mission.memberCount} people doing this with you</p>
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

      <div className="challenge-stack">
        {brief ? (
          <ChallengeBriefView brief={brief} guide={meals} />
        ) : daily ? (
          <DailyInstructionsView daily={daily} guide={meals} />
        ) : (
          <p>{pending}</p>
        )}
        <div className="challenge-columns">
          <div className="challenge-main">
            {enrollment ? (
              milestones ? (
                <MilestoneBoard
                  plan={milestones}
                  completions={enrollment.milestoneCompletions}
                  startedAt={enrollment.startedAt}
                  enrollmentId={enrollment.id}
                  active={active}
                  planSlot={
                    <PrivatePlan
                      key={`${enrollment.id}:${enrollment.privatePlan ?? ""}`}
                      enrollmentId={enrollment.id}
                      missionId={mission.id}
                      initial={enrollment.privatePlan}
                    />
                  }
                  actions={
                    active ? (
                      <FinishMission
                        enrollmentId={enrollment.id}
                        missionName={mission.name}
                        target={mission.target}
                        conditions={mission.conditions}
                        unitPreference={session.profile.unit_preference}
                        dailyActions={false}
                        reminder={<ReminderForm initial={loaded.reminder} />}
                      />
                    ) : null
                  }
                />
              ) : (
                <DayGrid
                  startedAt={enrollment.startedAt}
                  duration={mission.days}
                  logDates={enrollment.logDates}
                  skipDates={enrollment.skipDates}
                  title={`${mission.days}-Day Challenge`}
                  enrollmentId={enrollment.id}
                  active={active}
                  plan={
                    <PrivatePlan
                      key={`${enrollment.id}:${enrollment.privatePlan ?? ""}`}
                      enrollmentId={enrollment.id}
                      missionId={mission.id}
                      initial={enrollment.privatePlan}
                    />
                  }
                  actions={
                    active ? (
                      <FinishMission
                        key={`${enrollment.id}:${checkedToday(enrollment.logDates)}:${checkedToday(enrollment.skipDates)}`}
                        enrollmentId={enrollment.id}
                        missionName={mission.name}
                        target={mission.target}
                        conditions={mission.conditions}
                        unitPreference={session.profile.unit_preference}
                        checkedIn={checkedToday(enrollment.logDates)}
                        skippedToday={checkedToday(enrollment.skipDates)}
                        skipsUsed={enrollment.skipDates.length}
                        checkInLabel={dailyAction.label}
                        checkedInLabel={dailyAction.doneLabel}
                        reminder={<ReminderForm initial={loaded.reminder} />}
                      />
                    ) : null
                  }
                />
              )
            ) : (
              <>
                {showStart ? (
                  <StartMission missionId={mission.id} formId={`start-${mission.id}`} formOnly />
                ) : null}
                {milestones ? (
                  <MilestoneBoard
                    plan={milestones}
                    startFormId={canStart ? `start-${mission.id}` : undefined}
                    planSlot={<PrivatePlan missionId={mission.id} />}
                  />
                ) : (
                  <DayGrid
                    duration={mission.days}
                    title={`${mission.days}-Day Challenge`}
                    startFormId={canStart ? `start-${mission.id}` : undefined}
                    plan={<PrivatePlan missionId={mission.id} />}
                  />
                )}
              </>
            )}
            {canRepeat && enrollment ? <RepeatChallenge enrollmentId={enrollment.id} /> : null}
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
            username={session.status === "ready" ? session.profile.username : ""}
          />
        </div>
      </div>
      <MedicalDisclaimer />
    </div>
  );
}

function readableScript(instructions: string | null, type: string) {
  if (type === "community" || !instructions) {
    return [];
  }

  const text = instructions.replace(/\r\n/g, "\n").trim();

  if (!text.includes("\n\n") || /^DRAFT, needs review\b/i.test(text) || /\bplaceholder\b/i.test(text)) {
    return [];
  }

  return text
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function pendingInstructions(paragraphs: string[], steps: string[]) {
  const first = paragraphs.find((paragraph) => !hasSectionLabel(paragraph));

  if (first) {
    return first;
  }

  const plain = steps.map((step) => step.trim()).filter((step) => step && !hasSectionLabel(step));

  if (plain.length > 0 && !steps.some((step) => /^daily instructions\b/i.test(step))) {
    return instructionCopy(plain);
  }

  return "The instructions for this challenge are in review.";
}

function hasSectionLabel(text: string) {
  return /^(the evidence|daily instructions|tips for success|how to track it|safety|not medical advice|sources)\b/i.test(
    text.trim(),
  );
}

function instructionCopy(steps: string[]) {
  const lines = steps.map((step) => step.trim()).filter(Boolean);

  if (lines.length === 0) {
    return "The instructions for this challenge are in review.";
  }

  return lines.map((step) => (/[.!?]$/.test(step) ? step : `${step}.`)).join(" ");
}

