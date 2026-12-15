import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { animate, stagger } from 'animejs';
import HeroScene from '../three/HeroScene.jsx';

export default function Hero() {
  const root = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduce) {
      const ctx = gsap.context(() => {
        gsap.from('.hero__eyebrow', {
          y: 14,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          delay: 0.15,
        });
        gsap.from('.hero h1 .line', {
          y: 46,
          opacity: 0,
          duration: 0.95,
          stagger: 0.12,
          ease: 'power3.out',
          delay: 0.25,
        });
        gsap.from('.hero__lead', {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.7,
        });
        gsap.from('.hero__cta', {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.85,
        });
      }, root);

      animate('.hero__chips .chip', {
        opacity: [0, 1],
        translateY: [12, 0],
        duration: 620,
        delay: stagger(70, { start: 980 }),
        ease: 'outQuad',
      });

      return () => ctx.revert();
    }

    return undefined;
  }, []);

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <div className="hero__scene" aria-hidden="true">
        <HeroScene />
      </div>
      <div className="hero__floor" aria-hidden="true" />

      <div className="hero__content">
        <p className="hero__eyebrow">
          <span className="dot" />
          EDUMEDIA · NETWORKS · ZERO TO HERO
        </p>

        <h1 id="hero-title">
          <span className="line">الشبكات</span>
          <span className="line">
            من الصفر إلى <em>الاحتراف</em>
          </span>
        </h1>

        <p className="hero__lead">
          رحلة تفاعلية عبر 12 محطة: من أول كابل يربط جهازين، إلى كيف تصل هذه الصفحة
          إليك عبر DHCP و DNS.
        </p>

        <div className="hero__chips" aria-label="تقنيات المشروع">
          <span className="chip">React</span>
          <span className="chip">three.js</span>
          <span className="chip">GSAP</span>
          <span className="chip">anime.js</span>
          <span className="chip">RTL</span>
        </div>

        <div className="hero__cta">
          <a className="btn" href="#what-is-network">
            <span>ابدأ الرحلة</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M19 12H5m0 0 6-6m-6 6 6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <span className="hero__hint mono">12 CHAPTERS · 1 SCROLL</span>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
