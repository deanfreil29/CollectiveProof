"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { PHASE4_SQL_MESSAGE } from "@/lib/experiments/types";
import { adminSetupNotice } from "@/lib/setup/notice";
import { learnSections } from "@/lib/learn/types";

const rejectReasons = [
  "It involves changing prescription medication.",
  "It is not specific enough to try safely.",
  "It looks unsafe.",
];

export function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();

  return (
    <nav className="admin-nav" aria-label="Review desk">
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}>
          {link.label}
        </Link>
      ))}
      <Link href="/missions">Back to challenges</Link>
    </nav>
  );
}

export function ExperimentDecisions({ id }: { id: string }) {
  const [reason, setReason] = useState(rejectReasons[0]);
  const [note, setNote] = useState("");
  const action = useAction();

  return (
    <div className="stack">
      <button type="button" className="btn-primary" disabled={action.pending} onClick={() => action.run({ op: "experiment", id, decision: "approve" })}>
        Approve
      </button>
      <label>
        Reject reason
        <select className="field" value={reason} onChange={(event) => setReason(event.target.value)}>
          {rejectReasons.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "experiment", id, decision: "reject", note: reason })}>
        Reject
      </button>
      <label>
        Ask for a change
        <textarea className="field" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "experiment", id, decision: "changes", note })}>
        Ask for changes
      </button>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </div>
  );
}

export function EventDecisions({ id }: { id: string }) {
  const [url, setUrl] = useState("");
  const action = useAction();

  return (
    <div className="stack">
      <label>
        Official https link
        <input className="field" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
      </label>
      <div className="split-actions">
        <button type="button" className="btn-primary" disabled={action.pending} onClick={() => action.run({ op: "event", id, decision: "approve", url })}>
          Approve
        </button>
        <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "event", id, decision: "reject" })}>
          Reject
        </button>
      </div>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </div>
  );
}

export function ReviewDecisions({ id }: { id: string }) {
  const action = useAction();

  return (
    <div className="split-actions">
      <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "review", id, decision: "restore" })}>
        Restore
      </button>
      <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "review", id, decision: "remove" })}>
        Remove
      </button>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </div>
  );
}

export function FlagDecisions({
  targetType,
  targetId,
  authorId,
}: {
  targetType: string;
  targetId: string;
  authorId: string | null;
}) {
  const action = useAction();

  return (
    <div className="stack">
      <div className="split-actions">
        <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "flag", id: targetId, targetType, decision: "hide" })}>
          Hide
        </button>
        <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "flag", id: targetId, targetType, decision: "restore" })}>
          Restore
        </button>
        <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "flag", id: targetId, targetType, decision: "remove" })}>
          Remove
        </button>
      </div>
      {authorId ? (
        <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "suspend", id: authorId, suspend: true })}>
          Suspend member
        </button>
      ) : null}
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </div>
  );
}

