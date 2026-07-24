alter table public.documents add column if not exists storage_bucket text not null default 'public-media' check(storage_bucket in('public-media','private-documents'));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('private-documents','private-documents',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']) on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy "admin private documents select" on storage.objects for select to authenticated using(bucket_id='private-documents' and public.is_admin());
create policy "admin private documents insert" on storage.objects for insert to authenticated with check(bucket_id='private-documents' and public.is_admin());
create policy "admin private documents update" on storage.objects for update to authenticated using(bucket_id='private-documents' and public.is_admin()) with check(bucket_id='private-documents' and public.is_admin());
create policy "admin private documents delete" on storage.objects for delete to authenticated using(bucket_id='private-documents' and public.is_admin());
