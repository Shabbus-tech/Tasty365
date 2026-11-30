import { createClient } from "@supabase/supabase-js";
import { handleRevenueCatWebhook } from "@tasty365/api";

/**
 * RevenueCat → Supabase subscription sync. Server-only: uses the service-role key,
 * which must never be exposed to the browser (no NEXT_PUBLIC_ prefix).
 * Configure in RevenueCat: URL https://<site>/api/webhooks/revenuecat and
 * Authorization header "Bearer <REVENUECAT_WEBHOOK_SECRET>".
 */
export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    /* handled as malformed below */
  }
  const outcome = await handleRevenueCatWebhook({
    authorization: request.headers.get("authorization"),
    body,
    secret: url && serviceKey ? process.env.REVENUECAT_WEBHOOK_SECRET : undefined,
    applyEvent: async (event) => {
      const admin = createClient(url!, serviceKey!, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data, error } = await admin.rpc("apply_revenuecat_event", { event });
      return error ? { error: error.message } : { result: String(data) };
    },
  });
  return Response.json(outcome.body, { status: outcome.status });
}
