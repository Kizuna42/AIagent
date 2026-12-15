import { authEnabled } from "@/lib/search-config";
import { redirect } from "next/navigation";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  if (!authEnabled) redirect("/");
  return (
    <main className="frame my-12 max-w-md">
      <Link href="/" className="text-primary text-sm">← ローカルデモ</Link>
      <div className="mt-6">{children}</div>
    </main>
  );
}
