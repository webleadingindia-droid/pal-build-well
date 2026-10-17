import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import ContactForm from '@/components/ContactForm';
import { s } from '@/lib/css';
import misc from '@/data/misc.json';

export const metadata = { title: 'Contact Us' };

const details = [
  ['fa-solid fa-location-dot', 'Our Studio', 'Sector 22, Begum Pur, Delhi, India – 110086'],
  ['fa-solid fa-phone', 'Phone / WhatsApp', <a key="p" href="tel:+919870373664" style={s('color:var(--text);')}>+91 9870373664</a>],
  ['fa-solid fa-envelope', 'Email Us', <a key="e" href="mailto:matharusaab65@gmail.com" style={s('color:var(--text);')}>matharusaab65@gmail.com</a>],
  [
    'fa-regular fa-clock',
    'Working Hours',
    <>
      Monday – Saturday: 10:00 AM – 7:00 PM
      <br />
      Sunday: By appointment only
    </>,
  ],
];

export default function ContactPage() {
  return (
    <>
      <PageHero label="Get In Touch" title="Contact Us" current="Contact" />

      <section className="contact-section">
        <div className="container">
          <div className="contact-grid">
            {/* Left: Info */}
            <div className="fade-up">
              <span className="section-label">Reach Out</span>
              <h3>Let&apos;s Start a Conversation</h3>
              <div className="divider"></div>
              <p>
                Whether you have a project in mind, a question about our services, or simply want to know more
                about how we work — we&apos;d love to hear from you. Reach out via the form, call us directly, or
                visit our studio in Delhi.
              </p>

              <div style={s('margin-top:36px;')}>
                {details.map(([icon, title, content]) => (
                  <div className="contact-detail" key={title}>
                    <div className="contact-detail-icon">
                      <i className={icon}></i>
                    </div>
                    <div className="contact-detail-text">
                      <strong>{title}</strong>
                      <span>{content}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={s('margin-top:36px;')}>
                <p style={s('font-size:0.8rem;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:14px;color:var(--gold);')}>
                  Follow Us
                </p>
                <div className="social-links contact-social" style={s('gap:12px;display:flex;')}>
                  <a href="#" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
                  <a href="#" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
                  <a href="#" aria-label="Pinterest"><i className="fa-brands fa-pinterest-p"></i></a>
                  <a href="https://wa.me/919870373664" aria-label="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
                </div>
              </div>

              <div style={s('margin-top:40px;padding:28px;background:var(--black);border-radius:2px;text-align:center;')}>
                <p style={s('color:rgba(255,255,255,0.6);font-size:0.85rem;margin-bottom:10px;')}>Prefer a direct call?</p>
                <p style={s('font-family:var(--font-display);font-size:1.6rem;color:var(--white);margin-bottom:16px;')}>
                  +91 9870373664
                </p>
                <BookButton className="btn btn-gold" style={s('width:100%;justify-content:center;')}>
                  <i className="fa-regular fa-calendar"></i> Or Book Online
                </BookButton>
              </div>
            </div>

            {/* Right: Form */}
            <div className="contact-form-wrap fade-up">
              <h3>Send Us a Message</h3>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Google Map */}
      <div className="map-section">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3499.127082034085!2d77.1588!3d28.7155!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d01a48f78b9e3%3A0x0!2sSector%2022%2C%20Begum%20Pur%2C%20Delhi!5e0!3m2!1sen!2sin!4v1700000000000"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Pal Build Well Location – Sector 22, Begum Pur, Delhi"
        ></iframe>
      </div>

      {/* FAQ */}
      <section style={s('background:var(--beige);')}>
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">Common Questions</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div style={s('max-width:800px;margin:0 auto;')} className="fade-up">
            {misc.faqs.map(([q, a]) => (
              <details key={q} style={s('border-bottom:1px solid var(--border);padding:20px 0;cursor:pointer;')}>
                <summary style={s('font-family:var(--font-display);font-size:1.15rem;list-style:none;display:flex;justify-content:space-between;align-items:center;color:var(--black);')}>
                  {q}
                  <i className="fa-solid fa-plus" style={s('color:var(--gold);font-size:0.9rem;flex-shrink:0;margin-left:16px;')}></i>
                </summary>
                <p style={s('margin-top:14px;font-size:0.92rem;opacity:0.8;line-height:1.8;')}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
