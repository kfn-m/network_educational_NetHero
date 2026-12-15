import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';

const PARTS = [
  {
    id: 'end',
    num: '01',
    ar: 'أجهزة طرفية',
    en: 'END DEVICES',
    color: '#22d3ee',
    desc: 'هي من ينشئ البيانات أو يستهلكها: حاسوب، هاتف، طابعة، خادم. كل جهاز طرفي يحتاج واجهة شبكة NIC وعنوانًا ليدخل الشبكة.',
    items: ['NIC', 'حاسوب', 'هاتف', 'خادم'],
    box: { x: 40, y: 48 },
    center: { x: 165, y: 103 },
    line: { x1: 292, y1: 138, x2: 344, y2: 178 },
  },
  {
    id: 'media',
    num: '02',
    ar: 'وسائط النقل',
    en: 'MEDIA',
    color: '#8b5cf6',
    desc: 'الوسيط هو الطريق الفيزيائي للإشارة: كابل نحاسي، ألياف ضوئية، أو الهواء للاسلكي. نوع الوسيط يحدد السرعة والمدى والتكلفة.',
    items: ['Copper', 'Fiber', 'Wi-Fi'],
    box: { x: 470, y: 48 },
    center: { x: 595, y: 103 },
    line: { x1: 468, y1: 138, x2: 416, y2: 178 },
  },
  {
    id: 'connect',
    num: '03',
    ar: 'أجهزة الربط',
    en: 'CONNECTING DEVICES',
    color: '#f59e0b',
    desc: 'تنظّم حركة البيانات: السويتش يربط أجهزة الشبكة نفسها، الراوتر يربط شبكات مختلفة، ونقطة الوصول تُدخل الأجهزة اللاسلكية.',
    items: ['Switch', 'Router', 'Access Point'],
    box: { x: 40, y: 242 },
    center: { x: 165, y: 297 },
    line: { x1: 292, y1: 262, x2: 344, y2: 222 },
  },
  {
    id: 'protocols',
    num: '04',
    ar: 'البروتوكولات',
    en: 'PROTOCOLS',
    color: '#34d399',
    desc: 'القواعد المشتركة: كيف تُكتب الرسالة، كيف تُعنون، ومتى يُعاد الإرسال. بدونها قد تصل البيانات لكن لا يستطيع الجهاز فهمها.',
    items: ['TCP/IP', 'HTTP', 'DHCP', 'DNS'],
    box: { x: 470, y: 242 },
    center: { x: 595, y: 297 },
    line: { x1: 468, y1: 262, x2: 416, y2: 222 },
  },
];

const PART_BY_ID = Object.fromEntries(PARTS.map((part) => [part.id, part]));

export default function NetworkComponents() {
  const [selected, setSelected] = useState('end');
  const detail = useRef(null);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const part = PART_BY_ID[selected];

  useEffect(() => {
    if (reduce || !detail.current) return;
    animate(detail.current.querySelectorAll('[data-anim]'), {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 450,
      delay: stagger(55),
      ease: 'outQuad',
    });
  }, [selected, reduce]);

  const pick = (id) => setSelected(id);

  const onKeyDown = (event, id) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pick(id);
    }
  };

  return (
    <div className="scene scene--components" data-selected={selected}>
      <div className="scene__canvas">
        <svg
          viewBox="0 0 760 400"
          role="group"
          aria-label="مخطط مكوّنات الشبكة الأربعة"
        >
          <g className="net-hub" aria-hidden="true">
            <circle className="net-hub__core" cx="380" cy="200" r="50" />
            <circle className="net-hub__ring" cx="380" cy="200" r="38" />
            <text className="net-hub__ar" x="380" y="198" textAnchor="middle">
              الشبكة
            </text>
            <text className="net-hub__en" x="380" y="216" textAnchor="middle">
              NETWORK
            </text>
          </g>

          {PARTS.map((item) => {
            const active = item.id === selected;
            return (
              <g
                key={item.id}
                className={`net-part ${active ? 'is-active' : ''}`}
                style={{ color: item.color }}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`${item.ar} — ${item.en}`}
                onClick={() => pick(item.id)}
                onKeyDown={(event) => onKeyDown(event, item.id)}
              >
                <line
                  className="net-connector"
                  x1={item.line.x1}
                  y1={item.line.y1}
                  x2={item.line.x2}
                  y2={item.line.y2}
                />
                <rect
                  className="net-part__box"
                  x={item.box.x}
                  y={item.box.y}
                  width="250"
                  height="110"
                  rx="14"
                />
                <text
                  className="net-part__num"
                  x={item.box.x + 20}
                  y={item.box.y + 26}
                >
                  {item.num}
                </text>
                <text
                  className="net-part__title"
                  x={item.center.x}
                  y={item.box.y + 68}
                  textAnchor="middle"
                >
                  {item.ar}
                </text>
                <text
                  className="net-part__en"
                  x={item.center.x}
                  y={item.box.y + 88}
                  textAnchor="middle"
                >
                  {item.en}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="scene-detail"
        key={selected}
        ref={detail}
        style={{ '--accent': part.color }}
        aria-live="polite"
      >
        <div className="scene-detail__head" data-anim>
          <span className="scene-detail__num">{part.num}</span>
          <div>
            <h4>{part.ar}</h4>
            <span className="scene-detail__en">{part.en}</span>
          </div>
        </div>
        <p data-anim>{part.desc}</p>
        <div className="scene-detail__items" data-anim>
          {part.items.map((tag) => (
            <span key={tag} className="scene-detail__item">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="scene__bar">
        <span className="scene__hint">
          انقر على أي مكوّن (أو استخدم Tab ثم Enter) لعرض تفاصيله.
        </span>
        <span className="scene__tag mono">4 COMPONENTS</span>
      </div>
    </div>
  );
}
