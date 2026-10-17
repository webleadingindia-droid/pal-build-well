import Link from 'next/link';

// Inner-page banner. `crumbs` = [{ href, label }] shown before the current page.
export default function PageHero({ label, title, crumbs = [{ href: '/', label: 'Home' }], current }) {
  return (
    <div className="page-hero">
      <div className="container page-hero-content">
        <span className="section-label">{label}</span>
        <h1>{title}</h1>
        <div className="breadcrumb">
          {crumbs.map((c) => (
            <span key={c.href} style={{ display: 'contents' }}>
              <Link href={c.href}>{c.label}</Link>
              <i className="fa-solid fa-chevron-right"></i>
            </span>
          ))}
          <span>{current}</span>
        </div>
      </div>
    </div>
  );
}
