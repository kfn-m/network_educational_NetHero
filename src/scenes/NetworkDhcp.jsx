import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const USED = new Set([100, 101, 102]);
const POOL = Array.from({ length: 11 }, (_, index) => 100 + index);
const OFFERED = 103;

const LEASE = {
  ip: '192.168.1.103',
  mask: '255.255.255.0',
  gateway: '192.168.1.1',
  dns: '1.1.1.1',
  time: '24 ساعة',
};

const STEPS = [
  {
    letter: 'D',
    en: 'Discover',
    ar: 'اكتشاف',
    desc: 'العميل يبث للجميع: هل يوجد خادم DHCP؟',
  },
  {
    letter: 'O',
    en: 'Offer',
    ar: 'عرض',
    desc: 'الخادم يقترح عنوانًا مع القناع والبوابة.',
  },
  {
    letter: 'R',
    en: 'Request',
    ar: 'طلب',
    desc: 'العميل يطلب العنوان المقترح رسميًا.',
  },
  {
    letter: 'A',
    en: 'Acknowledge',
    ar: 'تأكيد',
    desc: 'الخادم يؤكد الليز ويبدأ عدّ المدة.',
  },
];

const HEADLINES = [
  { en: 'DHCP · DORA', ar: 'أربع رسائل، عنوان جاهز' },
  { en: 'DISCOVER', ar: 'بث بحث عن خادم' },
  { en: 'OFFER', ar: 'عرض عنوان مناسب' },
  { en: 'REQUEST', ar: 'طلب العنوان' },
  { en: 'ACKNOWLEDGE', ar: 'تأكيد الليز' },
];

const STATUS = [
  'DORA: أربع رسائل تمنح الجهاز عنوانًا تلقائيًا.',
  'Discover — بث عام: هل يوجد خادم DHCP؟',
  'Offer — الخادم يعرض 192.168.1.103.',
  'Request — العميل يطلب العنوان المعروض.',
  'Acknowledge — تم تأكيد الليز لمدة 24 ساعة.',
];

