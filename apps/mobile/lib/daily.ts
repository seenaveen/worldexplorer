import { supabase } from './supabase';

export function deriveBucket(tz: string): string {
  // simple client-side bucket; mirror the server's bucket labels
  try {
    const now = new Date();
    const offsetMin = -now.getTimezoneOffset();
    const offsetHr = Math.round(offsetMin / 60);
    if (offsetHr < -6) return 'UTC-12..UTC-06';
    if (offsetHr < 0) return 'UTC-06..UTC+00';
    if (offsetHr < 6) return 'UTC+00..UTC+06';
    return 'UTC+06..UTC+12';
  } catch {
    return 'UTC+00..UTC+06';
  }
}

export async function fetchDaily(dateISO?: string) {
  const date = dateISO || new Date().toISOString().slice(0, 10);
  const bucket = deriveBucket(Intl.DateTimeFormat().resolvedOptions().timeZone);
  // RPC call; requires Supabase URL & anon key configured
  try {
    const { data, error } = await supabase.rpc('get_daily', { p_date: date, p_tz_bucket: bucket });
    if (error) throw error;
    if (data && data.length > 0) {
      const row = data[0] as any;
      return { iso: row.iso_a3 as string, seed: row.seed as string };
    }
  } catch (e) {
    // fall back to local seed
    console.warn('fetchDaily fallback:', (e as any)?.message);
  }
  // Demo fallback matches previous seededPick
  const pool = ['USA','FRA','BRA','EGY','JPN','AUS'];
  const s = `${date}|${bucket}|WEA`;
  let h = 0; for (let i=0;i<s.length;i++) h = (h*31 + s.charCodeAt(i))>>>0;
  const idx = h % pool.length;
  return { iso: pool[idx], seed: s };
}
