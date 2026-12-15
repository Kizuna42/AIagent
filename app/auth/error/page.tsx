import Link from "next/link";

export default function Page() {
  return <>
    <h1 className="text-2xl font-bold mb-4">認証できませんでした</h1>
    <p>リンクの有効期限を確認し、もう一度お試しください。</p>
    <Link className="text-primary underline" href="/auth/login">ログインに戻る</Link>
  </>;
}
