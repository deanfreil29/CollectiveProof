"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { ChallengeBriefView } from "@/components/challenge-brief";
import { LandingHeroPhoto, Photo } from "@/components/photo";
import { challengeBrief } from "@/lib/missions/briefs";
import {
  ONBOARDING_DRAFT_KEY,
  ONBOARDING_PLAN_KEY,
  buildStarter,
  challengeBySlug,
  eligibleChallenges,
  emptyDraft,
  measuredOn,
  readingsFromDraft,
  type Habit,
  type OnboardingDraft,
  type OnboardingPlan,
  type OnboardingStep,
  type StarterCard,
} from "@/lib/onboarding/catalog";

const STEP_COUNT = 5;

const STEP_NUMBER: Partial<Record<OnboardingStep, number>> = {
  goal: 1,
  numbers: 2,
  unknown: 2,
  habits: 3,
  path: 4,
  starter: 5,
  pick: 5,
};

const HABITS: { id: Habit; label: string; detail: string; src: string; alt: string }[] = [
  {
    id: "diet",
    label: "Diet",
    detail: "Fiber, fats, nuts, coffee",
    src: "/onboarding/habit-diet.jpg",
    alt: "A bowl of oatmeal and a cup of coffee",
  },
  {
    id: "exercise",
    label: "Exercise",
    detail: "Walking, strength, cardio",
    src: "/onboarding/habit-exercise.jpg",
    alt: "A person walking briskly on a park path",
  },
  {
    id: "lifestyle",
    label: "Lifestyle",
    detail: "Sleep, alcohol, stress",
    src: "/onboarding/habit-lifestyle.jpg",
    alt: "A quiet bedroom with a lamp on",
  },
  {
    id: "medication",
    label: "Medications",
    detail: "Requires a prescription",
    src: "/onboarding/habit-medication.jpg",
    alt: "Pill bottles with tablets and capsules",
  },
];

type FinishResult = {
  ok?: boolean;
  code?: string;
  message?: string;
  errors?: string[];
  warnings?: string[];
  redFlags?: { code: string; message: string }[];
  answersMessage?: string | null;
  startNotes?: string[];
};

