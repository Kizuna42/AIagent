import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { searchEnabled } from "@/lib/search-config";
import { ChatContainer } from "@/components/chat/chat-container";
import { LogoutButton } from "@/components/logout-button";
import Link from "next/link";

export default async function ProtectedPage() {
  if (!searchEnabled) redirect("/");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/auth/login");

  return (
    <main className="frame research max-w-3xl">
      <div className="mode">
        <Link href="/">← ローカルデモ</Link>
        <LogoutButton />
      </div>
      <h1>AIでWeb検索</h1>
      <p className="lead">質問と直近の会話をOpenAIに送り、Brave Searchで資料を探します。個人情報や機密情報は入力しないでください。</p>
      <ChatContainer />
    </main>
  );
}
