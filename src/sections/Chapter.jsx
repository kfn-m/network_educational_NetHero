import { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { groups } from '../data/chapters.js';
import MiniQuiz from '../components/MiniQuiz.jsx';
import { scenes } from '../scenes/index.js';

gsap.registerPlugin(ScrollTrigger);

function StageLoading({ num }) {
  return (
    <div className="stage__loading" role="status">
      <span className="mono">SCENE {num} · LOADING</span>
    </div>
  );
}

export default function Chapter({ chapter, index }) {
  const root = useRef(null);
  const stage = useRef(null);
  const [sceneReady, setSceneReady] = useState(index < 2);
  const group = groups[chapter.group];
  const Scene = scenes[chapter.id];

  useEffect(() => {
    if (sceneReady) return undefined;
    const node = stage.current;
    if (!node || !('IntersectionObserver' in window)) {
      setSceneReady(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSceneReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '700px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [sceneReady]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.chapter__head', {
        y: 40,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 74%', once: true },
      });
      gsap.from('.chapter__stage', {
        y: 50,
        scale: 0.985,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 64%', once: true },
      });
      gsap.from('.chapter__body > *', {
        y: 22,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.chapter__body', start: 'top 78%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={chapter.id}
      className="chapter"
      ref={root}
      style={{ '--accent': group.accent }}
      aria-labelledby={`${chapter.id}-title`}
    >
      <div className="chapter__inner">
        <div className="chapter__head">
          <div className="chapter__num" aria-hidden="true">
            {chapter.num}
          </div>
          <div>
            <p className="chapter__kicker">
              {group.label} <span className="chapter__ksep">/</span> محطة {index + 1} من 12
            </p>
            <h2 className="chapter__title" id={`${chapter.id}-title`}>
              {chapter.title}
            </h2>
            <span className="chapter__en">{chapter.en}</span>
            <p className="chapter__lead">{chapter.lead}</p>
          </div>
        </div>

        <div className={`chapter__stage ${Scene ? 'has-scene' : ''}`} ref={stage}>
          {Scene ? (
            sceneReady ? (
              <Suspense fallback={<StageLoading num={chapter.num} />}>
                <Scene />
              </Suspense>
            ) : (
              <StageLoading num={chapter.num} />
            )
          ) : (
            <div className="stage__wip">
              <span className="stage__badge">
                <i />
                SCENE {chapter.num} · جاهز للبناء
              </span>
              <p className="stage__scene">{chapter.scene}</p>
              <div className="stage__terms" aria-label="مصطلحات الفصل">
                {chapter.terms.map((term) => (
                  <span key={term} className="stage__term">
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}
          {!Scene && (
            <span className="stage__coords" aria-hidden="true">
              NET · {chapter.num} / 12 · {chapter.en}
            </span>
          )}
        </div>

        <div className="chapter__body">
          <div className="chapter__text">
            {chapter.body.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>

          <div className="chapter__try">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <p>
              <b>جرّب:</b> {chapter.tryIt}
            </p>
          </div>

          <MiniQuiz question={chapter.question} accent={group.accent} />
        </div>
      </div>
    </section>
  );
}
