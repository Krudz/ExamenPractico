import { createClient } from "@supabase/supabase-js";

import { getRequiredEnv } from "@/lib/env";

let supabaseAdmin;

export function createSupabaseAdminClient() {
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(
      getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
      getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }

  return supabaseAdmin;
}
