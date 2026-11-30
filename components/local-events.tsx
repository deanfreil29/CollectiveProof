"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConditionToggle } from "@/components/condition-toggle";
import { FlagButton } from "@/components/flag-button";
import { eventWhen, formatCost, formatEventWhen, formatMiles, inWindow } from "@/lib/events/present";
import { pacificToday } from "@/lib/events/time";
import {
  EVENT_TYPE_LABEL,
  LOCAL_EVENTS_SQL_MESSAGE,
  eventTypes,
  type EventType,
  type LocalBoard,
  type LocalEvent,
} from "@/lib/events/types";
import type { CatalogMission } from "@/lib/missions/types";

type Distance = 5 | 10 | 20 | 30;
type Span = "week" | "month";

const distances: Distance[] = [5, 10, 20, 30];

export function LocalEvents({
  variant,
  board,
  missions = [],
  condition,
  onCondition,
}: {
  variant: "preview" | "board";
  board: LocalBoard;
  missions?: CatalogMission[];
  condition?: "blood_pressure" | "cholesterol";
  onCondition?: (value: "blood_pressure" | "cholesterol") => void;
}) {
  const now = Date.now();
  const [distance, setDistance] = useState<Distance>(30);
  const [span, setSpan] = useState<Span>("month");
  const listed = board.events.flatMap((event) => {
    const maxMiles = variant === "preview" ? 30 : distance;
    const near = event.distanceMiles !== null && event.distanceMiles <= maxMiles;

    if (event.status !== "live" || (!near && !(variant === "board" && event.mine))) {
      return [];
    }

    if (condition && event.conditions.length > 0 && !event.conditions.includes(condition)) {
      return [];
    }

    const when = eventWhen(event.startsAt, event.recurrence, now);

    if (when.upcoming === null || !inWindow(when.upcoming, variant === "preview" ? "month" : span, now)) {
      return [];
    }

    return [{ event, at: when.upcoming }];
  });
  listed.sort((left, right) => left.at - right.at || (left.event.distanceMiles ?? 99) - (right.event.distanceMiles ?? 99));
  const preview = listed.slice(0, 3);
  const followUps = board.events.flatMap((event) => {
    if (event.myStatus !== "going") {
      return [];
    }

    const when = eventWhen(event.startsAt, event.recurrence, now);
    return when.recent !== null && when.recent < now ? [{ event, at: when.recent }] : [];
  });
  const pending = board.events.filter((event) => event.mine && event.status === "pending_review");
  const attended = board.events.filter((event) => event.myStatus === "went");

  if (variant === "preview") {
    return (
      <section className="nearby-section catalog-section" aria-labelledby="near-you">
        <div className="catalog-section-head">
          <div>
            <h2 id="near-you">Near you</h2>
            <p>Events that can count toward a challenge. Only your zip code is saved.</p>
          </div>
          <Link href="/missions?view=local">See all</Link>
        </div>
        {board.needsSql ? <SqlNote /> : null}
        {!board.needsSql && !board.zip ? <ZipForm current={null} compact /> : null}
        {!board.needsSql && board.zip && !board.placed ? <p className="catalog-empty">We couldn&apos;t place {board.zip}. Try another US zip code on the full list.</p> : null}
        {!board.needsSql && board.placed && preview.length === 0 ? (
          <p className="catalog-empty">
            Nothing near you yet. <Link href="/missions?view=local#suggest">Suggest an event.</Link>
          </p>
        ) : null}
        {preview.length > 0 ? (
          <div className="catalog-grid">
            {preview.map(({ event, at }) => (
              <EventCard key={event.id} event={event} at={at} />
            ))}
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <div className="nearby-board stack">
      <header className="catalog-hero">
        <div>
          <p className="catalog-kicker">Find Challenges</p>
          <h1 className="page-title">Local events</h1>
          <p className="catalog-lead">5Ks, walking groups, food fairs, and blood pressure screenings within 30 miles. No location is stored except your zip code.</p>
        </div>
        {onCondition && condition ? <ConditionToggle condition={condition} onChange={onCondition} /> : null}
      </header>
      {board.needsSql ? <SqlNote /> : null}
      {!board.needsSql ? <ZipForm current={board.zip} /> : null}
      {!board.needsSql && board.zip && !board.placed ? <p className="form-error">We couldn&apos;t place {board.zip}. Try the zip code for a nearby post office.</p> : null}
      {!board.needsSql && board.placed ? (
        <div className="catalog-toolbar">
          <div className="catalog-filters" role="group" aria-label="When">
            <FilterChip pressed={span === "week"} onClick={() => setSpan("week")}>
              This week
            </FilterChip>
            <FilterChip pressed={span === "month"} onClick={() => setSpan("month")}>
              This month
            </FilterChip>
          </div>
          <div className="catalog-filters" role="group" aria-label="Distance">
            {distances.map((miles) => (
              <FilterChip key={miles} pressed={distance === miles} onClick={() => setDistance(miles)}>
                {miles} miles
              </FilterChip>
            ))}
          </div>
        </div>
      ) : null}
      {!board.needsSql && board.placed ? <TypeList events={listed} /> : null}
      {followUps.length > 0 ? (
        <section className="stack" aria-labelledby="did-you-go">
          <h2 id="did-you-go">Did you go?</h2>
          <div className="catalog-grid">
            {followUps.map(({ event, at }) => (
              <EventCard key={event.id} event={event} at={at} ask />
            ))}
          </div>
        </section>
      ) : null}
      {pending.length > 0 || attended.length > 0 ? (
        <section className="stack" aria-labelledby="your-events">
          <h2 id="your-events">Your events</h2>
          <ul className="event-history">
            {pending.map((event) => (
              <li key={event.id}>
                <strong>{event.name}</strong>
                <span>Waiting for review</span>
              </li>
            ))}
            {attended.map((event) => (
              <li key={event.id}>
                <strong>{event.name}</strong>
                <span>You went · {formatEventWhen(Date.parse(event.startsAt))}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {!board.needsSql ? <SuggestForm missions={missions} /> : null}
    </div>
  );
}

function TypeList({ events }: { events: { event: LocalEvent; at: number }[] }) {
  const [type, setType] = useState<EventType | "all">("all");
  const shown = type === "all" ? events : events.filter((item) => item.event.eventType === type);

  return (
    <>
      <div className="catalog-filters" role="group" aria-label="Event type">
        <FilterChip pressed={type === "all"} onClick={() => setType("all")}>
          All types
        </FilterChip>
        {eventTypes.map((item) => (
          <FilterChip key={item} pressed={type === item} onClick={() => setType(item)}>
            {EVENT_TYPE_LABEL[item]}
          </FilterChip>
        ))}
      </div>
      {shown.length > 0 ? (
        <div className="catalog-grid">
          {shown.map(({ event, at }) => (
            <EventCard key={event.id} event={event} at={at} />
          ))}
        </div>
      ) : (
        <p className="catalog-empty">
          {events.length === 0 ? "Nothing near you in this distance and time. Suggest an event." : "No events of that type in this distance."}
        </p>
      )}
    </>
  );
}

function SqlNote() {
  return (
    <section className="card stack">
      <h2>Local events are not loaded yet</h2>
      <p>{LOCAL_EVENTS_SQL_MESSAGE}</p>
    </section>
  );
}

function ZipForm({ current, compact = false }: { current: string | null; compact?: boolean }) {
  const router = useRouter();
  const [zip, setZip] = useState(current ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/events/zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zip }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={compact ? "zip-form zip-form-compact" : "zip-form"} onSubmit={save}>
      <label>
        <span>{current ? "Your zip code" : "US zip code"}</span>
        <input
          className="field"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={5}
          pattern="[0-9]{5}"
          value={zip}
          onChange={(change) => setZip(change.target.value)}
          required
        />
      </label>
      <button className="btn-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : current ? "Update" : "Show events"}
      </button>
      {message ? <p className="form-error">{message}</p> : null}
    </form>
  );
}

function EventCard({ event, at, ask = false }: { event: LocalEvent; at: number; ask?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const place = [event.address, event.zip].filter(Boolean).join(", ");
  const repeat = event.recurrence === "weekly" ? "Weekly" : event.recurrence === "monthly" ? "Monthly" : null;

  async function rsvp(action: "going" | "went" | "clear") {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, action }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setMessage(body.message || "");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="event-card">
      <p className="event-kicker">
        {EVENT_TYPE_LABEL[event.eventType]}
        {repeat ? ` · ${repeat}` : ""}
      </p>
      <h3>{event.name}</h3>
      <p>{formatEventWhen(at)} PT</p>
      {place ? <p>{place}</p> : null}
      <p>
        {formatCost(event)}
        {event.distanceMiles !== null ? ` · ${formatMiles(event.distanceMiles)}` : ""}
        {` · ${event.goingCount} going`}
      </p>
      {event.missionName ? (
        <p>
          Counts toward{" "}
          {event.missionSlug ? <Link href={`/missions/${event.missionSlug}`}>{event.missionName}</Link> : event.missionName}
        </p>
      ) : null}
      {event.description ? <p className="event-copy">{event.description}</p> : null}
      {event.officialUrl?.startsWith("https://") ? (
        <p>
          <a href={event.officialUrl} target="_blank" rel="noreferrer">
            Official page
          </a>
        </p>
      ) : null}
      <div className="event-actions">
        {ask ? (
          <button type="button" className="btn-primary" disabled={pending} onClick={() => rsvp("went")}>
            {pending ? "Saving…" : "I went"}
          </button>
        ) : event.myStatus === "went" && event.recurrence === "none" ? (
          <p className="stat-note">You went.</p>
        ) : event.myStatus === "going" ? (
          <>
            <p className="stat-note">You are going.</p>
            <button type="button" className="btn-quiet" disabled={pending} onClick={() => rsvp("clear")}>
              Not going
            </button>
          </>
        ) : (
          <button type="button" className="btn-primary" disabled={pending} onClick={() => rsvp("going")}>
            {pending ? "Saving…" : "I'm going"}
          </button>
        )}
        {!event.mine && !ask ? <FlagButton targetType="event" targetId={event.id} buttonClass="btn-quiet" /> : null}
      </div>
      {message ? <p className="form-error">{message}</p> : null}
    </article>
  );
}

function SuggestForm({ missions }: { missions: CatalogMission[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [free, setFree] = useState(true);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    try {
      const response = await fetch("/api/events/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          date: form.get("date"),
          time: form.get("time"),
          recurrence: form.get("recurrence"),
          address: form.get("address"),
          zip: form.get("zip"),
          description: form.get("description"),
          eventType: form.get("eventType"),
          missionId: form.get("missionId"),
          free,
          cost: form.get("cost"),
          officialUrl: form.get("officialUrl"),
        }),
      });
      const body = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !body.ok) {
        setMessage(body.message || "Something went wrong. Try again.");
        return;
      }

      setMessage(body.message || "Saved.");
      formElement.reset();
      setFree(true);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form id="suggest" className="card event-suggest stack" onSubmit={submit}>
      <h2>Suggest an event</h2>
      <p>An https link with no sales pitch is listed right away. Anything else waits for a reviewer. No photos.</p>
      <label>
        Event name
        <input className="field" name="name" required maxLength={120} />
      </label>
      <div className="event-suggest-row">
        <label>
          Date
          <input className="field" name="date" type="date" required min={pacificToday()} />
        </label>
        <label>
          Time
          <input className="field" name="time" type="time" required />
        </label>
      </div>
      <label>
        Repeats
        <select className="field" name="recurrence" defaultValue="none">
          <option value="none">Does not repeat</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </label>
      <label>
        Address
        <input className="field" name="address" required maxLength={200} />
      </label>
      <label>
        Zip code
        <input className="field" name="zip" inputMode="numeric" required pattern="[0-9]{5}" maxLength={5} />
      </label>
      <label>
        Short description
        <textarea className="field" name="description" required maxLength={600} rows={3} />
      </label>
      <label>
        Event type
        <select className="field" name="eventType" defaultValue="run" required>
          {eventTypes.map((type) => (
            <option key={type} value={type}>
              {EVENT_TYPE_LABEL[type]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Challenge it supports
        <select className="field" name="missionId" defaultValue="">
          <option value="">None</option>
          {missions.map((mission) => (
            <option key={mission.id} value={mission.id}>
              {mission.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="event-cost">
        <legend>Cost</legend>
        <label>
          <input type="radio" name="cost-kind" checked={free} onChange={() => setFree(true)} /> Free
        </label>
        <label>
          <input type="radio" name="cost-kind" checked={!free} onChange={() => setFree(false)} /> Paid
        </label>
        {!free ? <input className="field" name="cost" inputMode="decimal" placeholder="Dollars" /> : null}
      </fieldset>
      <label>
        Official event page
        <input className="field" name="officialUrl" type="url" placeholder="https://" />
      </label>
      <button className="btn-primary" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Suggest event"}
      </button>
      {message ? <p className={message.startsWith("Your") || message.startsWith("Thanks") || message.startsWith("Saved") ? "stat-note" : "form-error"}>{message}</p> : null}
      <p className="stat-note">RunSignup and Eventbrite are not connected. Each needs an API key and a terms review before race listings can load.</p>
    </form>
  );
}

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className="catalog-chip" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}
