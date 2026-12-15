import type { UIMessageChunk } from "ai";

// The server's time budget and the user's Stop action have different UI states.
export function reportDeadline(deadline: AbortSignal) {
  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    transform(chunk, controller) {
      if (chunk.type === "abort" && deadline.aborted) {
        controller.enqueue({ type: "error", errorText: "timeout" });
        return;
      }
      controller.enqueue(chunk);
    },
  });
}
