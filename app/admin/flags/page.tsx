import type { Metadata } from "next";

import { DeskState, FlagDecisions } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";

import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Flags", "Collective Proof admin: flags.");

type FlagItem = {
  targetType: string;
  targetId: string;
  count: number;
  reasons: string[];
  title: string;
  author: string | null;
  authorId: string | null;
  hidden: boolean;
};

export default async function FlagsPage() {
  const loaded = await loadStaff("staff_flags");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const items = Array.isArray(loaded.data.items) ? (loaded.data.items as FlagItem[]) : [];

  return (
    <div className="stack">
      <h1>Flags</h1>
      {items.length === 0 ? <p>No flags are waiting.</p> : null}
      {items.map((item) => (
        <article key={`${item.targetType}-${item.targetId}`} className="card stack">
          <h2>{item.title}</h2>
          <p>
            {item.count} {item.count === 1 ? "flag" : "flags"}
            {item.author ? ` · ${item.author}` : ""}
            {item.hidden ? " · Hidden" : ""}
          </p>
          {item.reasons?.length ? <p>{item.reasons.join(" · ")}</p> : null}
          <FlagDecisions targetType={item.targetType} targetId={item.targetId} authorId={item.authorId} />
        </article>
      ))}
    </div>
  );
}
