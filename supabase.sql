-- Prumo: cole tudo isto no Supabase em SQL Editor > New query e clique em Run.
-- Pode rodar de novo sem problema.

-- 1. Dados de cada pessoa (um documento por área: rotina, saude, fin...)
create table if not exists public.prumo_docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  k text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, k)
);
alter table public.prumo_docs enable row level security;
drop policy if exists "prumo_docs_dono" on public.prumo_docs;
create policy "prumo_docs_dono" on public.prumo_docs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- sincronização instantânea entre celular e computador
do $$ begin
  alter publication supabase_realtime add table public.prumo_docs;
exception when duplicate_object then null; end $$;

-- 2. Aparelhos que recebem notificações
create table if not exists public.prumo_push (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sub jsonb not null,
  dev text,
  updated_at timestamptz not null default now()
);
alter table public.prumo_push enable row level security;
drop policy if exists "prumo_push_dono" on public.prumo_push;
create policy "prumo_push_dono" on public.prumo_push for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 3. Uso só do servidor (sem acesso pelo app)
create table if not exists public.prumo_notif_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.prumo_notif_log enable row level security;

create table if not exists public.prumo_server (k text primary key, v text not null);
alter table public.prumo_server enable row level security;
insert into public.prumo_server (k, v)
  values ('cron_secret', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (k) do nothing;

-- 4. Agendador: chama o site a cada minuto para enviar os avisos
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule(
  'prumo-tick',
  '* * * * *',
  $$ select net.http_post(
       url := 'https://prumo-xi-one.vercel.app/api/tick',
       headers := jsonb_build_object('Content-Type', 'application/json',
                  'x-cron-secret', (select v from public.prumo_server where k = 'cron_secret')),
       body := '{}'::jsonb,
       timeout_milliseconds := 25000
     ) $$
);

-- 5. Permissões (projetos novos do Supabase vêm sem elas)
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.prumo_docs, public.prumo_push to authenticated;
grant all on public.prumo_docs, public.prumo_push, public.prumo_notif_log, public.prumo_server to service_role;
