import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import pages from '@/data/seoPages.json';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://palbuildwell.vercel.app';
const bySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));
const SERVICES = [
  ['residential-interior', 'Residential Interior'], ['commercial-interior', 'Commercial Interior'],
  ['turnkey-solutions', 'Turnkey Solutions'], ['3d-visualization', '3D Visualization'],
  ['space-planning', 'Space Planning'], ['renovation-remodeling', 'Renovation & Remodeling'],
];

export const dynamicParams = false;
export const generateStaticParams = () => pages.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = bySlug[slug];
  if (!p) return {};
  return {
    title: { absolute: p.title },
    description: p.description,
    keywords: `${p.kw}, ${p.kw.toLowerCase()}, interior designer ${p.place}, Pal Build Well`,
    alternates: { canonical: `${BASE}/${p.slug}` },
    openGraph: { title: p.title, description: p.description, url: `${BASE}/${p.slug}`, type: 'article', images: [p.images[0].src] },
  };
}

export default async function SeoPage({ params }) {
  const { slug } = await params;
  const p = bySlug[slug];
  if (!p) notFound();
  const hub = p.city === 'Delhi' ? '/delhi' : '/noida';
  const cityLower = p.city.toLowerCase();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'HomeAndConstructionBusiness', name: 'Pal Build Well', url: BASE, telephone: '+91 9870373664',
        address: { '@type': 'PostalAddress', streetAddress: 'Sector 22, Begum Pur', addressLocality: 'Delhi', addressCountry: 'IN' },
        areaServed: p.place, image: p.images[0].src },
      { '@type': 'Service', name: p.kw, provider: { '@type': 'Organization', name: 'Pal Build Well' }, areaServed: p.place, description: p.description },
      { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero label={`Interior Design · ${p.place}`} title={p.kw}
        crumbs={[{ href: '/', label: 'Home' }, { href: '/service-areas', label: 'Service Areas' }, { href: hub, label: p.city }]} current={p.kw} />

      <article className="seo-article">
        {p.blocks.map((b, i) => {
          const img = p.images[i % 5];
          const withImg = i < 5;
          return (
            <section key={b.h} className={i % 2 ? 'seo-alt' : ''}>
              <div className="container">
                <div className={withImg ? `seo-grid${i % 2 ? ' rev' : ''}` : 'seo-single'}>
                  {withImg && (
                    <figure className="fade-up">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.src} alt={img.alt} loading={i === 0 ? 'eager' : 'lazy'} width="900" height="600" />
                    </figure>
                  )}
                  <div className="fade-up">
                    <span className="section-label">{p.place}</span>
                    {i === 0 ? <h2>{b.h}</h2> : <h2>{b.h}</h2>}
                    <div className="divider"></div>
                    {b.p?.map((t) => <p key={t}>{t}</p>)}
                    {b.ul && (
                      <ul className="features-list-styled">
                        {b.ul.map((x) => <li key={x}><i className="fa-solid fa-check-circle"></i><span>{x}</span></li>)}
                      </ul>
                    )}
                    {b.steps && (
                      <ol className="seo-steps">
                        {b.steps.map(([t, d], n) => <li key={t}><b>{String(n + 1).padStart(2, '0')}. {t}</b><span>{d}</span></li>)}
                      </ol>
                    )}
                    {b.faq && p.faq.map(([q, a]) => <details key={q} className="seo-faq"><summary>{q}</summary><p>{a}</p></details>)}
                    {i === 0 && (
                      <p className="seo-inline">
                        Related: <Link href="/services">our interior design services</Link>, <Link href="/portfolio">portfolio</Link>,{' '}
                        <Link href={hub}>interior designers in {p.city}</Link> and <Link href="/about">about Pal Build Well</Link>. For background, read{' '}
                        <a href={p.ext.url} target="_blank" rel="noopener noreferrer">{p.ext.label}</a>.
                      </p>
                    )}
                    {i === 2 && (
                      <p className="seo-inline">
                        Planning approvals? See the <a href={p.auth.url} target="_blank" rel="noopener noreferrer">{p.auth.label}</a> and learn the basics of{' '}
                        <a href="https://en.wikipedia.org/wiki/Interior_design" target="_blank" rel="noopener noreferrer">interior design</a>.
                      </p>
                    )}
                    {i === 7 && (
                      <div className="seo-cta">
                        <BookButton className="btn btn-primary"><i className="fa-regular fa-calendar"></i> Book Free Consultation</BookButton>
                        <a href="tel:+919870373664" className="btn btn-outline"><i className="fa-solid fa-phone"></i> +91 9870373664</a>
                        <a href="https://wa.me/919870373664" className="btn btn-gold" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-whatsapp"></i> WhatsApp</a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </article>

      <section style={{ background: 'var(--beige)' }}>
        <div className="container">
          <div className="section-header fade-up"><span className="section-label">Explore More</span><h2>Related Services in {p.city}</h2></div>
          <div className="seo-links fade-up">
            {p.related.map((r) => <Link key={r} href={`/${r}`}>{bySlug[r].kw}</Link>)}
            {p.twin && <Link href={`/${p.twin}`}>{bySlug[p.twin].kw}</Link>}
            {SERVICES.map(([s, l]) => <Link key={s} href={`/services/${s}`}>{l}</Link>)}
            <Link href={hub}>All {p.city} Interior Designers</Link>
            <Link href="/service-areas">All Service Areas</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
          <div className="seo-gallery fade-up">
            {p.images.map((im) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={im.src} src={im.src} alt={im.alt.replace('Best ', '')} loading="lazy" width="400" height="300" />
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container fade-up">
          <h2>{p.kw} – Book a Free Consultation</h2>
          <p>Talk to our design team about your {cityLower} project today.</p>
          <BookButton className="btn btn-white"><i className="fa-regular fa-calendar"></i> Book Free Consultation</BookButton>
        </div>
      </section>
    </>
  );
}
