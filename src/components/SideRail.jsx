import { useEffect, useRef, useState } from 'react';
import { groups } from '../data/chapters.js';

export default function SideRail({ items }) {
  const root = useRef(null);
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );

    elements.forEach((element) => observer.observe(element));

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (root.current) root.current.style.setProperty('--p', progress.toFixed(4));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  return (
    <nav className="rail" aria-label="فصول الرحلة" ref={root}>
      <div className="rail__inner">
        <span className="rail__packet" aria-hidden="true" />
        {items.map((item, index) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`rail__dot ${active === item.id ? 'is-active' : ''}`}
            style={{ '--dot': groups[item.group].accent }}
            aria-label={`${index + 1}. ${item.title}`}
            aria-current={active === item.id ? 'true' : undefined}
          >
            <span className="rail__dotCore" />
            <span className="rail__label">
              <b>{String(index + 1).padStart(2, '0')}</b>
              {item.title}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
}
