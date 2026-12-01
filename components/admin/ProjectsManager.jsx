'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { deleteProject, saveProject } from '@/app/admin/actions';

const blank = {
  id: '',
  title: '',
  meta: '',
  category: 'residential',
  image_url: '',
  show_on_home: false,
  is_published: true,
  sort_order: 0,
};

const CATEGORIES = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'renovation', label: 'Renovation' },
];

export default function ProjectsManager({ items }) {
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);        // modal open/close
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [pending, start] = useTransition();
  const fileRef = useRef(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Close modal on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && closeModal();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  function openAdd() {
    setForm(blank);
    setMsg({ type: '', text: '' });
    if (fileRef.current) fileRef.current.value = '';
    setOpen(true);
  }

  function openEdit(p) {
    setForm({ ...p, id: p.id, image_url: p.image_url || '' });
    setMsg({ type: '', text: '' });
    if (fileRef.current) fileRef.current.value = '';
    setOpen(true);
  }

  function closeModal() {
    setOpen(false);
    setForm(blank);
    setMsg({ type: '', text: '' });
    if (fileRef.current) fileRef.current.value = '';
  }

  function onSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveProject(fd);
      if (r.ok) {
        setMsg({ type: 'ok', text: form.id ? 'Project updated.' : 'Project added.' });
        // Close after short delay so user sees success
        setTimeout(() => closeModal(), 600);
      } else setMsg({ type: 'err', text: r.error });
    });
  }

  function remove(p) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    start(async () => {
      const r = await deleteProject(p.id);
      setMsg(r.ok ? { type: 'ok', text: 'Deleted.' } : { type: 'err', text: r.error });
      if (form.id === p.id) closeModal();
    });
  }

  return (
    <div className="pm-shell">
      <style>{`
        .pm-shell {
          font-family: inherit;
          color: #0f172a;
        }

        /* ===== List panel ===== */
        .pm-list {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: opacity 0.2s;
        }
        .pm-list.is-pending { opacity: 0.65; pointer-events: none; }

        .pm-list-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
          gap: 12px;
        }
        .pm-title { font-size: 1.1rem; font-weight: 700; margin: 0; }
        .pm-sub { margin: 4px 0 0; font-size: 0.82rem; color: #64748b; }

        .pm-head-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .pm-count-pill {
          background: #eef2ff;
          color: #4338ca;
          font-size: 0.78rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
          white-space: nowrap;
        }

        /* ===== Empty state ===== */
        .pm-empty {
          text-align: center;
          padding: 40px 20px;
          border: 1.5px dashed #e2e8f0;
          border-radius: 12px;
          background: #fafbff;
        }
        .pm-empty-icon { font-size: 2rem; margin-bottom: 8px; }
        .pm-empty-title { font-weight: 600; margin: 0 0 4px; }
        .pm-empty-sub { font-size: 0.85rem; color: #64748b; margin: 0 0 14px; }

        /* ===== Items ===== */
        .pm-items {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .pm-item {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          padding: 12px;
          border: 1px solid #eef0f4;
          border-radius: 14px;
          background: #fff;
          transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
        }
        .pm-item:hover {
          border-color: #c7d2fe;
          box-shadow: 0 4px 16px rgba(67, 56, 202, 0.06);
          transform: translateY(-1px);
        }

        .pm-thumb {
          flex: 0 0 88px;
          width: 88px;
          height: 88px;
          border-radius: 12px;
          overflow: hidden;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 700;
          font-size: 1.2rem;
        }
        .pm-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .pm-item-body { flex: 1; min-width: 0; }
        .pm-item-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }
        .pm-item-name { font-size: 0.95rem; }
        .pm-item-meta { font-size: 0.8rem; color: #64748b; margin: 0 0 8px; }

        .pm-tags { display: flex; flex-wrap: wrap; gap: 6px; }

        /* ===== Badges ===== */
        .pm-badge {
          font-size: 0.68rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 999px;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .pm-badge--home { background: #ecfdf5; color: #047857; }
        .pm-badge--muted { background: #f1f5f9; color: #64748b; }
        .pm-badge--accent { background: #eef2ff; color: #4338ca; }
        .pm-badge--cat { background: #f5f3ff; color: #6d28d9; }

        /* ===== Buttons ===== */
        .pm-btn {
          border: 1px solid transparent;
          border-radius: 10px;
          padding: 8px 14px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.05s;
          font-family: inherit;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .pm-btn:active { transform: translateY(1px); }
        .pm-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        .pm-btn--primary {
          background: #4f46e5;
          color: #fff;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
        }
        .pm-btn--primary:hover:not(:disabled) { background: #4338ca; }

        .pm-btn--ghost {
          background: #fff;
          border-color: #e2e8f0;
          color: #334155;
        }
        .pm-btn--ghost:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }

        .pm-btn--danger {
          background: #fff;
          border-color: #fecaca;
          color: #b91c1c;
        }
        .pm-btn--danger:hover:not(:disabled) { background: #fef2f2; border-color: #fca5a5; }

        .pm-item-actions {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        /* ================= MODAL ================= */
        .pm-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 40px 16px;
          overflow-y: auto;
          animation: pm-fade-in 0.18s ease-out;
        }
        @keyframes pm-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .pm-modal {
          background: #fff;
          border-radius: 18px;
          width: 100%;
          max-width: 560px;
          box-shadow: 0 24px 64px rgba(15, 23, 42, 0.25);
          overflow: hidden;
          animation: pm-slide-up 0.22s ease-out;
          margin: auto;
        }
        @keyframes pm-slide-up {
          from { opacity: 0; transform: translateY(16px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .pm-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 22px;
          border-bottom: 1px solid #eef0f4;
          background: #fafbff;
        }
        .pm-modal-title {
          font-size: 1.05rem;
          font-weight: 700;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .pm-modal-close {
          background: transparent;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          font-size: 1.2rem;
          color: #64748b;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background 0.15s, color 0.15s;
        }
        .pm-modal-close:hover { background: #eef0f4; color: #0f172a; }

        .pm-modal-body {
          padding: 20px 22px;
          max-height: calc(100vh - 220px);
          overflow-y: auto;
        }

        .pm-modal-foot {
          display: flex;
          gap: 10px;
          padding: 16px 22px;
          border-top: 1px solid #eef0f4;
          background: #fafbff;
        }
        .pm-modal-foot .pm-btn--primary { flex: 1; }

        /* ===== Fields ===== */
        .pm-field { margin-bottom: 14px; }
        .pm-field label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          color: #334155;
          margin-bottom: 6px;
        }
        .pm-req { color: #dc2626; }
        .pm-optional { color: #94a3b8; font-weight: 400; }
        .pm-hint { font-size: 0.75rem; color: #94a3b8; margin-top: 4px; }

        .pm-field input[type="text"],
        .pm-field input[type="url"],
        .pm-field input[type="number"],
        .pm-field textarea,
        .pm-field select {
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
        .pm-field input:focus,
        .pm-field textarea:focus,
        .pm-field select:focus {
          outline: none;
          border-color: #6366f1;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        .pm-file { width: 100%; font-size: 0.82rem; color: #475569; }
        .pm-file::file-selector-button {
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
        .pm-file::file-selector-button:hover { background: #f8fafc; }

        /* Image preview */
        .pm-preview {
          margin-top: 10px;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          height: 140px;
          background: #f8fafc;
        }
        .pm-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .pm-preview-empty {
          display: grid;
          place-items: center;
          height: 100%;
          color: #94a3b8;
          font-size: 0.8rem;
        }

        /* ===== Toggle switches ===== */
        .pm-switches {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 6px 0 14px;
          padding: 14px;
          background: #fafbff;
          border: 1px solid #eef0f4;
          border-radius: 12px;
        }
        .pm-switch {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          user-select: none;
        }
        .pm-switch input { display: none; }
        .pm-switch-track {
          width: 40px;
          height: 22px;
          background: #cbd5e1;
          border-radius: 999px;
          position: relative;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .pm-switch-thumb {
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
        .pm-switch input:checked + .pm-switch-track { background: #4f46e5; }
        .pm-switch input:checked + .pm-switch-track .pm-switch-thumb { transform: translateX(18px); }
        .pm-switch-label { font-size: 0.85rem; font-weight: 600; color: #334155; }
        .pm-switch-label small {
          display: block;
          font-size: 0.72rem;
          font-weight: 400;
          color: #94a3b8;
        }

        /* ===== Messages ===== */
        .pm-msg {
          font-size: 0.85rem;
          padding: 10px 12px;
          border-radius: 10px;
          margin: 12px 0 0;
          font-weight: 500;
        }
        .pm-msg--ok {
          background: #ecfdf5;
          color: #047857;
          border: 1px solid #a7f3d0;
        }
        .pm-msg--err {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }

        /* ===== Mobile ===== */
        @media (max-width: 520px) {
          .pm-item { flex-wrap: wrap; }
          .pm-thumb { flex: 0 0 72px; width: 72px; height: 72px; }
          .pm-item-actions { flex-direction: row; width: 100%; }
          .pm-item-actions .pm-btn { flex: 1; }
          .pm-modal-backdrop { padding: 0; }
          .pm-modal {
            border-radius: 0;
            min-height: 100vh;
            max-width: 100%;
          }
          .pm-modal-body { max-height: none; }
        }
      `}</style>

      {/* ================= LIST ================= */}
      <section className={`pm-list ${pending ? 'is-pending' : ''}`}>
        <header className="pm-list-head">
          <div>
            <h2 className="pm-title">Projects</h2>
            <p className="pm-sub">
              {items.length} {items.length === 1 ? 'project' : 'projects'} · manage your portfolio
            </p>
          </div>
          <div className="pm-head-right">
            <span className="pm-count-pill">{items.length}</span>
            <button type="button" className="pm-btn pm-btn--primary" onClick={openAdd}>
              + Add
            </button>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="pm-empty">
            <div className="pm-empty-icon">🏗️</div>
            <p className="pm-empty-title">No projects yet</p>
            <p className="pm-empty-sub">Add your first project to get started</p>
            <button type="button" className="pm-btn pm-btn--primary" onClick={openAdd}>
              + Add project
            </button>
          </div>
        ) : (
          <ul className="pm-items">
            {items.map((p) => (
              <li key={p.id} className="pm-item">
                <div className="pm-thumb">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image_url} alt={p.title} />
                  ) : (
                    <span>🏗️</span>
                  )}
                </div>

                <div className="pm-item-body">
                  <div className="pm-item-top">
                    <b className="pm-item-name">{p.title}</b>
                  </div>
                  {p.meta && <p className="pm-item-meta">{p.meta}</p>}

                  <div className="pm-tags">
                    {p.category && (
                      <span className="pm-badge pm-badge--cat">{p.category}</span>
                    )}
                    {p.show_on_home && (
                      <span className="pm-badge pm-badge--home">★ Home</span>
                    )}
                    {!p.is_published && (
                      <span className="pm-badge pm-badge--muted">Hidden</span>
                    )}
                  </div>
                </div>

                <div className="pm-item-actions">
                  <button
                    type="button"
                    className="pm-btn pm-btn--ghost"
                    onClick={() => openEdit(p)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="pm-btn pm-btn--danger"
                    onClick={() => remove(p)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ================= MODAL ================= */}
      {open && (
        <div
          className="pm-modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="pm-modal" role="dialog" aria-modal="true" aria-labelledby="pm-modal-title">
            <div className="pm-modal-head">
              <h3 className="pm-modal-title" id="pm-modal-title">
                {form.id ? 'Edit project' : 'Add project'}
                {form.id && <span className="pm-badge pm-badge--accent">Editing</span>}
              </h3>
              <button
                type="button"
                className="pm-modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={onSubmit}>
              <div className="pm-modal-body">
                <input type="hidden" name="id" value={form.id} readOnly />

                <div className="pm-field">
                  <label htmlFor="pm-title">Title <span className="pm-req">*</span></label>
                  <input
                    id="pm-title"
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. Modern 3BHK Interior"
                    value={form.title}
                    onChange={(e) => set('title', e.target.value)}
                  />
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-meta">Location / type line</label>
                  <input
                    id="pm-meta"
                    type="text"
                    name="meta"
                    placeholder="Residential · South Delhi"
                    value={form.meta}
                    onChange={(e) => set('meta', e.target.value)}
                  />
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-cat">Category</label>
                  <select
                    id="pm-cat"
                    name="category"
                    value={form.category}
                    onChange={(e) => set('category', e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-file">Upload image <span className="pm-optional">(max 4 MB)</span></label>
                  <input
                    id="pm-file"
                    type="file"
                    name="file"
                    accept="image/*"
                    ref={fileRef}
                    className="pm-file"
                  />
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-url">…or image URL</label>
                  <input
                    id="pm-url"
                    type="url"
                    name="image_url"
                    placeholder="https://…"
                    value={form.image_url}
                    onChange={(e) => set('image_url', e.target.value)}
                  />
                  <div className="pm-preview">
                    {form.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={form.image_url}
                        alt="Preview"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                      />
                    ) : (
                      <div className="pm-preview-empty">Image preview</div>
                    )}
                  </div>
                </div>

                <div className="pm-field">
                  <label htmlFor="pm-sort">Sort order</label>
                  <input
                    id="pm-sort"
                    type="number"
                    name="sort_order"
                    value={form.sort_order}
                    onChange={(e) => set('sort_order', e.target.value)}
                  />
                  <p className="pm-hint">Lower number = shown first</p>
                </div>

                <div className="pm-switches">
                  <label className="pm-switch">
                    <input
                      type="checkbox"
                      name="show_on_home"
                      checked={form.show_on_home}
                      onChange={(e) => set('show_on_home', e.target.checked)}
                    />
                    <span className="pm-switch-track"><span className="pm-switch-thumb" /></span>
                    <span className="pm-switch-label">
                      Show on home page
                      <small>Feature this project on the homepage</small>
                    </span>
                  </label>

                  <label className="pm-switch">
                    <input
                      type="checkbox"
                      name="is_published"
                      checked={form.is_published}
                      onChange={(e) => set('is_published', e.target.checked)}
                    />
                    <span className="pm-switch-track"><span className="pm-switch-thumb" /></span>
                    <span className="pm-switch-label">
                      Published
                      <small>Visible on the public site</small>
                    </span>
                  </label>
                </div>

                {msg.text && (
                  <p className={`pm-msg ${msg.type === 'ok' ? 'pm-msg--ok' : 'pm-msg--err'}`}>
                    {msg.text}
                  </p>
                )}
              </div>

              <div className="pm-modal-foot">
                <button type="submit" className="pm-btn pm-btn--primary" disabled={pending}>
                  {pending ? 'Saving…' : form.id ? 'Update project' : 'Add project'}
                </button>
                <button type="button" className="pm-btn pm-btn--ghost" onClick={closeModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}