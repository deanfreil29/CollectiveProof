import Link from "next/link";

export function LogNumbersButton() {
  return (
    <Link className="btn-primary" href="/missions/log">
      + Log numbers
    </Link>
  );
}