export function GradeEditor({
  mission,
}: {
  mission: { id: string; name: string; grade: string | null; note: string; public: boolean };
}) {
  const [grade, setGrade] = useState(mission.grade && mission.grade !== "not_yet_studied" ? mission.grade : "B");
  const [note, setNote] = useState(mission.note);
  const [sources, setSources] = useState("");
  const [approve, setApprove] = useState(mission.public);
  const action = useAction();

  return (
    <form
      className="card stack"
      onSubmit={(event) => {
        event.preventDefault();
        void action.run({ op: "grade", id: mission.id, grade, note, sources, approve });
      }}
    >
      <h2>{mission.name}</h2>
      <label>
        Grade
        <select className="field" value={grade} onChange={(event) => setGrade(event.target.value)}>
          {["A", "B", "C", "D"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Public science note
        <textarea className="field" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <label>
        Sources, one https link per line
        <textarea className="field" rows={3} value={sources} onChange={(event) => setSources(event.target.value)} />
      </label>
      <label className="check-row">
        <input type="checkbox" checked={approve} onChange={(event) => setApprove(event.target.checked)} />
        Show this grade to members
      </label>
      <button className="btn-primary" type="submit" disabled={action.pending}>
        {action.pending ? "Saving…" : "Save grade"}
      </button>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </form>
  );
}

export function ArticleEditor({
  article,
}: {
  article?: {
    id: string;
    title: string;
    section: string;
    body: string;
    credit: string;
    reviewed: string | null;
    published: boolean;
    keyNumber: string;
    bottomLine: string;
    minutes: number | null;
    sources: string;
    actionType: string;
    actionTarget: string;
    condition: string;
  };
}) {
  const [title, setTitle] = useState(article?.title ?? "");
  const [section, setSection] = useState(article?.section ?? "diet");
  const [condition, setCondition] = useState(article?.condition ?? "both");
  const [body, setBody] = useState(article?.body ?? "");
  const [keyNumber, setKeyNumber] = useState(article?.keyNumber ?? "");
  const [bottomLine, setBottomLine] = useState(article?.bottomLine ?? "");
  const [minutes, setMinutes] = useState(article?.minutes ? String(article.minutes) : "");
  const [sources, setSources] = useState(article?.sources ?? "");
  const [actionType, setActionType] = useState(article?.actionType ?? "start_mission");
  const [actionTarget, setActionTarget] = useState(article?.actionTarget ?? "");
  const [credit, setCredit] = useState(article?.credit ?? "");
  const [reviewed, setReviewed] = useState(article?.reviewed ?? "");
  const [publish, setPublish] = useState(article?.published ?? false);
  const action = useAction();

  return (
    <form
      className="card stack"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void action.run({
          op: "article",
          id: article?.id,
          title,
          section,
          condition,
          body,
          keyNumber,
          bottomLine,
          minutes,
          sources,
          actionType,
          actionTarget,
          credit,
          reviewed,
          publish,
        });
      }}
    >
      <h2>{article ? article.title : "New article"}</h2>
      <p className="stat-note">
        Publishing puts this guide on the public Learn tab. Replace any draft wording first, and add the reviewer
        credit, last-reviewed date, key number, bottom line, an https source, and an action.
      </p>
      <label>
        Title
        <input className="field" value={title} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <label>
        Section
        <select className="field" value={section} onChange={(event) => setSection(event.target.value)}>
          {learnSections.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
          {learnSections.some((item) => item.id === section) ? null : <option value={section}>Choose a section</option>}
        </select>
      </label>
      <label>
        Condition
        <select className="field" value={condition} onChange={(event) => setCondition(event.target.value)}>
          <option value="both">Blood pressure and cholesterol</option>
          <option value="blood_pressure">Blood pressure</option>
          <option value="cholesterol">Cholesterol</option>
        </select>
      </label>
      <label>
        Key number
        <input className="field" value={keyNumber} onChange={(event) => setKeyNumber(event.target.value)} />
      </label>
      <label>
        Article
        <textarea className="field" rows={6} value={body} onChange={(event) => setBody(event.target.value)} required />
      </label>
      <label>
        Bottom line
        <textarea className="field" rows={3} value={bottomLine} onChange={(event) => setBottomLine(event.target.value)} />
      </label>
      <label>
        Minutes to read
        <input className="field" inputMode="numeric" value={minutes} onChange={(event) => setMinutes(event.target.value)} />
      </label>
      <label>
        Sources, one https link per line. Optional label, then a vertical bar.
        <textarea className="field" rows={3} value={sources} onChange={(event) => setSources(event.target.value)} />
      </label>
      <label>
        Action
        <select className="field" value={actionType} onChange={(event) => setActionType(event.target.value)}>
          <option value="start_mission">Start a challenge</option>
          <option value="see_reviews">See reviews</option>
        </select>
      </label>
      <label>
        {actionType === "see_reviews" ? "Review target, such as item/atorvastatin" : "Challenge slug, such as 30-minute-daily-walk"}
        <input className="field" value={actionTarget} onChange={(event) => setActionTarget(event.target.value)} />
      </label>
      <label>
        Reviewer credit
        <input className="field" value={credit} onChange={(event) => setCredit(event.target.value)} />
      </label>
      <label>
        Last reviewed
        <input className="field" type="date" value={reviewed ?? ""} onChange={(event) => setReviewed(event.target.value)} />
      </label>
      <label className="check-row">
        <input type="checkbox" checked={publish} onChange={(event) => setPublish(event.target.checked)} />
        Published
      </label>
      <button className="btn-primary" type="submit" disabled={action.pending}>
        {action.pending ? "Saving…" : "Save article"}
      </button>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </form>
  );
}

export function ProductEditor({
  product,
}: {
  product?: { id: string; name: string; url: string; disclosure: string; mission: string | null };
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [url, setUrl] = useState(product?.url ?? "");
  const [mission, setMission] = useState(product?.mission ?? "");
  const [disclosure, setDisclosure] = useState(product?.disclosure ?? "We may earn a commission");
  const action = useAction();

  return (
    <form
      className="card stack"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void action.run({ op: "product", id: product?.id, name, url, mission, disclosure });
      }}
    >
      <h2>{product ? product.name : "New product"}</h2>
      <label>
        Name
        <input className="field" value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label>
        https link
        <input className="field" value={url} onChange={(event) => setUrl(event.target.value)} required />
      </label>
      <label>
        Challenge slug, optional
        <input className="field" value={mission} onChange={(event) => setMission(event.target.value)} />
      </label>
      <label>
        Disclosure
        <input className="field" value={disclosure} onChange={(event) => setDisclosure(event.target.value)} />
      </label>
      <div className="split-actions">
        <button className="btn-primary" type="submit" disabled={action.pending}>
          {action.pending ? "Saving…" : "Save product"}
        </button>
        {product ? (
          <button type="button" className="btn-secondary" disabled={action.pending} onClick={() => action.run({ op: "delete-product", id: product.id })}>
            Delete
          </button>
        ) : null}
      </div>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </form>
  );
}

