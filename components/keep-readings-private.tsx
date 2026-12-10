"use client";

export const KEEP_PRIVATE_TEXT =
  "Keep my readings private. Data will not be used for community outcomes or the leaderboard, and will only be visible to you.";

export function KeepReadingsPrivate({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="season-check privacy-check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{KEEP_PRIVATE_TEXT}</span>
    </label>
  );
}
