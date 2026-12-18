import type { Metadata } from "next";

import { DeskState, MemberTools } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";

import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Members", "Collective Proof admin: members.");

type Member = {
  id: string;
  username: string;
  role: string;
  suspended: boolean;
  pro: boolean;
};

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const loaded = await loadStaff("staff_members", { p_query: query });

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const members = Array.isArray(loaded.data.members) ? (loaded.data.members as Member[]) : [];

  return (
    <div className="stack">
      <h1>Members</h1>
      <form className="stack" action="/admin/members">
        <label>
          Username
          <input className="field" name="q" defaultValue={query} minLength={2} />
        </label>
        <button className="btn-primary" type="submit">
          Search
        </button>
      </form>
      {query.trim().length >= 2 && members.length === 0 ? <p>No member matches that username.</p> : null}
      {members.map((member) => (
        <article key={member.id} className="card stack">
          <h2>{member.username}</h2>
          <p>
            {member.role}
            {member.pro ? " · Pro" : ""}
            {member.suspended ? " · Suspended" : ""}
          </p>
          <MemberTools member={member} />
        </article>
      ))}
    </div>
  );
}
