import assert from "node:assert/strict";
import { test } from "node:test";
import type { UIMessageChunk } from "ai";
import { reportDeadline } from "./search-stream.ts";

async function endWith(chunk: UIMessageChunk, expired: boolean) {
  const timer = new AbortController();
  if (expired) timer.abort();
  const output: UIMessageChunk[] = [];
  const input = new ReadableStream<UIMessageChunk>({
    start(controller) {
      controller.enqueue({ type: "start" });
      controller.enqueue(chunk);
      controller.close();
    },
  });
  await input.pipeThrough(reportDeadline(timer.signal)).pipeTo(new WritableStream({
    write(value) { output.push(value); },
  }));
  return output;
}

test("サーバーの期限超過だけをエラーにし、利用者の停止と正常完了は保つ", async () => {
  const start = { type: "start" };
  assert.deepEqual(await endWith({ type: "abort" }, true), [start, { type: "error", errorText: "timeout" }]);
  assert.deepEqual(await endWith({ type: "abort" }, false), [start, { type: "abort" }]);
  assert.deepEqual(await endWith({ type: "finish" }, true), [start, { type: "finish" }]);
});
