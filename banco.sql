-- Tabela do Z01 Planos. Cada conta só enxerga e altera os próprios planos.
begin;

create table public.z01_planos (
  user_id uuid not null default auth.uid(),
  id text not null,
  mudou bigint not null,
  dados jsonb not null,
  primary key (user_id, id)
);

alter table public.z01_planos enable row level security;
revoke all on public.z01_planos from public, anon, authenticated;
grant select, insert, update on public.z01_planos to authenticated;

create policy so_o_dono on public.z01_planos for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Um aparelho com versão antiga não sobrescreve a mais nova.
create function public.z01_planos_mais_novo() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.mudou <= old.mudou then return null; end if;
  return new;
end $$;

create trigger mais_novo before update on public.z01_planos
  for each row execute function public.z01_planos_mais_novo();

commit;
