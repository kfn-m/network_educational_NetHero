import { useState } from 'react';

const LEVELS = [
  {
    id: 'pan',
    ar: 'شبكة شخصية',
    en: 'PAN',
    scale: 'حتى 10 أمتار',
    accent: '#22d3ee',
    desc: 'شبكة صغيرة حول شخص واحد: هاتف وسماعة بلوتوث وساعة ذكية. لا تحتاج معدات شبكة كبيرة، ويكفي اقتران مباشر بين الأجهزة.',
    examples: ['Bluetooth', 'سماعة', 'ساعة ذكية', 'نقل ملفات'],
    zoom: 1.08,
  },
  {
    id: 'lan',
    ar: 'شبكة محلية',
    en: 'LAN',
    scale: 'حتى 1 كيلومتر',
    accent: '#34d399',
    desc: 'تربط أجهزة منزل أو مكتب أو مدرسة. سرعة عالية وتأخير منخفض، ويديرها عادة سويتش وراوتر واحد.',
    examples: ['Wi-Fi', 'Ethernet', 'سويتش', 'مدرسة'],
    zoom: 1.05,
  },
  {
    id: 'man',
    ar: 'شبكة إقليمية',
    en: 'MAN',
    scale: 'مدينة أو حرم جامعي',
    accent: '#f59e0b',
    desc: 'تربط عدة شبكات LAN داخل مدينة واحدة، غالبًا عبر ألياف ضوئية أو روابط مزوّد الخدمة. أكبر من LAN وأصغر من WAN.',
    examples: ['مدينة', 'حرم جامعي', 'ألياف', 'ربط LANs'],
    zoom: 1.02,
  },
  {
    id: 'wan',
    ar: 'شبكة واسعة',
    en: 'WAN',
    scale: 'دول وقارات',
    accent: '#8b5cf6',
    desc: 'تربط مدنًا ودولًا عبر مسافات بعيدة. الإنترنت هو أكبر مثال على WAN، ويعتمد على راوترات المزوّدين وروابط بعيدة المدى.',
    examples: ['الإنترنت', 'دول', 'راوترات', 'أقمار صناعية'],
    zoom: 1,
  },
];

const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((level) => [level.id, level]));
const MIDPOINTS = { pan: 10, lan: 35, man: 60, wan: 88 };

function levelFor(value) {
  if (value < 22) return 'pan';
  if (value < 48) return 'lan';
  if (value < 74) return 'man';
  return 'wan';
}

