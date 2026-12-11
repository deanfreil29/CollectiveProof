"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { type ChallengePost } from "@/lib/discussions/types";
import { MEMBER_UNAVAILABLE } from "@/lib/setup/notice";

const pageSize = 5;
const postedAt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function ChallengeForum({
  missionId,
  posts,
  needsSql,
  failed,
  username,
  guest = false,
  next,
  sqlMessage,
}: {
  missionId: string;
  posts: ChallengePost[];
  needsSql: boolean;
  failed: boolean;
  username: string;
  guest?: boolean;
  next?: string;
  sqlMessage?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState(posts);
  const [query, setQuery] = useState("");
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [shown, setShown] = useState(pageSize);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [reporting, setReporting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    setItems(posts);
  }, [posts]);

  const roots = useMemo(() => {
    const term = query.trim().toLowerCase();
    const replies = items.filter((post) => post.parentId);
    const tops = items
      .filter((post) => !post.parentId)
      .filter((post) => {
        if (!term) {
          return true;
        }

        const thread = [post, ...replies.filter((item) => item.parentId === post.id)];
        return thread.some((item) => `${item.username} ${item.body}`.toLowerCase().includes(term));
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

    return tops;
  }, [items, query]);

  const visible = roots.slice(0, shown);
  const remaining = Math.max(0, roots.length - visible.length);

  async function send(nextBody: string, parentId?: string) {
    const key = parentId ? `reply:${parentId}` : "new";
    setPending(key);
    setMessage("");

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId, parentId: parentId ?? null, kind: "discussion", body: nextBody }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      if (parentId) {
        setReply("");
        setReplyTo(null);
      } else {
        setBody("");
      }

      router.refresh();
    } finally {
      setPending(null);
    }
  }

  async function vote(post: ChallengePost, nextVote: -1 | 0 | 1) {
    setPending(`vote:${post.id}`);
    setMessage("");

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "vote", postId: post.id, vote: nextVote }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        message?: string;
        up?: number;
        down?: number;
        vote?: number;
      };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      const voteValue = result.vote === 1 || result.vote === -1 ? result.vote : 0;
      setItems((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                up: result.up ?? item.up,
                down: result.down ?? item.down,
                vote: voteValue,
                helpful: result.up ?? item.up,
                voted: voteValue === 1,
              }
            : item,
        ),
      );
    } finally {
      setPending(null);
    }
  }

  async function saveEdit(post: ChallengePost) {
    setPending(`edit:${post.id}`);
    setMessage("");

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "edit", postId: post.id, body: draft }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string; body?: string };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      setItems((current) =>
        current.map((item) => (item.id === post.id ? { ...item, body: result.body || draft.trim() } : item)),
      );
      setEditing(null);
      setDraft("");
    } finally {
      setPending(null);
    }
  }

  async function remove(post: ChallengePost) {
    setPending(`delete:${post.id}`);
    setMessage("");

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", postId: post.id }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      setItems((current) => current.filter((item) => item.id !== post.id && item.parentId !== post.id));
      setConfirmDelete(null);
    } finally {
      setPending(null);
    }
  }

  async function report(post: ChallengePost) {
    setPending(`report:${post.id}`);
    setMessage("");

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", postId: post.id, reason }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string; hidden?: boolean };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      if (result.hidden) {
        setItems((current) => current.filter((item) => item.id !== post.id && item.parentId !== post.id));
      } else {
        setItems((current) => current.map((item) => (item.id === post.id ? { ...item, reported: true } : item)));
      }

      setReporting(null);
      setReason("");
    } finally {
      setPending(null);
    }
  }

  return (
    <aside className="forum-card" aria-label="Challenge discussion">
      <div className="forum-head">
        <h2>
          <NotesIcon /> Community notes
        </h2>
        <p>{countLabel(items)}</p>
      </div>
      <label className="search forum-search">
        <span className="sr-only">Search notes</span>
        <span className="search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setShown(pageSize);
          }}
          placeholder="Search notes"
          type="search"
        />
      </label>
      {needsSql ? <p className="forum-status">{sqlMessage || MEMBER_UNAVAILABLE}</p> : null}
      {failed ? <p className="forum-status">Notes could not be loaded. Refresh and try again.</p> : null}
      {guest ? (
        <GuestNoteGate next={next} />
      ) : needsSql ? null : (
        <form
          className="forum-compose"
          onSubmit={(event) => {
            event.preventDefault();
            void send(body);
          }}
        >
          <label>
            <span className="sr-only">Write a note</span>
            <textarea
              className="field"
              value={body}
              maxLength={2000}
              required
              placeholder="Share how this challenge is going, or ask a question."
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
          <div className="forum-compose-bar">
            <button className="btn-primary forum-submit" type="submit" disabled={pending === "new"}>
              {pending === "new" ? "Posting…" : "Post"}
            </button>
          </div>
        </form>
      )}
      {message ? <p className="form-error">{message}</p> : null}
      <div className="forum-feed">
        {visible.length === 0 && !needsSql && !failed ? <p className="forum-status">No notes yet.</p> : null}
        {visible.map((post) => {
          const replies = items
            .filter((item) => item.parentId === post.id)
            .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

          return (
            <article key={post.id} className="forum-post">
              <PostBody
                post={post}
                mine={!guest && (post.mine || post.username === username)}
                guest={guest}
                pending={pending}
                editing={editing === post.id}
                draft={draft}
                reporting={reporting === post.id}
                reason={reason}
                confirmDelete={confirmDelete === post.id}
                onVote={(nextVote) => void vote(post, nextVote)}
                onEdit={() => {
                  setEditing(post.id);
                  setDraft(post.body);
                  setReporting(null);
                  setConfirmDelete(null);
                }}
                onDraft={setDraft}
                onSave={() => void saveEdit(post)}
                onCancelEdit={() => setEditing(null)}
                onAskDelete={() => setConfirmDelete(post.id)}
                onCancelDelete={() => setConfirmDelete(null)}
                onDelete={() => void remove(post)}
                onAskReport={() => {
                  setReporting(post.id);
                  setReason("");
                  setEditing(null);
                }}
                onReason={setReason}
                onReport={() => void report(post)}
                onCancelReport={() => setReporting(null)}
              />
              {replies.length > 0 ? (
                <div className="forum-replies">
                  {replies.map((item) => (
                    <PostBody
                      key={item.id}
                      post={item}
                      mine={!guest && (item.mine || item.username === username)}
                      guest={guest}
                      pending={pending}
                      editing={editing === item.id}
                      draft={draft}
                      reporting={reporting === item.id}
                      reason={reason}
                      confirmDelete={confirmDelete === item.id}
                      onVote={(nextVote) => void vote(item, nextVote)}
                      onEdit={() => {
                        setEditing(item.id);
                        setDraft(item.body);
                        setReporting(null);
                        setConfirmDelete(null);
                      }}
                      onDraft={setDraft}
                      onSave={() => void saveEdit(item)}
                      onCancelEdit={() => setEditing(null)}
                      onAskDelete={() => setConfirmDelete(item.id)}
                      onCancelDelete={() => setConfirmDelete(null)}
                      onDelete={() => void remove(item)}
                      onAskReport={() => {
                        setReporting(item.id);
                        setReason("");
                        setEditing(null);
                      }}
                      onReason={setReason}
                      onReport={() => void report(item)}
                      onCancelReport={() => setReporting(null)}
                      reply
                    />
                  ))}
                </div>
              ) : null}
              {guest ? null : replyTo === post.id ? (
                <form
                  className="forum-reply"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void send(reply, post.id);
                  }}
                >
                  <label>
                    <span className="sr-only">Reply</span>
                    <textarea className="field" value={reply} maxLength={2000} required onChange={(event) => setReply(event.target.value)} />
                  </label>
                  <div className="forum-compose-bar">
                    <button type="button" className="btn-quiet" onClick={() => setReplyTo(null)}>
                      Cancel
                    </button>
                    <button className="btn-primary" type="submit" disabled={pending === `reply:${post.id}`}>
                      {pending === `reply:${post.id}` ? "Posting…" : "Reply"}
                    </button>
                  </div>
                </form>
              ) : (
                <button type="button" className="forum-reply-link" onClick={() => setReplyTo(post.id)}>
                  Reply
                </button>
              )}
            </article>
          );
        })}
      </div>
      {remaining > 0 ? (
        <button type="button" className="forum-more" onClick={() => setShown((count) => count + pageSize)}>
          Load more notes ({remaining} remaining)
        </button>
      ) : null}
    </aside>
  );
}

