-- XIS AI Social Media Automation
-- Roles are mapped to the existing XIS roles:
-- Owner = super_admin, Admin = national_executive, Editor = staff.

create extension if not exists pgcrypto;

create or replace function public.social_role()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select case p.role::text
    when 'super_admin' then 'owner'
    when 'national_executive' then 'admin'
    when 'staff' then 'editor'
    else null
  end
  from public.profiles p
  where p.id = (select auth.uid())
$$;

revoke all on function public.social_role() from public, anon;
grant execute on function public.social_role() to authenticated, service_role;

create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  facebook_caption text,
  website_content text,
  summary text,
  slug text unique,
  category text,
  tags text[] not null default '{}',
  featured_image_url text,
  featured_image_alt text,
  featured_image_caption text,
  publish_to_facebook boolean not null default false,
  publish_to_website boolean not null default true,
  status text not null default 'draft'
    check (status in ('draft','pending_approval','approved','scheduled','published','failed','rejected')),
  scheduled_at timestamptz,
  created_by uuid not null references public.profiles(id),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  published_at timestamptz,
  website_post_id uuid references public.posts(id) on delete set null,
  ai_generated boolean not null default false,
  ai_sources jsonb not null default '[]'::jsonb,
  objective text,
  audience text,
  call_to_action text,
  image_idea text,
  image_prompt text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_post_versions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  version_number integer not null,
  snapshot jsonb not null,
  changed_by uuid not null references public.profiles(id),
  change_note text,
  created_at timestamptz not null default now(),
  unique (post_id, version_number)
);

create table if not exists public.social_approvals (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  action text not null check (action in ('submitted','approved','changes_requested','rejected','returned_to_draft')),
  actor_id uuid not null references public.profiles(id),
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.social_schedules (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  scheduled_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','processing','completed','cancelled','failed')),
  idempotency_key text not null unique,
  cancelled_by uuid references public.profiles(id),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('facebook')),
  external_user_id text,
  external_account_id text not null,
  display_name text not null,
  encrypted_access_token text not null,
  token_expires_at timestamptz,
  scopes text[] not null default '{}',
  is_active boolean not null default true,
  connected_by uuid not null references public.profiles(id),
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (platform, external_account_id)
);

create table if not exists public.social_publish_logs (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  platform text not null check (platform in ('facebook','website')),
  status text not null check (status in ('pending','publishing','published','failed','skipped')),
  external_post_id text,
  external_post_url text,
  error_message text,
  attempt_number integer not null default 1 check (attempt_number between 1 and 3),
  idempotency_key text not null,
  attempted_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (platform, idempotency_key, attempt_number)
);

create table if not exists public.social_media_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_type text not null check (source_type in ('constitution','manifesto','website','news','statement','party_info')),
  source_url text,
  content text not null,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_analytics (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  platform text not null check (platform in ('facebook','website')),
  reach bigint,
  impressions bigint,
  reactions bigint,
  comments bigint,
  shares bigint,
  clicks bigint,
  followers_gained bigint,
  recorded_at timestamptz not null default now()
);

create table if not exists public.content_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists social_posts_status_scheduled_idx
  on public.social_posts(status, scheduled_at);
create index if not exists social_schedules_due_idx
  on public.social_schedules(status, scheduled_at);
create index if not exists social_publish_logs_post_idx
  on public.social_publish_logs(post_id, attempted_at desc);
create index if not exists content_analytics_post_idx
  on public.content_analytics(post_id, recorded_at desc);

alter table public.social_posts enable row level security;
alter table public.social_post_versions enable row level security;
alter table public.social_approvals enable row level security;
alter table public.social_schedules enable row level security;
alter table public.social_accounts enable row level security;
alter table public.social_publish_logs enable row level security;
alter table public.social_media_settings enable row level security;
alter table public.content_sources enable row level security;
alter table public.content_analytics enable row level security;
alter table public.content_comments enable row level security;

create policy "social team reads posts"
on public.social_posts for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "social team creates drafts"
on public.social_posts for insert to authenticated
with check (
  public.social_role() in ('owner','admin','editor')
  and created_by = (select auth.uid())
);
create policy "social team edits allowed posts"
on public.social_posts for update to authenticated
using (
  public.social_role() in ('owner','admin')
  or (public.social_role() = 'editor' and status in ('draft','pending_approval'))
)
with check (
  public.social_role() in ('owner','admin')
  or (
    public.social_role() = 'editor'
    and created_by = (select auth.uid())
    and status in ('draft','pending_approval')
    and approved_by is null
    and approved_at is null
  )
);
create policy "owners and admins delete posts"
on public.social_posts for delete to authenticated
using (public.social_role() in ('owner','admin'));

