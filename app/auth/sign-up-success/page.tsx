import Link from "next/link";

export default function Page() {
  return <>
    <h1 className="text-2xl font-bold mb-4">メールを確認してください</h1>
    <p>登録したアドレスに届いた確認リンクを開いてからログインしてください。</p>
    <Link className="text-primary underline" href="/auth/login">ログインに戻る</Link>
  </>;
}
