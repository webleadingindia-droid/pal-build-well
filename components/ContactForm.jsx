'use client';

import { useState } from 'react';
import Link from 'next/link';
import services from '@/data/services.json';
import { s } from '@/lib/css';

export default function ContactForm() {
  const [status, setStatus] = useState('idle'); // idle | sending | success
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, type: 'contact' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  return (
    <>
      <div className="form-success" style={{ display: status === 'success' ? 'block' : 'none' }}>
        <i className="fa-solid fa-circle-check"></i>
        <h4>Message Sent!</h4>
        <p>Thank you for reaching out. Our team will respond within 24 hours.</p>
        <Link href="/" className="btn btn-primary" style={s('margin-top:20px;')}>
          Back to Home
        </Link>
      </div>

      <form noValidate onSubmit={handleSubmit} style={{ display: status === 'success' ? 'none' : 'block' }}>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }} />
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="c-name">Full Name *</label>
            <input type="text" id="c-name" name="name" placeholder="Your full name" required />
          </div>
          <div className="form-group">
            <label htmlFor="c-phone">Phone Number *</label>
            <input type="tel" id="c-phone" name="phone" placeholder="+91 XXXXX XXXXX" required />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="c-email">Email Address *</label>
          <input type="email" id="c-email" name="email" placeholder="your@email.com" required />
        </div>

        <div className="form-group">
          <label htmlFor="c-service">Service Interested In</label>
          <select id="c-service" name="service" defaultValue="">
            <option value="" disabled>
              — Select a Service —
            </option>
            {services.map((sv) => (
              <option key={sv.slug}>{sv.title}</option>
            ))}
            <option>General Enquiry</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="c-subject">Subject *</label>
          <input type="text" id="c-subject" name="subject" placeholder="Brief subject of your enquiry" required />
        </div>

        <div className="form-group">
          <label htmlFor="c-message">Message *</label>
          <textarea
            id="c-message"
            name="message"
            rows={5}
            placeholder="Tell us about your project, space size, location, and any specific requirements…"
            required
          ></textarea>
        </div>

        {error && (
          <p role="alert" style={s('color:#c0392b;font-size:0.9rem;margin-bottom:14px;')}>
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={s('width:100%;justify-content:center;padding:16px;')}
          disabled={status === 'sending'}
        >
          {status === 'sending' ? (
            'Sending…'
          ) : (
            <>
              <i className="fa-solid fa-paper-plane"></i> Send Message
            </>
          )}
        </button>

        <p style={s('font-size:0.75rem;text-align:center;margin-top:14px;opacity:0.5;')}>
          We typically respond within 4–8 business hours.
        </p>
      </form>
    </>
  );
}
