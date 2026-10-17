'use client';

import { useState } from 'react';

const filters = [
  ['all', 'All Projects'],
  ['residential', 'Residential'],
  ['commercial', 'Commercial'],
  ['renovation', 'Renovation'],
];

// projects: [image, title, meta, category]
export default function PortfolioGallery({ projects }) {
  const [active, setActive] = useState('all');

  return (
    <>
      <div className="port-filter fade-up">
        {filters.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`filter-btn${active === key ? ' active' : ''}`}
            onClick={() => setActive(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="portfolio-full-grid">
        {projects.map(([img, title, meta, cat]) => (
          <div
            key={title}
            className="port-full-item fade-up"
            style={{ display: active === 'all' || active === cat ? 'block' : 'none' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={title} loading="lazy" />
            <div className="port-full-overlay">
              <h4>{title}</h4>
              <span>{meta}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