create policy "social team reads versions"
on public.social_post_versions for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "social team creates versions"
on public.social_post_versions for insert to authenticated
with check (
  public.social_role() in ('owner','admin','editor')
  and changed_by = (select auth.uid())
);

create policy "social team reads approvals"
on public.social_approvals for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "social team records approval actions"
on public.social_approvals for insert to authenticated
with check (
  actor_id = (select auth.uid())
  and (
    public.social_role() in ('owner','admin')
    or (public.social_role() = 'editor' and action = 'submitted')
  )
);

create policy "social team reads schedules"
on public.social_schedules for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "owners and admins manage schedules"
on public.social_schedules for all to authenticated
using (public.social_role() in ('owner','admin'))
with check (public.social_role() in ('owner','admin'));

create policy "owner reads social accounts"
on public.social_accounts for select to authenticated
using (public.social_role() = 'owner');
create policy "owner manages social accounts"
on public.social_accounts for all to authenticated
using (public.social_role() = 'owner')
with check (public.social_role() = 'owner');

create policy "social team reads publish logs"
on public.social_publish_logs for select to authenticated
using (public.social_role() in ('owner','admin','editor'));

create policy "social team reads settings"
on public.social_media_settings for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "owner manages settings"
on public.social_media_settings for all to authenticated
using (public.social_role() = 'owner')
with check (public.social_role() = 'owner');

create policy "social team reads sources"
on public.content_sources for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "owners and admins manage sources"
on public.content_sources for all to authenticated
using (public.social_role() in ('owner','admin'))
with check (public.social_role() in ('owner','admin'));

create policy "social team reads analytics"
on public.content_analytics for select to authenticated
using (public.social_role() in ('owner','admin','editor'));

create policy "social team reads comments"
on public.content_comments for select to authenticated
using (public.social_role() in ('owner','admin','editor'));
create policy "social team creates comments"
on public.content_comments for insert to authenticated
with check (
  public.social_role() in ('owner','admin','editor')
  and author_id = (select auth.uid())
);
create policy "comment author updates"
on public.content_comments for update to authenticated
using (author_id = (select auth.uid()))
with check (author_id = (select auth.uid()));
create policy "comment author or admin deletes"
on public.content_comments for delete to authenticated
using (
  author_id = (select auth.uid())
  or public.social_role() in ('owner','admin')
);

grant select, insert, update, delete on public.social_posts to authenticated;
grant select, insert on public.social_post_versions to authenticated;
grant select, insert on public.social_approvals to authenticated;
grant select, insert, update, delete on public.social_schedules to authenticated;
grant select, insert, update, delete on public.social_accounts to authenticated;
grant select on public.social_publish_logs to authenticated;
grant select, insert, update, delete on public.social_media_settings to authenticated;
grant select, insert, update, delete on public.content_sources to authenticated;
grant select on public.content_analytics to authenticated;
grant select, insert, update, delete on public.content_comments to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'social-media',
  'social-media',
  true,
  8388608,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public reads social images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'social-media');
create policy "social team uploads images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'social-media'
  and public.social_role() in ('owner','admin','editor')
);
create policy "social team replaces images"
on storage.objects for update to authenticated
using (
  bucket_id = 'social-media'
  and public.social_role() in ('owner','admin','editor')
)
with check (
  bucket_id = 'social-media'
  and public.social_role() in ('owner','admin','editor')
);
create policy "owners and admins delete images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'social-media'
  and public.social_role() in ('owner','admin')
);

insert into public.social_media_settings(setting_key, setting_value)
values
  ('default_schedule', '{"posts_per_day":2,"timezone":"Europe/London"}'::jsonb),
  ('brand_voice', '{"language":"so","tone":"rasmi, cad, gaaban, sharaf leh","require_approval":true}'::jsonb)
on conflict (setting_key) do nothing;

