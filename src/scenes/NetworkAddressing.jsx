import { useState } from 'react';

const IP = [192, 168, 1, 10];
const PREFIXES = [8, 16, 24, 25, 26, 27, 30];

const CLASSES = [
  { letter: 'A', range: '1 – 126', mask: '/8', use: 'شبكات ضخمة' },
  { letter: 'B', range: '128 – 191', mask: '/16', use: 'شبكات متوسطة' },
  { letter: 'C', range: '192 – 223', mask: '/24', use: 'شبكات صغيرة' },
  { letter: 'D', range: '224 – 239', mask: '—', use: 'Multicast' },
  { letter: 'E', range: '240 – 255', mask: '—', use: 'تجريبي' },
];

const ipToInt = ([a, b, c, d]) =>
  (a * 2 ** 24 + b * 2 ** 16 + c * 256 + d) >>> 0;

const intToIp = (value) =>
  [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join('.');

const hostsFor = (prefix) => (prefix >= 31 ? 0 : 2 ** (32 - prefix) - 2);

const formatHosts = (value) =>
  value >= 1_000_000
    ? `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
    : value.toLocaleString('en-US');

function classFor(octet) {
  if (octet <= 126) return 'A';
  if (octet <= 191) return 'B';
  if (octet <= 223) return 'C';
  if (octet <= 239) return 'D';
  return 'E';
}

export default function NetworkAddressing() {
  const [prefix, setPrefix] = useState(24);

  const ipInt = ipToInt(IP);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hosts = hostsFor(prefix);
  const bits = ipInt.toString(2).padStart(32, '0').split('');
  const activeClass = classFor(IP[0]);
  const hostBits = 32 - prefix;

  return (
    <div className="scene scene--ip">
      <div className="ip-main">
        <div className="ip-panel ip-panel--main">
          <div className="ip-display">
            <span className="mono ip-display__label">IPv4 · 32 BIT</span>
            <div className="ip-octets" dir="ltr">
              {IP.map((octet, index) => (
                <span key={octet}>
                  {octet}
                  {index < 3 && <i>.</i>}
                </span>
              ))}
            </div>
            <span className="ip-prefix">/{prefix}</span>
          </div>

          <div className="ip-bitcard">
            <div className="ip-bitcard__head">
              <span className="mono">BINARY · 4 OCTETS</span>
              <div className="ip-legend">
                <span>
                  <i className="is-net" /> بتات الشبكة
                </span>
                <span>
                  <i className="is-host" /> بتات المضيف
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 760 120"
              role="img"
              aria-label={`تمثيل بتات العنوان 192.168.1.10 مع ${prefix} بت للشبكة`}
            >
              {[0, 1, 2].map((group) => (
                <line
                  key={`sep-${group}`}
                  className="ip-sep"
                  x1={213.5 + group * 165}
                  y1="32"
                  x2={213.5 + group * 165}
                  y2="98"
                />
              ))}

              {bits.map((bit, index) => {
                const group = Math.floor(index / 8);
                const position = index % 8;
                const x = 55 + group * 165 + position * 19;

                return (
                  <g
                    key={`bit-${index}`}
                    className={`ip-bit ${index < prefix ? 'is-net' : 'is-host'}`}
                  >
                    <rect x={x} y="40" width="16" height="26" rx="4" />
                    <text x={x + 8} y="57" textAnchor="middle">
                      {bit}
                    </text>
                  </g>
                );
              })}

              {[131, 296, 461, 626].map((x, index) => (
                <text
                  key={`octet-${x}`}
                  className="ip-octet-tag"
                  x={x}
                  y="92"
                  textAnchor="middle"
                >
                  {IP[index]}
                </text>
              ))}
            </svg>
          </div>

          <div className="ip-stats">
            <div>
              <span>SUBNET MASK</span>
              <code>{intToIp(mask)}</code>
            </div>
            <div>
              <span>NETWORK</span>
              <code>{intToIp(network)}</code>
            </div>
            <div>
              <span>BROADCAST</span>
              <code>{intToIp(broadcast)}</code>
            </div>
            <div className="is-hosts">
              <span>USABLE HOSTS</span>
              <strong>{hosts.toLocaleString('en-US')}</strong>
            </div>
          </div>
        </div>

        <aside className="ip-side">
          <section className="ip-panel">
            <header className="ip-panel__head">
              <span className="mono">CLASSFUL</span>
              <h4>أصناف IPv4</h4>
            </header>

            <table className="ip-classes">
              <thead>
                <tr>
                  <th>الفئة</th>
                  <th>المدى</th>
                  <th>القناع</th>
                </tr>
              </thead>
              <tbody>
                {CLASSES.map((item) => (
                  <tr
                    key={item.letter}
                    className={item.letter === activeClass ? 'is-active' : ''}
                  >
                    <td>
                      <b>{item.letter}</b>
                    </td>
                    <td>{item.range}</td>
                    <td>{item.mask}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="ip-note">
              العنوان يبدأ بـ <code>192</code> لذلك يقع في الفئة C. أما العناوين
              الخاصة مثل <code>192.168.x.x</code> فتبقى داخل الشبكة المحلية.
            </p>
          </section>

          <section className="ip-panel ip-panel--v6">
            <header className="ip-panel__head">
              <span className="mono">128 BIT</span>
              <h4>IPv6</h4>
            </header>

            <code className="ip-v6-full">
              2001:0db8:0000:0000:0000:0000:0000:0001
            </code>
            <span className="ip-v6-arrow" aria-hidden="true">
              ↓
            </span>
            <code className="ip-v6-short">2001:db8::1</code>

            <p>
              ثماني مجموعات سداسية عشرية، ويمكن اختصار الأصفار المتتالية بـ
              <code>::</code> مرة واحدة فقط.
            </p>
          </section>
        </aside>
      </div>

      <div className="ip-cidr">
        <span className="ip-cidr__label mono">CIDR PREFIX</span>
        <div className="ip-cidr__chips" role="group" aria-label="اختيار بادئة CIDR">
          {PREFIXES.map((value) => (
            <button
              key={value}
              type="button"
              className={value === prefix ? 'is-active' : ''}
              onClick={() => setPrefix(value)}
              aria-pressed={value === prefix}
            >
              <span>/{value}</span>
              <small>{formatHosts(hostsFor(value))}</small>
            </button>
          ))}
        </div>
        <span className="ip-cidr__hint">الرقم الصغير أسفل كل بادئة = المضيفون الصالحون</span>
      </div>

      <div className="scene__bar">
        <span className="scene__status" aria-live="polite">
          <bdi>/{prefix}</bdi> يترك {hostBits} بت للمضيف →{' '}
          {hosts.toLocaleString('en-US')} عنوانًا صالحًا.
        </span>
        <span className="scene__hint">جرّب /24 ثم /26 ولاحظ انخفاض عدد المضيفين.</span>
      </div>
    </div>
  );
}
