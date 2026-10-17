import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import { s } from '@/lib/css';
import details from '@/data/serviceDetails.json';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(details).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = details[slug];
  return service ? { title: service.title } : {};
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const service = details[slug];
  if (!service) notFound();

  return (
    <>
      <PageHero
        label={service.label}
        title={service.title}
        crumbs={[
          { href: '/', label: 'Home' },
          { href: '/services', label: 'Services' },
        ]}
        current={service.title}
      />

      {/* Service Intro */}
      <section className="service-intro">
        <div className="container">
          <div className="service-intro-grid">
            <div className="fade-up">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={service.image} alt={service.title} className="service-intro-image" />
            </div>
            <div className="fade-up">
              <span className="section-label">{service.label}</span>
              <h2>{service.title}</h2>
              <div className="divider"></div>
              {service.intro.map((para) => (
                <p key={para} style={s('margin-bottom:14px;')}>
                  {para}
                </p>
              ))}

              <h4 style={s('margin:28px 0 4px;font-size:1rem;letter-spacing:0.05em;')}>What&apos;s Included</h4>
              <ul className="features-list-styled">
                {service.features.map((feat) => (
                  <li key={feat}>
                    <i className="fa-solid fa-check-circle"></i>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div style={s('display:flex;gap:14px;flex-wrap:wrap;margin-top:32px;')}>
                <BookButton className="btn btn-primary">
                  <i className="fa-regular fa-calendar"></i> {service.cta_text}
                </BookButton>
                <Link href="/services" className="btn btn-outline">
                  All Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="process-section">
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">How It Works</span>
            <h2>Our {service.title} Process</h2>
          </div>
          <div className="process-steps fade-up">
            {service.process.map((step, i) => (
              <div className="process-step" key={step.title}>
                <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      <section style={s('background:var(--white);')}>
        <div className="container">
          <div className="section-header fade-up">
            <span className="section-label">Explore More</span>
            <h2>Related Services</h2>
          </div>
          <div className="grid-3 fade-up">
            {service.related.slice(0, 3).map((r) => (
              <Link href={`/services/${r.link}`} className="service-card" style={s('display:block;')} key={r.link}>
                <div className="service-icon">
                  <i className={`fa-solid ${r.icon}`}></i>
                </div>
                <h4>{r.title}</h4>
                <p>{r.desc}</p>
                <span className="learn-more">
                  Explore <i className="fa-solid fa-arrow-right"></i>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container fade-up">
          <h2>Ready to Get Started?</h2>
          <p>Book a free consultation and let&apos;s discuss your project today.</p>
          <BookButton className="btn btn-white">
            <i className="fa-regular fa-calendar"></i> Book Free Consultation
          </BookButton>
        </div>
      </section>
    </>
  );
}