insert into public.content_sources(title, source_type, source_url, content)
values
(
  'Dastuurka Xisbiga Isbeddel-doonka Soomaaliyeed (XIS)',
  'constitution',
  '/documents/Dastuurka-XIS.pdf',
  $xis_constitution$
Magaca rasmiga ah waa Xisbiga Isbeddel-doonka Soomaaliyeed (XIS), af-Ingiriisina Somali Reform Party. Halku-dheggu waa “Iftiin, Cudud, iyo Isbeddel dhab ah!”

Xafiiska dhexe wuxuu ku yaallaa Muqdisho. Xisbigu wuxuu yeelan karaa xafiisyo heer maamul goboleed, heer degmo iyo xafiisyo caalami ah oo u adeega jaaliyadaha dibadda.

Muwaadin kasta oo Soomaali ah oo gaaray 15 sano wuxuu xaq u leeyahay inuu is-diiwaangeliyo. Qof kasta oo Soomaali ah wuxuu xubin ka noqon karaa meel kasta oo uu dunida ka joogo isagoo adeegsanaya mareegta rasmiga ah. Is-diiwaangelintu waxay u baahan tahay magaca buuxa, telefoonka, email-ka, da'da iyo goobta uu qofku deggan yahay.

Mareegta rasmiga ahi waxay ku shaqaysaa Somali iyo English. Xisbigu wuxuu rumaysan yahay dimuqraadiyadda tooska ah iyo doorashooyin gudaha oo online ah. Hoggaanka iyo maamulka waxaa dooran kara xubnaha xaqiijisan. Is-reeb-reebka musharrixiinta waxaa ka qayb geli kara xubnaha deegaanka ay doorashadu khusayso. Maamul goboleedyada waxaa u codeeya xubnaha u dhashay ama deggan deegaankaas.

Codeyn kasta waa in lagu xaqiijiyaa kood hal-mar ah (OTP) oo lagu diro telefoon ama email. Xubin buuxisay shuruudaha waxay xaq u leedahay inay codeyso, u tartanto hoggaanka ama isu sharaxdo doorasho qaran haddii ay buuxiso shuruudaha booska. Xubintu waa inay dhowrtaa mabaadi'da, dastuurka iyo sumadda XIS, kana qayb qaadataa fidinta fikradaha horumarineed.
  $xis_constitution$
),
(
  'Aragtida, Himilada iyo Barnaamijka Siyaasadeed ee XIS',
  'manifesto',
  '/documents/Barnaamijka-Siyaasadeed-XIS.pdf',
  $xis_manifesto$
Halku-dhegga barnaamijka waa “Awoodda Dhalinyarada, Mustaqbalka Dalka!”

Aragtida Xisbiga Isbeddel-doonka Soomaaliyeed (XIS) waa dhisidda Soomaaliya ka madax-bannaan eex, qabyaalad iyo dib-u-dhac; qaran ay dhalinyaradu horseed u yihiin oo ku dhisan cadaalad, sinnaan iyo horumar dhaqaale oo casri ah, kaas oo muwaadin kasta ku heli karo xuquuqdiisa asaasiga ah meel kasta oo uu dunida ka joogo.

Hadafyada waxaa ka mid ah hirgelinta hab doorasho oo daah-furan oo qof iyo cod ah iyadoo la adeegsanayo tignoolajiyada casriga ah; yareynta shaqo-la'aanta dhalinyarada iyadoo la abuurayo fursado ganacsi, tababaro xirfadeed iyo maalgashi gudaha ah; iyo dhisidda garsoor madax-bannaan oo madaxda iyo shacabka si siman ugu shaqeeya.

Barnaamijku wuxuu xoogga saarayaa afar tiir:
1. Awood-siinta dhalinyarada: dhalinyarada 15 sano iyo ka weyn inay ka qayb galaan go'aan-qaadashada xisbiga iyo qoondo gaar ah oo loogu talagalay doorashooyinka.
2. Dib-u-habaynta dhaqaalaha: dhiirrigelinta hal-abuurka tignoolajiyada, taageeridda ganacsiyada yaryar ee dhalinyarada iyo soo jiidashada maalgashiga.
3. Aqoonta iyo teknoolajiyada: casriyeynta manhajka waxbarashada iyo xarumo lagu barto coding, AI iyo cilmiyada mustaqbalka.
4. Xiriirka caalamiga ah iyo qurba-joogta: fududeynta ka qaybgalka qurba-joogta ee doorashooyinka iyadoo la adeegsanayo mareeg laba luqadood ah.

XIS ma aqbalayo xulasho ku dhisan qabiil ama saamaynta lacagta. Musharrixiinta xisbiga waxaa lagu soo xulayaa is-reeb-reeb online ah oo xubnaha is-diiwaangeliyay ay si toos ah uga qayb galaan.
  $xis_manifesto$
);
