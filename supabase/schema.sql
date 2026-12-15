-- Run in the Supabase SQL editor. Also enable Authentication > Providers > Anonymous sign-ins.
create table public.rooms(code text primary key,name text not null,mode text not null,pub boolean not null default true,host_id uuid not null default auth.uid(),players int not null default 1,updated_at timestamptz not null default now());
alter table public.rooms enable row level security;
create policy "anyone lists rooms" on public.rooms for select using (true);
create policy "host creates" on public.rooms for insert to authenticated with check (host_id=auth.uid());
create policy "host updates" on public.rooms for update to authenticated using (host_id=auth.uid());
create policy "host deletes" on public.rooms for delete to authenticated using (host_id=auth.uid());
