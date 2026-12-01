-- =====================================================================
-- Pal Build Well – Supabase schema (run once in: Supabase > SQL Editor)
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- =====================================================================

-- ---------- Admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email   text
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ---------- Leads (contact form + appointment popup) ----------
create table if not exists public.leads (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type       text not null check (type in ('contact', 'appointment')),
  name       text not null check (char_length(name) between 2 and 100),
  phone      text not null check (char_length(phone) between 7 and 20),
  email      text check (email is null or char_length(email) <= 150),
  service    text check (service is null or char_length(service) <= 120),
  subject    text check (subject is null or char_length(subject) <= 200),
  message    text check (message is null or char_length(message) <= 2000),
  status     text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  notes      text check (notes is null or char_length(notes) <= 2000)
);
create index if not exists leads_created_idx on public.leads (created_at desc);
alter table public.leads enable row level security;

drop policy if exists "anyone can submit a lead" on public.leads;
create policy "anyone can submit a lead" on public.leads
  for insert to anon, authenticated with check (status = 'new' and notes is null);

drop policy if exists "admin reads leads" on public.leads;
create policy "admin reads leads" on public.leads
  for select to authenticated using (public.is_admin());

drop policy if exists "admin updates leads" on public.leads;
create policy "admin updates leads" on public.leads
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin deletes leads" on public.leads;
create policy "admin deletes leads" on public.leads
  for delete to authenticated using (public.is_admin());

-- ---------- Portfolio ----------
create table if not exists public.portfolio_projects (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  title        text not null,
  meta         text not null default '',
  category     text not null default 'residential' check (category in ('residential', 'commercial', 'renovation')),
  image_url    text not null,
  show_on_home boolean not null default false,
  is_published boolean not null default true,
  sort_order   int not null default 0
);
alter table public.portfolio_projects enable row level security;

drop policy if exists "public reads published projects" on public.portfolio_projects;
create policy "public reads published projects" on public.portfolio_projects
  for select to anon, authenticated using (is_published or public.is_admin());

drop policy if exists "admin writes projects" on public.portfolio_projects;
create policy "admin writes projects" on public.portfolio_projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Testimonials ----------
create table if not exists public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  quote        text not null,
  name         text not null,
  role         text not null default '',
  avatar_url   text,
  is_published boolean not null default true,
  sort_order   int not null default 0
);
alter table public.testimonials enable row level security;

drop policy if exists "public reads published testimonials" on public.testimonials;
create policy "public reads published testimonials" on public.testimonials
  for select to anon, authenticated using (is_published or public.is_admin());

drop policy if exists "admin writes testimonials" on public.testimonials;
create policy "admin writes testimonials" on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage bucket for admin image uploads ----------
insert into storage.buckets (id, name, public)
values ('site-media', 'site-media', true)
on conflict (id) do nothing;

drop policy if exists "admin uploads media" on storage.objects;
create policy "admin uploads media" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "admin updates media" on storage.objects;
create policy "admin updates media" on storage.objects
  for update to authenticated using (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "admin deletes media" on storage.objects;
create policy "admin deletes media" on storage.objects
  for delete to authenticated using (bucket_id = 'site-media' and public.is_admin());

-- ---------- Seed data (from the original static site) ----------
-- Only inserts when the tables are empty, so re-running is harmless.

insert into public.portfolio_projects (title, meta, category, image_url, show_on_home, sort_order)
select * from (values
  ('Luxury Living Room','Residential · South Delhi','residential','https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80',true,0),
  ('Contemporary Kitchen','Residential · Dwarka','residential','https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=800&q=80',true,1),
  ('Master Bedroom Suite','Residential · Rohini','residential','https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',true,2),
  ('Elegant Dining Area','Residential · Vasant Kunj','residential','https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80',true,3),
  ('Walk-in Wardrobe','Residential · Greater Kailash','residential','https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&q=80',false,4),
  ('Modern Bathroom','Residential · Janakpuri','residential','https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80',false,5),
  ('Tech Office Space','Commercial · Connaught Place','commercial','https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',true,6),
  ('Creative Agency Office','Commercial · Gurugram','commercial','https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80',false,7),
  ('Fine Dining Restaurant','Commercial · Hauz Khas','commercial','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',false,8),
  ('Luxury Salon','Commercial · Lajpat Nagar','commercial','https://images.unsplash.com/photo-1560066984-138daaa3d35d?w=800&q=80',false,9),
  ('Heritage Home Renovation','Renovation · Old Delhi','renovation','https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',false,10),
  ('Kitchen Remodel','Renovation · Noida','renovation','https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80',false,11)
) as v(title, meta, category, image_url, show_on_home, sort_order)
where not exists (select 1 from public.portfolio_projects);

insert into public.testimonials (quote, name, role, avatar_url, sort_order)
select * from (values
  ('Pal Build Well transformed our 3BHK in Rohini into something we never imagined possible. The team listened, planned meticulously, and delivered every detail on time. We couldn''t be more thrilled with the result.','Priya Sharma','Homeowner · Rohini, Delhi','https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=100&q=80',0),
  ('We hired Pal Build Well for our new office in Connaught Place. The space now reflects our brand perfectly — modern, professional, and welcoming. Our team loves working here. Highly recommend their commercial design service.','Rajesh Malhotra','Director · TechNova Solutions','https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&q=80',1),
  ('The 3D visualization service was a game-changer. We could see the entire design before a single wall was touched. The renovation of our Vasant Kunj home was completed on time and within budget. Exceptional work!','Anita Verma','Homeowner · Vasant Kunj, Delhi','https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80',2)
) as v(quote, name, role, avatar_url, sort_order)
where not exists (select 1 from public.testimonials);

-- ---------- Make yourself admin ----------
-- 1) Supabase > Authentication > Users > Add user (email + password, tick "Auto confirm")
-- 2) Replace the email below and run this line:
--
-- insert into public.admins (user_id, email)
-- select id, email from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com'
-- on conflict do nothing;
