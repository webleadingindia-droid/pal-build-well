import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '../actions';
import '../admin.css';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) {
    return (
      <div className="adm">
        <div className="adm-login">
          <div className="adm-card">
            <h2>No access</h2>
            <p className="adm-meta">
              {user.email} is signed in but is not an admin. Add this user to the <code>admins</code> table in Supabase
              (see README), then reload.
            </p>
            <form action={signOut}>
              <button className="adm-btn ghost">Sign out</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <strong>Pal Build Well</strong>
        <Link href="/admin">Leads</Link>
        <Link href="/admin/portfolio">Portfolio</Link>
        <Link href="/admin/testimonials">Testimonials</Link>
        <span className="sp" />
        <Link href="/" target="_blank">View site ↗</Link>
        <form action={signOut}>
          <button className="adm-btn ghost sm">Sign out</button>
        </form>
      </header>
      <main className="adm-main">{children}</main>
    </div>
  );
}
