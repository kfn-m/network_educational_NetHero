import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const PRESETS = [
  { domain: 'nethero.dev', ip: '203.0.113.42' },
  { domain: 'example.com', ip: '93.184.216.34' },
  { domain: 'mail.nethero.dev', ip: '198.51.100.24' },
];

const KNOWN_IPS = Object.fromEntries(PRESETS.map((item) => [item.domain, item.ip]));

const ORDER = ['root', 'tld', 'auth', 'answer', 'done'];

function hashDomain(domain) {
  let hash = 0;
  for (let index = 0; index < domain.length; index += 1) {
    hash = (hash * 31 + domain.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function ipFor(domain) {
  if (KNOWN_IPS[domain]) return KNOWN_IPS[domain];
  const hash = hashDomain(domain);
  return `198.51.100.${10 + (hash % 240)}`;
}

function normalizeDomain(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
}

function isValidDomain(domain) {
  if (domain.length < 4 || domain.length > 253) return false;
  const labels = domain.split('.');
  if (labels.length < 2) return false;
  return labels.every(
    (label) =>
      label.length > 0 &&
      label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  );
}

function domainParts(domain) {
  const labels = domain.split('.');
  const tld = labels[labels.length - 1];
  const parent = labels.slice(-2).join('.');
  return { tld, parent, authoritative: `ns1.${parent}` };
}

export default function NetworkDns() {
  const root = useRef(null);
  const [value, setValue] = useState('nethero.dev');
  const [activeDomain, setActiveDomain] = useState('nethero.dev');
  const [cache, setCache] = useState([]);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(null);
  const [stage, setStage] = useState('idle');
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const { tld, authoritative } = domainParts(activeDomain);

  const complete = () => {
    if (!pending) return;
    if (!pending.hit) {
      setCache((current) =>
        current.some((entry) => entry.domain === pending.domain)
          ? current
          : [...current, { domain: pending.domain, ip: pending.ip, ttl: 300 }]
      );
    }
    setPlaying(false);
    setStage(pending.hit ? 'cached' : 'done');
  };

  useEffect(() => {
    if (!run || !root.current || !pending) return undefined;

    if (reduce) {
      complete();
      return undefined;
    }

    const ctx = gsap.context(() => {
      const packet = root.current.querySelector('.dns-packet');
      const halo = {
        client: root.current.querySelector('.dns-halo--client'),
        resolver: root.current.querySelector('.dns-halo--resolver'),
        root: root.current.querySelector('.dns-halo--root'),
        tld: root.current.querySelector('.dns-halo--tld'),
        auth: root.current.querySelector('.dns-halo--auth'),
      };

      if (pending.hit) {
        const tl = gsap.timeline({ onComplete: complete });
        tl.set(packet, { attr: { cx: 170, cy: 296, fill: '#22d3ee' }, opacity: 0 })
          .set(Object.values(halo), { opacity: 0 })
          .to(packet, { opacity: 1, duration: 0.08 }, 0.02)
          .to(packet, { attr: { cx: 258, cy: 255 }, duration: 0.3, ease: 'power1.inOut' }, 0.05)
          .to(halo.resolver, { opacity: 0.95, duration: 0.15 }, 0.3)
          .to(halo.resolver, { opacity: 0, duration: 0.3 }, 0.5)
          .set(packet, { attr: { fill: '#34d399' } }, 0.55)
          .to(packet, { attr: { cx: 170, cy: 296 }, duration: 0.3, ease: 'power1.inOut' }, 0.55)
          .to(packet, { opacity: 0, duration: 0.08 }, 0.85);
        return;
      }

      const tl = gsap.timeline({ onComplete: complete });

      tl.set(packet, { attr: { cx: 170, cy: 296, fill: '#22d3ee' }, opacity: 0 })
        .set(Object.values(halo), { opacity: 0 })
        .to(packet, { opacity: 1, duration: 0.08 }, 0.05)
        .to(packet, { attr: { cx: 258, cy: 255 }, duration: 0.32, ease: 'power1.inOut' }, 0.08)
        .to(packet, { opacity: 0, duration: 0.07 }, 0.42)
        .to(halo.resolver, { opacity: 0.85, duration: 0.16 }, 0.38)
        .to(halo.resolver, { opacity: 0, duration: 0.3 }, 0.56)
        .set(packet, { attr: { cx: 400, cy: 232, fill: '#f59e0b' } }, 0.5)
        .add(() => setStage('root'), 0.5)
        .to(packet, { opacity: 1, duration: 0.08 }, 0.53)
        .to(packet, { attr: { cx: 558, cy: 78 }, duration: 0.36, ease: 'power1.inOut' }, 0.56)
        .to(packet, { opacity: 0, duration: 0.07 }, 0.94)
        .to(halo.root, { opacity: 0.95, duration: 0.16 }, 0.9)
        .to(halo.root, { opacity: 0, duration: 0.3 }, 1.08)
        .set(packet, { attr: { cx: 558, cy: 78, fill: '#34d399' } }, 1.12)
        .to(packet, { opacity: 1, duration: 0.08 }, 1.15)
        .to(packet, { attr: { cx: 400, cy: 232 }, duration: 0.32, ease: 'power1.inOut' }, 1.18)
        .to(packet, { opacity: 0, duration: 0.07 }, 1.52)
        .set(packet, { attr: { cx: 400, cy: 240, fill: '#f59e0b' } }, 1.55)
        .add(() => setStage('tld'), 1.55)
        .to(packet, { opacity: 1, duration: 0.08 }, 1.58)
        .to(packet, { attr: { cx: 558, cy: 178 }, duration: 0.32, ease: 'power1.inOut' }, 1.61)
        .to(packet, { opacity: 0, duration: 0.07 }, 1.95)
        .to(halo.tld, { opacity: 0.95, duration: 0.16 }, 1.91)
        .to(halo.tld, { opacity: 0, duration: 0.3 }, 2.09)
        .set(packet, { attr: { cx: 558, cy: 178, fill: '#34d399' } }, 2.13)
        .to(packet, { opacity: 1, duration: 0.08 }, 2.16)
        .to(packet, { attr: { cx: 400, cy: 240 }, duration: 0.32, ease: 'power1.inOut' }, 2.19)
        .to(packet, { opacity: 0, duration: 0.07 }, 2.53)
        .set(packet, { attr: { cx: 400, cy: 248, fill: '#f59e0b' } }, 2.56)
        .add(() => setStage('auth'), 2.56)
        .to(packet, { opacity: 1, duration: 0.08 }, 2.59)
        .to(packet, { attr: { cx: 558, cy: 288 }, duration: 0.32, ease: 'power1.inOut' }, 2.62)
        .to(packet, { opacity: 0, duration: 0.07 }, 2.96)
        .to(halo.auth, { opacity: 0.95, duration: 0.16 }, 2.92)
        .to(halo.auth, { opacity: 0, duration: 0.3 }, 3.1)
        .set(packet, { attr: { cx: 558, cy: 288, fill: '#34d399' } }, 3.14)
        .to(packet, { opacity: 1, duration: 0.08 }, 3.17)
        .to(packet, { attr: { cx: 400, cy: 248 }, duration: 0.32, ease: 'power1.inOut' }, 3.2)
        .to(packet, { opacity: 0, duration: 0.07 }, 3.54)
        .set(packet, { attr: { cx: 258, cy: 255, fill: '#34d399' } }, 3.57)
        .add(() => setStage('answer'), 3.57)
        .to(packet, { opacity: 1, duration: 0.08 }, 3.6)
        .to(packet, { attr: { cx: 170, cy: 296 }, duration: 0.34, ease: 'power1.inOut' }, 3.63)
        .to(packet, { opacity: 0, duration: 0.07 }, 3.99)
        .to(halo.client, { opacity: 0.95, duration: 0.16 }, 3.95)
        .to(halo.client, { opacity: 0, duration: 0.35 }, 4.13);
    }, root);

    return () => ctx.revert();
  }, [run, pending, reduce]);

  const ask = (raw) => {
    if (playing) return;

    const domain = normalizeDomain(raw);
    if (!isValidDomain(domain)) {
      setError('اكتب نطاقًا صحيحًا مثل nethero.dev أو example.com.');
      setStage('error');
      return;
    }

    const hit = cache.find((entry) => entry.domain === domain);
    const entry = {
      domain,
      ip: hit ? hit.ip : ipFor(domain),
      ttl: 300,
      hit: Boolean(hit),
    };

    setValue(domain);
    setActiveDomain(domain);
    setResult(entry);
    setError('');
    setPlaying(true);
    setPending(entry);
    setStage(hit ? 'cached' : 'resolver');
    setRun((current) => current + 1);
  };

  const submit = (event) => {
    event.preventDefault();
    ask(value);
  };

  const serverState = (key) => {
    if (stage === 'cached' || stage === 'error' || stage === 'idle') return '';
    if (stage === 'done') return 'is-done';
    const current = ORDER.indexOf(stage);
    const index = ORDER.indexOf(key);
    if (current < 0 || index < 0) return '';
    if (index < current) return 'is-done';
    if (stage === key) return 'is-active';
    return '';
  };

  const statusText =
    stage === 'error'
      ? error
      : stage === 'cached'
        ? `Cache hit — ${result?.domain} أُعيد من الكاش دون سؤال خوادم الجذر.`
        : stage === 'done'
          ? `اكتمل الحل — ${result?.domain} → ${result?.ip}`
          : stage === 'root'
            ? `Root: «لا أعرف، اسأل خادم .${tld}».`
            : stage === 'tld'
              ? `TLD .${tld}: «اسأل ${authoritative}».`
              : stage === 'auth'
                ? `Authoritative: «العنوان هو ${result?.ip}».`
                : stage === 'answer'
                  ? 'الإجابة تعود إلى العميل وتُحفظ في الكاش حسب TTL.'
                  : stage === 'resolver'
                    ? 'العميل يبدأ الاستعلام لدى الـResolver…'
                    : 'اكتب نطاقًا أو اختر مثالًا، ثم اسأل DNS.';

  return (
    <div className="scene scene--dns" ref={root}>
      <form className="dns-form" onSubmit={submit}>
        <div className="dns-query-row">
          <label className="mono" htmlFor="dns-domain">
            DNS QUERY
          </label>
          <div className="dns-input">
            <input
              id="dns-domain"
              type="text"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (stage === 'error') setStage('idle');
              }}
              placeholder="nethero.dev"
              maxLength={80}
              spellCheck="false"
              autoComplete="off"
              dir="ltr"
              aria-invalid={stage === 'error'}
            />
            <button
              type="submit"
              className="scene-btn scene-btn--primary"
              disabled={playing}
            >
              {playing ? 'جارٍ الحل…' : 'اسأل DNS'}
            </button>
          </div>
        </div>

        <div className="dns-presets">
          <span className="mono">أمثلة</span>
          {PRESETS.map((item) => (
            <button
              key={item.domain}
              type="button"
              onClick={() => ask(item.domain)}
              disabled={playing}
            >
              {item.domain}
            </button>
          ))}
        </div>
      </form>

      <div className="dns-main">
        <div className="scene__canvas dns-canvas">
          <svg
            viewBox="0 0 760 360"
            role="img"
            aria-label="رحلة استعلام DNS من العميل إلى الـResolver ثم خوادم الجذر وTLD والخادم الموثوق"
          >
            <path className="dns-link" d="M170 296 L258 255" />
            <path className="dns-link" d="M400 232 C 470 232, 490 78, 558 78" />
            <path className="dns-link" d="M400 240 C 470 240, 490 178, 558 178" />
            <path className="dns-link" d="M400 248 C 470 248, 490 288, 558 288" />

            <circle className="dns-halo dns-halo--client" cx="105" cy="296" r="54" />
            <circle className="dns-halo dns-halo--resolver" cx="330" cy="240" r="62" />
            <circle className="dns-halo dns-halo--root" cx="620" cy="68" r="46" />
            <circle className="dns-halo dns-halo--tld" cx="620" cy="178" r="46" />
            <circle className="dns-halo dns-halo--auth" cx="620" cy="288" r="46" />

            <g className={`dns-node dns-node--client ${stage === 'answer' ? 'is-active' : ''}`}>
              <rect x="40" y="265" width="130" height="62" rx="11" />
              <text x="105" y="287" textAnchor="middle" className="dns-node__label">
                CLIENT
              </text>
              <text x="105" y="303" textAnchor="middle" className="dns-node__mono">
                {activeDomain}
              </text>
              <text x="105" y="317" textAnchor="middle" className="dns-node__sub">
                المتصفح
              </text>
            </g>

            <g className="dns-node dns-node--resolver">
              <rect x="260" y="205" width="140" height="70" rx="11" />
              <text x="330" y="227" textAnchor="middle" className="dns-node__label">
                RESOLVER
              </text>
              <text x="330" y="243" textAnchor="middle" className="dns-node__sub">
                مزود الخدمة / ISP
              </text>
              <text x="330" y="258" textAnchor="middle" className="dns-node__mono">
                RECURSIVE
              </text>
            </g>

            <text className="dns-cache-svg" x="330" y="294" textAnchor="middle">
              CACHE · {cache.length}
            </text>

            <g className={`dns-node dns-node--root ${serverState('root')}`}>
              <rect x="560" y="36" width="160" height="64" rx="11" />
              <text x="640" y="56" textAnchor="middle" className="dns-node__label">
                ROOT
              </text>
              <text x="640" y="72" textAnchor="middle" className="dns-node__sub">
                خوادم الجذر
              </text>
              <text x="640" y="86" textAnchor="middle" className="dns-node__mono">
                13 ROOT SERVERS
              </text>
            </g>

            <g className={`dns-node dns-node--tld ${serverState('tld')}`}>
              <rect x="560" y="146" width="160" height="64" rx="11" />
              <text x="640" y="166" textAnchor="middle" className="dns-node__label">
                TLD
              </text>
              <text x="640" y="184" textAnchor="middle" className="dns-node__mono dns-node__mono--strong">
                .{tld}
              </text>
              <text x="640" y="198" textAnchor="middle" className="dns-node__sub">
                خادم النطاق الأعلى
              </text>
            </g>

            <g className={`dns-node dns-node--auth ${serverState('auth')}`}>
              <rect x="560" y="256" width="160" height="64" rx="11" />
              <text x="640" y="276" textAnchor="middle" className="dns-node__label">
                AUTHORITATIVE
              </text>
              <text x="640" y="292" textAnchor="middle" className="dns-node__mono">
                {authoritative}
              </text>
              <text x="640" y="306" textAnchor="middle" className="dns-node__sub">
                يعرف الإجابة النهائية
              </text>
            </g>

            <circle className="dns-packet" cx="170" cy="296" r="5" />
          </svg>
        </div>

        <aside className="dns-side">
          <section
            className={`dns-panel dns-result ${
              stage === 'done' ? 'is-ready' : stage === 'cached' ? 'is-hit' : ''
            }`}
          >
            <header className="dns-panel__head">
              <span className="mono">
                {result?.hit ? 'CACHE HIT' : 'DNS ANSWER'}
              </span>
              <h4>النتيجة</h4>
            </header>

            {result ? (
              <>
                <span className="dns-result__domain">{result.domain}</span>
                <strong className="dns-result__ip">{result.ip}</strong>
                <span className="dns-result__note">
                  {result.hit
                    ? 'أُعيد من ذاكرة الوسيط — لا رحلة كاملة هذه المرة.'
                    : stage === 'done'
                      ? 'حُفظ في الكاش لمدة 300 ثانية.'
                      : 'جارٍ تتبع سلسلة الخوادم…'}
                </span>
              </>
            ) : (
              <p className="dns-result__empty">
                لم يُحل أي نطاق بعد. ابدأ باستعلام من الأعلى.
              </p>
            )}
          </section>

          <section className="dns-panel dns-cache">
            <header className="dns-panel__head">
              <span className="mono">CACHE · TTL 300s</span>
              <h4>ذاكرة الحل</h4>
              <span className="dns-cache__count">{cache.length} مدخل</span>
            </header>

            {cache.length ? (
              <ul className="dns-cache__list">
                {cache.map((entry) => (
                  <li
                    key={entry.domain}
                    className={
                      stage === 'cached' && result?.domain === entry.domain ? 'is-hit' : ''
                    }
                  >
                    <div>
                      <code>{entry.domain}</code>
                      <span>{entry.ip}</span>
                    </div>
                    <small>TTL 300s</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dns-cache__empty">
                فارغة. أول استعلام كامل يضيف مدخلًا هنا.
              </p>
            )}

            <p className="dns-cache__note">
              عند تكرار السؤال نفسه، يجيب الوسيط من الكاش بدل قطع الرحلة كاملة.
            </p>
          </section>
        </aside>
      </div>

      <div className="scene__bar">
        <span
          className={`scene__status ${
            stage === 'error'
              ? 'is-cut'
              : playing
                ? 'is-running'
                : stage === 'done' || stage === 'cached'
                  ? 'is-done'
                  : 'is-idle'
          }`}
          aria-live="polite"
        >
          {statusText}
        </span>
        <span className="scene__hint">
          جرّب النطاق نفسه مرتين لترى الفرق بين الشبكة والكاش.
        </span>
      </div>
    </div>
  );
}
