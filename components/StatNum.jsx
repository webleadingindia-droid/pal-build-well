'use client';

import { useEffect, useRef, useState } from 'react';

// Animated counter – counts up from 0 when it scrolls into view.
export default function StatNum({ target, suffix = '' }) {
  const ref = useRef(null);
  const [text, setText] = useState(`${target}${suffix}`);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    let raf;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const duration = 1800;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - progress, 3);
          setText(Math.floor(ease * target) + suffix);
          if (progress < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, suffix]);

  return (
    <span ref={ref} className="stat-num">
      {text}
    </span>
  );
}