function PostBody({
  post,
  mine,
  guest = false,
  pending,
  editing,
  draft,
  reporting,
  reason,
  confirmDelete,
  onVote,
  onEdit,
  onDraft,
  onSave,
  onCancelEdit,
  onAskDelete,
  onCancelDelete,
  onDelete,
  onAskReport,
  onReason,
  onReport,
  onCancelReport,
  reply = false,
}: {
  post: ChallengePost;
  mine: boolean;
  guest?: boolean;
  pending: string | null;
  editing: boolean;
  draft: string;
  reporting: boolean;
  reason: string;
  confirmDelete: boolean;
  onVote: (vote: -1 | 0 | 1) => void;
  onEdit: () => void;
  onDraft: (value: string) => void;
  onSave: () => void;
  onCancelEdit: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
  onAskReport: () => void;
  onReason: (value: string) => void;
  onReport: () => void;
  onCancelReport: () => void;
  reply?: boolean;
}) {
  const busy = pending !== null && pending.endsWith(post.id);

  return (
    <div className={reply ? "forum-reply-body" : "forum-post-body"}>
      <div className="forum-person">
        <strong>{post.username}</strong>
        <span title={postedAt.format(new Date(post.createdAt))}>{when(post.createdAt)}</span>
      </div>
      {editing ? (
        <form
          className="forum-reply"
          onSubmit={(event) => {
            event.preventDefault();
            onSave();
          }}
        >
          <label>
            <span className="sr-only">Edit note</span>
            <textarea className="field" value={draft} maxLength={2000} required onChange={(event) => onDraft(event.target.value)} />
          </label>
          <div className="forum-compose-bar">
            <button type="button" className="btn-quiet" onClick={onCancelEdit}>
              Cancel
            </button>
            <button className="btn-primary" type="submit" disabled={pending === `edit:${post.id}`}>
              {pending === `edit:${post.id}` ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      ) : (
        <p>{post.body}</p>
      )}
      {guest ? (
        <p className="forum-counts">
          Up {post.up} · Down {post.down}
        </p>
      ) : (
      <div className="forum-actions">
        {editing ? null : mine ? (
          <>
            <button type="button" onClick={onEdit} disabled={busy}>
              Edit
            </button>
            {confirmDelete ? (
              <>
                <button type="button" onClick={onDelete} disabled={pending === `delete:${post.id}`}>
                  {pending === `delete:${post.id}` ? "Deleting…" : "Delete this note"}
                </button>
                <button type="button" onClick={onCancelDelete}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" onClick={onAskDelete} disabled={busy}>
                Delete
              </button>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              className={post.vote === 1 ? "on" : ""}
              aria-pressed={post.vote === 1}
              disabled={busy}
              onClick={() => onVote(post.vote === 1 ? 0 : 1)}
            >
              Up {post.up}
            </button>
            <button
              type="button"
              className={post.vote === -1 ? "on" : ""}
              aria-pressed={post.vote === -1}
              disabled={busy}
              onClick={() => onVote(post.vote === -1 ? 0 : -1)}
            >
              Down {post.down}
            </button>
            {post.reported ? (
              <span>Reported</span>
            ) : reporting ? (
              <form
                className="forum-report"
                onSubmit={(event) => {
                  event.preventDefault();
                  onReport();
                }}
              >
                <label>
                  <span className="sr-only">Why are you reporting this note?</span>
                  <input
                    className="field"
                    value={reason}
                    maxLength={280}
                    placeholder="Why are you reporting this?"
                    onChange={(event) => onReason(event.target.value)}
                  />
                </label>
                <button type="submit" disabled={pending === `report:${post.id}`}>
                  {pending === `report:${post.id}` ? "Sending…" : "Send report"}
                </button>
                <button type="button" onClick={onCancelReport}>
                  Cancel
                </button>
              </form>
            ) : (
              <button type="button" onClick={onAskReport} disabled={busy}>
                Report
              </button>
            )}
          </>
        )}
      </div>
      )}
    </div>
  );
}

function GuestNoteGate({ next }: { next?: string }) {
  const login = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  const signup = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";

  return (
    <div className="forum-compose forum-guest-compose">
      <p>Create an account to add a note or reply.</p>
      <div className="forum-compose-bar">
        <Link className="btn-primary" href={signup}>
          Create account
        </Link>
        <Link className="btn-secondary" href={login}>
          Log in
        </Link>
      </div>
    </div>
  );
}

function countLabel(posts: ChallengePost[]) {
  const count = posts.filter((post) => !post.parentId).length;
  return count === 1 ? "1 note" : `${count} notes`;
}

function when(value: string) {
  const then = Date.parse(value);

  if (!Number.isFinite(then)) {
    return "";
  }

  const minutes = Math.round((Date.now() - then) / 60000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.round(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.round(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return postedAt.format(new Date(value));
}

function NotesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6h12M6 11h12M6 16h8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
