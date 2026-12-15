import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const CLIENTS = [
  { x: 60, label: 'CLIENT 1' },
  { x: 180, label: 'CLIENT 2' },
  { x: 300, label: 'CLIENT 3' },
];

const PEERS = [
  { x: 85, y: 90, label: 'PEER A' },
  { x: 275, y: 90, label: 'PEER B' },
  { x: 85, y: 250, label: 'REQUESTER' },
  { x: 275, y: 250, label: 'PEER C' },
];

const PEER_LINKS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];

const CHUNK_SOURCES = [0, 1, 3];

const STATUS_TEXT = {
  idle: 'قارن: من يرسل الملف، وكم جهازًا يشارك؟',
  running: 'جارٍ إرسال الملف في النموذجين…',
  done: 'انتهى: نسخة واحدة من الخادم، وثلاثة أجزاء من الأقران.',
};

export default function NetworkRoles() {
  const root = useRef(null);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!run || !root.current) return undefined;
    if (reduce) {
      setPhase('done');
      return undefined;
    }

    const ctx = gsap.context(() => {
      const req = root.current.querySelector('.cs-req');
      const file = root.current.querySelector('.cs-file');
      const pulse = root.current.querySelector('.cs-pulse');
      const requesterPulse = root.current.querySelector('.p2p-pulse');
      const chunks = [...root.current.querySelectorAll('.p2p-chunk')];

      const tl = gsap.timeline({ onComplete: () => setPhase('done') });

      tl.set([req, file, ...chunks], { opacity: 0, x: 0, y: 0 })
        .set([pulse, requesterPulse], {
          opacity: 0,
          scale: 0.8,
          transformOrigin: '50% 50%',
        })
        .to(req, { opacity: 1, duration: 0.1 }, 0)
        .to(req, { x: 120, y: -146, duration: 0.55, ease: 'power1.in' }, 0.05)
        .to(req, { opacity: 0, duration: 0.1 }, 0.55)
        .to(pulse, { opacity: 0.8, scale: 1, duration: 0.22 }, 0.55)
        .to(pulse, { opacity: 0, scale: 1.7, duration: 0.4 }, 0.8)
        .to(file, { opacity: 1, duration: 0.1 }, 0.68)
        .to(file, { x: -120, y: 178, duration: 0.85, ease: 'power1.inOut' }, 0.68)
        .to(file, { opacity: 0, duration: 0.12 }, 1.5)
        .to(requesterPulse, { opacity: 0.8, scale: 1, duration: 0.22 }, 0.68)
        .to(requesterPulse, { opacity: 0, scale: 1.8, duration: 0.45 }, 0.92);

      chunks.forEach((chunk, index) => {
        const dx = Number(chunk.dataset.dx);
        const dy = Number(chunk.dataset.dy);
        const start = 0.75 + index * 0.05;

        tl.to(chunk, { opacity: 1, duration: 0.1 }, start)
          .to(chunk, { x: dx, y: dy, duration: 0.95, ease: 'power1.inOut' }, start)
          .to(chunk, { opacity: 0, duration: 0.12 }, start + 0.85);
      });
    }, root);

    return () => ctx.revert();
  }, [run, reduce]);

  const send = () => {
    if (phase === 'running') return;
    setPhase('running');
    setRun((current) => current + 1);
  };

  return (
    <div className="scene scene--role" ref={root}>
      <div className="role-grid">
        <section className="role-card role-card--cs">
          <div className="role-card__top">
            <div>
              <span className="mono">CLIENT-SERVER</span>
              <h4>خادم / عميل</h4>
            </div>
            <div className="role-card__stat">
              <b>1</b>
              <span>مصدر</span>
            </div>
          </div>
          <p>جهاز مركزي يقدّم الخدمة، والعملاء يطلبونها منه.</p>

          <div className="role-visual">
            <svg
              viewBox="0 0 360 330"
              role="img"
              aria-label="نموذج الخادم والعميل: خادم مركزي وثلاثة عملاء"
            >
              {CLIENTS.map((client) => (
                <line
                  key={`cs-link-${client.x}`}
                  className="role-link"
                  x1={client.x}
                  y1="250"
                  x2="180"
                  y2="104"
                />
              ))}

              <g className="role-node role-node--server">
                <rect x="124" y="40" width="112" height="64" rx="12" />
                <text x="180" y="67" textAnchor="middle" className="role-node__label">
                  SERVER
                </text>
                <text x="180" y="81" textAnchor="middle" className="role-node__sub">
                  FILES + DB
                </text>
                <circle cx="180" cy="92" r="3" className="role-node__dot" />
              </g>

              {CLIENTS.map((client) => (
                <g key={client.label} className="role-node role-node--client">
                  <rect x={client.x - 38} y="250" width="76" height="42" rx="10" />
                  <text
                    x={client.x}
                    y="275"
                    textAnchor="middle"
                    className="role-node__label role-node__label--sm"
                  >
                    {client.label}
                  </text>
                </g>
              ))}

              <circle className="cs-pulse" cx="180" cy="72" r="34" />
              <circle className="cs-req" cx="60" cy="250" r="3" />
              <circle className="cs-file" cx="180" cy="72" r="5" />
            </svg>
          </div>

          <ul>
            <li className="is-plus">إدارة وأمان أسهل</li>
            <li className="is-plus">نسخة واحدة موثوقة</li>
            <li className="is-minus">الخادم نقطة فشل واحدة</li>
          </ul>
        </section>

        <section className="role-card role-card--p2p">
          <div className="role-card__top">
            <div>
              <span className="mono">PEER-TO-PEER</span>
              <h4>نظير لنظير</h4>
            </div>
            <div className="role-card__stat">
              <b>3</b>
              <span>أقران</span>
            </div>
          </div>
          <p>كل جهاز يطلب ويقدّم في الوقت نفسه، والملف يأتي من عدة مصادر.</p>

          <div className="role-visual">
            <svg
              viewBox="0 0 360 330"
              role="img"
              aria-label="نموذج النظير للنظير: أربعة أقران يتبادلون أجزاء الملف"
            >
              {PEER_LINKS.map(([a, b]) => (
                <line
                  key={`peer-link-${a}-${b}`}
                  className={`role-link role-link--p2p ${
                    a === 2 || b === 2 ? 'is-active' : ''
                  }`}
                  x1={PEERS[a].x}
                  y1={PEERS[a].y}
                  x2={PEERS[b].x}
                  y2={PEERS[b].y}
                />
              ))}

              {PEERS.map((peer, index) => (
                <g
                  key={peer.label}
                  className={`role-node role-node--peer ${
                    index === 2 ? 'is-requester' : ''
                  }`}
                >
                  <rect x={peer.x - 44} y={peer.y - 22} width="88" height="44" rx="10" />
                  <text
                    x={peer.x}
                    y={peer.y + 3}
                    textAnchor="middle"
                    className="role-node__label role-node__label--sm"
                  >
                    {peer.label}
                  </text>
                </g>
              ))}

              <circle className="p2p-pulse" cx="85" cy="250" r="30" />

              {CHUNK_SOURCES.map((index) => (
                <circle
                  key={`chunk-${index}`}
                  className="p2p-chunk"
                  cx={PEERS[index].x}
                  cy={PEERS[index].y}
                  r="4"
                  data-dx={PEERS[2].x - PEERS[index].x}
                  data-dy={PEERS[2].y - PEERS[index].y}
                />
              ))}
            </svg>
          </div>

          <ul>
            <li className="is-plus">لا نقطة فشل مركزية</li>
            <li className="is-plus">توسّع بلا خادم</li>
            <li className="is-minus">إدارة وأمان أصعب</li>
          </ul>
        </section>
      </div>

      <div className="scene__bar">
        <span className={`scene__status is-${phase}`} aria-live="polite">
          {STATUS_TEXT[phase]}
        </span>
        <div className="scene__actions">
          <button
            type="button"
            className="scene-btn scene-btn--primary"
            onClick={send}
            disabled={phase === 'running'}
          >
            {phase === 'running'
              ? 'جارٍ النقل…'
              : phase === 'done'
                ? 'أرسل مجددًا'
                : 'أرسل ملفًا'}
          </button>
        </div>
      </div>
    </div>
  );
}
