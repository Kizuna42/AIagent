"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, CornerDownLeft, Search, X } from "lucide-react";
import { documents, examples, searchIndex } from "@/lib/research";
import { SourceList } from "./source-list";

const publishers = [...new Set(documents.map(doc => doc.publisher))];

function Index() {
  return (
    <aside>
      <h2>収録資料 <span>{documents.length}件</span></h2>
      {publishers.map(name => {
        const group = documents.filter(doc => doc.publisher === name);
        return (
          <details key={name}>
            <summary>{name}<span>{group.length}件</span><ChevronDown aria-hidden="true" size={16} /></summary>
            <SourceList sources={group} />
          </details>
        );
      })}
    </aside>
  );
}

export function Research({ webEnabled }: { webEnabled: boolean }) {
  const [draft, setDraft] = useState("");
  const [question, setQuestion] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const hits = searchIndex(question);

  function submit(value: string) {
    if (!value.trim()) return;
    setDraft(value.trim());
    setQuestion(value.trim());
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <main className="frame research">
      <div className="mode">
        <span>ローカルデモ</span>
        {webEnabled && <Link href="/protected" prefetch={false}>AIでWeb検索 <ArrowRight size={15} /></Link>}
      </div>
      <h1>Web開発の資料を検索</h1>
      <p className="lead">この端末で収録資料の要点を検索します。Web検索やAI生成は行いません。</p>
      <form className="searchbox" role="search" onSubmit={event => { event.preventDefault(); submit(draft); }}>
        <Search size={23} aria-hidden="true" />
        <input ref={input} aria-label="収録資料を検索" placeholder="質問やキーワードを入力" maxLength={500}
          value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
          }} />
        {(draft || question) && (
          <button type="button" aria-label="検索をクリア" className="clear"
            onClick={() => { setQuestion(""); setDraft(""); input.current?.focus(); }}><X size={18} /></button>
        )}
        <button disabled={!draft.trim()} type="submit" className="submit">検索<CornerDownLeft aria-hidden="true" size={17} /></button>
      </form>
      <p className="sr-only" role="status">{question && `${question} の検索結果は${hits.length}件です`}</p>
      <div className="research-grid">
        <section>
          {question && (
            <div className="findings">
              <h2 tabIndex={-1} ref={heading}>{hits.length ? "資料の要点" : "一致する資料がありません"}</h2>
              <p className="query">「{question}」</p>
              {hits.length === 0 && <p>短いキーワードに変えるか、次の質問を試してください。</p>}
              {hits.map((doc, index) => (
                <article key={doc.url}>
                  <h3>{doc.title}</h3>
                  <p>{doc.description} <a className="cite" href={doc.url} target="_blank" rel="noopener noreferrer"
                    aria-label={`出典${index + 1} ${doc.publisher}の原文を新しいタブで開く`}>[{index + 1}]<ArrowUpRight size={13} /></a></p>
                </article>
              ))}
            </div>
          )}
          {hits.length === 0 && (
            <>
              <h2>質問例</h2>
              <ul className="suggestions">
                {examples.map(example => (
                  <li key={example}><button type="button" onClick={() => submit(example)}>
                    {example}<ArrowRight aria-hidden="true" size={18} />
                  </button></li>
                ))}
              </ul>
            </>
          )}
        </section>
        {hits.length ? (
          <aside>
            <h2>出典 <span>{hits.length}件</span></h2>
            <SourceList sources={hits} />
          </aside>
        ) : <Index />}
      </div>
    </main>
  );
}
