import type { Source } from "./sources.ts";

export const examples = [
  "Core Web Vitals の良い値の目安は？",
  "スマホのボタンはどのくらいの大きさが必要？",
  "Next.js で認証を確認する場所は？",
  "キーボード操作でフォーカスを見やすくするには？",
];

interface Document extends Source {
  publisher: string;
  terms: string[];
}

const wcag = "https://www.w3.org/WAI/WCAG22/Understanding/";
const next = "https://nextjs.org/docs/app/";

// Original summaries of the linked documents. Queries never leave the browser.
export const documents: Document[] = [
  {
    publisher: "web.dev", title: "Core Web Vitals の評価方法", url: "https://web.dev/articles/vitals",
    terms: ["core web vitals", "ウェブバイタル", "コアウェブバイタル", "指標", "パフォーマンス", "評価", "速度"],
    description: "読み込みの速さ、操作への反応、表示の安定性を測ります。モバイルとデスクトップを分け、ページ表示の75パーセンタイルで3指標すべてが基準を満たすかを確認します。",
  },
  {
    publisher: "web.dev", title: "LCP と読み込み速度", url: "https://web.dev/articles/lcp",
    terms: ["lcp", "largest contentful paint", "読み込み", "表示速度", "core web vitals", "パフォーマンス"],
    description: "LCPは画面内で最も大きな画像やテキストのまとまりが表示されるまでの時間です。良好とされる目安は、読み込み開始から2.5秒以内です。",
  },
  {
    publisher: "web.dev", title: "INP と操作への応答", url: "https://web.dev/articles/inp",
    terms: ["inp", "interaction to next paint", "応答", "反応", "遅延", "core web vitals", "パフォーマンス"],
    description: "INPはクリックやタップ、キー入力から次の描画までの遅延を評価します。ページを開いている間の操作を対象にし、良好とされる目安は200ミリ秒以下です。",
  },
  {
    publisher: "web.dev", title: "CLS とレイアウトのずれ", url: "https://web.dev/articles/cls",
    terms: ["cls", "cumulative layout shift", "ずれ", "安定性", "レイアウトシフト", "core web vitals", "パフォーマンス"],
    description: "CLSは予期せず画面の要素が移動したときの影響を表します。移動の大きさと範囲から求める単位のない値で、良好とされる目安は0.1以下です。",
  },
  {
    publisher: "W3C", title: "操作対象の最小サイズ", url: wcag + "target-size-minimum.html",
    terms: ["ボタン", "タップ", "ターゲット", "大きさ", "サイズ", "スマホ", "操作対象", "アクセシビリティ", "wcag"],
    description: "WCAG 2.2の達成基準2.5.8では、ポインターで操作する領域に原則24 × 24 CSSピクセル以上を求めます。隣の操作対象との間隔を確保できる場合や文中のリンクなどには例外があります。",
  },
  {
    publisher: "W3C", title: "キーボードフォーカスの可視化", url: wcag + "focus-visible.html",
    terms: ["キーボード", "フォーカス", "focus", "tab", "輪郭", "アクセシビリティ", "wcag"],
    description: "キーボードで移動したとき、操作対象がどれか分かる表示を用意します。例えば輪郭線を付け、フォーカスがそこにある間は時間の経過で消えないようにします。",
  },
  {
    publisher: "W3C", title: "文字と背景のコントラスト", url: wcag + "contrast-minimum.html",
    terms: ["コントラスト", "配色", "文字", "色覚", "contrast", "アクセシビリティ", "wcag"],
    description: "通常の文字と背景には原則4.5対1以上、大きな文字には3対1以上のコントラスト比が必要です。非アクティブな操作部品やロゴなど、例外に当たるかも確認します。",
  },
  {
    publisher: "W3C", title: "狭い画面での折り返し", url: wcag + "reflow.html",
    terms: ["横スクロール", "スマホ", "レスポンシブ", "折り返し", "画面幅", "モバイル", "リフロー", "アクセシビリティ", "wcag"],
    description: "縦に読むページでは、幅320 CSSピクセル相当でも情報や機能を失わず、横にもスクロールせずに読める配置を目指します。表や地図など二方向の配置が不可欠な部分には例外があります。",
  },
  {
    publisher: "Next.js", title: "サーバーとクライアントの役割", url: next + "getting-started/server-and-client-components",
    terms: ["コンポーネント", "クライアント", "サーバー", "use client", "react", "server component", "client component", "イベント"],
    description: "App Routerではページとレイアウトは標準でサーバー側のコンポーネントです。状態やクリック処理、ブラウザーAPIを使う部分に絞ってクライアント側の境界を設けます。",
  },
  {
    publisher: "Next.js", title: "APIのルートハンドラー", url: next + "getting-started/route-handlers",
    terms: ["ルートハンドラー", "route handler", "api", "エンドポイント", "http", "route.ts"],
    description: "app配下のroute.tsでGETやPOSTなどの関数を公開し、Web標準のRequestとResponseで処理します。同じ階層にpage.tsxとroute.tsを同時に置くことはできません。",
  },
  {
    publisher: "Next.js", title: "認証とアクセス制御", url: next + "guides/authentication",
    terms: ["認証", "ログイン", "セッション", "権限", "認可", "proxy", "auth", "保護"],
    description: "Proxyは早い段階での振り分けに使えます。データを読み書きする直前にも権限を確認し、ルートハンドラーやサーバーアクションは外部から直接呼ばれる前提で保護します。",
  },
  {
    publisher: "Next.js", title: "ページと共通レイアウト", url: next + "getting-started/layouts-and-pages",
    terms: ["レイアウト", "ページ", "app router", "page.tsx", "layout.tsx", "ルーティング"],
    description: "フォルダーでURLの階層を作り、page.tsxで各ページを公開します。複数ページで使うナビゲーションなどは、共通の親フォルダーのlayout.tsxに置けます。",
  },
];

const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");

export function searchIndex(query: string) {
  const text = normalize(query);
  if (!text) return [];
  // Keep ASCII words separate, including when next to Japanese text.
  const words = " " + query.normalize("NFKC").toLowerCase().replace(/[^a-z0-9.]+/g, " ") + " ";
  return documents.map(doc => {
    const matches = doc.terms.filter(term => /^[a-z]/.test(term)
      ? words.includes(" " + term + " ") || words.includes(" " + term + ". ")
      : text.includes(normalize(term)));
    const direct = text.length >= 2 && normalize(doc.title + doc.description).includes(text);
    const score = matches.length * 3 + Number(text === normalize(doc.publisher)) + Number(direct) * 2;
    return { doc, score };
  }).filter(hit => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map(hit => hit.doc);
}