export default function NetworkDhcp() {
  const root = useRef(null);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!run || !root.current) return undefined;

    if (reduce) {
      setPhase(4);
      setPlaying(false);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const packet = root.current.querySelector('.dhcp-packet');
      const clientHalo = root.current.querySelector('.dhcp-halo--client');
      const serverHalo = root.current.querySelector('.dhcp-halo--server');

      const tl = gsap.timeline({
        onComplete: () => setPlaying(false),
      });

      tl.set(packet, { attr: { cx: 195, cy: 205, fill: '#f59e0b' }, opacity: 0 })
        .set([clientHalo, serverHalo], { opacity: 0 })
        .add(() => setPhase(1), 0.05)
        .to(packet, { opacity: 1, duration: 0.1 }, 0.1)
        .to(packet, { attr: { cx: 330 }, duration: 0.42, ease: 'power1.inOut' }, 0.15)
        .to(packet, { attr: { cx: 565 }, duration: 0.42, ease: 'power1.inOut' }, 0.62)
        .to(packet, { opacity: 0, duration: 0.1 }, 1.06)
        .to(serverHalo, { opacity: 0.9, duration: 0.2 }, 1.02)
        .to(serverHalo, { opacity: 0, duration: 0.4 }, 1.32)
        .add(() => setPhase(2), 1.25)
        .set(packet, { attr: { cx: 565, fill: '#34d399' } }, 1.25)
        .to(packet, { opacity: 1, duration: 0.1 }, 1.3)
        .to(packet, { attr: { cx: 430 }, duration: 0.42, ease: 'power1.inOut' }, 1.35)
        .to(packet, { attr: { cx: 205 }, duration: 0.42, ease: 'power1.inOut' }, 1.82)
        .to(packet, { opacity: 0, duration: 0.1 }, 2.26)
        .to(clientHalo, { opacity: 0.9, duration: 0.2 }, 2.22)
        .to(clientHalo, { opacity: 0, duration: 0.4 }, 2.52)
        .add(() => setPhase(3), 2.45)
        .set(packet, { attr: { cx: 195, fill: '#22d3ee' } }, 2.45)
        .to(packet, { opacity: 1, duration: 0.1 }, 2.5)
        .to(packet, { attr: { cx: 330 }, duration: 0.38, ease: 'power1.inOut' }, 2.55)
        .to(packet, { attr: { cx: 565 }, duration: 0.38, ease: 'power1.inOut' }, 2.98)
        .to(packet, { opacity: 0, duration: 0.1 }, 3.38)
        .to(serverHalo, { opacity: 0.9, duration: 0.2 }, 3.34)
        .to(serverHalo, { opacity: 0, duration: 0.4 }, 3.64)
        .add(() => setPhase(4), 3.55)
        .set(packet, { attr: { cx: 565, fill: '#34d399' } }, 3.55)
        .to(packet, { opacity: 1, duration: 0.1 }, 3.6)
        .to(packet, { attr: { cx: 430 }, duration: 0.38, ease: 'power1.inOut' }, 3.65)
        .to(packet, { attr: { cx: 205 }, duration: 0.38, ease: 'power1.inOut' }, 4.08)
        .to(packet, { opacity: 0, duration: 0.1 }, 4.48)
        .to(clientHalo, { opacity: 1, duration: 0.25 }, 4.46)
        .to(clientHalo, { opacity: 0, duration: 0.45 }, 4.85);
    }, root);

    return () => ctx.revert();
  }, [run, reduce]);

  const play = () => {
    if (playing) return;
    setPhase(0);
    setPlaying(true);
    setRun((current) => current + 1);
  };

  const isLeased = phase === 4 && !playing;
  const headline = HEADLINES[phase];
  const leaseReady = phase >= 2;

  const chipState = (value) => {
    if (USED.has(value)) return 'is-used';
    if (value === OFFERED) {
      if (isLeased) return 'is-leased';
      if (phase >= 2) return 'is-offered';
    }
    return 'is-free';
  };

  return (
    <div className="scene scene--dhcp" ref={root}>
      <div className="dhcp-main">
        <div className="scene__canvas dhcp-canvas">
          <svg
            viewBox="0 0 760 340"
            role="img"
            aria-label="محاكاة DORA: عميل يطلب عنوانًا من خادم DHCP عبر السويتش"
          >
            <text x="380" y="34" textAnchor="middle" className="dhcp-headline">
              {headline.en}
            </text>
            <text x="380" y="54" textAnchor="middle" className="dhcp-headline-ar">
              {headline.ar}
            </text>

            <line className="dhcp-link" x1="195" y1="205" x2="330" y2="205" />
            <line className="dhcp-link" x1="430" y1="205" x2="565" y2="205" />

            <circle className="dhcp-halo dhcp-halo--client" cx="120" cy="205" r="62" />
            <circle className="dhcp-halo dhcp-halo--server" cx="640" cy="205" r="62" />

            <g className="dhcp-node dhcp-node--client">
              <rect x="45" y="160" width="150" height="90" rx="12" />
              <text x="120" y="190" textAnchor="middle" className="dhcp-node__label">
                CLIENT
              </text>
              <text x="120" y="207" textAnchor="middle" className="dhcp-node__sub">
                بدون IP
              </text>
              <text x="120" y="223" textAnchor="middle" className="dhcp-node__mono">
                00:1A:2B:3C:4D:5E
              </text>
            </g>

            <g className="dhcp-node dhcp-node--switch">
              <rect x="330" y="170" width="100" height="70" rx="10" />
              <text x="380" y="199" textAnchor="middle" className="dhcp-node__label">
                SWITCH
              </text>
              <text x="380" y="216" textAnchor="middle" className="dhcp-node__mono">
                BROADCAST
              </text>
            </g>

            <g className="dhcp-node dhcp-node--server">
              <rect x="565" y="160" width="150" height="90" rx="12" />
              <text x="640" y="188" textAnchor="middle" className="dhcp-node__label">
                DHCP SERVER
              </text>
              <text x="640" y="205" textAnchor="middle" className="dhcp-node__mono">
                192.168.1.1
              </text>
              <text x="640" y="222" textAnchor="middle" className="dhcp-node__sub">
                Pool .100 – .110
              </text>
            </g>

            <circle className="dhcp-packet" cx="195" cy="205" r="5" />
          </svg>
        </div>

        <aside className="dhcp-side">
          <section className="dhcp-panel">
            <header className="dhcp-panel__head">
              <span className="mono">POOL · 192.168.1.0/24</span>
              <h4>بركة العناوين</h4>
            </header>

            <div className="dhcp-pool">
              {POOL.map((value) => (
                <span
                  key={value}
                  className={`dhcp-ip ${chipState(value)}`}
                  title={`192.168.1.${value}`}
                >
                  .{value}
                </span>
              ))}
            </div>

            <div className="dhcp-legend">
              <span>
                <i className="is-free" /> متاح
              </span>
              <span>
                <i className="is-used" /> مستخدم
              </span>
              <span>
                <i className="is-offered" /> معروض
              </span>
              <span>
                <i className="is-leased" /> مؤجر
              </span>
            </div>
          </section>

          <section className={`dhcp-panel dhcp-lease ${isLeased ? 'is-leased' : ''}`}>
            <header className="dhcp-panel__head">
              <span className="mono">LEASE · DORA</span>
              <h4>عقد الإيجار</h4>
            </header>

            {leaseReady ? (
              <dl className="dhcp-lease__grid">
                <div>
                  <dt>IP</dt>
                  <dd>{LEASE.ip}</dd>
                </div>
                <div>
                  <dt>Mask</dt>
                  <dd>{LEASE.mask}</dd>
                </div>
                <div>
                  <dt>Gateway</dt>
                  <dd>{LEASE.gateway}</dd>
                </div>
                <div>
                  <dt>DNS</dt>
                  <dd>{LEASE.dns}</dd>
                </div>
                <div>
                  <dt>Lease</dt>
                  <dd>{LEASE.time}</dd>
                </div>
                <div>
                  <dt>Server</dt>
                  <dd>192.168.1.1</dd>
                </div>
              </dl>
            ) : (
              <p className="dhcp-lease__empty">
                لم يُمنح عنوان بعد. ابدأ DORA لرؤية تفاصيل العقد.
              </p>
            )}

            <span className="dhcp-lease__state">
              {isLeased
                ? 'مؤكد · يبدأ العد الآن'
                : leaseReady
                  ? 'عرض مبدئي · بانتظار التأكيد'
                  : 'بانتظار الطلب'}
            </span>
          </section>
        </aside>
      </div>

      <div className="dhcp-steps">
        {STEPS.map((step, index) => {
          const state =
            phase === index + 1 && (index < 3 || playing)
              ? 'is-active'
              : phase > index + 1 || (phase === 4 && !playing)
                ? 'is-done'
                : '';
          return (
            <div key={step.letter} className={`dhcp-step ${state}`}>
              <span className="dhcp-step__letter">{step.letter}</span>
              <div className="dhcp-step__body">
                <b>{step.en}</b>
                <span>{step.ar}</span>
                <p>{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="scene__bar">
        <span className={`scene__status ${playing ? 'is-running' : isLeased ? 'is-done' : 'is-idle'}`} aria-live="polite">
          {playing && phase > 0
            ? `الخطوة ${phase} من 4 — ${STATUS[phase]}`
            : isLeased
              ? STATUS[4]
              : STATUS[0]}
        </span>
        <div className="scene__actions">
          <button
            type="button"
            className="scene-btn scene-btn--primary"
            onClick={play}
            disabled={playing}
          >
            {playing ? 'جارٍ التفاوض…' : isLeased ? 'أعد التجربة' : 'شغّل DORA'}
          </button>
        </div>
      </div>
    </div>
  );
}
