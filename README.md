# AI Agent

公開資料の要点を読み、原文で確かめるための検索アプリです。トップのローカルデモは、アカウントやAPIキーなしで動きます。

![端末内の検索で公開資料の要点と番号付き出典を確認する画面](docs/demo.jpg)

## まず試す

Node.js 24とnpmを使います。

```sh
npm ci
npm run dev
```

[ローカルデモ](http://localhost:3000) を開き、「Core Web Vitals の良い値の目安は？」を選びます。指標ごとの要点と番号付きの出典が表示されます。番号を押すと、その説明の根拠を新しいタブで開けます。「収録資料」から発行元ごとに原文を読むこともできます。

| | ローカルデモ `/` | AIでWeb検索 `/protected` |
| --- | --- | --- |
| 対象 | W3C、web.dev、Next.jsの12資料 | Brave Searchで取得したWebページ |
| 回答 | 手書きの要点を一致度順に最大4件表示 | GPT-4o-miniが会話と検索結果をもとに生成 |
| 通信 | 質問は端末内で処理。原文リンクを開くと外部サイトへ移動 | 認証にSupabase、回答にOpenAI、検索にBraveを使用 |
| 利用条件 | 設定不要 | サーバー設定とログインが必要。外部サービスの料金が発生し得ます |

デモの索引は [lib/research.ts](lib/research.ts) にあります。質問の全角・半角や大小文字を正規化し、登録語、タイトルや要点の部分一致、発行元名を照合します。該当資料がなければ質問例を表示します。収録内容は自動更新されません。

## Web検索を有効にする場合

1. `.env.example` を `.env.local` にコピーし、SupabaseのURLと公開用anonキー、OpenAIとBraveのサーバー用APIキーを設定します。サーバー用キーには `NEXT_PUBLIC_` を付けないでください。
2. Supabase Authでメールとパスワードによる登録を有効にします。サイトのURLと、同じオリジンの `/auth/confirm?next=/protected`、`/auth/confirm?next=/auth/update-password` をリダイレクト先として設定します。[PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow) の確認リンクは、登録や再設定を始めたブラウザーで開きます。`token_hash` と `type` を使うメールテンプレートにも対応しています。
3. 開発サーバーを再起動します。本番では設定後に再ビルドします。トップの「AIでWeb検索」からログインしてください。

`POST /api/search/chat` はSupabaseで利用者を確認し、[AI SDK](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot) で回答をストリーミングします。Braveへの問い合わせと検索指示文は [Mastraのエージェント](src/mastra/agents/search-agent.ts) と共有しています。出典欄のリンクは検索ツールの取得結果から作ります。要約には誤りがあり得るため、重要な情報は原文を確認してください。

- 質問は500文字まで。最新9メッセージのテキストを送信します。過去の回答は各1,500文字までです。機密情報の入力は避けてください。
- リバースプロキシを置く場合は、ブラウザが送った `Host` ヘッダーを書き換えずにアプリへ渡してください。`Origin` のホスト（ポートを含む）と `Host` が異なる場合は送信を拒否します。`X-Forwarded-Host` は参照しません。
- リクエスト本文は64 KiBまで。外部検索は1回の質問で最大3件のクエリ、各10秒、回答処理全体で45秒までです。
- 連続送信は利用者ごとに60秒間で6回までです。この制限はプロセス単位です。複数インスタンスを運用する場合は共有の利用量制限や各サービスの予算も設定してください。

## 検証

```sh
npm run lint
npm run type-check
npm test
npm run build
npm start
```

自動テストはローカル索引、出典URL、リクエスト検証、連続送信、認証後の遷移先を検査します。外部サービスの実アカウントや課金APIは使いません。CIはmain向けのプルリクエストとmainへの反映時に各1ジョブを実行します。

## 資料

- [W3C WCAG 2.2 Understanding](https://www.w3.org/WAI/WCAG22/Understanding/) のフォーカス、操作対象の大きさ、コントラスト、リフロー
- [web.dev Web Vitals](https://web.dev/articles/vitals) のLCP、INP、CLS
- [Next.js App Router](https://nextjs.org/docs/app) のコンポーネント、ページ、ルートハンドラー、認証
- [Vane（旧Perplexica）](https://github.com/ItzCrazyKns/Vane) の検索対象の区別と出典をたどれる回答設計を参考にしました。

## ライセンス

MIT License
