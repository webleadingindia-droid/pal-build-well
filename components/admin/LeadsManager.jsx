'use client';

import { useMemo, useState, useTransition } from 'react';
import { deleteLead, setLeadNotes, setLeadStatus } from '@/app/admin/actions';

const fmt = (d) =>
  new Date(d).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

const STATUS_META = {
  new:       { label: 'New',       color: '#4338ca', bg: '#eef2ff' },
  contacted: { label: 'Contacted', color: '#b45309', bg: '#fef3c7' },
  closed:    { label: 'Closed',    color: '#047857', bg: '#ecfdf5' },
};

const TYPE_META = {
  contact:     { label: 'Contact form', icon: '✉️' },
  appointment: { label: 'Appointment',  icon: '📅' },
};

/* ============================================================
   Individual lead card
   ============================================================ */
function LeadCard({ lead }) {
  const [pending, start] = useTransition();
  const [notes, setNotes] = useState(lead.notes || '');
  const [msg, setMsg] = useState('');
  const [expanded, setExpanded] = useState(false);

  const digits = lead.phone.replace(/\D/g, '');
  const wa = `https://wa.me/${digits.length === 10 ? '91' + digits : digits}`;
  const statusMeta = STATUS_META[lead.status] || STATUS_META.new;
  const typeMeta = TYPE_META[lead.type] || { label: lead.type, icon: '📝' };
  const initials = lead.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const act = (fn, okMsg) =>
    start(async () => {
      const r = await fn();
      setMsg(r.ok ? okMsg || '' : r.error);
      if (okMsg) setTimeout(() => setMsg(''), 2200);
    });

  const hasNotesChanged = notes !== (lead.notes || '');

  return (
    <article className={`lm-card ${pending ? 'is-pending' : ''}`}>
      {/* Head */}
      <header className="lm-card-head">
        <div className="lm-avatar" data-type={lead.type}>{initials}</div>

        <div className="lm-head-info">
          <div className="lm-name-row">
            <h3 className="lm-name">{lead.name}</h3>
            <span
              className="lm-badge"
              style={{ color: statusMeta.color, background: statusMeta.bg }}
            >
              <span className="lm-badge-dot" style={{ background: statusMeta.color }} />
              {statusMeta.label}
            </span>
          </div>
          <div className="lm-meta-row">
            <span className="lm-chip">
              {typeMeta.icon} {typeMeta.label}
            </span>
            <span className="lm-time">🕒 {fmt(lead.created_at)}</span>
          </div>
        </div>

        <button
          type="button"
          className="lm-expand"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded ? '▲' : '▼'}
        </button>
      </header>

      {/* Contact row — always visible */}
      <div className="lm-contact">
        <a className="lm-contact-link" href={`tel:${lead.phone}`}>
          <span className="lm-contact-icon">📞</span> {lead.phone}
        </a>
        {lead.email && (
          <a className="lm-contact-link" href={`mailto:${lead.email}`}>
            <span className="lm-contact-icon">✉️</span> {lead.email}
          </a>
        )}
      </div>

      {/* Details — collapsible */}
      {expanded && (
        <div className="lm-details">
          {lead.service && (
            <div className="lm-detail-row">
              <span className="lm-detail-label">Service</span>
              <span>{lead.service}</span>
            </div>
          )}
          {lead.subject && (
            <div className="lm-detail-row">
              <span className="lm-detail-label">Subject</span>
              <span>{lead.subject}</span>
            </div>
          )}
          {lead.message && (
            <blockquote className="lm-message">{lead.message}</blockquote>
          )}
        </div>
      )}

      {/* Notes */}
      <div className="lm-notes">
        <label className="lm-notes-label">Private notes</label>
        <textarea
          className="lm-notes-input"
          placeholder="Only you can see this…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
        />
      </div>

      {/* Actions */}
      <footer className="lm-actions">
        <div className="lm-actions-left">
          <select
            className="lm-select"
            value={lead.status}
            onChange={(e) => act(() => setLeadStatus(lead.id, e.target.value))}
            disabled={pending}
          >
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>

          <button
            type="button"
            className="lm-btn lm-btn--primary"
            disabled={pending || !hasNotesChanged}
            onClick={() => act(() => setLeadNotes(lead.id, notes), 'Notes saved')}
          >
            {pending ? 'Saving…' : 'Save notes'}
          </button>
        </div>

        <div className="lm-actions-right">
          <a className="lm-btn lm-btn--ghost" href={`tel:${lead.phone}`}>📞 Call</a>
          <a className="lm-btn lm-btn--ghost" href={wa} target="_blank" rel="noreferrer">💬 WhatsApp</a>
          <button
            type="button"
            className="lm-btn lm-btn--danger"
            disabled={pending}
            onClick={() =>
              confirm(`Delete lead from ${lead.name}?`) && act(() => deleteLead(lead.id))
            }
          >
            🗑 Delete
          </button>
        </div>

        {msg && (
          <span className={`lm-msg ${msg === 'Notes saved' ? 'lm-msg--ok' : 'lm-msg--err'}`}>
            {msg}
          </span>
        )}
      </footer>
    </article>
  );
}

