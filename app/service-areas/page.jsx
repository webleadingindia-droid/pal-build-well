import Link from 'next/link';
import PageHero from '@/components/PageHero';
export const metadata = { title: 'Service Areas – Delhi & Noida Interior Designers' };
export default function Page() {
  return (
    <>
      <PageHero label="Where We Work" title="Our Service Areas" current="Service Areas" />
      <section><div className="container grid-2">
        {['Delhi', 'Noida'].map((c) => (
          <Link key={c} href={`/${c.toLowerCase()}`} className="service-card" style={{ display: 'block' }}>
            <h4>Interior Designer in {c}</h4>
            <p>50 dedicated pages covering homes, offices, kitchens, wardrobes, ceilings, renovation and local areas in {c}.</p>
            <span className="learn-more">Explore {c} <i className="fa-solid fa-arrow-right"></i></span>
          </Link>
        ))}
      </div></section>
    </>
  );
}
