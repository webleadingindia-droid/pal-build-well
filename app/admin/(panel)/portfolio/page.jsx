import { createClient } from '@/lib/supabase/server';
import ProjectsManager from '@/components/admin/ProjectsManager';

export default async function PortfolioAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('portfolio_projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  return (
    <>
      <h1>Portfolio</h1>
      {error && <p className="adm-err">{error.message}</p>}
      <ProjectsManager items={data || []} />
    </>
  );
}
