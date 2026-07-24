-- Public buckets serve objects through public URLs without a SELECT policy.
-- Removing this policy prevents anonymous clients from listing every object.
drop policy if exists "public reads social images" on storage.objects;

-- Avoid overlapping permissive SELECT policies by separating management
-- operations from the dedicated read policies.
drop policy if exists "owners and admins manage schedules"
  on public.social_schedules;
create policy "owners and admins create schedules"
on public.social_schedules for insert to authenticated
with check (public.social_role() in ('owner','admin'));
create policy "owners and admins update schedules"
on public.social_schedules for update to authenticated
using (public.social_role() in ('owner','admin'))
with check (public.social_role() in ('owner','admin'));
create policy "owners and admins delete schedules"
on public.social_schedules for delete to authenticated
using (public.social_role() in ('owner','admin'));

drop policy if exists "owner manages social accounts"
  on public.social_accounts;
create policy "owner creates social accounts"
on public.social_accounts for insert to authenticated
with check (public.social_role() = 'owner');
create policy "owner updates social accounts"
on public.social_accounts for update to authenticated
using (public.social_role() = 'owner')
with check (public.social_role() = 'owner');
create policy "owner deletes social accounts"
on public.social_accounts for delete to authenticated
using (public.social_role() = 'owner');

drop policy if exists "owner manages settings"
  on public.social_media_settings;
create policy "owner creates settings"
on public.social_media_settings for insert to authenticated
with check (public.social_role() = 'owner');
create policy "owner updates settings"
on public.social_media_settings for update to authenticated
using (public.social_role() = 'owner')
with check (public.social_role() = 'owner');
create policy "owner deletes settings"
on public.social_media_settings for delete to authenticated
using (public.social_role() = 'owner');

drop policy if exists "owners and admins manage sources"
  on public.content_sources;
create policy "owners and admins create sources"
on public.content_sources for insert to authenticated
with check (public.social_role() in ('owner','admin'));
create policy "owners and admins update sources"
on public.content_sources for update to authenticated
using (public.social_role() in ('owner','admin'))
with check (public.social_role() in ('owner','admin'));
create policy "owners and admins delete sources"
on public.content_sources for delete to authenticated
using (public.social_role() in ('owner','admin'));

-- Cover every foreign key used by the social-media workflow.
create index if not exists content_comments_author_id_idx
  on public.content_comments(author_id);
create index if not exists content_comments_post_id_idx
  on public.content_comments(post_id);
create index if not exists content_sources_created_by_idx
  on public.content_sources(created_by);
create index if not exists social_accounts_connected_by_idx
  on public.social_accounts(connected_by);
create index if not exists social_approvals_actor_id_idx
  on public.social_approvals(actor_id);
create index if not exists social_approvals_post_id_idx
  on public.social_approvals(post_id);
create index if not exists social_media_settings_updated_by_idx
  on public.social_media_settings(updated_by);
create index if not exists social_post_versions_changed_by_idx
  on public.social_post_versions(changed_by);
create index if not exists social_posts_approved_by_idx
  on public.social_posts(approved_by);
create index if not exists social_posts_created_by_idx
  on public.social_posts(created_by);
create index if not exists social_posts_website_post_id_idx
  on public.social_posts(website_post_id);
create index if not exists social_schedules_cancelled_by_idx
  on public.social_schedules(cancelled_by);
create index if not exists social_schedules_post_id_idx
  on public.social_schedules(post_id);
