create table if not exists public.journals (
 id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1,
 body jsonb not null
);
alter table public.journals enable row level security;
revoke all on public.journals from anon, authenticated;
grant select, insert, update on public.journals to authenticated;
drop policy if exists own_journal on public.journals;
create policy own_journal on public.journals for all to authenticated
 using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
