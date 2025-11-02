-- Public, read-only RPC to fetch today's daily puzzle by tz bucket
create or replace function public.get_daily(p_date date, p_tz_bucket text)
returns table(date date, tz_bucket text, iso_a3 char(3), seed text)
language sql
security definer
stable
as $$
  select d.date, d.tz_bucket, d.iso_a3, d.seed
  from daily_puzzle d
  where d.date = coalesce(p_date, current_date)
    and d.tz_bucket = p_tz_bucket
  limit 1;
$$;

revoke all on function public.get_daily(date, text) from public;
grant execute on function public.get_daily(date, text) to anon, authenticated;

-- Allow read-only select on daily_puzzle (no PII)
alter table daily_puzzle enable row level security;
drop policy if exists daily_read on daily_puzzle;
create policy daily_read on daily_puzzle
  for select using (true);
