import { createClient } from '@/lib/supabase/server';
import TestimonialsManager from '@/components/admin/TestimonialsManager';

export default async function TestimonialsAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  return (
    <>
      <h1>Testimonials</h1>
      {error && <p className="adm-err">{error.message}</p>}
      <TestimonialsManager items={data || []} />
    </>
  );
}
