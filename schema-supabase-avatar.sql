-- Foto de perfil opcional da casa EMOHOUSE.
-- Guardada reduzida (quadrada, ~256px, JPEG pequeno) na própria linha do membro.
alter table public.house_members
add column if not exists avatar_data text;

drop policy if exists "members can update own profile" on public.house_members;
create policy "members can update own profile"
on public.house_members for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

grant update (display_name, avatar_data) on public.house_members to authenticated;
