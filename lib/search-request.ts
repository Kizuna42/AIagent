import { z } from "zod";

const message = z.object({
  role: z.enum(["user", "assistant"]),
  parts: z.tuple([z.object({ type: z.literal("text"), text: z.string().trim().min(1).max(1500) })]),
});
const schema = z.object({ messages: z.array(message).min(1).max(9) });
const maxBytes = 64 * 1024;

export function isConfigured(...values: (string | undefined)[]) {
  return values.every(value => !!value?.trim() && !value.trim().startsWith("your-"));
}

export async function readMessages(req: Request) {
  const fail = (status: number) => Response.json({ error: "リクエストを確認してください。" }, { status });
  const origin = req.headers.get("origin");
  // next start builds req.url from its own hostname, so compare with the Host header instead.
  if (origin && URL.parse(origin)?.host !== req.headers.get("host")) return fail(403);
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return fail(415);
  if (Number(req.headers.get("content-length")) > maxBytes) return fail(413);
  const reader = req.body?.getReader();
  if (!reader) return fail(400);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let raw = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return fail(413);
      }
      raw += decoder.decode(value, { stream: true });
    }
    const parsed = schema.safeParse(JSON.parse(raw + decoder.decode()));
    if (!parsed.success) return fail(400);
    const messages = parsed.data.messages.map(({ role, parts }) => ({ role, content: parts[0].text }));
    const last = messages.at(-1);
    if (last?.role !== "user" || messages.some(m => m.role === "user" && m.content.length > 500)) return fail(400);
    return messages;
  } catch {
    return fail(400);
  } finally {
    reader.releaseLock();
  }
}

// Per-process burst control. A shared deployment still needs a central quota.
export function limitRequests(max: number, interval: number) {
  const windows = new Map<string, { until: number; count: number }>();
  return (id: string, now = Date.now()) => {
    for (const [key, window] of windows) {
      if (window.until > now) break;
      windows.delete(key);
    }
    const window = windows.get(id) ?? { until: now + interval, count: 0 };
    if (window.count >= max) return false;
    window.count += 1;
    windows.set(id, window);
    return true;
  };
}
