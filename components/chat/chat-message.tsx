import type { UIMessage } from "ai";
import { extractSources } from "@/lib/sources";
import { SourceList } from "../source-list";

export function ChatMessage({ message }: { message: UIMessage }) {
  const content = message.parts.filter(part => part.type === "text").map(part => part.text).join("\n");
  if (message.role === "user") return <h2 className="border-t pt-5 whitespace-pre-wrap">{content}</h2>;

  const outputs = message.parts.flatMap(part =>
    (part.type === "tool-searchWeb" || (part.type === "dynamic-tool" && part.toolName === "searchWeb"))
      && "output" in part ? [part.output] : [],
  );
  const sources = extractSources(outputs);
  return (
    <article>
      {content && <p className="leading-8 whitespace-pre-wrap">{content}</p>}
      {sources.length > 0 && (
        <details className="mt-4" open>
          <summary>検索で取得した資料（{sources.length}件）</summary>
          <SourceList sources={sources} />
        </details>
      )}
      {content && !sources.length && <p className="text-sm mt-2 text-muted-foreground">確認できた出典はありません。</p>}
    </article>
  );
}
