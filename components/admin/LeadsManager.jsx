'use client';

import { useMemo, useState, useTransition } from 'react';
import { deleteLead, setLeadNotes, setLeadStatus } from '@/app/admin/actions';

const fmt = (d) =>
  new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

function LeadCard({ lead }) {
  const [pending, start] = useTransition();
  const [notes, setNotes] = useState(lead.notes || '');
  const [msg, setMsg] = useState('');
  const digits = lead.phone.replace(/\D/g, '');
  const wa = `https://wa.me/${digits.length === 10 ? '91' + digits : digits}`;

  const act = (fn, okMsg) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? okMsg || '' : r.error);
    });

  return (
    <div className="adm-card" style={{ opacity: pending ? 0.6 : 1 }}>
      <div className="adm-lead-head">
        <div>
          <h3>{lead.name}</h3>
          <span className="adm-meta">{fmt(lead.created_at)}</span>
        </div>
        <div>
          <span className={`adm-tag ${lead.type}`}>{lead.type}</span> <span className={`adm-tag ${lead.status}`}>{lead.status}</span>
        </div>
      </div>

      <div className="adm-lead-body">
        <div>
          <a href={`tel:${lead.phone}`}>{lead.phone}</a>
          {lead.email && <> · <a href={`mailto:${lead.email}`}>{lead.email}</a></>}
        </div>
        {lead.service && <div className="adm-meta">Service: {lead.service}</div>}
        {lead.subject && <div><b>{lead.subject}</b></div>}
        {lead.message && <div className="adm-msg">{lead.message}</div>}
        <textarea
          placeholder="Private notes (only you can see this)…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ minHeight: 56 }}
        />
      </div>

      <div className="adm-actions">
        <select value={lead.status} onChange={(e) => act(() => setLeadStatus(lead.id, e.target.value))} disabled={pending}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <button className="adm-btn ghost sm" disabled={pending || notes === (lead.notes || '')} onClick={() => act(() => setLeadNotes(lead.id, notes), 'Notes saved')}>
          Save notes
        </button>
        <a className="adm-btn ghost sm" href={`tel:${lead.phone}`}>Call</a>
        <a className="adm-btn ghost sm" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
        <button
          className="adm-btn danger sm"
          disabled={pending}
          onClick={() => confirm(`Delete lead from ${lead.name}?`) && act(() => deleteLead(lead.id))}
        >
          Delete
        </button>
        {msg && <span className={msg === 'Notes saved' ? 'adm-ok' : 'adm-err'}>{msg}</span>}
      </div>
    </div>
  );
}

export default function LeadsManager({ leads }) {
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (status === 'all' || l.status === status) &&
        (type === 'all' || l.type === type) &&
        (!needle || [l.name, l.phone, l.email, l.service, l.subject, l.message].join(' ').toLowerCase().includes(needle))
    );
  }, [leads, status, type, q]);

  return (
    <>
      <div className="adm-bar">
        <input type="search" placeholder="Search name, phone, email…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All types</option>
          <option value="contact">Contact form</option>
          <option value="appointment">Appointments</option>
        </select>
        <a className="adm-btn ghost" href="/api/admin/leads-csv">Export CSV</a>
      </div>

      {shown.length === 0 ? (
        <div className="adm-empty">No leads match.</div>
      ) : (
        shown.map((l) => <LeadCard key={l.id} lead={l} />)
      )}
    </>
  );
}
