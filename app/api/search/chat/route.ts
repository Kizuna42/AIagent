import { reportDeadline } from "@/lib/search-stream";
import { createUIMessageStreamResponse, stepCountIs, streamText, tool, type ModelMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { createClient } from "@/lib/supabase/server";
import { searchEnabled } from "@/lib/search-config";
import { limitRequests, readMessages } from "@/lib/search-request";
import { performSearch, searchInputSchema } from "@/src/mastra/tools/search-tool";
import { SEARCH_SYSTEM_PROMPT } from "@/src/mastra/agents/search-agent";

const accept = limitRequests(6, 60000);

export async function POST(req: Request) {
  if (!searchEnabled) return Response.json({ error: "Web検索は未設定です。" }, { status: 503 });
  try {
    const messages = await readMessages(req);
    if (messages instanceof Response) return messages;
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return Response.json({ error: "ログインが必要です。" }, { status: 401 });
    if (!accept(user.id)) return Response.json({ error: "しばらくしてからお試しください。" }, { status: 429 });

    const deadline = AbortSignal.timeout(45_000);
    const signal = AbortSignal.any([req.signal, deadline]);
    let searches = 0;
    const result = streamText({
      model: openai("gpt-4o-mini"),
      messages: messages as ModelMessage[],
      system: SEARCH_SYSTEM_PROMPT,
      tools: {
        searchWeb: tool({
          description: "Search the web using Brave Search API",
          inputSchema: searchInputSchema,
          execute: async ({ query, count }) => {
            if (++searches > 3) return { query, results: [] };
            return performSearch(query, count, signal);
          },
        }),
      },
      prepareStep: ({ stepNumber }) => ({
        toolChoice: stepNumber === 0 ? "required" : searches >= 3 || stepNumber === 3 ? "none" : "auto",
      }),
      stopWhen: stepCountIs(4),
      abortSignal: signal,
      maxOutputTokens: 1200,
      maxRetries: 1,
      onError: () => console.error("Web search stream failed"),
    });
    const stream = result.toUIMessageStream({
      onError: () => deadline.aborted ? "timeout" : "search",
    });
    return createUIMessageStreamResponse({
      stream: stream.pipeThrough(reportDeadline(deadline)),
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return Response.json({ error: "検索を完了できませんでした。" }, { status: 500 });
  }
}
