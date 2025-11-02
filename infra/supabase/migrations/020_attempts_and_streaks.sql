-- Attempt recording with streak logic (one daily play per date)
create or replace function public.record_attempt(
  p_user_id uuid,
  p_mode text,
  p_date date,
  p_iso_guess char(3),
  p_correct boolean,
  p_guesses jsonb,
  p_score int
) returns table(id uuid, correct boolean, score int, streak int)
language plpgsql
security definer
as $$
declare
  v_profile profile;
  v_streak int;
  v_exists boolean;
  v_id uuid;
begin
  if p_mode not in ('daily','practice','archive') then
    raise exception 'invalid mode';
  end if;

  -- uniqueness for daily
  if p_mode = 'daily' then
    select exists(select 1 from attempt where user_id = p_user_id and date = p_date and mode='daily') into v_exists;
    if v_exists then
      raise exception 'already played daily for %', p_date;
    end if;
  end if;

  insert into attempt(user_id, date, mode, iso_guess, correct, guesses, score)
  values (p_user_id, p_date, p_mode, p_iso_guess, p_correct, p_guesses, p_score)
  returning attempt.id into v_id;

  -- streak logic only for daily
  if p_mode = 'daily' then
    select * into v_profile from profile where user_id = p_user_id for update;
    if v_profile.user_id is null then
      insert into profile(user_id, streak_count, last_played_date) values (p_user_id, case when p_correct then 1 else 0 end, p_date);
      v_streak := case when p_correct then 1 else 0 end;
    else
      if v_profile.last_played_date = p_date - 1 and p_correct then
        v_streak := v_profile.streak_count + 1;
      elsif p_correct then
        v_streak := 1;
      else
        v_streak := 0;
      end if;
      update profile
        set streak_count = v_streak,
            last_played_date = p_date
      where user_id = p_user_id;
    end if;
  else
    v_streak := (select streak_count from profile where user_id = p_user_id);
  end if;

  return query select v_id, p_correct, p_score, coalesce(v_streak,0);
end;
$$;

revoke all on function public.record_attempt(uuid, text, date, char, boolean, jsonb, int) from public;
grant execute on function public.record_attempt(uuid, text, date, char, boolean, jsonb, int) to authenticated;

-- Helper RPC to upsert app_user by auth uid (call once on login)
create or replace function public.ensure_app_user()
returns uuid
language plpgsql
security definer
as $$
declare
  v_id uuid;
begin
  select id into v_id from app_user where auth_user_id = auth.uid();
  if v_id is null then
    insert into app_user(auth_user_id) values (auth.uid()) returning id into v_id;
  end if;
  return v_id;
end; 
$$;

grant execute on function public.ensure_app_user() to authenticated;
