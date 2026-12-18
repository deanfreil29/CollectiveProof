import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountGate } from "@/components/account-gate";
import { YourPlan } from "@/components/challenge-plan";
import { ChallengeForum } from "@/components/challenge-forum";
import { GuestPagesSqlPaste } from "@/components/sql-paste";
import { ChallengeBriefView } from "@/components/challenge-brief";
import { DailyInstructionsView } from "@/components/daily-instructions";
import { DayGrid } from "@/components/day-grid";
import { MilestoneBoard } from "@/components/milestone-board";
import { publishScienceScore } from "@/lib/missions/science-grades";
import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { ScoreGauges } from "@/components/score-gauges";
import { MedicalDisclaimer } from "@/components/status-screens";
import { challengeBrief } from "@/lib/missions/briefs";
import { dailyInstructionsFrom } from "@/lib/missions/daily-instructions";
import { mealGuide } from "@/lib/missions/meal-guides";
import { milestonePlanFor } from "@/lib/missions/milestones";
import { loadPublicChallengePosts } from "@/lib/discussions/load";
import { GUEST_NOTES_SQL_MESSAGE } from "@/lib/discussions/types";
import { loadGuestMission } from "@/lib/missions/public";
import { adminSetupNotice } from "@/lib/setup/notice";
import { hasMemberReportedChange } from "@/lib/missions/science-change";
import { sourceLabel } from "@/lib/experiments/types";
import { emptyScore, gaugesFor, outcomeNote } from "@/lib/reviews/present";
import { loadReviewCatalog } from "@/lib/reviews/load";

export async function GuestChallenge({
  slug,
  loaded: preload,
}: {
  slug: string;
  loaded?: Awaited<ReturnType<typeof loadGuestMission>>;
}) {
  const loaded = preload ?? (await loadGuestMission(slug));
  const setup = process.env.NEXT_PUBLIC_APP_ENV !== "live";

  if (loaded.needsSql) {
    return <GuestPagesSqlPaste setup={setup} />;
  }

  if (loaded.failed) {
    return <p className="card">This challenge could not be loaded. Refresh and try again.</p>;
  }

  if (loaded.missing || !loaded.detail) {
    notFound();
  }

  const catalog = await loadReviewCatalog();
  const mission = loaded.detail;
  const scriptParagraphs = readableScript(mission.instructions, mission.type);
  const steps = mission.type === "community" ? mission.steps : mission.copyApproved ? mission.steps.filter((step) => !/draft/i.test(step)) : [];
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
  const photo = challengePhoto(mission.slug);
  const pending = daily ? null : pendingInstructions(scriptParagraphs, steps);
  const milestones = milestonePlanFor({ slug: mission.slug, name: mission.name });
  const discussion = await loadPublicChallengePosts(mission.id);

  return (
    <div className="challenge-page">
      <div className="protocol-hero">
        <Link className="protocol-back" href="/missions?view=find">
          ← Back to Challenges
        </Link>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <Photo className="challenge-photo" src={photo.src} alt={photo.alt} priority />
        ) : null}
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
      {mission.type === "community" && mission.status === "unlisted" ? (
        <p>Unlisted until 10 members join.</p>
      ) : null}
      <div className="challenge-stack">
        {brief ? (
          <ChallengeBriefView brief={brief} guide={meals} />
        ) : daily ? (
          <DailyInstructionsView daily={daily} guide={meals} />
        ) : (
          <p>{pending}</p>
        )}
        {mission.amount ? <p>How much: {mission.amount}</p> : null}
        {mission.ideaSource ? <p>Idea from {sourceLabel(mission.ideaSource)}.</p> : null}
        {warning ? (
          <section className="card stack">
            <h2>Check with your doctor first if</h2>
            <p>{warning}</p>
          </section>
        ) : null}
        <div className="challenge-columns">
          <div className="challenge-main">
            <YourPlan slug={mission.slug} guest />
            {milestones ? (
              <MilestoneBoard plan={milestones} />
            ) : (
              <DayGrid duration={mission.days} title={`${mission.days}-Day Challenge`} />
            )}
            <AccountGate
              heading="h2"
              title="Create an account to start"
              detail="Starting a challenge, check-in, reading logs, and skips need an account."
              next={`/missions/${mission.slug}`}
            />
          </div>
          <ChallengeForum
            missionId={mission.id}
            posts={discussion.posts}
            needsSql={discussion.needsSql}
            failed={discussion.failed}
            username=""
            guest
            next={`/missions/${mission.slug}`}
            sqlMessage={adminSetupNotice(GUEST_NOTES_SQL_MESSAGE)}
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
