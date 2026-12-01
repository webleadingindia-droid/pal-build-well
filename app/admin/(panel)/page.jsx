import { createClient } from '@/lib/supabase/server';
import LeadsManager from '@/components/admin/LeadsManager';

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data: leads, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);

  const list = leads || [];
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const stats = {
    total: list.length,
    fresh: list.filter((l) => l.status === 'new').length,
    week: list.filter((l) => new Date(l.created_at).getTime() > weekAgo).length,
    appointments: list.filter((l) => l.type === 'appointment').length,
  };

  return (
    <>
      <h1>Leads &amp; Appointments</h1>
      {error && <p className="adm-err">Could not load leads: {error.message}</p>}
      <div className="adm-stats">
        <div className="adm-stat"><b>{stats.total}</b><span>Total</span></div>
        <div className="adm-stat"><b>{stats.fresh}</b><span>New</span></div>
        <div className="adm-stat"><b>{stats.week}</b><span>Last 7 days</span></div>
        <div className="adm-stat"><b>{stats.appointments}</b><span>Appointments</span></div>
      </div>
      <LeadsManager leads={list} />
    </>
  );
}
