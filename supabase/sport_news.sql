-- Vexia Sports haberleri. Supabase > SQL Editor'a yapıştırıp "Run" deyin (bir kez).
create table if not exists public.sport_news (
  id            bigint generated always as identity primary key,
  lang          text not null check (lang in ('en', 'tr')),
  slug          text not null,
  title         text not null,
  summary       text not null,
  body          text not null,
  image         text,
  lg            text,
  league        text,
  source_name   text,
  source_url    text not null unique,
  published_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  unique (lang, slug)
);
create index if not exists sport_news_lang_date on public.sport_news (lang, published_at desc);
create index if not exists sport_news_lang_lg on public.sport_news (lang, lg, published_at desc);

-- Site herkese açık (publishable) anahtarla yalnızca okuyabilir; robot gizli anahtarla yazar.
alter table public.sport_news enable row level security;
drop policy if exists "sport_news public read" on public.sport_news;
create policy "sport_news public read" on public.sport_news for select using (true);
grant select on public.sport_news to anon, authenticated;
grant all on public.sport_news to service_role;
