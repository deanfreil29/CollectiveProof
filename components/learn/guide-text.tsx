import type { ReactNode } from "react";

const TOKEN =
  /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https:\/\/[^\s()]+(?:\([^)]*\)[^\s()]*)*|\/[a-z0-9][a-z0-9\-/?#]*)\)/g;

export function GuideText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(TOKEN.source, "g");

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }

    if (match[1]) {
      nodes.push(<strong key={`${match.index}-b`}>{match[1]}</strong>);
    } else if (match[2] && match[3]) {
      const href = match[3];
      const external = href.startsWith("https://");

      nodes.push(
        <a
          key={`${match.index}-a`}
          href={href}
          rel={external ? "noopener noreferrer" : undefined}
          target={external ? "_blank" : undefined}
        >
          {match[2]}
        </a>,
      );
    }

    last = match.index + match[0].length;
  }

  if (last < text.length) {
    nodes.push(text.slice(last));
  }

  return nodes;
}
