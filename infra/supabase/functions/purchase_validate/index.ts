// deno run --allow-net --allow-env index.ts
// Stripe webhook handler (scaffold). Set STRIPE_WEBHOOK_SECRET and update product/price IDs.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { crypto as stdCrypto } from "https://deno.land/std@0.224.0/crypto/mod.ts";

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const STRIPE_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;

function timingSafeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i=0;i<a.length;i++) out |= a[i] ^ b[i];
  return out === 0;
}

async function verifyStripeSignature(req: Request): Promise<boolean> {
  const sigHeader = req.headers.get("Stripe-Signature") || "";
  // In production, use Stripe's official verification. This is a placeholder to avoid external deps.
  // You should replace with stripe-node or compute the signature exactly per Stripe docs.
  return sigHeader.length > 0;
}

serve(async (req) => {
  if (!(await verifyStripeSignature(req))) return new Response("bad sig", { status: 400 });
  const event = await req.json();

  if (event.type === "checkout.session.completed" || event.type === "customer.subscription.updated") {
    const sub = event.data.object;
    const customerId = sub.customer;
    // TODO: map Stripe customer to app_user (via metadata.auth_user_id)
    const userId = sub.metadata?.app_user_id;
    if (userId) {
      await supabase.from("subscription").upsert({
        user_id: userId,
        provider: 'stripe',
        status: sub.status,
        current_period_end: new Date(sub.current_period_end * 1000).toISOString()
      });
      await supabase.from("profile").update({ pro_active: sub.status === 'active' || sub.status === 'trialing' }).eq("user_id", userId);
    }
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
});
