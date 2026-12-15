import assert from "node:assert/strict";
import { test } from "node:test";
import { searchIndex, documents, examples } from "./research.ts";
import { extractSources } from "./sources.ts";

test("質問例は実在する索引の資料を返し、原文へのリンクが重複しない", () => {
  for (const question of examples) {
    const hits = searchIndex(question);
    assert.ok(hits.length > 0);
    for (const hit of hits) assert.ok(documents.includes(hit));
  }
  assert.equal(new Set(documents.map(item => item.url)).size, documents.length);
});

test("日本語の部分一致と全角英字を扱い、無関係な質問で回答を作らない", () => {
  assert.ok(searchIndex("ＬＣＰの目安")[0].url.endsWith("/lcp"));
  assert.ok(searchIndex("フォーカスを見やすくしたい")[0].url.includes("focus-visible"));
  assert.equal(searchIndex("世界の天気予報").length, 0);
  assert.equal(searchIndex("   ").length, 0);
});

test("出典はツール出力中のWebリンクだけを重複なく使う", () => {
  const link = { title: "記事", url: "https://example.org/post", description: "要点" };
  const output = { results: [link, link, { ...link, url: "data:,abc" }, { ...link, url: "https://user@example.org" }, null] };
  assert.deepEqual(extractSources([output]), [link]);
  assert.deepEqual(extractSources([{ results: {} }, undefined]), []);
});

test("発行元だけで関連の薄い資料を混ぜない", () => {
  assert.deepEqual(searchIndex("Next.js で認証を確認する場所は？").map(d => d.title), ["認証とアクセス制御"]);
  assert.equal(searchIndex("Next.js").length, 4);
  assert.equal(searchIndex("Next.jsで天気を調べる").length, 0);
  assert.equal(searchIndex("Core Web Vitals").length, 4);
});

test("英単語の途中は短い登録語に一致せず日本語に接するAPIは拾う", () => {
  assert.deepEqual(searchIndex("capital"), []);
  assert.deepEqual(searchIndex("table"), []);
  assert.ok(searchIndex("APIの処理").some(d => d.title.includes("API")));
});

test("出典URLを正規化しても最初の資料の日付を保つ", () => {
  const first = { title: "資料", url: "https://example.org", date: "2026-04-01" };
  const duplicate = { ...first, url: first.url + "/", date: "2026-02-01" };
  assert.deepEqual(extractSources([{ results: [{ ...first, url: "not a url" }, first, duplicate] }]),
    [{ ...first, url: first.url + "/", description: "" }]);
});
