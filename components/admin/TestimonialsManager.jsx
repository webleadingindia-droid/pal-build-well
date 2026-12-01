'use client';

import { useRef, useState, useTransition } from 'react';
import { deleteTestimonial, saveTestimonial } from '@/app/admin/actions';

const blank = {
  id: '',
  quote: '',
  name: '',
  role: '',
  avatar_url: '',
  is_published: true,
  sort_order: 0,
};

export default function TestimonialsManager({ items }) {
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [pending, start] = useTransition();
  const fileRef = useRef(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function reset() {
    setForm(blank);
    if (fileRef.current) fileRef.current.value = '';
  }

  function onSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveTestimonial(fd);
      if (r.ok) {
        setMsg({ type: 'ok', text: form.id ? 'Testimonial updated.' : 'Testimonial added.' });
        reset();
      } else setMsg({ type: 'err', text: r.error });
    });
  }

  function remove(t) {
    if (!confirm(`Delete testimonial from ${t.name}?`)) return;
    start(async () => {
      const r = await deleteTestimonial(t.id);
      setMsg(r.ok ? { type: 'ok', text: 'Deleted.' } : { type: 'err', text: r.error });
      if (form.id === t.id) reset();
    });
  }

  return (
    <div className="tm-shell">
      <style>{`
        .tm-shell {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 24px;
          align-items: start;
          font-family: inherit;
          color: #0f172a;
        }
        @media (max-width: 900px) {
          .tm-shell { grid-template-columns: 1fr; }
        }

        /* ===== List panel ===== */
        .tm-list {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: opacity 0.2s;
        }
        .tm-list.is-pending { opacity: 0.65; pointer-events: none; }

        .tm-list-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
          gap: 12px;
        }
        .tm-title { font-size: 1.1rem; font-weight: 700; margin: 0; }
        .tm-sub { margin: 4px 0 0; font-size: 0.82rem; color: #64748b; }
        .tm-count-pill {
          background: #eef2ff;
          color: #4338ca;
          font-size: 0.78rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
          white-space: nowrap;
        }

        /* ===== Empty state ===== */
        .tm-empty {
          text-align: center;
          padding: 40px 20px;
          border: 1.5px dashed #e2e8f0;
          border-radius: 12px;
          background: #fafbff;
        }
        .tm-empty-icon { font-size: 2rem; margin-bottom: 8px; }
        .tm-empty-title { font-weight: 600; margin: 0 0 4px; }
        .tm-empty-sub { font-size: 0.85rem; color: #64748b; margin: 0; }

        /* ===== Items ===== */
        .tm-items {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .tm-item {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          padding: 14px;
          border: 1px solid #eef0f4;
          border-radius: 12px;
          background: #fff;
          transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
        }
        .tm-item:hover {
          border-color: #c7d2fe;
          box-shadow: 0 4px 16px rgba(67, 56, 202, 0.06);
          transform: translateY(-1px);
        }

        .tm-avatar {
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          overflow: hidden;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 700;
          font-size: 1.05rem;
        }
        .tm-avatar img { width: 100%; height: 100%; object-fit: cover; }

        .tm-item-body { flex: 1; min-width: 0; }
        .tm-item-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }
        .tm-item-name { font-size: 0.95rem; }
        .tm-item-role { font-size: 0.78rem; color: #64748b; }
        .tm-item-quote {
          font-size: 0.85rem;
          color: #475569;
          margin: 0;
          line-height: 1.5;
        }

        /* ===== Badges ===== */
        .tm-badge {
          font-size: 0.7rem;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }
        .tm-badge--muted { background: #f1f5f9; color: #64748b; }
        .tm-badge--accent { background: #eef2ff; color: #4338ca; }

        /* ===== Buttons ===== */
        .tm-btn {
          border: 1px solid transparent;
          border-radius: 10px;
          padding: 8px 14px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.05s;
          font-family: inherit;
          white-space: nowrap;
        }
        .tm-btn:active { transform: translateY(1px); }
        .tm-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        .tm-btn--primary {
          background: #4f46e5;
          color: #fff;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
        }
        .tm-btn--primary:hover:not(:disabled) { background: #4338ca; }

        .tm-btn--ghost {
          background: #fff;
          border-color: #e2e8f0;
          color: #334155;
        }
        .tm-btn--ghost:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }

        .tm-btn--danger {
          background: #fff;
          border-color: #fecaca;
          color: #b91c1c;
        }
        .tm-btn--danger:hover:not(:disabled) { background: #fef2f2; border-color: #fca5a5; }

        .tm-item-actions {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        /* ===== Form card ===== */
        .tm-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 22px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          position: sticky;
          top: 20px;
        }
        .tm-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .tm-card-title { font-size: 1rem; font-weight: 700; margin: 0; }

        /* ===== Fields ===== */
        .tm-field { margin-bottom: 14px; }
        .tm-field label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 6px;
        }
        .tm-req { color: #dc2626; }
        .tm-optional { color: #94a3b8; font-weight: 400; }

        .tm-field input[type="text"],
        .tm-field input[type="url"],
        .tm-field input[type="number"],
        .tm-field textarea {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 0.88rem;
          font-family: inherit;
          background: #fafbff;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
          box-sizing: border-box;
        }
        .tm-field input:focus,
        .tm-field textarea:focus {
          outline: none;
          border-color: #6366f1;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }
        .tm-field textarea { resize: vertical; min-height: 84px; }

        .tm-file { width: 100%; font-size: 0.82rem; color: #475569; }
        .tm-file::file-selector-button {
          border: 1px solid #e2e8f0;
          background: #fff;
          border-radius: 8px;
          padding: 6px 12px;
          font-size: 0.8rem;
          font-weight: 600;
          color: #334155;
          cursor: pointer;
          margin-right: 10px;
          transition: background 0.15s;
        }
        .tm-file::file-selector-button:hover { background: #f8fafc; }

        /* ===== Toggle switch ===== */
        .tm-switch {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          margin: 18px 0;
          user-select: none;
        }
        .tm-switch input { display: none; }
        .tm-switch-track {
          width: 40px;
          height: 22px;
          background: #cbd5e1;
          border-radius: 999px;
          position: relative;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .tm-switch-thumb {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 18px;
          height: 18px;
          background: #fff;
          border-radius: 50%;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
          transition: transform 0.2s;
        }
        .tm-switch input:checked + .tm-switch-track { background: #4f46e5; }
        .tm-switch input:checked + .tm-switch-track .tm-switch-thumb { transform: translateX(18px); }
        .tm-switch-label { font-size: 0.85rem; font-weight: 600; color: #334155; }

        /* ===== Messages ===== */
        .tm-msg {
          font-size: 0.85rem;
          padding: 10px 12px;
          border-radius: 10px;
          margin: 14px 0 0;
          font-weight: 500;
        }
        .tm-msg--ok {
          background: #ecfdf5;
          color: #047857;
          border: 1px solid #a7f3d0;
        }
        .tm-msg--err {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }

        /* ===== Actions ===== */
        .tm-actions { display: flex; gap: 10px; margin-top: 18px; }
        .tm-actions .tm-btn--primary { flex: 1; }

        /* ===== Mobile ===== */
        @media (max-width: 900px) { .tm-card { position: static; } }
        @media (max-width: 520px) {
          .tm-item { flex-wrap: wrap; }
          .tm-item-actions { flex-direction: row; width: 100%; }
          .tm-item-actions .tm-btn { flex: 1; }
        }
      `}</style>

      {/* ================= LIST ================= */}
      <section className={`tm-list ${pending ? 'is-pending' : ''}`}>
        <header className="tm-list-head">
          <div>
            <h2 className="tm-title">Testimonials</h2>
            <p className="tm-sub">
              {items.length} {items.length === 1 ? 'entry' : 'entries'} · manage what shows on your site
            </p>
          </div>
          <span className="tm-count-pill">{items.length}</span>
        </header>

        {items.length === 0 ? (
          <div className="tm-empty">
            <div className="tm-empty-icon">💬</div>
            <p className="tm-empty-title">No testimonials yet</p>
            <p className="tm-empty-sub">Add your first client testimonial using the form →</p>
          </div>
        ) : (
          <ul className="tm-items">
            {items.map((t) => (
              <li key={t.id} className="tm-item">
                <div className="tm-avatar">
                  {t.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.avatar_url} alt={t.name} />
                  ) : (
                    <span>{t.name?.charAt(0)?.toUpperCase() || '?'}</span>
                  )}
                </div>

                <div className="tm-item-body">
                  <div className="tm-item-top">
                    <b className="tm-item-name">{t.name}</b>
                    {t.role && <span className="tm-item-role">{t.role}</span>}
                    {!t.is_published && <span className="tm-badge tm-badge--muted">Hidden</span>}
                  </div>
                  <p className="tm-item-quote">
                    {t.quote.slice(0, 140)}
                    {t.quote.length > 140 ? '…' : ''}
                  </p>
                </div>

                <div className="tm-item-actions">
                  <button
                    type="button"
                    className="tm-btn tm-btn--ghost"
                    onClick={() => setForm({ ...t, avatar_url: t.avatar_url || '' })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="tm-btn tm-btn--danger"
                    onClick={() => remove(t)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ================= FORM ================= */}
      <form className="tm-card" onSubmit={onSubmit}>
        <header className="tm-card-head">
          <h3 className="tm-card-title">
            {form.id ? 'Edit testimonial' : 'Add testimonial'}
          </h3>
          {form.id && <span className="tm-badge tm-badge--accent">Editing</span>}
        </header>

        <input type="hidden" name="id" value={form.id} readOnly />

        <div className="tm-field">
          <label htmlFor="tm-quote">Quote <span className="tm-req">*</span></label>
          <textarea
            id="tm-quote"
            name="quote"
            required
            rows={4}
            placeholder="What did the client say about your work?"
            value={form.quote}
            onChange={(e) => set('quote', e.target.value)}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="tm-name">Client name <span className="tm-req">*</span></label>
          <input
            id="tm-name"
            type="text"
            name="name"
            required
            placeholder="e.g. Priya Sharma"
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="tm-role">Role / location</label>
          <input
            id="tm-role"
            type="text"
            name="role"
            placeholder="Homeowner · Rohini, Delhi"
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="tm-file">Upload photo <span className="tm-optional">(optional)</span></label>
          <input
            id="tm-file"
            type="file"
            name="file"
            accept="image/*"
            ref={fileRef}
            className="tm-file"
          />
        </div>

        <div className="tm-field">
          <label htmlFor="tm-url">…or photo URL</label>
          <input
            id="tm-url"
            type="url"
            name="avatar_url"
            placeholder="https://…"
            value={form.avatar_url}
            onChange={(e) => set('avatar_url', e.target.value)}
          />
        </div>

        <div className="tm-field">
          <label htmlFor="tm-sort">Sort order</label>
          <input
            id="tm-sort"
            type="number"
            name="sort_order"
            value={form.sort_order}
            onChange={(e) => set('sort_order', e.target.value)}
          />
        </div>

        <label className="tm-switch">
          <input
            type="checkbox"
            name="is_published"
            checked={form.is_published}
            onChange={(e) => set('is_published', e.target.checked)}
          />
          <span className="tm-switch-track"><span className="tm-switch-thumb" /></span>
          <span className="tm-switch-label">Published on site</span>
        </label>

        {msg.text && (
          <p className={`tm-msg ${msg.type === 'ok' ? 'tm-msg--ok' : 'tm-msg--err'}`}>
            {msg.text}
          </p>
        )}

        <div className="tm-actions">
          <button type="submit" className="tm-btn tm-btn--primary" disabled={pending}>
            {pending ? 'Saving…' : form.id ? 'Update testimonial' : 'Add testimonial'}
          </button>
          {form.id && (
            <button type="button" className="tm-btn tm-btn--ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}