-- Convites da casa EMOHOUSE: adicionar nova pessoa sem abrir o painel.
-- Quem já é membro gera um código; a pessoa cria a conta no app e usa o código.

create table if not exists public.house_invites (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references public.house_state(id) on delete cascade,
  code text not null unique,
  display_name text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  used_by uuid references auth.users(id),
  used_at timestamptz
);

alter table public.house_invites enable row level security;

drop policy if exists "members can read invites" on public.house_invites;
create policy "members can read invites"
on public.house_invites for select
using (exists (
  select 1 from public.house_members m
  where m.house_id = house_invites.house_id and m.user_id = auth.uid()
));

grant select on public.house_invites to authenticated;

create or replace function public.create_house_invite(p_display_name text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_house uuid;
  v_code text;
begin
  select house_id into v_house
  from public.house_members
  where user_id = auth.uid()
  limit 1;

  if v_house is null then
    raise exception 'not_a_member';
  end if;

  v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));

  insert into public.house_invites (house_id, code, display_name, created_by)
  values (v_house, v_code, nullif(trim(p_display_name), ''), auth.uid());

  return v_code;
end;
$$;

create or replace function public.redeem_house_invite(p_code text, p_display_name text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.house_invites%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not_logged_in';
  end if;

  select * into v_invite
  from public.house_invites
  where code = upper(trim(p_code))
    and used_at is null
    and expires_at > now()
  for update;

  if not found then
    raise exception 'invalid_invite';
  end if;

  insert into public.house_members (house_id, user_id, display_name)
  values (
    v_invite.house_id,
    auth.uid(),
    coalesce(nullif(trim(p_display_name), ''), v_invite.display_name, 'Nova pessoa')
  )
  on conflict (house_id, user_id) do update
    set display_name = excluded.display_name;

  update public.house_invites
  set used_by = auth.uid(), used_at = now()
  where id = v_invite.id;

  return v_invite.house_id;
end;
$$;

revoke all on function public.create_house_invite(text) from public;
revoke all on function public.redeem_house_invite(text, text) from public;
grant execute on function public.create_house_invite(text) to authenticated;
grant execute on function public.redeem_house_invite(text, text) to authenticated;
