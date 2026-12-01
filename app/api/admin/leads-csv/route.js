import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) return new Response('Forbidden', { status: 403 });

  const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
  if (error) return new Response(error.message, { status: 500 });

  const cols = ['created_at', 'type', 'name', 'phone', 'email', 'service', 'subject', 'message', 'status', 'notes'];
  const csv = [cols.join(','), ...data.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="leads.csv"',
    },
  });
}
