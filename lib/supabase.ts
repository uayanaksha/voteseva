import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// ---- Public (browser) client ----------------------------------------------
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // In the v0 preview these aren’t set, so we only warn.
  if (typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.warn(
      "🔔 Supabase public env-vars are missing.\n" +
        "Public queries will be skipped in the preview. " +
        "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "to enable live data.",
    )
  }
}

// When the env-vars are not present we export `null` so calling code can branch.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null

// ---- Server-side helper ----------------------------------------------------
// We now fall back to a mock (no-op) client when env-vars are absent so that
// local/v0 previews don’t crash.  In production you’ll always provide the vars.
export const createServerClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (url && serviceKey) {
    // ✅ Normal production behaviour
    return createClient(url, serviceKey)
  }

  // ⚠️  Preview / dev without env-vars – return a stub that fulfils the API
  /* eslint-disable @typescript-eslint/no-explicit-any */
  /* eslint-disable @typescript-eslint/explicit-module-boundary-types */
  const mock = {
    from() {
      const chain = {
        select() {
          return chain
        },
        insert() {
          return Promise.resolve({ data: null, error: null })
        },
        update() {
          return Promise.resolve({ data: null, error: null })
        },
        eq() {
          return chain
        },
        in() {
          return chain
        },
        order() {
          return chain
        },
        single() {
          return Promise.resolve({ data: null, error: { code: "PGRST116" } })
        },
      }
      return chain
    },
  } as any
  console.warn(
    "🔔 Supabase server env-vars are missing. Using a mock client " +
      "so Server Actions still run in preview. " +
      "Add NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY for live data.",
  )
  return mock
}
