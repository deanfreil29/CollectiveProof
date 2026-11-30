import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="site flex min-h-dvh flex-col justify-center gap-4">
      <h1 className="text-3xl font-extrabold">Page not found</h1>
      <Link className="font-semibold text-teal underline" href="/">
        Back to Collective Proof
      </Link>
    </main>
  );
}