/* ============================================================
   Main manager
   ============================================================ */
export default function LeadsManager({ leads }) {
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');

  const counts = useMemo(() => {
    return {
      all: leads.length,
      new: leads.filter((l) => l.status === 'new').length,
      contacted: leads.filter((l) => l.status === 'contacted').length,
      closed: leads.filter((l) => l.status === 'closed').length,
    };
  }, [leads]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (status === 'all' || l.status === status) &&
        (type === 'all' || l.type === type) &&
        (!needle ||
          [l.name, l.phone, l.email, l.service, l.subject, l.message]
            .join(' ')
            .toLowerCase()
            .includes(needle))
    );
  }, [leads, status, type, q]);

  return (
    <div className="lm-shell">
      <style>{`
        .lm-shell {
          font-family: inherit;
          color: #0f172a;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        /* ===== Stats ===== */
        .lm-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }
        @media (max-width: 700px) {
          .lm-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .lm-stat {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          padding: 14px 16px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          display: flex;
          flex-direction: column;
          gap: 4px;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .lm-stat:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
        }
        .lm-stat-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .lm-stat-value {
          font-size: 1.6rem;
          font-weight: 700;
          line-height: 1.1;
        }
        .lm-stat--new       .lm-stat-value { color: #4338ca; }
        .lm-stat--contacted .lm-stat-value { color: #b45309; }
        .lm-stat--closed    .lm-stat-value { color: #047857; }

        /* ===== Toolbar ===== */
        .lm-toolbar {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          padding: 12px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .lm-search {
          flex: 1 1 240px;
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fafbff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 0 12px;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
        }
        .lm-search:focus-within {
          border-color: #6366f1;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }
        .lm-search-icon { font-size: 0.9rem; color: #94a3b8; }
        .lm-search input {
          flex: 1;
          border: none;
          outline: none;
          background: transparent;
          padding: 10px 0;
          font-size: 0.88rem;
          font-family: inherit;
          color: #0f172a;
        }

        .lm-toolbar select {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 9px 12px;
          font-size: 0.85rem;
          font-family: inherit;
          background: #fafbff;
          color: #334155;
          cursor: pointer;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
        }
        .lm-toolbar select:focus {
          outline: none;
          border-color: #6366f1;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        /* ===== Buttons ===== */
        .lm-btn {
          border: 1px solid transparent;
          border-radius: 10px;
          padding: 8px 14px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.05s;
          font-family: inherit;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
        }
        .lm-btn:active { transform: translateY(1px); }
        .lm-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        .lm-btn--primary {
          background: #4f46e5;
          color: #fff;
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
        }
        .lm-btn--primary:hover:not(:disabled) { background: #4338ca; }

        .lm-btn--ghost {
          background: #fff;
          border-color: #e2e8f0;
          color: #334155;
        }
        .lm-btn--ghost:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }

        .lm-btn--danger {
          background: #fff;
          border-color: #fecaca;
          color: #b91c1c;
        }
        .lm-btn--danger:hover:not(:disabled) { background: #fef2f2; border-color: #fca5a5; }

        /* ===== Empty ===== */
        .lm-empty {
          text-align: center;
          padding: 48px 20px;
          border: 1.5px dashed #e2e8f0;
          border-radius: 14px;
          background: #fafbff;
        }
        .lm-empty-icon { font-size: 2rem; margin-bottom: 8px; }
        .lm-empty-title { font-weight: 600; margin: 0 0 4px; }
        .lm-empty-sub { font-size: 0.85rem; color: #64748b; margin: 0; }

        /* ===== Cards list ===== */
        .lm-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .lm-card {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: opacity 0.2s, box-shadow 0.15s, border-color 0.15s;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .lm-card:hover {
          border-color: #c7d2fe;
          box-shadow: 0 6px 20px rgba(67, 56, 202, 0.06);
        }
        .lm-card.is-pending { opacity: 0.65; pointer-events: none; }

        /* Head */
        .lm-card-head {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }
        .lm-avatar {
          flex: 0 0 44px;
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: grid;
          place-items: center;
          color: #fff;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.02em;
        }
        .lm-avatar[data-type="appointment"] {
          background: linear-gradient(135deg, #0ea5e9, #6366f1);
        }

        .lm-head-info { flex: 1; min-width: 0; }
        .lm-name-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }
        .lm-name {
          font-size: 1rem;
          font-weight: 700;
          margin: 0;
          line-height: 1.2;
        }
        .lm-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.7rem;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          text-transform: capitalize;
        }
        .lm-badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }
        .lm-meta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
          font-size: 0.78rem;
          color: #64748b;
        }
        .lm-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 500;
          color: #475569;
        }
        .lm-time { display: inline-flex; align-items: center; gap: 4px; }

        .lm-expand {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          font-size: 0.7rem;
          color: #64748b;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          flex-shrink: 0;
        }
        .lm-expand:hover { background: #eef0f4; color: #0f172a; }

        /* Contact row */
        .lm-contact {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 16px;
          font-size: 0.85rem;
        }
        .lm-contact-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #4f46e5;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.15s;
        }
        .lm-contact-link:hover { color: #4338ca; text-decoration: underline; }
        .lm-contact-icon { font-size: 0.9rem; }

        /* Details */
        .lm-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px;
          background: #fafbff;
          border: 1px solid #eef0f4;
          border-radius: 12px;
          animation: lm-slide-down 0.18s ease-out;
        }
        @keyframes lm-slide-down {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .lm-detail-row {
          display: flex;
          gap: 10px;
          font-size: 0.85rem;
        }
        .lm-detail-label {
          font-weight: 600;
          color: #64748b;
          min-width: 70px;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .lm-message {
          margin: 0;
          padding: 10px 12px;
          background: #fff;
          border-left: 3px solid #6366f1;
          border-radius: 6px;
          font-size: 0.85rem;
          color: #475569;
          line-height: 1.5;
          white-space: pre-wrap;
        }

        /* Notes */
        .lm-notes { display: flex; flex-direction: column; gap: 6px; }
        .lm-notes-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .lm-notes-input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 9px 12px;
          font-size: 0.85rem;
          font-family: inherit;
          background: #fafbff;
          resize: vertical;
          min-height: 56px;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
          box-sizing: border-box;
          color: #0f172a;
        }
        .lm-notes-input:focus {
          outline: none;
          border-color: #6366f1;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        /* Actions */
        .lm-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #eef0f4;
        }
        .lm-actions-left {
          display: flex;
          gap: 8px;
          align-items: center;
          flex-wrap: wrap;
        }
        .lm-actions-right {
          display: flex;
          gap: 8px;
          margin-left: auto;
          flex-wrap: wrap;
        }
        .lm-select {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 0.82rem;
          font-family: inherit;
          background: #fafbff;
          color: #334155;
          cursor: pointer;
          font-weight: 500;
        }
        .lm-select:focus {
          outline: none;
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        /* Feedback */
        .lm-msg {
          font-size: 0.8rem;
          font-weight: 500;
          padding: 6px 10px;
          border-radius: 8px;
          animation: lm-fade-in 0.18s ease-out;
        }
        @keyframes lm-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .lm-msg--ok { background: #ecfdf5; color: #047857; }
        .lm-msg--err { background: #fef2f2; color: #b91c1c; }

        /* Mobile */
        @media (max-width: 600px) {
          .lm-actions { flex-direction: column; align-items: stretch; }
          .lm-actions-left, .lm-actions-right { width: 100%; }
          .lm-actions-right { margin-left: 0; }
          .lm-actions-right .lm-btn,
          .lm-actions-left .lm-btn,
          .lm-select { flex: 1; justify-content: center; }
        }
      `}</style>

      {/* ===== Stats ===== */}
      <div className="lm-stats">
        <div className="lm-stat">
          <span className="lm-stat-label">Total</span>
          <span className="lm-stat-value">{counts.all}</span>
        </div>
        <div className="lm-stat lm-stat--new">
          <span className="lm-stat-label">New</span>
          <span className="lm-stat-value">{counts.new}</span>
        </div>
        <div className="lm-stat lm-stat--contacted">
          <span className="lm-stat-label">Contacted</span>
          <span className="lm-stat-value">{counts.contacted}</span>
        </div>
        <div className="lm-stat lm-stat--closed">
          <span className="lm-stat-label">Closed</span>
          <span className="lm-stat-value">{counts.closed}</span>
        </div>
      </div>

      {/* ===== Toolbar ===== */}
      <div className="lm-toolbar">
        <label className="lm-search">
          <span className="lm-search-icon">🔍</span>
          <input
            type="search"
            placeholder="Search name, phone, email…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>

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

        <a className="lm-btn lm-btn--ghost" href="/api/admin/leads-csv">
          ⬇ Export CSV
        </a>
      </div>

      {/* ===== List ===== */}
      {shown.length === 0 ? (
        <div className="lm-empty">
          <div className="lm-empty-icon">🔍</div>
          <p className="lm-empty-title">No leads match</p>
          <p className="lm-empty-sub">Try changing the filters or search term.</p>
        </div>
      ) : (
        <div className="lm-list">
          {shown.map((l) => (
            <LeadCard key={l.id} lead={l} />
          ))}
        </div>
      )}
    </div>
  );
}