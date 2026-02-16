drop policy if exists "playlists_delete_own" on public.playlists;
create policy "playlists_delete_own" on public.playlists
for delete to authenticated
using (created_by = auth.uid());
