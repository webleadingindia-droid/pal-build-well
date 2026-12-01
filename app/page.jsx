import Link from 'next/link';
import BookButton from '@/components/BookButton';
import StatNum from '@/components/StatNum';
import TestimonialSlider from '@/components/TestimonialSlider';
import { s } from '@/lib/css';
import services from '@/data/services.json';
import misc from '@/data/misc.json';
import home from '@/data/home.json';
import { getProjects, getTestimonials } from '@/lib/data';

// Re-fetch Supabase content at most once a minute (admin edits also trigger instant revalidation)
export const revalidate = 60;

const heroStats = [
  [12, '+', 'Years Experience'],
  [350, '+', 'Projects Delivered'],
  [98, '%', 'Client Satisfaction'],
  [11, '', 'Core Services'],
];

export default async function HomePage() {
  const [homeProjects, testimonials] = await Promise.all([getProjects({ homeOnly: true }), getTestimonials()]);
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="container header-banner" style={s('position:relative;z-index:2;width:100%;')}>
          <div className="d-flex justify-between">
            <div className="hero-content">
              <div className="hero-eyebrow">
                <span>Delhi&apos;s Premier Interior Design Studio</span>
              </div>

              <h1>
                Design Spaces
                <br />
                <em>That Inspire</em>
                <br />
                &amp; Endure
              </h1>

              <p className="hero-desc">
                At Pal Build Well, we transform ordinary spaces into extraordinary experiences — blending
                aesthetics, function, and your unique vision into every project.
              </p>

              <div className="hero-actions">
                <BookButton className="btn btn-gold">
                  <i className="fa-regular fa-calendar"></i> Book Appointment
                </BookButton>
                <Link href="/portfolio" className="btn btn-outline" style={s('color:#fff;border-color:rgba(255,255,255,0.4);')}>
                  View Our Work <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>
            </div>
            <div className="my-5 d-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://media.designcafe.com/wp-content/uploads/2023/01/31151510/contemporary-interior-design-ideas-for-your-home.jpg"
                width="600"
                alt=""
              />
            </div>
          </div>

          <div className="hero-stats">
            {heroStats.map(([n, suffix, label]) => (
              <div className="stat-item" key={label}>
                <StatNum target={n} suffix={suffix} />
                <span className="stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="scroll-hint">
          <span>Scroll</span>
          <div className="scroll-line"></div>
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="about-preview">
        <div className="container">
          <div className="grid-2">
            <div className="about-image-wrap fade-up">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800&q=80"
                alt="Pal Build Well Interior Design Studio"
                className="img-main"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80"
                alt="Interior Detail"
                className="img-accent"
              />
              <div className="about-badge">
                <strong>12+</strong>
                <span>
                  Years of
                  <br />
                  Excellence
                </span>
              </div>
            </div>

            <div className="about-text fade-up">
              <span className="section-label">Who We Are</span>
              <h2>Crafting Interiors With Purpose &amp; Passion</h2>
              <div className="divider"></div>
              <p>
                Pal Build Well is a Delhi-based interior design studio with over a decade of experience in
                transforming residential and commercial spaces. We believe that great design goes beyond
                aesthetics — it shapes how you feel, work, and live.
              </p>
              <p>
                Our team of experienced designers and project managers work closely with every client — from the
                initial concept to the final finishing touch — ensuring each space is a true reflection of its
                owner.
              </p>

              <ul className="feature-list">
                {home.features.map((f) => (
                  <li key={f}>
                    <i className="fa-solid fa-check"></i> {f}
                  </li>
                ))}
              </ul>

              <Link href="/about" className="btn btn-primary">
                Learn More About Us <i className="fa-solid fa-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES OVERVIEW */}
      <section className="services-section">
        <div className="container">
          <div className="section-header fade-up">
            <span className="section-label">What We Offer</span>
            <h2>Our Design Services</h2>
            <p>
              From the first concept sketch to the final styling — we cover every stage of your interior design
              journey.
            </p>
          </div>

          <div className="services-grid">
            {services.map((sv) => (
              <div className="service-card fade-up" key={sv.slug}>
                <div className="service-icon">
                  <i className={`fa-solid ${sv.icon}`}></i>
                </div>
                <h4>{sv.title}</h4>
                <p>{sv.desc}</p>
                <Link href={`/services/${sv.slug}`} className="learn-more">
                  Explore <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>
            ))}
          </div>

          <div style={s('text-align:center;margin-top:50px;')} className="fade-up">
            <Link href="/services" className="btn btn-outline">
              View All Services
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-us">
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">Our Strengths</span>
            <h2 style={s('color:var(--white);')}>Why Choose Pal Build Well?</h2>
            <p style={s('color:rgba(255,255,255,0.55);margin:0 auto;')}>
              We don&apos;t just design spaces — we create lasting impressions rooted in craftsmanship and client
              trust.
            </p>
          </div>

          <div className="why-grid">
            {misc.whys.map((w) => (
              <div className="why-item fade-up" key={w.num}>
                <span className="why-num">{w.num}</span>
                <h4>{w.title}</h4>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO PREVIEW */}
      <section className="portfolio-section">
        <div className="container">
          <div className="section-header fade-up">
            <span className="section-label">Our Work</span>
            <h2>Selected Projects</h2>
            <p>A glimpse into some of our most celebrated residential and commercial transformations.</p>
          </div>

          <div className="portfolio-grid fade-up">
            {homeProjects.map((p) => (
              <div className="port-item" key={p.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.img} alt={p.alt} />
                <div className="port-overlay">
                  <div className="port-overlay-text">
                    <h4>{p.title}</h4>
                    <span>{p.meta}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={s('text-align:center;margin-top:50px;')} className="fade-up">
            <Link href="/portfolio" className="btn btn-primary">
              View Full Portfolio
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">Client Stories</span>
            <h2>What Our Clients Say</h2>
            <div className="divider-center"></div>
          </div>
          <TestimonialSlider items={testimonials} />
        </div>
      </section>

      {/* CTA BAND */}
      <section className="cta-band">
        <div className="container fade-up">
          <h2>Ready to Transform Your Space?</h2>
          <p>Let&apos;s create something extraordinary together. Book a free consultation with our design team today.</p>
          <div style={s('display:flex;gap:16px;justify-content:center;flex-wrap:wrap;')}>
            <BookButton className="btn btn-white">
              <i className="fa-regular fa-calendar"></i> Book Free Consultation
            </BookButton>
            <Link href="/contact" className="btn btn-outline" style={s('color:#fff;border-color:rgba(255,255,255,0.5);')}>
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
