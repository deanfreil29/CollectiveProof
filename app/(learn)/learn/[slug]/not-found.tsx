import Link from "next/link";

export default function LearnArticleNotFound() {
  return (
    <div className="stack">
      <h1 className="page-title">That guide is not published</h1>
      <p>It may still be in review, or the link is out of date.</p>
      <Link className="btn-secondary" href="/learn">
        Back to Learn
      </Link>
    </div>
  );
}
