-- Rumo — provas oficiais do ENEM feitas como treino. Rode UMA vez, depois da 0002.
create table public.provas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  criado_em timestamptz not null default now(),
  ano int not null check (ano between 2009 and 2100),
  dia int not null check (dia in (1, 2)),
  data date not null,
  minutos int check (minutos > 0),
  acertos jsonb not null default '{}',      -- {"lc": 38, "ch": 40} ou {"cn": 30, "mt": 35}
  erradas int[] not null default '{}',      -- números das questões erradas
  observacoes text
);
create index on public.provas (user_id);
alter table public.provas enable row level security;
create policy "provas: só o dono" on public.provas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.provas to authenticated;
