import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const starNodes = [
  { id: 'n1', x: 380, y: 70, label: 'N1' },
  { id: 'n2', x: 504, y: 160, label: 'N2' },
  { id: 'n3', x: 456, y: 305, label: 'N3' },
  { id: 'n4', x: 304, y: 305, label: 'N4' },
  { id: 'n5', x: 256, y: 160, label: 'N5' },
];

const starLinks = starNodes.map((node) => ({
  id: `spoke-${node.id}`,
  x1: 380,
  y1: 200,
  x2: node.x,
  y2: node.y,
}));

const busXs = [150, 270, 390, 510, 630];

const busNodes = busXs.map((x, index) => ({
  id: `n${index + 1}`,
  x,
  y: 110,
  label: `N${index + 1}`,
}));

const busDrops = busXs.map((x) => ({ x1: x, y1: 110, x2: x, y2: 200 }));

const busLinks = [
  { id: 'bus-a', x1: 120, y1: 200, x2: 150, y2: 200 },
  { id: 'bus-b', x1: 150, y1: 200, x2: 270, y2: 200 },
  { id: 'bus-c', x1: 270, y1: 200, x2: 390, y2: 200 },
  { id: 'bus-d', x1: 390, y1: 200, x2: 510, y2: 200 },
  { id: 'bus-e', x1: 510, y1: 200, x2: 630, y2: 200 },
  { id: 'bus-f', x1: 630, y1: 200, x2: 640, y2: 200 },
];

const ringNodes = [
  { id: 'n1', x: 380, y: 60, label: 'N1' },
  { id: 'n2', x: 513, y: 157, label: 'N2' },
  { id: 'n3', x: 462, y: 313, label: 'N3' },
  { id: 'n4', x: 298, y: 313, label: 'N4' },
  { id: 'n5', x: 247, y: 157, label: 'N5' },
];

const ringLinks = ringNodes.map((node, index) => {
  const next = ringNodes[(index + 1) % ringNodes.length];
  return {
    id: `ring-${index}`,
    x1: node.x,
    y1: node.y,
    x2: next.x,
    y2: next.y,
  };
});

const meshNodes = [
  { id: 'n1', x: 380, y: 85, label: 'N1' },
  { id: 'n2', x: 555, y: 200, label: 'N2' },
  { id: 'n3', x: 380, y: 315, label: 'N3' },
  { id: 'n4', x: 205, y: 200, label: 'N4' },
];

const meshPairs = [
  ['n1', 'n2'],
  ['n2', 'n3'],
  ['n3', 'n4'],
  ['n4', 'n1'],
  ['n1', 'n3'],
  ['n2', 'n4'],
];

const meshLinks = meshPairs.map(([a, b]) => {
  const from = meshNodes.find((node) => node.id === a);
  const to = meshNodes.find((node) => node.id === b);
  return {
    id: `mesh-${a}-${b}`,
    x1: from.x,
    y1: from.y,
    x2: to.x,
    y2: to.y,
  };
});

