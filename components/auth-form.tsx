"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/lib/use-hydrated";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "./ui/input";

const labels = {
  login: "ログイン",
  "sign-up": "アカウントを作成",
  "forgot-password": "再設定メールを送信",
  "update-password": "新しいパスワードを保存",
};

export function AuthForm({ mode }: { mode: keyof typeof labels }) {
  const ready = useHydrated();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const signup = mode === "sign-up";
  const login = mode === "login";
  return (
    <>
      <h1 className="text-2xl font-bold mb-6">{labels[mode]}</h1>
      {sent ? <p role="status">登録済みのアドレスに再設定用のリンクをお送りします。メールをご確認ください。</p> : (
        <form method="post" onSubmit={async event => {
          event.preventDefault();
          if (!ready || busy) return;
          const data = new FormData(event.currentTarget);
          const email = String(data.get("email") ?? "").trim();
          const password = String(data.get("password") ?? "");
          if (signup && password !== data.get("repeat")) return setError("パスワードが一致しません。");
          setBusy(true);
          setError("");
          try {
            const { auth } = createClient();
            const origin = window.location.origin;
            if (mode === "forgot-password") {
              const { error } = await auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/confirm?next=/auth/update-password" });
              if (error) throw error;
              setSent(true);
              return;
            }
            const { error } = login ? await auth.signInWithPassword({ email, password })
              : signup ? await auth.signUp({ email, password, options: { emailRedirectTo: origin + "/auth/confirm?next=/protected" } })
              : await auth.updateUser({ password });
            if (error) throw error;
            router.replace(signup ? "/auth/sign-up-success" : "/protected");
            router.refresh();
          } catch {
            setError(login ? "ログインできませんでした。メールアドレスとパスワードを確認してください。" : "処理できませんでした。入力内容やリンクの有効期限を確認してください。");
          } finally {
            setBusy(false);
          }
        }}>
          <noscript>この手続きにはJavaScriptが必要です。有効にしてから再読み込みしてください。</noscript>
          <fieldset disabled={!ready || busy} className="space-y-5">
            {mode !== "update-password" && <label className="grid gap-2">メールアドレス<Input type="email" name="email" autoComplete="email" required /></label>}
            {mode !== "forgot-password" && <label className="grid gap-2">パスワード<Input type="password" name="password" autoComplete={login ? "current-password" : "new-password"} required /></label>}
            {signup && <label className="grid gap-2">パスワード（確認）<Input type="password" name="repeat" autoComplete="new-password" required /></label>}
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <button className="submit w-full" type="submit">{busy ? "処理中…" : labels[mode]}</button>
          </fieldset>
        </form>
      )}
      <div className="grid gap-3 mt-6 text-primary underline">
        {login ? <>
          <Link href="/auth/sign-up">アカウントを作成</Link>
          <Link href="/auth/forgot-password">パスワードを忘れた場合</Link>
        </> : <Link href="/auth/login">ログインに戻る</Link>}
      </div>
    </>
  );
}
