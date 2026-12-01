import { createClient } from '@supabase/supabase-js';
import home from '@/data/home.json';
import misc from '@/data/misc.json';

// Cookie-less client for public reads (lets Next cache/ISR the pages).
function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

const clean = (s) => String(s || '').trim().replace(/^["“”]+|["“”]+$/g, '').trim();
const quoted = (s) => `"${clean(s)}"`;

// All published portfolio projects. Falls back to the bundled JSON if Supabase is not configured / unreachable.
export async function getProjects({ homeOnly = false } = {}) {
  const sb = publicClient();
  if (sb) {
    let q = sb
      .from('portfolio_projects')
      .select('title, meta, category, image_url, show_on_home')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (homeOnly) q = q.eq('show_on_home', true);
    const { data, error } = await q;
    if (!error && data) {
      return data.map((p) => ({
        img: p.image_url,
        alt: p.title,
        title: p.title,
        meta: p.meta,
        category: p.category,
      }));
    }
    console.error('[data] projects fallback:', error?.message);
  }
  if (homeOnly) return home.portfolio.map((p) => ({ ...p, category: 'residential' }));
  return misc.projects.map(([img, title, meta, category]) => ({ img, alt: title, title, meta, category }));
}

export async function getTestimonials() {
  const sb = publicClient();
  if (sb) {
    const { data, error } = await sb
      .from('testimonials')
      .select('quote, name, role, avatar_url')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error && data) {
      return data.map((t) => ({
        quote: quoted(t.quote),
        name: t.name,
        role: t.role,
        alt: t.name,
        img:
          t.avatar_url ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name)}&background=c9a96e&color=fff&size=100`,
      }));
    }
    console.error('[data] testimonials fallback:', error?.message);
  }
  return home.testimonials;
}
