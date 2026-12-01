import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '../actions';
import '../admin.css';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) {
    return (
      <div className="adm">
        <div className="adm-login">
          <div className="adm-card">
            <h2>No access</h2>
            <p className="adm-meta">
              {user.email} is signed in but is not an admin.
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
      {/* ====== NAYA NAVBAR START ====== */}
      <header className="adm-top">
        <div className="adm-top-inner">
          <strong>Pal Build Well</strong>

          {/* Desktop Links */}
          <nav className="adm-nav-desktop">
            <Link href="/admin">Leads</Link>
            <Link href="/admin/portfolio">Portfolio</Link>
            <Link href="/admin/testimonials">Testimonials</Link>
          </nav>

          <span className="sp" />

          {/* Desktop Actions */}
          <div className="adm-actions-desktop">
            <Link href="/" target="_blank">View site ↗</Link>
            <form action={signOut}>
              <button className="adm-btn sm">Sign out</button>
            </form>
          </div>

          {/* Mobile Hamburger Toggle */}
          <input type="checkbox" id="mobile-nav" className="adm-nav-toggle" />
          <label htmlFor="mobile-nav" className="adm-nav-icon" aria-label="Menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </label>

          {/* Mobile Dropdown Panel */}
          <div className="adm-mobile-panel">
            <Link href="/admin">Leads</Link>
            <Link href="/admin/portfolio">Portfolio</Link>
            <Link href="/admin/testimonials">Testimonials</Link>
            <div className="adm-mobile-divider" />
            <Link href="/" target="_blank">View site ↗</Link>
            <form action={signOut}>
              <button className="adm-btn ghost">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      {/* ====== NAYA NAVBAR END ====== */}

      <main className="adm-main">{children}</main>
    </div>
  );
}