const TOPOLOGIES = [
  {
    id: 'star',
    ar: 'النجمية',
    en: 'STAR',
    nodes: starNodes,
    hub: { x: 380, y: 200 },
    links: starLinks,
    routes: starLinks.map((link) => ({
      x1: link.x1,
      y1: link.y1,
      x2: link.x2,
      y2: link.y2,
      cut: link.id === 'spoke-n3',
    })),
    cutLink: 'spoke-n3',
    cutNode: 'n3',
    desc: 'كل جهاز يتصل مباشرة بجهاز مركزي مثل السويتش. إضافة الأجهزة سهلة والإدارة واضحة، لكن المركز نقطة فشل واحدة.',
    cutShort: 'عُزل N3 فقط، وبقيت بقية الأجهزة متصلة.',
    cutResult:
      'قطع وصلة N3 يعزل جهازًا واحدًا فقط. لكن تذكّر: عطل الجهاز المركزي نفسه يوقف الشبكة كلها.',
    facts: ['جهاز مركزي', 'سهلة الصيانة', 'نقطة فشل واحدة'],
  },
  {
    id: 'bus',
    ar: 'الخطية',
    en: 'BUS',
    nodes: busNodes,
    links: busLinks,
    bus: true,
    routes: [0, 1, 2].map(() => ({
      x1: 120,
      y1: 200,
      x2: 640,
      y2: 200,
      cut: true,
    })),
    cutLink: 'bus-c',
    desc: 'كابل واحد مشترك تتفرع منه كل الأجهزة. بسيطة ورخيصة، لكن الازدحام والاصطدامات جعلاها نادرة اليوم.',
    cutShort: 'انقسمت الشبكة إلى جزأين لا يتواصلان.',
    cutResult:
      'قطع الكابل الرئيسي يقسم الشبكة إلى جزأين معزولين. لهذا تحتاج الشبكات الحديثة إلى مسارات بديلة.',
    facts: ['كابل واحد', 'رخيصة', 'اصطدامات'],
  },
  {
    id: 'ring',
    ar: 'الحلقية',
    en: 'RING',
    nodes: ringNodes,
    links: ringLinks,
    routes: ringLinks.map((link) => ({
      x1: link.x1,
      y1: link.y1,
      x2: link.x2,
      y2: link.y2,
      cut: link.id === 'ring-2',
    })),
    cutLink: 'ring-2',
    desc: 'الأجهزة على حلقة مغلقة والبيانات تدور في اتجاه واحد. منظمة، لكن القطع يحوّل الحلقة إلى خط بلا مسار بديل.',
    cutShort: 'الاتصال باقٍ عبر المسار المتبقي، لكن بلا تكرار.',
    cutResult:
      'بقطع رابط واحد يبقى الجميع متصلًا عبر بقية الحلقة، لكن الشبكة تفقد مسارها البديل. الحلقات المزدوجة تعالج ذلك.',
    facts: ['حلقة مغلقة', 'اتجاه واحد', 'حلقات مزدوجة'],
  },
  {
    id: 'mesh',
    ar: 'الموزّعة',
    en: 'MESH',
    nodes: meshNodes,
    links: meshLinks,
    routes: meshLinks.map((link) => ({
      x1: link.x1,
      y1: link.y1,
      x2: link.x2,
      y2: link.y2,
      cut: link.id === 'mesh-n1-n2',
    })),
    cutLink: 'mesh-n1-n2',
    desc: 'كل جهاز يتصل بعدة أجهزة، فتوجد مسارات متعددة. الأكثر تحملًا للأعطال، لكنه مكلف ويصعب إدارته.',
    cutShort: 'لا أحد انقطع؛ الحزم سلكت مسارًا بديلًا.',
    cutResult:
      'قطع رابط واحد لا يقطع الاتصال؛ توجد مسارات بديلة. هذا سبب استخدام Mesh في الشبكات الحرجة.',
    facts: ['مسارات متعددة', 'تحمّل عالٍ', 'تكلفة أعلى'],
  },
];

const TOPO_BY_ID = Object.fromEntries(TOPOLOGIES.map((topo) => [topo.id, topo]));

function midpoint(link) {
  return { x: (link.x1 + link.x2) / 2, y: (link.y1 + link.y2) / 2 };
}

