import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const fallbackUrl = "https://ysisqvhtnwjcaklmjxrp.supabase.co";
const fallbackPublishableKey = "sb_publishable_GD9Pi6ZgnDJIyyZKk_gllg_4Df1EN9p";

function projectUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackUrl;
}

function publishableKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || fallbackPublishableKey
  );
}

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(projectUrl(), publishableKey(), {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components cannot always write cookies. Route handlers can.
        }
      },
    },
  });
}

/** Public reads do not inherit visitor cookies or an administrator session. */
export function createPublicSupabaseClient() {
  return createClient(projectUrl(), publishableKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          signal: init?.signal ?? AbortSignal.timeout(8000),
        }),
    },
  });
}

export function createAdminSupabaseClient() {
  const secret =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    throw new Error("SUPABASE_SECRET_KEY lama dejin.");
  }

  return createClient(projectUrl(), secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
