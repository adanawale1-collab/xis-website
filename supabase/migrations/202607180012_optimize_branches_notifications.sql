create index if not exists branches_region_id_idx on public.branches(region_id);
create index if not exists notifications_user_created_idx on public.notifications(user_id,created_at desc);
drop policy if exists "users read own notifications" on public.notifications;drop policy if exists "users update own notifications" on public.notifications;drop policy if exists "admins manage notifications" on public.notifications;
create policy "notifications select authorized" on public.notifications for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy "notifications update authorized" on public.notifications for update to authenticated using(user_id=(select auth.uid()) or public.is_admin()) with check(user_id=(select auth.uid()) or public.is_admin());
create policy "admins insert notifications" on public.notifications for insert to authenticated with check(public.is_admin());
create policy "admins delete notifications" on public.notifications for delete to authenticated using(public.is_admin());
