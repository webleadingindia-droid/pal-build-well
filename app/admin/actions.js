'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not logged in.');
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) throw new Error('Not allowed.');
  return supabase;
}

function refreshSite() {
  revalidatePath('/');
  revalidatePath('/portfolio');
  revalidatePath('/admin', 'layout');
}

async function run(fn) {
  try {
    await fn();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'Something went wrong.' };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

// ---------- Leads ----------
export async function setLeadStatus(id, status) {
  return run(async () => {
    if (!['new', 'contacted', 'closed'].includes(status)) throw new Error('Bad status.');
    const sb = await requireAdmin();
    const { error } = await sb.from('leads').update({ status }).eq('id', id);
    if (error) throw error;
    refreshSite();
  });
}

export async function setLeadNotes(id, notes) {
  return run(async () => {
    const sb = await requireAdmin();
    const { error } = await sb
      .from('leads')
      .update({ notes: String(notes || '').slice(0, 2000) || null })
      .eq('id', id);
    if (error) throw error;
    refreshSite();
  });
}

export async function deleteLead(id) {
  return run(async () => {
    const sb = await requireAdmin();
    const { error } = await sb.from('leads').delete().eq('id', id);
    if (error) throw error;
    refreshSite();
  });
}

// ---------- Image upload (Supabase Storage) ----------
async function uploadImage(sb, file, folder) {
  if (!file || typeof file === 'string' || !file.size) return null;
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed.');
  if (file.size > 4 * 1024 * 1024) throw new Error('Image must be under 4 MB.');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from('site-media').upload(path, file, { contentType: file.type });
  if (error) throw error;
  return sb.storage.from('site-media').getPublicUrl(path).data.publicUrl;
}

// ---------- Portfolio ----------
export async function saveProject(formData) {
  return run(async () => {
    const sb = await requireAdmin();
    const id = formData.get('id') || null;
    const title = String(formData.get('title') || '').trim();
    if (!title) throw new Error('Title is required.');

    let image_url = String(formData.get('image_url') || '').trim();
    const uploaded = await uploadImage(sb, formData.get('file'), 'portfolio');
    if (uploaded) image_url = uploaded;
    if (!image_url) throw new Error('Add an image URL or upload an image.');

    const row = {
      title,
      meta: String(formData.get('meta') || '').trim(),
      category: String(formData.get('category') || 'residential'),
      image_url,
      show_on_home: formData.get('show_on_home') === 'on',
      is_published: formData.get('is_published') === 'on',
      sort_order: parseInt(formData.get('sort_order'), 10) || 0,
    };
    const { error } = id
      ? await sb.from('portfolio_projects').update(row).eq('id', id)
      : await sb.from('portfolio_projects').insert(row);
    if (error) throw error;
    refreshSite();
  });
}

export async function deleteProject(id) {
  return run(async () => {
    const sb = await requireAdmin();
    const { error } = await sb.from('portfolio_projects').delete().eq('id', id);
    if (error) throw error;
    refreshSite();
  });
}

// ---------- Testimonials ----------
export async function saveTestimonial(formData) {
  return run(async () => {
    const sb = await requireAdmin();
    const id = formData.get('id') || null;
    const quote = String(formData.get('quote') || '').trim();
    const name = String(formData.get('name') || '').trim();
    if (!quote || !name) throw new Error('Quote and name are required.');

    let avatar_url = String(formData.get('avatar_url') || '').trim() || null;
    const uploaded = await uploadImage(sb, formData.get('file'), 'avatars');
    if (uploaded) avatar_url = uploaded;

    const row = {
      quote,
      name,
      role: String(formData.get('role') || '').trim(),
      avatar_url,
      is_published: formData.get('is_published') === 'on',
      sort_order: parseInt(formData.get('sort_order'), 10) || 0,
    };
    const { error } = id
      ? await sb.from('testimonials').update(row).eq('id', id)
      : await sb.from('testimonials').insert(row);
    if (error) throw error;
    refreshSite();
  });
}

export async function deleteTestimonial(id) {
  return run(async () => {
    const sb = await requireAdmin();
    const { error } = await sb.from('testimonials').delete().eq('id', id);
    if (error) throw error;
    refreshSite();
  });
}
