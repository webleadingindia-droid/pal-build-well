import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import { s } from '@/lib/css';
import misc from '@/data/misc.json';

export const metadata = { title: 'About Us' };

export default function AboutPage() {
  return (
    <>
      <PageHero label="Our Story" title="About Pal Build Well" current="About Us" />

      {/* Company Introduction */}
      <section className="about-full">
        <div className="container">
          <div className="grid-2" style={s('gap:80px;')}>
            <div className="fade-up">
              <span className="section-label">Who We Are</span>
              <h2>A Decade of Design Excellence in Delhi</h2>
              <div className="divider"></div>
              <p>
                Founded in the heart of Delhi, Pal Build Well has grown over 12+ years into one of the city&apos;s
                most trusted interior design studios. We started with a simple mission: to make thoughtful,
                beautiful design accessible to every home and business in Delhi NCR.
              </p>
              <p style={s('margin-top:16px;')}>
                Today, our talented team of designers, architects, and project managers have delivered over 350
                successful projects — from intimate studio apartments to large-scale commercial spaces. Every
                project we undertake is guided by the same principles: listen deeply, design thoughtfully, and
                execute flawlessly.
              </p>
              <p style={s('margin-top:16px;')}>
                We are based at Sector 22, Begum Pur, Delhi and serve clients across the entire Delhi NCR region
                including Noida, Gurgaon, Faridabad, and Ghaziabad.
              </p>
              <div style={s('display:flex;gap:16px;margin-top:32px;flex-wrap:wrap;')}>
                <BookButton className="btn btn-primary">
                  <i className="fa-regular fa-calendar"></i> Book Consultation
                </BookButton>
                <Link href="/contact" className="btn btn-outline">
                  Contact Us
                </Link>
              </div>
            </div>
            <div className="fade-up">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80"
                alt="Pal Build Well Design Studio"
                style={s('width:100%;height:520px;object-fit:cover;border-radius:2px;')}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <div style={s('background:var(--black);padding:60px 0;')}>
        <div className="container">
          <div style={s('display:grid;grid-template-columns:repeat(4,1fr);gap:20px;text-align:center;')}>
            {misc.aboutStats.map(([num, label]) => (
              <div className="fade-up" key={label}>
                <span style={s('font-family:var(--font-display);font-size:3rem;color:var(--gold);display:block;line-height:1;')}>
                  {num}
                </span>
                <span style={s('font-size:0.8rem;letter-spacing:0.15em;text-transform:uppercase;color:rgba(255,255,255,0.5);margin-top:8px;display:block;')}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission & Vision */}
      <section className="mission-vision">
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">Our Direction</span>
            <h2>Mission &amp; Vision</h2>
            <div className="divider-center"></div>
          </div>
          <div className="mv-grid fade-up">
            <div className="mv-card">
              <div style={s('color:var(--gold);font-size:2rem;margin-bottom:20px;')}>
                <i className="fa-solid fa-bullseye"></i>
              </div>
              <h3>Our Mission</h3>
              <div className="divider"></div>
              <p>
                To deliver exceptional interior design experiences that enrich people&apos;s lives — by creating
                spaces that are functional, beautiful, and deeply personal. We combine design expertise with
                transparent project management to ensure every client&apos;s journey is as delightful as the final
                result.
              </p>
              <p style={s('margin-top:14px;')}>
                We commit to integrity in pricing, quality in craftsmanship, and excellence in service on every
                single project — regardless of scale or budget.
              </p>
            </div>
            <div className="mv-card">
              <div style={s('color:var(--gold);font-size:2rem;margin-bottom:20px;')}>
                <i className="fa-solid fa-eye"></i>
              </div>
              <h3>Our Vision</h3>
              <div className="divider"></div>
              <p>
                To be Delhi NCR&apos;s most respected interior design studio — known not just for beautiful spaces,
                but for the exceptional relationships we build with every client. We envision a future where great
                design is a standard, not a luxury.
              </p>
              <p style={s('margin-top:14px;')}>
                We strive to push the boundaries of residential and commercial design, continuously evolving our
                craft to incorporate the latest global trends, materials, and technologies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="values-section">
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">What Drives Us</span>
            <h2>Our Core Values</h2>
            <p style={s('margin:0 auto;max-width:500px;')}>
              Every project we take on is guided by these fundamental principles.
            </p>
          </div>
          <div className="val-grid">
            {misc.values.map(([icon, title, desc]) => (
              <div className="val-card fade-up" key={title}>
                <i className={`fa-solid ${icon}`}></i>
                <h4>{title}</h4>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section style={s('background:var(--beige);')}>
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">The People Behind The Work</span>
            <h2>Meet Our Design Team</h2>
          </div>
          <div className="grid-3 fade-up">
            {misc.team.map(([img, name, role, desc]) => (
              <div style={s('text-align:center;')} className="fade-up" key={name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={name}
                  style={s('width:180px;height:180px;border-radius:50%;object-fit:cover;margin:0 auto 20px;border:4px solid var(--white);box-shadow:0 8px 30px rgba(0,0,0,0.1);')}
                />
                <h4 style={s('font-family:var(--font-display);font-size:1.3rem;')}>{name}</h4>
                <p style={s('color:var(--gold);font-size:0.8rem;letter-spacing:0.15em;text-transform:uppercase;margin:6px 0 12px;')}>
                  {role}
                </p>
                <p style={s('font-size:0.88rem;opacity:0.75;max-width:280px;margin:0 auto;')}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band">
        <div className="container fade-up">
          <h2>Let&apos;s Build Something Beautiful Together</h2>
          <p>Your dream space is just one conversation away. Reach out to our team today.</p>
          <BookButton className="btn btn-white">
            <i className="fa-regular fa-calendar"></i> Book Free Consultation
          </BookButton>
        </div>
      </section>
    </>
  );
}
