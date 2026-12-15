import { useState } from 'react';

const SERVICES = {
  20: { name: 'FTP Data', proto: 'TCP', desc: 'قناة نقل بيانات FTP.' },
  21: { name: 'FTP Control', proto: 'TCP', desc: 'قناة أوامر FTP.' },
  22: { name: 'SSH', proto: 'TCP', desc: 'إدارة آمنة عن بُعد عبر قناة مشفّرة.' },
  25: { name: 'SMTP', proto: 'TCP', desc: 'إرسال البريد بين الخوادم.' },
  53: { name: 'DNS', proto: 'UDP / TCP', desc: 'ترجمة أسماء النطاقات إلى عناوين IP.' },
  67: { name: 'DHCP Server', proto: 'UDP', desc: 'يوزّع عناوين IP على العملاء.' },
  68: { name: 'DHCP Client', proto: 'UDP', desc: 'يستقبل عنوان IP من خادم DHCP.' },
  80: { name: 'HTTP', proto: 'TCP', desc: 'تصفّح الويب غير المشفّر.' },
  110: { name: 'POP3', proto: 'TCP', desc: 'جلب البريد من الخادم.' },
  143: { name: 'IMAP', proto: 'TCP', desc: 'مزامنة البريد مع الخادم.' },
  443: { name: 'HTTPS', proto: 'TCP', desc: 'ويب مشفّر عبر TLS.' },
  3306: { name: 'MySQL', proto: 'TCP', desc: 'قاعدة بيانات MySQL.' },
  3389: { name: 'RDP', proto: 'TCP', desc: 'سطح مكتب بعيد لـ Windows.' },
  8080: { name: 'HTTP Alt', proto: 'TCP', desc: 'منفذ بديل لخوادم الويب والوكلاء.' },
};

const QUICK_PORTS = [
  { port: 80, label: 'HTTP' },
  { port: 443, label: 'HTTPS' },
  { port: 53, label: 'DNS' },
  { port: 22, label: 'SSH' },
  { port: 67, label: 'DHCP' },
];

export default function NetworkPorts() {
  const [plugged, setPlugged] = useState(false);
  const [port, setPort] = useState('443');

  const numeric = port === '' ? null : Number(port);
  const inRange = numeric !== null && numeric >= 0 && numeric <= 65535;
  const service = inRange ? SERVICES[numeric] : null;

  let title = 'منفذ مخصص';
  let proto = 'UNKNOWN';
  let description =
    'لا توجد خدمة مسجّلة على هذا الرقم في القائمة؛ قد يكون منفذًا ديناميكيًا أو خدمة غير مسجّلة.';

  if (port === '') {
    title = '—';
    proto = 'PORT';
    description = 'اكتب رقم منفذ بين 0 و65535 لمعرفة الخدمة المرتبطة به.';
  } else if (!inRange) {
    title = 'خارج النطاق';
    proto = 'INVALID';
    description = 'رقم المنفذ يجب أن يكون بين 0 و65535.';
  } else if (service) {
    title = service.name;
    proto = service.proto;
    description = service.desc;
  }

  return (
    <div className="scene scene--ports">
      <div className="ports-grid">
        <section className={`port-card ${plugged ? 'is-plugged' : ''}`}>
          <header className="port-card__head">
            <div>
              <span className="mono">PHYSICAL PORT</span>
              <h4>منفذ مادي</h4>
            </div>
            <span className="port-card__badge">RJ45</span>
          </header>

          <div className="port-visual">
            <svg viewBox="0 0 320 220" role="img" aria-label="منفذ RJ45 وكابل شبكة">
              <defs>
                <filter id="portLedGlow" x="-160%" y="-160%" width="420%" height="420%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <rect className="port-panel" x="20" y="40" width="280" height="136" rx="14" />
              <text className="port-svg-label" x="44" y="69">
                LINK
              </text>
              <circle className="port-svg-led" cx="82" cy="66" r="4" />

              <rect className="port-jack" x="198" y="86" width="76" height="46" rx="6" />
              <rect className="port-jack__inner" x="206" y="94" width="60" height="30" rx="3" />
              <path
                className="port-jack__pins"
                d="M212 100h48M212 106h48M212 112h48M212 118h48"
              />

              <text className="port-svg-label port-svg-label--jack" x="236" y="198" textAnchor="middle">
                RJ45
              </text>

              <g
                className="port-plug"
                style={{
                  transform: plugged ? 'translateX(0px)' : 'translateX(-96px)',
                  transition: 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <path className="port-cable" d="M-40 112C20 112 120 150 186 114" />
                <rect className="port-plug__body" x="186" y="88" width="68" height="44" rx="7" />
                <path
                  className="port-plug__pins"
                  d="M202 98h38M202 106h38M202 114h38M202 122h38"
                />
                <rect className="port-plug__clip" x="254" y="99" width="8" height="22" rx="2" />
                <rect className="port-plug__boot" x="170" y="96" width="18" height="28" rx="5" />
              </g>
            </svg>
          </div>

          <p className="port-state">
            <i className={`port-led ${plugged ? 'is-on' : ''}`} aria-hidden="true" />
            {plugged ? 'متصل — الإشارة تمر عبر الكابل' : 'غير متصل — لا توجد إشارة'}
          </p>

          <button
            type="button"
            className="scene-btn scene-btn--primary"
            onClick={() => setPlugged((current) => !current)}
            aria-pressed={plugged}
          >
            {plugged ? 'اسحب الكابل' : 'أدخل الكابل'}
          </button>
        </section>

        <section className="port-card port-card--logical">
          <header className="port-card__head">
            <div>
              <span className="mono">LOGICAL PORT</span>
              <h4>منفذ منطقي</h4>
            </div>
            <span className="port-card__badge">0 – 65535</span>
          </header>

          <label className="port-field" htmlFor="port-number">
            <span>#</span>
            <input
              id="port-number"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={port}
              onChange={(event) =>
                setPort(event.target.value.replace(/[^\d]/g, '').slice(0, 5))
              }
              aria-label="رقم المنفذ المنطقي"
            />
          </label>

          <div className="port-chips">
            {QUICK_PORTS.map((item) => (
              <button
                key={item.port}
                type="button"
                className={`port-chip ${numeric === item.port ? 'is-active' : ''}`}
                onClick={() => setPort(String(item.port))}
              >
                <b>{item.port}</b>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="port-service" aria-live="polite">
            <div className="port-service__top">
              <strong>{title}</strong>
              <span className="port-service__proto">{proto}</span>
            </div>
            <p>{description}</p>
            <code className="port-socket">
              192.168.1.10:{port || '…'}
            </code>
          </div>
        </section>
      </div>

      <div className="scene__bar">
        <span className={`scene__status ${plugged ? 'is-running' : 'is-paused'}`}>
          {plugged ? 'وصلة فيزيائية قائمة' : 'لا وصلة فيزيائية'}
        </span>
        <span className="scene__hint">
          المادي يمرّر الإشارة، والمنطقي يحدد التطبيق. جرّب 443 أو 22 أو 53.
        </span>
      </div>
    </div>
  );
}
