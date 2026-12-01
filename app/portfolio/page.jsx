import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import PortfolioGallery from '@/components/PortfolioGallery';
import { s } from '@/lib/css';
import { getProjects, getTestimonials } from '@/lib/data';

export const revalidate = 60;

export const metadata = { title: 'Portfolio' };

export default async function PortfolioPage() {
  const [projects, testimonials] = await Promise.all([getProjects(), getTestimonials()]);
  return (
    <>
      <PageHero label="Our Work" title="Project Portfolio" current="Portfolio" />

      <section style={s('background:var(--beige);padding:70px 0 50px;')}>
        <div className="container" style={s('text-align:center;max-width:680px;margin:0 auto;')}>
          <span className="section-label">350+ Projects Delivered</span>
          <h2 className="fade-up">Spaces That Tell Stories</h2>
          <div className="divider-center"></div>
          <p className="fade-up" style={s('font-size:1.05rem;opacity:0.8;')}>
            Every project in our portfolio represents a unique client, a unique brief, and a unique creative
            solution. Browse our work below and imagine what we can do for your space.
          </p>
        </div>
      </section>

      <section style={s('background:var(--white);')}>
        <div className="container">
          <PortfolioGallery projects={projects.map((p) => [p.img, p.title, p.meta, p.category])} />
        </div>
      </section>

      <section style={s('background:var(--beige);padding:80px 0;')}>
        <div className="container">
          <div className="section-header fade-up" style={s('text-align:center;')}>
            <span className="section-label">Client Love</span>
            <h2>What Our Clients Say</h2>
            <div className="divider-center"></div>
          </div>
          <div className="grid-3 fade-up">
            {testimonials.slice(0, 3).map((tm) => (
              <div key={tm.name} style={s('background:var(--white);padding:36px;border-radius:2px;border-top:3px solid var(--gold);')}>
                <div style={s('color:var(--gold);margin-bottom:14px;font-size:0.85rem;')}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <i className="fa-solid fa-star" key={i}></i>
                  ))}
                </div>
                <p style={s('font-family:var(--font-display);font-style:italic;font-size:1.1rem;color:var(--charcoal);margin-bottom:16px;')}>
                  {tm.quote}
                </p>
                <p style={s('font-size:0.8rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--gold);')}>
                  {tm.name} · {tm.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container fade-up">
          <h2>Love What You See?</h2>
          <p>Let&apos;s create your dream space together. Book a free consultation today.</p>
          <div style={s('display:flex;gap:16px;justify-content:center;flex-wrap:wrap;')}>
            <BookButton className="btn btn-white">
              <i className="fa-regular fa-calendar"></i> Book Consultation
            </BookButton>
            <Link href="/contact" className="btn btn-outline" style={s('color:#fff;border-color:rgba(255,255,255,0.5);')}>
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
