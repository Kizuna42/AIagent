import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { authEnabled } from "@/lib/search-config";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

const otpType = z.enum(["signup", "invite", "magiclink", "recovery", "email_change", "email"]);

export async function GET(request: Request) {
  if (!authEnabled) redirect("/");
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) redirect("/auth/error");
    redirect(getSafeRedirectPath(searchParams.get("next"), "/protected"));
  }

  const token_hash = searchParams.get("token_hash");
  const type = otpType.safeParse(searchParams.get("type"));
  if (!token_hash || !type.success) redirect("/auth/error");

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: type.data, token_hash });
  if (error) redirect("/auth/error");
  const fallback = type.data === "recovery" ? "/auth/update-password" : "/protected";
  redirect(getSafeRedirectPath(searchParams.get("next"), fallback));
}