export default function NetworkByDistance() {
  const [value, setValue] = useState(MIDPOINTS.pan);
  const level = LEVEL_BY_ID[levelFor(value)];

  return (
    <div className="scene scene--distance" style={{ '--accent': level.accent }}>
      <div className="dist-tabs" role="tablist" aria-label="فئات الشبكة حسب المسافة">
        {LEVELS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === level.id}
            className={`dist-tab ${item.id === level.id ? 'is-active' : ''}`}
            style={{ '--tab': item.accent }}
            onClick={() => setValue(MIDPOINTS[item.id])}
          >
            <span>{item.en}</span>
            <b>{item.ar}</b>
          </button>
        ))}
      </div>

      <p className="scene__hint">
        حرّك مؤشر المسافة من متر إلى قارة، ولاحظ كيف يتغير التصنيف والمدى.
      </p>

      <div className="dist-main">
        <div className="scene__canvas">
          <svg viewBox="0 0 760 400" role="img" aria-label={`خريطة المسافات: ${level.ar} ${level.en}`}>
            <g className="dist-world" style={{ transform: `scale(${level.zoom})` }}>
              <g
                className={`dist-layer ${level.id === 'wan' ? 'is-active' : ''}`}
                style={{ '--layer': '#8b5cf6' }}
              >
                <rect x="40" y="30" width="680" height="340" rx="26" />
                <text x="58" y="52" className="dist-layer__name">
                  WAN
                </text>
                <text x="58" y="64" className="dist-layer__meta">
                  GLOBAL · 1000 KM +
                </text>
                <g className="dist-icons" transform="translate(678,62)">
                  <circle r="15" />
                  <ellipse rx="6.5" ry="15" />
                  <path d="M-15 0h30" />
                </g>
              </g>

              <g
                className={`dist-layer ${level.id === 'man' ? 'is-active' : ''}`}
                style={{ '--layer': '#f59e0b' }}
              >
                <rect x="105" y="85" width="550" height="230" rx="22" />
                <text x="123" y="107" className="dist-layer__name">
                  MAN
                </text>
                <text x="123" y="119" className="dist-layer__meta">
                  CITY · 10 KM +
                </text>
                <g className="dist-icons" transform="translate(604,98)">
                  <path d="M0 26V10h8v16M12 26V4h9v22M25 26V14h8v12" />
                  <path d="M3 14h2M3 19h2M15 9h3M15 15h3M15 21h3" />
                </g>
              </g>

              <g
                className={`dist-layer ${level.id === 'lan' ? 'is-active' : ''}`}
                style={{ '--layer': '#34d399' }}
              >
                <rect x="170" y="135" width="420" height="135" rx="18" />
                <text x="188" y="157" className="dist-layer__name">
                  LAN
                </text>
                <text x="188" y="169" className="dist-layer__meta">
                  BUILDING · 1 KM
                </text>
                <g className="dist-icons" transform="translate(542,150)">
                  <rect x="0" y="0" width="22" height="12" rx="2" />
                  <rect x="0" y="16" width="22" height="12" rx="2" />
                  <circle cx="4.5" cy="6" r="1" />
                  <circle cx="4.5" cy="22" r="1" />
                </g>
              </g>

              <g
                className={`dist-layer ${level.id === 'pan' ? 'is-active' : ''}`}
                style={{ '--layer': '#22d3ee' }}
              >
                <rect x="240" y="175" width="280" height="70" rx="16" />
                <text x="256" y="192" className="dist-layer__name">
                  PAN
                </text>
                <text x="256" y="203" className="dist-layer__meta">
                  DESK · 10 M
                </text>
                <g className="dist-icons" transform="translate(330,207)">
                  <circle cx="10" cy="6" r="5" />
                  <path d="M1 25c1-8 5-11 9-11s8 3 9 11" />
                  <rect x="31" y="0" width="10" height="18" rx="2.4" />
                  <path d="M52 7a7 7 0 0 1 13 0v6" />
                  <rect x="50" y="11" width="4" height="7" rx="1.5" />
                  <rect x="63" y="11" width="4" height="7" rx="1.5" />
                </g>
              </g>
            </g>
          </svg>
        </div>

        <aside className="dist-side">
          <div
            className="scene-detail dist-detail"
            key={level.id}
            style={{ '--accent': level.accent }}
            aria-live="polite"
          >
            <div className="scene-detail__head">
              <span className="scene-detail__num">{level.en}</span>
              <div>
                <h4>{level.ar}</h4>
                <span className="scene-detail__en">{level.scale}</span>
              </div>
            </div>
            <p>{level.desc}</p>
            <div className="scene-detail__items">
              {level.examples.map((example) => (
                <span key={example} className="scene-detail__item">
                  {example}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="dist-slider" style={{ '--accent': level.accent }}>
        <div className="dist-slider__head">
          <label htmlFor="distance-range">مؤشر المسافة</label>
          <span className="dist-slider__value">
            {level.en} · {level.scale}
          </span>
        </div>
        <input
          id="distance-range"
          type="range"
          min="0"
          max="100"
          step="1"
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          aria-valuetext={`${level.ar} — ${level.scale}`}
        />
        <div className="dist-ticks" aria-hidden="true">
          <span>شخصي</span>
          <span>محلي</span>
          <span>مدينة</span>
          <span>دول</span>
        </div>
      </div>
    </div>
  );
}
