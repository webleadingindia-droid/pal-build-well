import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import services from '@/data/services.json';

export const runtime = 'nodejs';

// Best-effort per-instance rate limit (5 submissions / 10 min / IP).
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real users never fill this hidden field.
  if (str(body.website, 50)) return NextResponse.json({ ok: true });

  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (limited(ip)) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  const type = body.type === 'appointment' ? 'appointment' : 'contact';
  const name = str(body.name, 100);
  const phone = str(body.phone, 20);
  const email = str(body.email, 150);
  const subject = str(body.subject, 200);
  const message = str(body.message, 2000);
  let service = str(body.service, 120);
  const bySlug = services.find((s) => s.slug === service);
  if (bySlug) service = bySlug.title;

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  if (!/^[+\d][\d\s\-()]{6,19}$/.test(phone)) {
    return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (type === 'contact' && (!subject || !message)) {
    return NextResponse.json({ error: 'Please fill in the subject and message.' }, { status: 400 });
  }
  if (type === 'appointment' && !service) {
    return NextResponse.json({ error: 'Please select a service.' }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: 'Server is not configured yet.' }, { status: 500 });
  }

  // anon key + RLS: visitors can only INSERT into leads, never read.
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from('leads').insert({
    type,
    name,
    phone,
    email: email || null,
    service: service || null,
    subject: subject || null,
    message: message || null,
  });

  if (error) {
    console.error('[lead] insert failed:', error.message);
    return NextResponse.json({ error: 'Could not save your request. Please call us instead.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