export default function NetworkTopologies() {
  const root = useRef(null);
  const [active, setActive] = useState('star');
  const [cut, setCut] = useState(false);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const topo = TOPO_BY_ID[active];
  const cutLink = cut ? topo.links.find((link) => link.id === topo.cutLink) : null;
  const cutMid = cutLink ? midpoint(cutLink) : null;

  useEffect(() => {
    if (reduce || !root.current) return undefined;

    const ctx = gsap.context(() => {
      const packets = root.current.querySelectorAll('.topo-packet');

      packets.forEach((packet, index) => {
        const dx = Number(packet.dataset.dx);
        const dy = Number(packet.dataset.dy);

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 0.15,
          delay: index * 0.22,
        });
        tl.set(packet, { x: 0, y: 0, opacity: 0 })
          .to(packet, { opacity: 0.95, duration: 0.15 }, 0)
          .to(packet, { x: dx, y: dy, duration: 1.5, ease: 'power1.inOut' }, 0)
          .to(packet, { opacity: 0, duration: 0.2 }, 1.32);
      });
    }, root);

    return () => ctx.revert();
  }, [active, reduce]);

  const selectTopology = (id) => {
    setActive(id);
    setCut(false);
  };

  const statusText = cut
    ? topo.cutShort
    : 'كل الأجهزة متصلة. جرّب قطع رابط لمقارنة الأثر.';

  return (
    <div className={`scene scene--topology ${cut ? 'is-cut' : ''}`} ref={root}>
      <div className="topo-tabs" role="tablist" aria-label="اختر طبولوجيا الشبكة">
        {TOPOLOGIES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active}
            className={`topo-tab ${item.id === active ? 'is-active' : ''}`}
            onClick={() => selectTopology(item.id)}
          >
            <span>{item.ar}</span>
            <b>{item.en}</b>
          </button>
        ))}
      </div>

      <div className="topo-main">
        <div className="scene__canvas">
          <svg
            viewBox="0 0 760 400"
            role="img"
            aria-label={`طبولوجيا ${topo.ar}${cut ? ' مع رابط مقطوع' : ''}`}
          >
            <defs>
              <filter id="topoGlow" x="-140%" y="-140%" width="380%" height="380%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {topo.links.map((link) => (
              <line
                key={link.id}
                className={`topo-link ${
                  cut && link.id === topo.cutLink ? 'is-cut' : ''
                }`}
                x1={link.x1}
                y1={link.y1}
                x2={link.x2}
                y2={link.y2}
              />
            ))}

            {topo.bus &&
              busDrops.map((drop) => (
                <line
                  key={`${drop.x1}-${drop.y1}`}
                  className="topo-drop"
                  x1={drop.x1}
                  y1={drop.y1}
                  x2={drop.x2}
                  y2={drop.y2}
                />
              ))}

            {topo.bus && (
              <g className="topo-terminators" aria-hidden="true">
                <rect x="114" y="193" width="10" height="14" rx="2" />
                <rect x="636" y="193" width="10" height="14" rx="2" />
              </g>
            )}

            {topo.hub && (
              <g className="topo-hub" aria-hidden="true">
                <circle cx={topo.hub.x} cy={topo.hub.y} r="27" />
                <text x={topo.hub.x} y={topo.hub.y + 3.5} textAnchor="middle">
                  HUB
                </text>
              </g>
            )}

            {topo.nodes.map((node) => (
              <g
                key={node.id}
                className={`topo-node ${
                  cut && topo.cutNode === node.id ? 'is-down' : ''
                }`}
              >
                <circle cx={node.x} cy={node.y} r="17" />
                <text x={node.x} y={node.y + 3.5} textAnchor="middle">
                  {node.label}
                </text>
              </g>
            ))}

            {topo.routes.map((route, index) => {
              const blocked = cut && route.cut;
              return (
                <circle
                  key={`${active}-packet-${index}`}
                  className={`topo-packet ${blocked ? 'is-blocked' : ''} ${
                    reduce ? 'is-static' : ''
                  }`}
                  cx={route.x1}
                  cy={route.y1}
                  r="3.6"
                  data-dx={route.x2 - route.x1}
                  data-dy={route.y2 - route.y1}
                  filter="url(#topoGlow)"
                />
              );
            })}

            {cutMid && (
              <g className="topo-x" aria-hidden="true">
                <circle cx={cutMid.x} cy={cutMid.y} r="11" />
                <path
                  d={`M${cutMid.x - 4.5} ${cutMid.y - 4.5}L${cutMid.x + 4.5} ${
                    cutMid.y + 4.5
                  }M${cutMid.x + 4.5} ${cutMid.y - 4.5}L${cutMid.x - 4.5} ${
                    cutMid.y + 4.5
                  }`}
                />
              </g>
            )}
          </svg>
        </div>

        <aside className="topo-side">
          <div className="scene-detail topo-detail" style={{ '--accent': '#22d3ee' }}>
            <div className="scene-detail__head">
              <span className="scene-detail__num">{topo.en}</span>
              <div>
                <h4>الطبولوجيا {topo.ar}</h4>
                <span className="scene-detail__en">{topo.en} TOPOLOGY</span>
              </div>
            </div>
            <p>{topo.desc}</p>
            <div className="topo-facts">
              {topo.facts.map((fact) => (
                <span key={fact} className="scene-detail__item">
                  {fact}
                </span>
              ))}
            </div>
          </div>

          <div className={`topo-verdict ${cut ? 'is-cut' : ''}`} aria-live="polite">
            <strong>{cut ? 'بعد القطع' : 'قبل التجربة'}</strong>
            {cut
              ? topo.cutResult
              : 'اقطع رابطًا لترى من يتأثر ومن يجد طريقًا بديلًا. الشبكات الواقعية غالبًا هجينة.'}
          </div>
        </aside>
      </div>

      <div className="scene__bar">
        <span className={`scene__status ${cut ? 'is-cut' : 'is-running'}`}>
          {statusText}
        </span>
        <div className="scene__actions">
          <button
            type="button"
            className={`scene-btn ${cut ? 'scene-btn--primary' : 'scene-btn--danger'}`}
            onClick={() => setCut((current) => !current)}
          >
            {cut ? 'أعد التوصيل' : 'اقطع رابطًا'}
          </button>
        </div>
      </div>
    </div>
  );
}
