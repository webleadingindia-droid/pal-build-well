'use client';

import { useEffect, useState } from 'react';

export default function TestimonialSlider({ items }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-play every 5s (pauses while hovering the track)
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setCurrent((c) => (c + 1) % items.length), 5000);
    return () => clearInterval(id);
  }, [paused, items.length]);

  return (
    <div className="testi-slider fade-up">
      <div
        className="testi-track"
        style={{ transform: `translateX(-${current * 100}%)` }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {items.map((t) => (
          <div className="testi-card" key={t.name}>
            <div className="testi-stars">
              {[0, 1, 2, 3, 4].map((i) => (
                <i className="fa-solid fa-star" key={i}></i>
              ))}
            </div>
            <p className="testi-quote">{t.quote}</p>
            <div className="testi-author">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.img} alt={t.alt} className="testi-avatar" />
              <div>
                <p className="testi-name">{t.name}</p>
                <p className="testi-role">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="testi-controls">
        {items.map((t, i) => (
          <button
            key={t.name}
            type="button"
            className={`testi-dot${i === current ? ' active' : ''}`}
            aria-label={`Slide ${i + 1}`}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>
    </div>
  );
}
