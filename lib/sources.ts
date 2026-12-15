export interface Source {
  title: string;
  url: string;
  description: string;
  date?: string;
}

export function extractSources(outputs: unknown[]): Source[] {
  const sources = new Map<string, Source>();
  for (const output of outputs) {
    if (!output || typeof output !== "object" || !("results" in output) || !Array.isArray(output.results)) continue;
    for (const result of output.results) {
      if (typeof result?.url !== "string" || typeof result.title !== "string" || !result.title.trim()) continue;
      let url: URL;
      try {
        url = new URL(result.url);
      } catch {
        continue;
      }
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) continue;
      if (!sources.has(url.href)) {
        sources.set(url.href, {
          url: url.href,
          ...(typeof result.date === "string" ? { date: result.date.slice(0, 64) } : {}),
          title: result.title.slice(0, 200),
          description: typeof result.description === "string" ? result.description.slice(0, 600) : "",
        });
      }
    }
  }
  return [...sources.values()];
}
