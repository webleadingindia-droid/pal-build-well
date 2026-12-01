'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { s } from '@/lib/css';
import services from '@/data/services.json';

const PopupContext = createContext({ open: () => {} });
export const usePopup = () => useContext(PopupContext);

export function PopupProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <PopupContext.Provider value={{ open }}>
      {children}
      <AppointmentPopup isOpen={isOpen} onClose={close} />
    </PopupContext.Provider>
  );
}

function AppointmentPopup({ isOpen, onClose }) {
  const [status, setStatus] = useState('idle'); // idle | sending | success
  const [error, setError] = useState('');
  const formRef = useRef(null);
  const timers = useRef([]);

  // Lock page scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, type: 'appointment' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
      setStatus('success');
      timers.current.push(
        setTimeout(() => {
          formRef.current?.reset();
          setStatus('idle');
          onClose();
        }, 3500)
      );
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  return (
    <div
      className={`popup-overlay${isOpen ? ' open' : ''}`}
      id="appointmentPopup"
      role="dialog"
      aria-modal="true"
      aria-label="Book Appointment"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="popup-box">
        <div className="popup-header">
          <div>
            <h3>Book an Appointment</h3>
            <p>We&apos;ll get back to you within 24 hours</p>
          </div>
          <button className="popup-close" aria-label="Close" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="popup-body">
          <div className="popup-success" style={{ display: status === 'success' ? 'block' : 'none' }}>
            <i className="fa-solid fa-circle-check"></i>
            <h4>Appointment Requested!</h4>
            <p>Thank you! Our team will call you within 24 hours to confirm your appointment.</p>
          </div>

          <form
            ref={formRef}
            id="appointmentForm"
            noValidate
            onSubmit={handleSubmit}
            style={{ display: status === 'success' ? 'none' : 'block' }}
          >
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }} />
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ap-name">Full Name *</label>
                <input type="text" id="ap-name" name="name" placeholder="Your full name" required />
              </div>
              <div className="form-group">
                <label htmlFor="ap-phone">Phone Number *</label>
                <input type="tel" id="ap-phone" name="phone" placeholder="+91 XXXXX XXXXX" required />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ap-email">Email Address *</label>
              <input type="email" id="ap-email" name="email" placeholder="your@email.com" required />
            </div>

            <div className="form-group">
              <label htmlFor="ap-service">Service Required *</label>
              <select id="ap-service" name="service" required defaultValue="">
                <option value="" disabled>
                  — Select a Service —
                </option>
                {services.map((sv) => (
                  <option key={sv.slug} value={sv.slug}>
                    {sv.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ap-message">Message (Optional)</label>
              <textarea id="ap-message" name="message" rows={3} placeholder="Tell us about your project…"></textarea>
            </div>

            {error && (
              <p role="alert" style={s('color:#c0392b;font-size:0.9rem;margin-bottom:14px;')}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={s('width:100%;justify-content:center;')}
              disabled={status === 'sending'}
            >
              {status === 'sending' ? (
                'Sending…'
              ) : (
                <>
                  <i className="fa-regular fa-calendar-check"></i> Book Appointment
                </>
              )}
            </button>

            <p style={s('font-size:0.75rem;text-align:center;margin-top:14px;opacity:0.5;')}>
              By submitting, you agree to be contacted by our design team.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
