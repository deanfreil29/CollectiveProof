type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
};

function webpSrc(src: string) {
  const [path, query] = src.split("?");

  if (!/\.(jpe?g|png)$/i.test(path)) {
    return src;
  }

  const webp = path.replace(/\.(jpe?g|png)$/i, ".webp");
  return query ? `${webp}?${query}` : webp;
}

export function LandingHeroPhoto({ className = "landing-hero-photo" }: { className?: string }) {
  return <Photo className={className} src="/login-hero-fullbleed.jpg" alt="" priority />;
}

export function Photo({ src, alt, className, width, height, priority = false }: PhotoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={webpSrc(src)}
      alt={alt}
      className={className}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
