-- Users & profiles
create extension if not exists pgcrypto;
create extension if not exists postgis;

create table if not exists app_user (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null,
  created_at timestamptz default now()
);

create table if not exists profile (
  user_id uuid primary key references app_user(id) on delete cascade,
  display_name text,
  age_range text check (age_range in ('under13','13-15','16+')),
  locale text default 'en',
  pro_active boolean default false,
  streak_count int default 0,
  last_played_date date
);

create table if not exists subscription (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references app_user(id) on delete cascade,
  provider text check (provider in ('stripe','appstore','play')),
  status text check (status in ('active','trialing','canceled','past_due')),
  current_period_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists country (
  iso_a3 char(3) primary key,
  name text not null,
  continent text,
  capital text,
  languages text[],
  flag_svg_path text,
  outline_topojson text,
  bbox geometry,
  centroid geometry
);

create table if not exists daily_puzzle (
  date date not null,
  tz_bucket text not null,
  iso_a3 char(3) references country(iso_a3),
  seed text not null,
  primary key (date, tz_bucket)
);

create table if not exists attempt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references app_user(id) on delete cascade,
  date date not null,
  mode text check (mode in ('daily','practice','archive')),
  iso_guess char(3),
  correct boolean,
  guesses jsonb,
  score int default 0,
  created_at timestamptz default now()
);

create table if not exists badge (
  code text primary key,
  name text,
  criteria jsonb
);

create table if not exists user_badge (
  user_id uuid references app_user(id) on delete cascade,
  badge_code text references badge(code),
  awarded_at timestamptz default now(),
  primary key (user_id, badge_code)
);
