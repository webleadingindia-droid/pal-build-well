# Pal Build Well – Next.js + Supabase (full-stack)

What is dynamic now
- Contact form + "Book Appointment" popup -> saved in Supabase (`leads` table)
- Admin panel at `/admin` (Supabase Auth login): view/search/filter leads, change status, private notes, call/WhatsApp links, delete, CSV export
- Portfolio + Testimonials are managed from the admin panel (image upload to Supabase Storage or paste a URL); the site updates instantly
- Services pages and the 100 SEO pages stay static (fast, SEO friendly)
- If Supabase is not configured, the public site still works from the bundled JSON files.

## 1) Supabase setup (5 minutes)
1. supabase.com -> New project.
2. SQL Editor -> paste all of `supabase/schema.sql` -> Run. (Creates tables, security rules, storage bucket, seed data.)
3. Authentication -> Users -> **Add user** (your admin email + password, tick *Auto confirm*).
4. SQL Editor -> run (replace the email):
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com'
   on conflict do nothing;
   ```
5. Project Settings -> API -> copy **Project URL** and **anon public key**.
   (Authentication -> Sign In / Providers: you may turn OFF "Allow new users to sign up" so nobody else can register.)

## 2) Run locally
```bash
npm install
cp .env.example .env.local     # then paste your URL + anon key
npm run dev                    # http://localhost:3000   | admin: http://localhost:3000/admin
```

## 3) Deploy on Vercel
Push to Git, import in Vercel, and add the same two variables under Project Settings -> Environment Variables:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Redeploy.

## Notes
- Only the anon key is used. Security comes from Row Level Security: visitors can only INSERT leads; everything else needs an admin login.
- Never put the `service_role` key in this project or in Vercel public variables.
- Uploads: images up to 4 MB.
