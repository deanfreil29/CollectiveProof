import Link from "next/link";

export function reviewChallengeHref(enrollmentId: string) {
  return `/reviews?review=${enrollmentId}`;
}

export function ReviewChallenge({
  enrollmentId,
  className = "btn-secondary",
}: {
  enrollmentId: string;
  className?: string;
}) {
  return (
    <Link className={className} href={reviewChallengeHref(enrollmentId)}>
      Review
    </Link>
  );
}
