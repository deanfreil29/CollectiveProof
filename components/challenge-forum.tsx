"use client";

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
}: {
  missionId: string;
  posts: ChallengePost[];
  needsSql: boolean;
  failed: boolean;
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

  async function toggleHelpful(post: ChallengePost) {
    setPending(`helpful:${post.id}`);

    try {
      const response = await fetch("/api/missions/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "helpful", postId: post.id }),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string; helpful?: number; voted?: boolean };

      if (!response.ok || result.ok === false) {
        setMessage(result.message || "Something went wrong. Try again.");
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.id === post.id ? { ...item, helpful: result.helpful ?? item.helpful, voted: result.voted === true } : item,
        ),
      );
      router.refresh();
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
      {needsSql ? <p className="forum-status">{MEMBER_UNAVAILABLE}</p> : null}
      {failed ? <p className="forum-status">Notes could not be loaded. Refresh and try again.</p> : null}
      {needsSql ? null : (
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
              <PostBody post={post} pending={pending === `helpful:${post.id}`} onHelpful={() => void toggleHelpful(post)} />
              {replies.length > 0 ? (
                <div className="forum-replies">
                  {replies.map((item) => (
                    <PostBody
                      key={item.id}
                      post={item}
                      pending={pending === `helpful:${item.id}`}
                      onHelpful={() => void toggleHelpful(item)}
                      reply
                    />
                  ))}
                </div>
              ) : null}
              {replyTo === post.id ? (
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
  pending,
  onHelpful,
  reply = false,
}: {
  post: ChallengePost;
  pending: boolean;
  onHelpful: () => void;
  reply?: boolean;
}) {
  return (
    <div className={reply ? "forum-reply-body" : "forum-post-body"}>
      <div className="forum-person">
        <span className="forum-avatar" aria-hidden="true">
          {post.username.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <strong>{post.username}</strong>
          <span title={postedAt.format(new Date(post.createdAt))}>{when(post.createdAt)}</span>
        </div>
      </div>
      <p>{post.body}</p>
      <button type="button" className={post.voted ? "forum-helpful on" : "forum-helpful"} disabled={pending} onClick={onHelpful}>
        {post.helpful} helpful
      </button>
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
