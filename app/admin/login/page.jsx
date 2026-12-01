'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import '../admin.css';

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get('email')).trim(),
      password: String(fd.get('password')),
    });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    router.replace('/admin');
    router.refresh();
  }

  return (
    <div className="adm">
      <div className="adm-login">
        <div className="adm-card">
          <h2>Admin Login</h2>
          <p className="adm-meta">Pal Build Well · dashboard</p>
          <form onSubmit={onSubmit}>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" />
            {error && <p className="adm-err">{error}</p>}
            <p style={{ marginTop: 18 }}>
              <button className="adm-btn" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