export function MemberTools({ member }: { member: { id: string; username: string; suspended: boolean } }) {
  const [confirm, setConfirm] = useState("");
  const action = useAction();

  return (
    <div className="stack">
      <button
        type="button"
        className="btn-secondary"
        disabled={action.pending}
        onClick={() => action.run({ op: "suspend", id: member.id, suspend: !member.suspended })}
      >
        {member.suspended ? "Restore account" : "Suspend"}
      </button>
      <label>
        Type {member.username} to delete
        <input className="field" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
      </label>
      <button
        type="button"
        className="btn-secondary"
        disabled={action.pending || confirm !== member.username}
        onClick={() => action.run({ op: "delete-member", id: member.id, username: member.username, confirm })}
      >
        Delete member
      </button>
      {action.message ? <p className="form-error">{action.message}</p> : null}
    </div>
  );
}

export function StaffMessage({ children }: { children: ReactNode }) {
  return <p className="card">{children}</p>;
}

export function DeskState({
  state,
  message,
  sqlMessage = PHASE4_SQL_MESSAGE,
}: {
  state: "sql" | "forbidden" | "error" | "ready";
  message?: string;
  sqlMessage?: string;
}) {
  if (state === "ready") {
    return null;
  }

  if (state === "sql") {
    return <p className="card">{adminSetupNotice(sqlMessage)}</p>;
  }

  if (state === "forbidden") {
    return <p className="card">This page is for admins.</p>;
  }

  return <p className="card">{message || "This page could not be loaded."}</p>;
}

function useAction() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function run(body: Record<string, unknown>) {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !payload.ok) {
        setMessage(payload.message || "Something went wrong. Try again.");
        return;
      }

      setMessage("Saved.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return { message, pending, run };
}
