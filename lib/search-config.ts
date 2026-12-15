import { isConfigured } from "./search-request";

export const authEnabled = isConfigured(
  process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
export const searchEnabled = authEnabled && isConfigured(
  process.env.OPENAI_API_KEY, process.env.BRAVE_SEARCH_API_KEY,
);
