import Link from 'next/link';
import BookButton from '@/components/BookButton';
import { s } from '@/lib/css';

const chevron = s('font-size:.65rem;color:var(--gold);margin-right:6px;');

const quick = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/services', 'Services'],
  ['/portfolio', 'Portfolio'],
  ['/contact', 'Contact'],
  ['/delhi', 'Interior Designer in Delhi'],
  ['/noida', 'Interior Designer in Noida'],
];

const services = [
  ['design-consultation', 'Design Consultation'],
  ['space-planning', 'Space Planning'],
  ['3d-visualization', '3D Visualization'],
  ['turnkey-solutions', 'Turnkey Solutions'],
  ['residential-interior', 'Residential Interior'],
  ['commercial-interior', 'Commercial Interior'],
  ['renovation-remodeling', 'Renovation & Remodeling'],
];

export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="logo-main">Pal Build Well</span>
            <span className="logo-sub">Interior Design</span>
            <p>
              We craft spaces that reflect your personality and elevate your everyday living. From concept to
              completion — with precision, passion, and purpose.
            </p>
            <div className="social-links">
              <a href="#" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
              <a href="#" aria-label="Pinterest"><i className="fa-brands fa-pinterest-p"></i></a>
              <a href="#" aria-label="YouTube"><i className="fa-brands fa-youtube"></i></a>
              <a href="https://wa.me/919870373664" aria-label="WhatsApp"><i className="fa-brands fa-whatsapp"></i></a>
            </div>
          </div>

          <div className="footer-col">
            <h5>Quick Links</h5>
            <ul>
              {quick.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>
                    <i className="fa-solid fa-chevron-right" style={chevron}></i>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h5>Our Services</h5>
            <ul>
              {services.map(([slug, label]) => (
                <li key={slug}>
                  <Link href={`/services/${slug}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h5>Contact Us</h5>
            <div className="contact-line">
              <i className="fa-solid fa-location-dot"></i>
              <span>Sector 22, Begum Pur, Delhi, India</span>
            </div>
            <div className="contact-line">
              <i className="fa-solid fa-phone"></i>
              <span><a href="tel:+919870373664">+91 9870373664</a></span>
            </div>
            <div className="contact-line">
              <i className="fa-solid fa-envelope"></i>
              <span><a href="mailto:matharusaab65@gmail.com">matharusaab65@gmail.com</a></span>
            </div>
            <div className="contact-line">
              <i className="fa-regular fa-clock"></i>
              <span>Mon – Sat: 10:00 AM – 7:00 PM</span>
            </div>
            <BookButton className="btn btn-gold" style={s('margin-top:20px;font-size:0.78rem;padding:11px 22px;')}>
              <i className="fa-regular fa-calendar"></i> Book Appointment
            </BookButton>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Pal Build Well. All rights reserved.</p>
          <p>
            Designed with <i className="fa-solid fa-heart" style={s('color:var(--gold);')}></i> in Delhi, India
          </p>
        </div>
      </div>
    </footer>
  );
}
