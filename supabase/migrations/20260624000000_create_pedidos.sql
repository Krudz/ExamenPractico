create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stripe_session_id text not null unique,
  estado text not null default 'pendiente',
  importe integer not null check (importe >= 0),
  created_at timestamptz not null default now()
);

alter table public.pedidos enable row level security;

drop policy if exists "usuarios leen sus pedidos" on public.pedidos;

create policy "usuarios leen sus pedidos"
on public.pedidos
for select
to authenticated
using (auth.uid() = user_id);

grant select on public.pedidos to authenticated;
grant select, insert, update, delete on public.pedidos to service_role;

create index if not exists pedidos_user_created_at_idx
on public.pedidos (user_id, created_at desc);
