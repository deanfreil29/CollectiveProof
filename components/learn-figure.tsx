import { figureBySrc } from "@/lib/learn/figures";

export function LearnFigure({ src, alt }: { src: string; alt: string }) {
  const steps = figureBySrc(src)?.steps ?? [];

  return (
    <figure className="learn-figure">
      {/* Source SVG from public/learn. The app does not optimize graphics. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
      {steps.length > 0 ? (
        <figcaption>
          <details>
            <summary>Read the graphic as text</summary>
            <ol>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        </figcaption>
      ) : null}
    </figure>
  );
}
