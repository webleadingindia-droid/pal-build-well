import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookButton from '@/components/BookButton';
import pages from '@/data/seoPages.json';

export const hubMeta = (city) => ({
  title: `Interior Designers in ${city} – 50+ Services & Areas`,
  description: `Explore Pal Build Well interior design services in ${city}: homes, offices, modular kitchens, wardrobes, false ceilings, renovation and more. Free consultation.`,
});

export default function AreaHub({ city }) {
  const list = pages.filter((p) => p.city === city);
  const areas = list.filter((p) => p.cat === 'area');
  const rest = list.filter((p) => p.cat !== 'area');
  const Grid = ({ items }) => (
    <div className="seo-links">{items.map((p) => <Link key={p.slug} href={`/${p.slug}`}>{p.kw}</Link>)}</div>
  );
  return (
    <>
      <PageHero label="Service Area" title={`Interior Designer in ${city}`} crumbs={[{ href: '/', label: 'Home' }, { href: '/service-areas', label: 'Service Areas' }]} current={city} />
      <section>
        <div className="container seo-single">
          <span className="section-label">Pal Build Well · {city}</span>
          <h2>Interior Design Services in {city}</h2>
          <div className="divider"></div>
          <p>Pal Build Well designs and builds homes, offices and retail spaces across {city}. Choose a service or locality below to see how we plan, price and deliver your project, or <Link href="/contact">contact us</Link> for a free consultation. See also our <Link href="/services">full service list</Link> and <Link href="/portfolio">portfolio</Link>.</p>
          <h3 style={{ margin: '36px 0 16px' }}>Services in {city}</h3>
          <Grid items={rest} />
          <h3 style={{ margin: '36px 0 16px' }}>Localities in {city}</h3>
          <Grid items={areas} />
          <div className="seo-cta"><BookButton className="btn btn-primary">Book Free Consultation</BookButton>
            <Link href={city === 'Delhi' ? '/noida' : '/delhi'} className="btn btn-outline">{city === 'Delhi' ? 'Noida' : 'Delhi'} Services</Link></div>
        </div>
      </section>
    </>
  );
}
