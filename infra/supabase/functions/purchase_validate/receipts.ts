// deno run --allow-net --allow-env receipts.ts
// Receipt validation stub for App Store / Play (server-side).
// Replace with platform SDK calls (App Store Server API / Google Play Developer API).
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

serve(async (req) => {
  if (req.method !== 'POST') return new Response('method', { status: 405 });
  const body = await req.json();
  const { provider, user_id, payload } = body;
  // TODO: call Apple / Google endpoints to verify; for now accept and set pro_active
  await supabase.from("subscription").upsert({
    user_id, provider, status: 'active', current_period_end: new Date(Date.now() + 28*86400e3).toISOString()
  });
  await supabase.from("profile").update({ pro_active: true }).eq("user_id", user_id);
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
});
