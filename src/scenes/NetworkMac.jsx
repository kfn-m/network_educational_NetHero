import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const REQUESTER = { ip: '192.168.1.10', mac: '3C:52:82:AB:12:9F' };
const MAC_BYTES = REQUESTER.mac.split(':');

const HOSTS = [
  { ip: '192.168.1.20', mac: '8C:1F:64:2D:77:A1', y: 90, target: true },
  { ip: '192.168.1.30', mac: 'A4:5E:60:11:8C:3B', y: 180, target: false },
  { ip: '192.168.1.40', mac: 'D8:3A:DD:9F:42:10', y: 270, target: false },
];

const SEGMENTS = {
  oui: {
    label: 'OUI · أول 24 بت',
    body:
      'تحدد الشركة المصنعة للبطاقة. تمنحها IEEE للمصنّعين، لذلك بطاقات كثيرة من الشركة نفسها تشترك في هذا الجزء.',
  },
  device: {
    label: 'Device ID · آخر 24 بت',
    body:
      'يخصصها المصنّع لتمييز كل بطاقة على حدة. مع OUI تصبح هوية البطاقة فريدة عالميًا.',
  },
};

const STATUS_TEXT = {
  idle: 'أرسل سؤال ARP: من يملك 192.168.1.20؟',
  running: 'بث ARP إلى كل أجهزة الشبكة المحلية…',
  done: 'ردّ 192.168.1.20 بعنوان MAC، وحُفظ في ARP Cache.',
};

