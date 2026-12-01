'use client';

import { useRef, useState, useTransition } from 'react';
import { deleteTestimonial, saveTestimonial } from '@/app/admin/actions';

const blank = { id: '', quote: '', name: '', role: '', avatar_url: '', is_published: true, sort_order: 0 };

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
    <div className="adm-grid">
      <div style={{ opacity: pending ? 0.7 : 1 }}>
        {items.length === 0 && <div className="adm-empty">No testimonials yet.</div>}
        {items.map((t) => (
          <div className="adm-item" key={t.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {t.avatar_url ? <img src={t.avatar_url} alt={t.name} style={{ width: 56, height: 56, borderRadius: '50%' }} /> : <div style={{ width: 56 }} />}
            <div className="t">
              <b>{t.name}</b>
              <span className="adm-meta">{t.role}</span>
              <div className="adm-meta" style={{ whiteSpace: 'normal' }}>{t.quote.slice(0, 110)}{t.quote.length > 110 ? '…' : ''}</div>
              {!t.is_published && <span className="adm-tag">hidden</span>}
            </div>
            <button className="adm-btn ghost sm" onClick={() => setForm({ ...t, avatar_url: t.avatar_url || '' })}>Edit</button>
            <button className="adm-btn danger sm" onClick={() => remove(t)}>Delete</button>
          </div>
        ))}
      </div>

      <form className="adm-card" onSubmit={onSubmit}>
        <h3>{form.id ? 'Edit testimonial' : 'Add testimonial'}</h3>
        <input type="hidden" name="id" value={form.id} readOnly />
        <label>Quote *</label>
        <textarea name="quote" required value={form.quote} onChange={(e) => set('quote', e.target.value)} />
        <label>Client name *</label>
        <input type="text" name="name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
        <label>Role / location</label>
        <input type="text" name="role" placeholder="Homeowner · Rohini, Delhi" value={form.role} onChange={(e) => set('role', e.target.value)} />
        <label>Upload photo (optional)</label>
        <input type="file" name="file" accept="image/*" ref={fileRef} />
        <label>…or photo URL</label>
        <input type="url" name="avatar_url" value={form.avatar_url} onChange={(e) => set('avatar_url', e.target.value)} />
        <label>Sort order</label>
        <input type="number" name="sort_order" value={form.sort_order} onChange={(e) => set('sort_order', e.target.value)} />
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
