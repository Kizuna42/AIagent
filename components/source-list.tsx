import { ArrowUpRight } from "lucide-react";
import type { Source } from "@/lib/sources";

export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ol className="source-list">
      {sources.map((source, index) => (
        <li key={source.url}>
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            <span aria-hidden="true" className="refnum">{index + 1}</span>
            <span>{source.title}<small>{new URL(source.url).hostname}</small></span>
            <ArrowUpRight aria-hidden="true" size={17} />
            <span className="sr-only">新しいタブで開く</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
