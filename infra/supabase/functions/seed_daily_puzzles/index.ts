// deno run --allow-net --allow-env index.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL")!;
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(url, key);

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h >>> 0;
}

const TZ_BUCKETS = [
  "UTC-12..UTC-06",
  "UTC-06..UTC+00",
  "UTC+00..UTC+06",
  "UTC+06..UTC+12",
];

export async function serve(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const date = url.searchParams.get("date") || new Date().toISOString().slice(0,10);
  const { data: countries } = await supabase.from("country").select("iso_a3").order("iso_a3");

  for (const bucket of TZ_BUCKETS) {
    const seed = `WEA|${date}|${bucket}`;
    const idx = hash(seed) % (countries?.length || 1);
    const iso_a3 = countries?.[idx]?.iso_a3 ?? "USA";
    await supabase.from("daily_puzzle").upsert({ date, tz_bucket: bucket, seed, iso_a3 });
  }

  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } });
}

Deno.serve(serve);
