'use client';

import { useRef, useState, useTransition } from 'react';
import { deleteProject, saveProject } from '@/app/admin/actions';

const blank = { id: '', title: '', meta: '', category: 'residential', image_url: '', show_on_home: false, is_published: true, sort_order: 0 };

export default function ProjectsManager({ items }) {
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
      const r = await saveProject(fd);
      if (r.ok) {
        setMsg({ type: 'ok', text: form.id ? 'Project updated.' : 'Project added.' });
        reset();
      } else setMsg({ type: 'err', text: r.error });
    });
  }

  function remove(p) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    start(async () => {
      const r = await deleteProject(p.id);
      setMsg(r.ok ? { type: 'ok', text: 'Deleted.' } : { type: 'err', text: r.error });
      if (form.id === p.id) reset();
    });
  }

  return (
    <div className="adm-grid">
      <div style={{ opacity: pending ? 0.7 : 1 }}>
        {items.length === 0 && <div className="adm-empty">No projects yet.</div>}
        {items.map((p) => (
          <div className="adm-item" key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image_url} alt={p.title} />
            <div className="t">
              <b>{p.title}</b>
              <span className="adm-meta">{p.meta} · {p.category}</span>
              <div>
                {p.show_on_home && <span className="adm-tag appointment">home</span>}{' '}
                {!p.is_published && <span className="adm-tag">hidden</span>}
              </div>
            </div>
            <button className="adm-btn ghost sm" onClick={() => setForm({ ...p, id: p.id })}>Edit</button>
            <button className="adm-btn danger sm" onClick={() => remove(p)}>Delete</button>
          </div>
        ))}
      </div>

      <form className="adm-card" onSubmit={onSubmit}>
        <h3>{form.id ? 'Edit project' : 'Add project'}</h3>
        <input type="hidden" name="id" value={form.id} readOnly />
        <label>Title *</label>
        <input type="text" name="title" required value={form.title} onChange={(e) => set('title', e.target.value)} />
        <label>Location / type line</label>
        <input type="text" name="meta" placeholder="Residential · South Delhi" value={form.meta} onChange={(e) => set('meta', e.target.value)} />
        <label>Category</label>
        <select name="category" value={form.category} onChange={(e) => set('category', e.target.value)}>
          <option value="residential">Residential</option>
          <option value="commercial">Commercial</option>
          <option value="renovation">Renovation</option>
        </select>
        <label>Upload image (max 4 MB)</label>
        <input type="file" name="file" accept="image/*" ref={fileRef} />
        <label>…or image URL</label>
        <input type="url" name="image_url" placeholder="https://…" value={form.image_url} onChange={(e) => set('image_url', e.target.value)} />
        <label>Sort order (lower = first)</label>
        <input type="number" name="sort_order" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
        <label className="adm-check"><input type="checkbox" name="show_on_home" checked={form.show_on_home} onChange={(e) => set('show_on_home', e.target.checked)} /> Show on home page</label>
        <label className="adm-check"><input type="checkbox" name="is_published" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} /> Published</label>
        {msg.text && <p className={msg.type === 'ok' ? 'adm-ok' : 'adm-err'}>{msg.text}</p>}
        <p style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          <button className="adm-btn" disabled={pending}>{pending ? 'Saving…' : form.id ? 'Update' : 'Add'}</button>
          {form.id && <button type="button" className="adm-btn ghost" onClick={reset}>Cancel</button>}
        </p>
      </form>
    </div>
  );
}