export function OnboardingWizard({ guest = false }: { guest?: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState<OnboardingDraft>(emptyDraft);
  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(ONBOARDING_DRAFT_KEY);

    if (raw) {
      try {
        const saved = JSON.parse(raw) as Partial<OnboardingDraft>;

        if (saved && typeof saved === "object" && typeof saved.step === "string") {
          const step =
            saved.step === "about" || saved.step === "account" || saved.step === "season"
              ? "path"
              : saved.step === "unknown"
                ? "habits"
                : saved.step;
          setDraft({ ...emptyDraft(), ...saved, step });
        }
      } catch {
        sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
      }
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.scrollTo(0, 0);
    }
  }, [draft.step, hydrated]);

  useEffect(() => {
    if (hydrated) {
      sessionStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
    }
  }, [draft, hydrated]);

  useEffect(() => {
    if (!message) {
      return;
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMessage(null);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [message]);

  const stepNumber = STEP_NUMBER[draft.step] ?? null;

  function go(step: OnboardingStep) {
    setMessage(null);
    setDraft((current) => ({ ...current, step }));
  }

  function back() {
    const previous: Partial<Record<OnboardingStep, OnboardingStep>> = {
      goal: "welcome",
      numbers: "goal",
      habits: "numbers",
      path: "habits",
      starter: "path",
      pick: "path",
    };
    const target = previous[draft.step];

    if (target) {
      go(target);
    }
  }

  function continueNumbers() {
    const built = readingsFromDraft({ ...draft, skippedNumbers: false });

    if ("error" in built && built.error) {
      setMessage(built.error);
      return;
    }

    go("habits");
  }

  function leaveWalkthrough(toSite = guest) {
    sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
    sessionStorage.removeItem(ONBOARDING_PLAN_KEY);

    if (toSite) {
      window.location.assign("/missions");
      return;
    }

    router.push("/missions");
    router.refresh();
  }

  async function skipTutorial() {
    if (pending) {
      return;
    }

    if (guest) {
      leaveWalkthrough(true);
      return;
    }

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/onboarding/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skip: true }),
      });
      const body = (await response.json().catch(() => null)) as FinishResult | null;

      if (response.status === 401) {
        leaveWalkthrough(true);
        return;
      }

      if (!body?.ok) {
        setMessage(body?.message || "Something went wrong. Try again.");
        return;
      }

      leaveWalkthrough();
    } finally {
      setPending(false);
    }
  }

  async function save(confirmUnusual: boolean) {
    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/onboarding/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, confirmUnusual }),
      });
      const body = (await response.json().catch(() => null)) as FinishResult | null;

      if (!body) {
        setMessage("Something went wrong. Try again.");
        return;
      }

      if (body.code === "needs_confirmation") {
        setWarnings(body.warnings ?? []);
        setMessage("Check this number, then save if it is the one on your report.");
        return;
      }

      if (!body.ok) {
        setMessage(body.errors?.[0] || body.message || "Something went wrong. Try again.");
        return;
      }

      const active = draft.starter.filter((card) => !card.paused);
      const currentSlug = draft.path === "pick" ? (draft.picked[0] ?? null) : (active[0]?.slug ?? null);
      const nextCard = draft.path === "starter" ? active[1] : undefined;
      const nextChallenge = nextCard ? challengeBySlug(nextCard.slug) : null;
      const note = [
        ...(body.redFlags ?? []).map((flag) => flag.message),
        body.answersMessage,
        ...(body.startNotes ?? []),
      ]
        .filter(Boolean)
        .join(" ");
      const plan: OnboardingPlan = {
        path: draft.path ?? "pick",
        currentSlug,
        upNext: nextChallenge && nextCard ? { name: nextChallenge.name, week: nextCard.startWeek } : null,
        total: draft.path === "pick" ? draft.picked.length : active.length,
        seasonName: null,
        seasonStartsOn: null,
        savedAt: Date.now(),
        note: note || null,
      };
      sessionStorage.setItem(ONBOARDING_PLAN_KEY, JSON.stringify(plan));
      sessionStorage.removeItem(ONBOARDING_DRAFT_KEY);
      router.push("/missions?welcome=1");
    } finally {
      setPending(false);
    }
  }

  const showBack = draft.step !== "welcome";

  const welcome = draft.step === "welcome";

  return (
    <div className="onboard">
      <div className="landing-hero" aria-hidden="true">
        <LandingHeroPhoto />
        <div className="landing-hero-veil" />
      </div>
      <div className="onboard-sheet">
      {welcome ? null : <header className="onboard-bar">
        {showBack ? (
          <button type="button" className="onboard-back" onClick={back}>
            Back
          </button>
        ) : (
          <span />
        )}
        <p className="onboard-logo">
          <Photo src="/logo.png?v=green" alt="" width={33} height={33} priority />
          Collective Proof
        </p>
        <button type="button" className="onboard-skip-top" disabled={pending} onClick={() => void skipTutorial()}>
          Skip
        </button>
      </header>}
      {stepNumber ? (
        <p className="onboard-progress">
          <span>
            Step {stepNumber} of {STEP_COUNT}
          </span>
          <span className="onboard-meter" aria-hidden="true">
            <span style={{ width: `${(stepNumber / STEP_COUNT) * 100}%` }} />
          </span>
        </p>
      ) : null}
      <main id="main" className="onboard-main">
        {draft.step === "welcome" ? (
          <Welcome pending={pending} onStart={() => go("goal")} onSkip={() => void skipTutorial()} />
        ) : null}
        {draft.step === "goal" ? (
          <GoalStep
            goal={draft.goal}
            onToggle={(which) =>
              setDraft((current) => {
                const cholesterol = current.goal === "ldl" || current.goal === "both";
                const pressure = current.goal === "bp" || current.goal === "both";
                const nextCholesterol = which === "ldl" ? !cholesterol : cholesterol;
                const nextPressure = which === "bp" ? !pressure : pressure;
                const goal = nextCholesterol && nextPressure ? "both" : nextCholesterol ? "ldl" : nextPressure ? "bp" : null;

                return { ...current, goal };
              })
            }
            onContinue={() => {
              if (!draft.goal) {
                setMessage("Choose cholesterol, blood pressure, or both.");
                return;
              }

              go("numbers");
            }}
          />
        ) : null}
        {draft.step === "numbers" ? (
          <NumbersStep
            draft={draft}
            onChange={(patch) => setDraft((current) => ({ ...current, ...patch, skippedNumbers: false }))}
            onUnknown={() => {
              setDraft((current) => ({ ...current, skippedNumbers: true, step: "habits" }));
              setMessage(null);
            }}
            onContinue={continueNumbers}
          />
        ) : null}
        {draft.step === "habits" ? (
          <HabitsStep
            selected={draft.habits}
            onToggle={(habit) =>
              setDraft((current) => ({
                ...current,
                habits: current.habits.includes(habit)
                  ? current.habits.filter((item) => item !== habit)
                  : [...current.habits, habit],
              }))
            }
            onContinue={() => go("path")}
          />
        ) : null}
        {draft.step === "path" ? (
          <PathStep
            path={draft.path}
            onChoose={(path) => {
              setMessage(null);
              setDraft((current) => ({ ...current, path }));
            }}
            onContinue={() => {
              if (draft.path === "starter") {
                setDraft((current) => ({ ...current, starter: buildStarter(current), step: "starter" }));
                setMessage(null);
                return;
              }

              if (draft.path === "pick") {
                go("pick");
                return;
              }

              setMessage("Choose a starter list or pick your own.");
            }}
          />
        ) : null}
        {draft.step === "starter" ? (
          <StarterStep
            cards={draft.starter}
            pending={pending}
            confirmLabel={warnings.length > 0}
            onContinue={() => save(warnings.length > 0)}
          />
        ) : null}
        {draft.step === "pick" ? (
          <PickStep
            draft={draft}
            pending={pending}
            confirmLabel={warnings.length > 0}
            onToggle={(slug) =>
              setDraft((current) => {
                const selected = current.picked.includes(slug);
                if (selected) {
                  return { ...current, picked: current.picked.filter((item) => item !== slug) };
                }

                if (current.picked.length >= 3) {
                  return current;
                }

                return { ...current, picked: [...current.picked, slug] };
              })
            }
            onContinue={() => {
              if (draft.picked.length < 1) {
                setMessage("Pick at least one challenge.");
                return;
              }

              void save(warnings.length > 0);
            }}
          />
        ) : null}
      </main>
      </div>
      {message ? (
        <div
          className="onboard-alert"
          role="alertdialog"
          aria-modal="true"
          aria-describedby="onboard-alert-text"
          onClick={() => setMessage(null)}
        >
          <div className="onboard-alert-card" onClick={(event) => event.stopPropagation()}>
            <p id="onboard-alert-text">{message}</p>
            <button type="button" className="btn-primary btn-block" onClick={() => setMessage(null)}>
              OK
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Welcome({
  pending,
  onStart,
  onSkip,
}: {
  pending: boolean;
  onStart: () => void;
  onSkip: () => void;
}) {
  return (
    <section className="onboard-stack">
      <header className="onboard-brand">
        <span className="onboard-brand-lockup">
          <Photo src="/logo.png?v=green" alt="" width={42} height={42} priority />
          Collective Proof
        </span>
        <button type="button" className="onboard-skip-top" disabled={pending} onClick={onSkip}>
          Skip
        </button>
      </header>
      <Photo
        className="onboard-welcome-photo"
        src="/onboarding/welcome-card.jpg"
        alt="A table with an open notebook, tea, and plants"
        priority
      />
      <h1>A radically transparent experiment.</h1>
      <p>
        This is a community effort. Members try everyday habits, post their own experiments, share what they learn, and
        put their results where everyone can see them.
      </p>
      <ul className="onboard-checks">
        <li>
          <CheckIcon />
          <span>Collective results, shared by the people who tried them</span>
        </li>
        <li>
          <CheckIcon />
          <span>Post an experiment and read what other members posted</span>
        </li>
        <li>
          <CheckIcon />
          <span>Science-backed daily and weekly challenges</span>
        </li>
      </ul>
      <button type="button" className="btn-primary btn-block" onClick={onStart}>
        Get started →
      </button>
      <Link className="btn-secondary btn-block" href="/login">
        I already have an account
      </Link>
      <p className="onboard-fine">
        For general wellness and education only. Not medical advice and not a substitute for your doctor&apos;s care.
      </p>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg className="onboard-check-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.18" />
      <path d="M7.5 12.2 10.4 15l6.1-6.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GoalStep({
  goal,
  onToggle,
  onContinue,
}: {
  goal: OnboardingDraft["goal"];
  onToggle: (which: "ldl" | "bp") => void;
  onContinue: () => void;
}) {
  const cholesterol = goal === "ldl" || goal === "both";
  const pressure = goal === "bp" || goal === "both";

  return (
    <section className="onboard-stack">
      <h1>What would you like to work on?</h1>
      <p>Select one or both. You can change this later.</p>
      <div className="onboard-squares" role="group" aria-label="What would you like to work on?">
        <button
          type="button"
          className="onboard-square"
          aria-pressed={cholesterol}
          onClick={() => onToggle("ldl")}
        >
          <Photo src="/onboarding/goal-cholesterol.jpg" alt="A lab report and a blood-collection tube" />
          <span>
            <strong>Cholesterol</strong>
            <small>From your lipid panel</small>
          </span>
        </button>
        <button
          type="button"
          className="onboard-square"
          aria-pressed={pressure}
          onClick={() => onToggle("bp")}
        >
          <Photo src="/onboarding/goal-bp.jpg" alt="A home blood pressure cuff" />
          <span>
            <strong>Blood pressure</strong>
            <small>From a home cuff or the doctor&apos;s office</small>
          </span>
        </button>
      </div>
      <button type="button" className="btn-primary btn-block" onClick={onContinue}>
        Continue
      </button>
    </section>
  );
}

function NumbersStep({
  draft,
  onChange,
  onUnknown,
  onContinue,
}: {
  draft: OnboardingDraft;
  onChange: (patch: Partial<OnboardingDraft>) => void;
  onUnknown: () => void;
  onContinue: () => void;
}) {
  const wantsLdl = draft.goal !== "bp";
  const wantsBp = draft.goal !== "ldl";
  const today = new Date();
  const latest = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const earliestDate = new Date(today);
  earliestDate.setFullYear(earliestDate.getFullYear() - 5);
  const earliest = `${earliestDate.getFullYear()}-${String(earliestDate.getMonth() + 1).padStart(2, "0")}-${String(earliestDate.getDate()).padStart(2, "0")}`;

  return (
    <section className="onboard-stack">
      <h1>{wantsLdl && wantsBp ? "What were your most recent numbers?" : wantsBp ? "What was your most recent blood pressure?" : "What was your most recent cholesterol?"}</h1>
      <p>Use the number on your report or cuff. It is only used to track your progress.</p>
      {wantsLdl ? (
        <fieldset className="onboard-panel">
          <div className="onboard-panel-head">
            <span>
              <strong>Cholesterol</strong>
              <small>From your lipid panel</small>
            </span>
            <FlaskIcon />
          </div>
          <Metric label="LDL" unit="mg/dL">
            <input
              className="field"
              inputMode="decimal"
              placeholder="e.g. 118"
              value={draft.ldl}
              onChange={(event) => onChange({ ldl: event.target.value })}
            />
          </Metric>
          <div className="onboard-pair">
            <Metric label="ApoB" unit="mg/dL">
              <input
                className="field"
                inputMode="decimal"
                placeholder="Optional"
                value={draft.apob}
                onChange={(event) => onChange({ apob: event.target.value })}
              />
            </Metric>
            <Metric label="Triglycerides" unit="mg/dL">
              <input
                className="field"
                inputMode="decimal"
                placeholder="Optional"
                value={draft.triglycerides}
                onChange={(event) => onChange({ triglycerides: event.target.value })}
              />
            </Metric>
          </div>
          <Metric label="Total cholesterol" unit="mg/dL">
            <input
              className="field"
              inputMode="decimal"
              placeholder="Optional"
              value={draft.totalCholesterol}
              onChange={(event) => onChange({ totalCholesterol: event.target.value })}
            />
          </Metric>
          <Metric label="Cholesterol date" unit="">
            <input
              className="field"
              type="date"
              value={draft.lipidDate}
              min={earliest}
              max={latest}
              onChange={(event) => onChange({ lipidDate: event.target.value })}
            />
          </Metric>
          {draft.lipidDate && !measuredOn(draft.lipidDate) ? (
            <p className="onboard-message">Choose a date in the past five years.</p>
          ) : null}
        </fieldset>
      ) : null}
      {wantsBp ? (
        <fieldset className="onboard-panel">
          <div className="onboard-panel-head">
            <span>
              <strong>Blood pressure</strong>
              <small>Home cuff or clinic reading</small>
            </span>
            <PulseIcon />
          </div>
          <div className="onboard-pair">
            <Metric label="Systolic" unit="mmHg">
              <input
                className="field"
                inputMode="numeric"
                placeholder="e.g. 122"
                value={draft.systolic}
                onChange={(event) => onChange({ systolic: event.target.value })}
              />
            </Metric>
            <Metric label="Diastolic" unit="mmHg">
              <input
                className="field"
                inputMode="numeric"
                placeholder="e.g. 78"
                value={draft.diastolic}
                onChange={(event) => onChange({ diastolic: event.target.value })}
              />
            </Metric>
          </div>
          <Metric label="Blood pressure date" unit="">
            <input
              className="field"
              type="date"
              value={draft.bpDate}
              min={earliest}
              max={latest}
              onChange={(event) => onChange({ bpDate: event.target.value })}
            />
          </Metric>
          {draft.bpDate && !measuredOn(draft.bpDate) ? (
            <p className="onboard-message">Choose a date in the past five years.</p>
          ) : null}
        </fieldset>
      ) : null}
      <button type="button" className="btn-primary btn-block" onClick={onContinue}>
        Continue
      </button>
      <button type="button" className="onboard-skip" onClick={onUnknown}>
        Skip for now
      </button>
      <p className="onboard-fine">
        Collective Proof doesn&apos;t review or interpret lab results. Questions about your numbers? Ask your doctor.
      </p>
    </section>
  );
}

function Metric({ label, unit, children }: { label: string; unit: string; children: ReactNode }) {
  return (
    <label className="onboard-metric">
      <span className="onboard-metric-label">
        <span>{label}</span>
        {unit ? <span>{unit}</span> : null}
      </span>
      {children}
    </label>
  );
}

function FlaskIcon() {
  return (
    <svg className="onboard-panel-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 3h6M10 3v5.2L5.4 17.2A3 3 0 0 0 8 22h8a3 3 0 0 0 2.6-4.8L14 8.2V3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.2 15h7.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PulseIcon() {
  return (
    <svg className="onboard-panel-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M3 12h4l2.2-5 3.2 10 2.2-5H21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HabitsStep({
  selected,
  onToggle,
  onContinue,
}: {
  selected: Habit[];
  onToggle: (habit: Habit) => void;
  onContinue: () => void;
}) {
  return (
    <section className="onboard-stack">
      <h1>Which habits interest you?</h1>
      <p>Pick as many as you like. You can add or drop habits later.</p>
      <div className="onboard-habit-grid">
        {HABITS.map((habit) => {
          const pressed = selected.includes(habit.id);

          return (
            <button
              key={habit.id}
              type="button"
              className="onboard-habit"
              aria-pressed={pressed}
              onClick={() => onToggle(habit.id)}
            >
              <Photo src={habit.src} alt={habit.alt} />
              <span>
                <strong>{habit.label}</strong>
                <small>{habit.detail}</small>
              </span>
            </button>
          );
        })}
      </div>
      <p className="onboard-note">
        Collective Proof never recommends starting, stopping, or changing a medication. Those decisions stay between you
        and your doctor.
      </p>
      <button type="button" className="btn-primary btn-block" onClick={onContinue}>
        Continue
      </button>
    </section>
  );
}

function PathStep({
  path,
  onChoose,
  onContinue,
}: {
  path: OnboardingDraft["path"];
  onChoose: (path: "starter" | "pick") => void;
  onContinue: () => void;
}) {
  return (
    <section className="onboard-stack">
      <h1>How do you want to start?</h1>
      <p>Either way, you can change it any time.</p>
      <div className="onboard-paths" role="group" aria-label="How do you want to start?">
        <button type="button" className="onboard-path" aria-pressed={path === "starter"} onClick={() => onChoose("starter")}>
          <Photo src="/onboarding/path-starter.jpg" alt="Five blank cards lined up in a row" />
          <span>
            <strong>Suggest a starter list</strong>
            <span>A 12-week program with 5 challenges. One starts now, and the next ones are added every few weeks.</span>
            <small>Good if you are not sure where to start</small>
          </span>
        </button>
        <button type="button" className="onboard-path" aria-pressed={path === "pick"} onClick={() => onChoose("pick")}>
          <Photo src="/onboarding/path-pick.jpg" alt="A hand choosing one card from a fan of cards" />
          <span>
            <strong>I&apos;ll pick my own</strong>
            <span>Browse challenges filtered by your answers and choose 1 to 3 to start now.</span>
            <small>Good if you already know what you want to try</small>
          </span>
        </button>
      </div>
      <button type="button" className="btn-primary btn-block" onClick={onContinue}>
        Continue
      </button>
    </section>
  );
}

function StarterStep({
  cards,
  pending,
  confirmLabel,
  onContinue,
}: {
  cards: StarterCard[];
  pending: boolean;
  confirmLabel: boolean;
  onContinue: () => void;
}) {
  return (
    <section className="onboard-stack">
      <h1>Your 12-week program</h1>
      <p>Five challenges across 12 weeks. This is general wellness, not medical advice.</p>
      <ol className="onboard-cards">
        {cards.map((card, index) => {
          const challenge = challengeBySlug(card.slug);
          const brief = challengeBrief(card.slug);

          if (!challenge) {
            return null;
          }

          return (
            <li key={`${card.slug}-${card.startWeek}`}>
              <p className="onboard-kicker">
                {index + 1} · Week {card.startWeek}
              </p>
              <h2>{challenge.name}</h2>
              {brief ? <ChallengeBriefView brief={brief} sections={["instructions", "science"]} /> : null}
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn-primary btn-block" disabled={pending} onClick={onContinue}>
        {pending ? "Saving…" : confirmLabel ? "Save this number" : "Save my challenges"}
      </button>
    </section>
  );
}

function PickStep({
  draft,
  pending,
  confirmLabel,
  onToggle,
  onContinue,
}: {
  draft: OnboardingDraft;
  pending: boolean;
  confirmLabel: boolean;
  onToggle: (slug: string) => void;
  onContinue: () => void;
}) {
  const challenges = eligibleChallenges(draft);

  return (
    <section className="onboard-stack">
      <h1>Pick 1–3 challenges</h1>
      <p>Filtered by your answers. Harder challenges stay hidden when you said a condition applies.</p>
      <p className="onboard-count">{draft.picked.length} of 3 selected</p>
      <ol className="onboard-cards">
        {challenges.map((challenge) => {
          const selected = draft.picked.includes(challenge.slug);
          const full = draft.picked.length >= 3 && !selected;
          const brief = challengeBrief(challenge.slug);

          return (
            <li key={challenge.slug} className={selected ? "is-selected" : undefined}>
              <h2>{challenge.name}</h2>
              {brief ? <ChallengeBriefView brief={brief} sections={["instructions", "science"]} /> : null}
              <button
                type="button"
                className="btn-secondary btn-block"
                aria-pressed={selected}
                disabled={full}
                onClick={() => onToggle(challenge.slug)}
              >
                {selected ? "Selected" : "Select"}
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn-primary btn-block" disabled={pending || draft.picked.length < 1} onClick={onContinue}>
        {pending ? "Saving…" : confirmLabel ? "Save this number" : "Save my challenges"}
      </button>
    </section>
  );
}
