import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import { s } from '@/lib/css';
import services from '@/data/services.json';
import misc from '@/data/misc.json';

export const metadata = { title: 'Our Services' };

export default function ServicesPage() {
  return (
    <>
      <PageHero label="What We Offer" title="Our Services" current="Services" />

      <section style={s('background:var(--beige);padding:70px 0 50px;')}>
        <div className="container" style={s('text-align:center;max-width:720px;margin:0 auto;')}>
          <span className="section-label">Full-Spectrum Design</span>
          <h2 className="fade-up">11 Services, One Vision — Your Perfect Space</h2>
          <div className="divider-center"></div>
          <p className="fade-up" style={s('font-size:1.05rem;opacity:0.8;')}>
            From the first consultation to the finishing touch, Pal Build Well provides a comprehensive range of
            interior design services for residential and commercial clients across Delhi NCR.
          </p>
        </div>
      </section>

      <section style={s('background:var(--white);')}>
        <div className="container">
          <div className="services-detail-grid">
            {services.map((sv) => (
              <div className="svc-detail-card fade-up" key={sv.slug}>
                <div className="svc-card-top">
                  <div className="icon-box">
                    <i className={`fa-solid ${sv.icon}`}></i>
                  </div>
                  <h3>{sv.title}</h3>
                </div>
                <div className="svc-card-body">
                  <p>{sv.short}</p>
                  <div style={s('display:flex;gap:12px;flex-wrap:wrap;')}>
                    <Link href={`/services/${sv.slug}`} className="btn btn-primary">
                      Explore Service <i className="fa-solid fa-arrow-right"></i>
                    </Link>
                    <BookButton className="btn btn-outline" style={s('font-size:0.76rem;padding:10px 18px;')}>
                      Book Now
                    </BookButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={s('background:var(--beige);')}>
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">How We Work</span>
            <h2>Our Design Process</h2>
            <p style={s('margin:0 auto;max-width:500px;')}>
              A structured, transparent process that keeps you informed and in control at every stage.
            </p>
          </div>
          <div className="process-steps fade-up">
            {misc.processSteps.map(([num, title, desc]) => (
              <div className="process-step" key={num}>
                <span className="step-num">{num}</span>
                <h4>{title}</h4>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container fade-up">
          <h2>Not Sure Which Service You Need?</h2>
          <p>Book a free 30-minute consultation and our design experts will guide you to the perfect solution.</p>
          <BookButton className="btn btn-white">
            <i className="fa-regular fa-calendar"></i> Book Free Consultation
          </BookButton>
        </div>
      </section>
    </>
  );
}
