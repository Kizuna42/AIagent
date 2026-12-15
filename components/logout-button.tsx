"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const [error, setError] = useState(false);
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) return setError(true);
    router.push("/auth/login");
  };

  return <Button onClick={logout}>{error ? "ログアウトを再試行" : "ログアウト"}</Button>;
}