export default function NetworkMac() {
  const root = useRef(null);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [segment, setSegment] = useState('oui');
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
      const request = root.current.querySelector('.arp-request');
      const fans = [...root.current.querySelectorAll('.arp-fan')];
      const reply1 = root.current.querySelector('.arp-reply-1');
      const reply2 = root.current.querySelector('.arp-reply-2');
      const answer = root.current.querySelector('.arp-answer');
      const targetGlow = root.current.querySelector('.arp-glow--target');
      const requesterGlow = root.current.querySelector('.arp-glow--requester');

      const tl = gsap.timeline({ onComplete: () => setPhase('done') });

      tl.set([request, reply1, reply2, ...fans, answer], {
        opacity: 0,
        x: 0,
        y: 0,
      })
        .set([targetGlow, requesterGlow], {
          opacity: 0,
          scale: 0.8,
          transformOrigin: '50% 50%',
        })
        .to(request, { opacity: 1, duration: 0.08 }, 0)
        .to(request, { x: 110, duration: 0.42, ease: 'power1.in' }, 0.04)
        .to(request, { opacity: 0, duration: 0.08 }, 0.46);

      fans.forEach((packet) => {
        tl.to(packet, { opacity: 1, duration: 0.08 }, 0.48)
          .to(
            packet,
            {
              x: Number(packet.dataset.dx),
              y: Number(packet.dataset.dy),
              duration: 0.55,
              ease: 'power1.inOut',
            },
            0.5
          )
          .to(packet, { opacity: 0, duration: 0.08 }, 1.03);
      });

      tl.to(targetGlow, { opacity: 0.85, scale: 1, duration: 0.2 }, 1.05)
        .to(targetGlow, { opacity: 0, scale: 1.4, duration: 0.35 }, 1.3)
        .to(reply1, { opacity: 1, duration: 0.08 }, 1.08)
        .to(reply1, { x: -160, y: 91, duration: 0.48, ease: 'power1.inOut' }, 1.1)
        .to(reply1, { opacity: 0, duration: 0.08 }, 1.56)
        .to(reply2, { opacity: 1, duration: 0.08 }, 1.6)
        .to(reply2, { x: -210, duration: 0.48, ease: 'power1.inOut' }, 1.62)
        .to(reply2, { opacity: 0, duration: 0.08 }, 2.08)
        .to(answer, { opacity: 1, duration: 0.3 }, 2.0)
        .to(requesterGlow, { opacity: 0.85, scale: 1, duration: 0.2 }, 2.1)
        .to(requesterGlow, { opacity: 0, scale: 1.45, duration: 0.4 }, 2.35);
    }, root);

    return () => ctx.revert();
  }, [run, reduce]);

  const send = () => {
    if (phase === 'running') return;
    setPhase('running');
    setRun((current) => current + 1);
  };

  const info = SEGMENTS[segment];

  return (
    <div className="scene scene--mac" ref={root}>
      <div className="mac-main">
        <div className="scene__canvas mac-canvas">
          <svg
            viewBox="0 0 760 350"
            role="img"
            aria-label="محاكاة ARP: جهاز يبث سؤالًا عن 192.168.1.20 فيجيب بعنوان MAC"
          >
            {HOSTS.map((host) => (
              <line
                key={`link-${host.ip}`}
                className="mac-link"
                x1="400"
                y1="181"
                x2="560"
                y2={host.y}
              />
            ))}
            <line className="mac-link" x1="190" y1="181" x2="300" y2="181" />

            <g className="mac-node mac-node--requester">
              <rect x="40" y="150" width="150" height="62" rx="11" />
              <text x="115" y="176" textAnchor="middle" className="mac-node__label">
                PC · .10
              </text>
              <text x="115" y="191" textAnchor="middle" className="mac-node__sub">
                3C:52:82:AB:12:9F
              </text>
            </g>

            <g className="mac-node mac-node--switch">
              <rect x="300" y="150" width="100" height="62" rx="11" />
              <text x="350" y="176" textAnchor="middle" className="mac-node__label">
                SWITCH
              </text>
              <text x="350" y="191" textAnchor="middle" className="mac-node__sub">
                BROADCAST
              </text>
            </g>

            {HOSTS.map((host) => (
              <g
                key={host.ip}
                className={`mac-node mac-node--host ${
                  host.target ? 'is-target' : ''
                } ${host.target && phase === 'done' ? 'is-found' : ''}`}
              >
                <rect x="560" y={host.y - 31} width="160" height="62" rx="11" />
                <text
                  x="640"
                  y={host.y - 4}
                  textAnchor="middle"
                  className="mac-node__label"
                >
                  {host.ip}
                </text>
                <text
                  x="640"
                  y={host.y + 12}
                  textAnchor="middle"
                  className="mac-node__sub"
                >
                  {host.mac}
                </text>
                {host.target && (
                  <text
                    x="640"
                    y={host.y - 40}
                    textAnchor="middle"
                    className="mac-target-tag"
                  >
                    TARGET
                  </text>
                )}
              </g>
            ))}

            <circle
              className="arp-glow arp-glow--target"
              cx="640"
              cy="90"
              r="44"
            />
            <circle
              className="arp-glow arp-glow--requester"
              cx="115"
              cy="181"
              r="46"
            />

            <text className="arp-answer" x="640" y="26" textAnchor="middle">
              ARP REPLY · 8C:1F:64:2D:77:A1
            </text>

            <circle className="mac-packet arp-request" cx="190" cy="181" r="4" />

            {HOSTS.map((host) => (
              <circle
                key={`fan-${host.ip}`}
                className="mac-packet arp-fan"
                cx="400"
                cy="181"
                r="3.6"
                data-dx="160"
                data-dy={host.y - 181}
              />
            ))}

            <circle
              className="mac-packet mac-packet--reply arp-reply-1"
              cx="560"
              cy="90"
              r="4"
            />
            <circle
              className="mac-packet mac-packet--reply arp-reply-2"
              cx="400"
              cy="181"
              r="4"
            />
          </svg>
        </div>

        <aside className="mac-card">
          <header className="mac-card__head">
            <div>
              <span className="mono">L2 ADDRESS</span>
              <h4>عنوان MAC</h4>
            </div>
            <span className="mac-card__badge">48 BIT</span>
          </header>

          <div className="mac-address" dir="ltr">
            {MAC_BYTES.map((byte, index) => {
              const group = index < 3 ? 'oui' : 'device';
              return (
                <Fragment key={`${byte}-${index}`}>
                  <button
                    type="button"
                    className={`mac-byte is-${group} ${
                      segment === group ? 'is-selected' : ''
                    }`}
                    onClick={() => setSegment(group)}
                    aria-label={`البايت ${index + 1} من عنوان MAC`}
                  >
                    {byte}
                  </button>
                  {index < 5 && <span className="mac-colon">:</span>}
                </Fragment>
              );
            })}
          </div>

          <div className="mac-groups">
            <button
              type="button"
              className={`mac-group-tag is-oui ${
                segment === 'oui' ? 'is-active' : ''
              }`}
              onClick={() => setSegment('oui')}
            >
              <span className="mono">OUI</span>
              <small>أول 24 بت · الشركة</small>
            </button>
            <button
              type="button"
              className={`mac-group-tag is-device ${
                segment === 'device' ? 'is-active' : ''
              }`}
              onClick={() => setSegment('device')}
            >
              <span className="mono">DEVICE</span>
              <small>آخر 24 بت · الجهاز</small>
            </button>
          </div>

          <p className="mac-info" aria-live="polite">
            <b>{info.label}:</b> {info.body}
          </p>

          <div className="arp-cache">
            <div className="arp-cache__head">
              <span className="mono">ARP CACHE</span>
              <span>{phase === 'done' ? '1 مدخل' : 'فارغ'}</span>
            </div>
            {phase === 'done' ? (
              <div className="arp-cache__row">
                <code>192.168.1.20</code>
                <span aria-hidden="true">→</span>
                <code>8C:1F:64:2D:77:A1</code>
              </div>
            ) : (
              <p className="arp-cache__empty">
                لا مدخلات بعد. أرسل سؤال ARP لملء الكاش.
              </p>
            )}
          </div>
        </aside>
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
              ? 'جارٍ البث…'
              : phase === 'done'
                ? 'أرسل مجددًا'
                : 'أرسل سؤال ARP'}
          </button>
        </div>
      </div>
    </div>
  );
}
