alter table app_user enable row level security;
alter table profile enable row level security;
alter table subscription enable row level security;
alter table attempt enable row level security;
alter table user_badge enable row level security;

-- app_user row is tied to auth uid via auth_user_id
create policy insert_app_user on app_user for insert with check (true);
create policy select_app_user on app_user for select using (auth_user_id = auth.uid());

create policy upsert_profile on profile for all using (
  exists (select 1 from app_user u where u.id = profile.user_id and u.auth_user_id = auth.uid())
) with check (
  exists (select 1 from app_user u where u.id = profile.user_id and u.auth_user_id = auth.uid())
);

create policy attempts_own_ins on attempt for insert
  with check (exists (select 1 from app_user u where u.id = attempt.user_id and u.auth_user_id = auth.uid()));
create policy attempts_own_sel on attempt for select
  using (exists (select 1 from app_user u where u.id = attempt.user_id and u.auth_user_id = auth.uid()));

create policy subs_sel on subscription for select
  using (exists (select 1 from app_user u where u.id = subscription.user_id and u.auth_user_id = auth.uid()));
