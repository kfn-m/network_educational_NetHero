import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

const STATUS_TEXT = {
  running: 'الحزمة في الطريق',
  paused: 'متوقفة مؤقتًا',
  cut: 'الرابط مقطوع: لا يوجد طريق',
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function NetworkIntro() {
  const root = useRef(null);
  const path = useRef(null);
  const packet = useRef(null);
  const timeline = useRef(null);

  const [reduce] = useState(prefersReducedMotion);
  const [status, setStatus] = useState(reduce ? 'paused' : 'running');
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const motionPath = {
      path: path.current,
      align: path.current,
      alignOrigin: [0.5, 0.5],
    };

    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.45 });
    tl.fromTo(packet.current, { opacity: 0 }, { opacity: 1, duration: 0.18 })
      .to(packet.current, { motionPath, duration: 2.6, ease: 'power1.inOut' }, 0)
      .to(packet.current, { opacity: 0, duration: 0.22 }, 2.4);

    timeline.current = tl;

    return () => {
      tl.kill();
      timeline.current = null;
    };
  }, []);

  useEffect(() => {
    const tl = timeline.current;
    if (!tl) return;
    if (status === 'running') tl.play();
    else tl.pause();
  }, [status]);

  const toggle = () => {
    if (cut) return;
    setStatus((current) => (current === 'running' ? 'paused' : 'running'));
  };

  const toggleLink = () => {
    if (cut) {
      setCut(false);
      setStatus('running');
      timeline.current?.restart();
      return;
    }

    setCut(true);
    setStatus('cut');
    timeline.current?.pause();
    gsap.to(packet.current, { opacity: 0, duration: 0.2 });
  };

  return (
    <div
      className={`scene scene--intro ${cut ? 'is-cut' : ''}`}
      ref={root}
      data-status={status}
    >
      <div className="scene__canvas">
        <svg
          viewBox="0 0 760 420"
          role="img"
          aria-label="جهازان متصلان بكابل، وحزمة بيانات تعبر بينهما"
        >
          <defs>
            <filter id="packetGlow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="cableGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>

          <g className="net-host">
            <rect className="net-host__body" x="520" y="150" width="150" height="112" rx="14" />
            <rect className="net-host__bar" x="520" y="150" width="150" height="26" rx="14" />
            <circle className="net-host__dot" cx="536" cy="163" r="2.6" />
            <circle className="net-host__dot" cx="546" cy="163" r="2.6" />
            <circle className="net-host__dot" cx="556" cy="163" r="2.6" />
            <rect className="net-host__screen" x="536" y="188" width="118" height="34" rx="6" />
            <path className="net-host__line" d="M546 199h58M546 209h38" />
            <rect className="net-host__nic" x="574" y="232" width="42" height="14" rx="4" />
            <text className="net-label" x="595" y="288" textAnchor="middle">
              HOST A
            </text>
            <text className="net-sub" x="595" y="305" textAnchor="middle">
              192.168.1.10
            </text>
          </g>

          <g className="net-host">
            <rect className="net-host__body" x="90" y="150" width="150" height="112" rx="14" />
            <rect className="net-host__bar" x="90" y="150" width="150" height="26" rx="14" />
            <circle className="net-host__dot" cx="106" cy="163" r="2.6" />
            <circle className="net-host__dot" cx="116" cy="163" r="2.6" />
            <circle className="net-host__dot" cx="126" cy="163" r="2.6" />
            <rect className="net-host__screen" x="106" y="188" width="118" height="34" rx="6" />
            <path className="net-host__line" d="M116 199h58M116 209h38" />
            <rect className="net-host__nic" x="144" y="232" width="42" height="14" rx="4" />
            <text className="net-label" x="165" y="288" textAnchor="middle">
              HOST B
            </text>
            <text className="net-sub" x="165" y="305" textAnchor="middle">
              192.168.1.11
            </text>
          </g>

          <path
            ref={path}
            className={`net-link ${cut ? 'is-cut' : ''}`}
            d="M520 205 C 450 125, 310 285, 240 205"
          />
          <circle className="net-port" cx="520" cy="205" r="4.2" />
          <circle className="net-port" cx="240" cy="205" r="4.2" />
          <circle
            ref={packet}
            className="net-packet"
            cx="520"
            cy="205"
            r="6"
            filter="url(#packetGlow)"
          />
        </svg>
      </div>

      <div className="scene__bar">
        <span className={`scene__status is-${status}`} aria-live="polite">
          {STATUS_TEXT[status]}
        </span>

        <div className="scene__actions">
          <button
            type="button"
            className="scene-btn scene-btn--primary"
            onClick={toggle}
            disabled={cut}
            aria-pressed={status === 'running'}
          >
            {status === 'running' ? 'إيقاف مؤقت' : 'تشغيل'}
          </button>
          <button
            type="button"
            className={`scene-btn ${cut ? 'scene-btn--primary' : 'scene-btn--danger'}`}
            onClick={toggleLink}
          >
            {cut ? 'أعد التوصيل' : 'اقطع الرابط'}
          </button>
        </div>
      </div>
    </div>
  );
}
