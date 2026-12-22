import { test } from "node:test";
import assert from "node:assert/strict";
import { readMessages, isConfigured, limitRequests } from "./search-request.ts";

const payload = { role: "user", parts: [{ type: "text", text: "資料の概要" }] };
function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://app.example/api/search/chat", { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
}

test("検索設定の空欄とサンプル値を未設定として扱う", () => {
  assert.equal(isConfigured("  ", "value"), false);
  assert.equal(isConfigured("your-openai-api-key"), false);
  assert.equal(isConfigured("value", undefined), false);
});

test("検索に渡すのはテキストだけで最後は質問に限定する", async () => {
  assert.deepEqual(await readMessages(request({ messages: [payload] })), [{ role: "user", content: "資料の概要" }]);
  for (const item of [{ ...payload, role: "system" }, { ...payload, role: "assistant" }, { role: "user", parts: [{ type: "file" }] }, { role: "user", parts: [{ type: "text", text: "  " }] }]) {
    assert.equal((await readMessages(request({ messages: [item] })) as Response).status, 400);
  }
});

test("送信元、形式、実際の受信サイズ、履歴数を検証する", async () => {
  assert.equal((await readMessages(request({}, { host: "app.example", origin: "https://elsewhere.example" })) as Response).status, 403);
  assert.equal((await readMessages(request({}, { "Content-Type": "text/plain" })) as Response).status, 415);
  assert.equal((await readMessages(request({ text: "あ".repeat(30000) })) as Response).status, 413);
  assert.equal((await readMessages(request({ messages: Array(12).fill(payload) })) as Response).status, 400);
});

test("送信元は受信URLではなくHostヘッダーと照合する", async () => {
  const send = (origin: string) => readMessages(new Request("http://localhost:3000/api/search/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", host: "search.example.com", origin },
    body: JSON.stringify({ messages: [payload] }),
  }));
  assert.deepEqual(await send("https://search.example.com"), [{ role: "user", content: "資料の概要" }]);
  for (const origin of ["https://elsewhere.example", "http://localhost:3000", "null"]) {
    assert.equal((await send(origin) as Response).status, 403);
  }
});

test("同一利用者の連続送信を制限し、時間経過で解除する", () => {
  const accept = limitRequests(2, 60000);
  assert.ok(accept("one", 0));
  assert.ok(accept("one", 1));
  assert.equal(accept("one", 2), false);
  assert.ok(accept("two", 2));
  assert.ok(accept("one", 60001));
});

test("空のリクエストと壊れたJSON、上限超過を400で返す", async () => {
  for (const body of [null, "{", JSON.stringify({ messages: [{ role: "user", parts: [{ type: "text", text: "x".repeat(501) }] }] })]) {
    const req = new Request("https://app.example/api/search/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body });
    assert.equal((await readMessages(req) as Response).status, 400);
  }
});

test("クライアントの補助情報を捨て、テキストの会話だけを引き継ぐ", async () => {
  const messages = [payload, { ...payload, role: "assistant", metadata: { note: "ignored" } }, payload];
  assert.deepEqual(await readMessages(request({ messages })), [
    { role: "user", content: "資料の概要" },
    { role: "assistant", content: "資料の概要" },
    { role: "user", content: "資料の概要" },
  ]);
});

test("履歴の回答は1,500文字まで、次の1文字は受け付けない", async () => {
  const history = (n: number) => ({
    messages: [payload, { role: "assistant", parts: [{ type: "text", text: "記".repeat(n) }] }, payload],
  });
  assert.ok(Array.isArray(await readMessages(request(history(1500)))));
  assert.equal((await readMessages(request(history(1501))) as Response).status, 400);
});
