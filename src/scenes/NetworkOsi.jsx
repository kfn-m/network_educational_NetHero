import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const OSI = [
  {
    n: 7,
    en: 'Application',
    ar: 'التطبيقات',
    pdu: 'Data',
    color: '#22d3ee',
    desc: 'الواجهة التي يتعامل معها المستخدم: تصفّح، بريد، نقل ملفات. هنا تبدأ الرسالة قبل أي تغليف شبكي.',
    tags: ['HTTP', 'DNS', 'SMTP', 'FTP'],
    add: 'لا يُضاف Header شبكي؛ تُسلَّم البيانات للطبقة التالية.',
  },
  {
    n: 6,
    en: 'Presentation',
    ar: 'التمثيل',
    pdu: 'Data',
    color: '#22d3ee',
    desc: 'تنسيق البيانات وفهمها: ترميز، ضغط، وتشفير. تضمن أن الطرفين يقرآن الرسالة بالشكل نفسه.',
    tags: ['TLS', 'JPEG', 'UTF-8'],
    add: 'تُحفظ صيغة البيانات ويُضاف سياق الترميز أو التشفير.',
  },
  {
    n: 5,
    en: 'Session',
    ar: 'الجلسة',
    pdu: 'Data',
    color: '#22d3ee',
    desc: 'تفتح الجلسة بين الطرفين وتحافظ عليها وتغلقها. تنظّم الحوار الطويل بدل رسالة واحدة.',
    tags: ['Sessions', 'RPC'],
    add: 'يُضاف سياق الجلسة الذي يربط الرسائل ببعضها.',
  },
  {
    n: 4,
    en: 'Transport',
    ar: 'النقل',
    pdu: 'Segment',
    color: '#8b5cf6',
    desc: 'تقسّم البيانات إلى مقاطع، وتتحكم في التدفق والأخطاء. TCP يضمن الوصول، وUDP يفضّل السرعة.',
    tags: ['TCP', 'UDP', 'Ports'],
    add: 'Header للمنافذ وأرقام التسلسل وإعادة التجميع.',
  },
  {
    n: 3,
    en: 'Network',
    ar: 'الشبكة',
    pdu: 'Packet',
    color: '#f59e0b',
    desc: 'العنونة المنطقية واختيار المسار بين الشبكات. هنا يعمل IP والراوتر ليقود الحزمة إلى الوجهة.',
    tags: ['IP', 'ICMP', 'Routing'],
    add: 'IP Header يحمل عنوان المصدر والوجهة.',
  },
  {
    n: 2,
    en: 'Data Link',
    ar: 'ربط البيانات',
    pdu: 'Frame',
    color: '#34d399',
    desc: 'تغلّف الحزمة في إطار وتضيف عناوين MAC. السويتش يستخدمها للنقل داخل الشبكة المحلية.',
    tags: ['Ethernet', 'MAC', 'ARP'],
    add: 'Frame Header وTrailer مع MAC والتحقق من الأخطاء.',
  },
  {
    n: 1,
    en: 'Physical',
    ar: 'الفيزيائية',
    pdu: 'Bits',
    color: '#94a3b8',
    desc: 'تحوّل الإطار إلى إشارات كهربائية أو ضوئية أو راديوية، وتنقلها عبر الكابل أو الهواء.',
    tags: ['Cable', 'Fibre', 'Wi-Fi'],
    add: 'لا Header؛ البتات تصبح إشارة على الوسيط.',
  },
];

const H = 0.42;
const GAP = 0.17;
const TOTAL = OSI.length * H + (OSI.length - 1) * GAP;

let cursor = TOTAL / 2;
const PLACED = OSI.map((layer) => {
  const y = cursor - H / 2;
  cursor -= H + GAP;
  return {
    ...layer,
    y,
    width: 1.7 + (7 - layer.n) * 0.18,
    packetScale: 0.75 + (7 - layer.n) * 0.075,
  };
});

const BY_N = Object.fromEntries(PLACED.map((layer) => [layer.n, layer]));

function LayerMesh({ layer, selected, onSelect }) {
  const mesh = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const material = mesh.current?.material;
    if (!material) return;

    const targetEmissive = selected ? 1.35 : hovered ? 0.75 : 0.22;
    material.emissiveIntensity = THREE.MathUtils.damp(
      material.emissiveIntensity,
      targetEmissive,
      7,
      delta
    );
    material.opacity = THREE.MathUtils.damp(
      material.opacity,
      selected ? 0.96 : hovered ? 0.78 : 0.62,
      7,
      delta
    );

    const targetScale = selected ? 1.035 : hovered ? 1.015 : 1;
    const scale = THREE.MathUtils.damp(mesh.current.scale.x, targetScale, 8, delta);
    mesh.current.scale.setScalar(scale);
  });

  return (
    <RoundedBox
      ref={mesh}
      args={[layer.width, H, 1.15]}
      radius={0.055}
      smoothness={3}
      position={[0, layer.y, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(layer.n);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <meshStandardMaterial
        color={layer.color}
        emissive={layer.color}
        emissiveIntensity={0.22}
        transparent
        opacity={0.62}
        roughness={0.32}
        metalness={0.45}
      />
    </RoundedBox>
  );
}

function Packet({ y, color, scale, still }) {
  const group = useRef(null);

  useFrame((state, delta) => {
    if (!group.current) return;

    if (still) {
      group.current.position.y = y;
      group.current.scale.setScalar(scale);
    } else {
      group.current.position.y = THREE.MathUtils.damp(
        group.current.position.y,
        y,
        6,
        delta
      );
      group.current.rotation.y += delta * 0.7;
      const next = THREE.MathUtils.damp(group.current.scale.x, scale, 6, delta);
      group.current.scale.setScalar(next);
    }
  });

  return (
    <group ref={group} position={[0, y, 0.98]} scale={scale}>
      <mesh>
        <octahedronGeometry args={[0.14, 0]} />
        <meshBasicMaterial color="#ecfeff" toneMapped={false} />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.23, 0]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.5}
          toneMapped={false}
        />
      </mesh>
      <pointLight color={color} intensity={1.1} distance={2.4} />
    </group>
  );
}

function Tower({ selected, onSelect, still }) {
  const layer = BY_N[selected];

  return (
    <group rotation={[0.02, -0.38, 0]}>
      {PLACED.map((item) => (
        <LayerMesh
          key={item.n}
          layer={item}
          selected={item.n === selected}
          onSelect={onSelect}
        />
      ))}

      <Packet
        y={layer.y}
        color={layer.color}
        scale={layer.packetScale}
        still={still}
      />

      <mesh rotation-x={-Math.PI / 2} position={[0, -2.16, 0]}>
        <ringGeometry args={[2.35, 2.4, 72]} />
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -2.16, 0]}>
        <ringGeometry args={[2.75, 2.77, 72]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

const STATUS = {
  idle: 'اختر طبقة من البرج أو من القائمة لرؤية وظيفتها واسم بياناتها.',
  running: 'جارٍ التغليف: كل طبقة تضيف Header وتغيّر اسم الـPDU…',
  done: 'وصلت البيانات إلى Bits. عند الاستقبال يُفكّ التغليف بالعكس.',
};

export default function NetworkOsi() {
  const [selected, setSelected] = useState(7);
  const [sweep, setSweep] = useState(false);
  const [done, setDone] = useState(false);
  const [reduce] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!sweep) return undefined;
    if (reduce) {
      setSelected(1);
      setSweep(false);
      setDone(true);
      return undefined;
    }

    const order = [6, 5, 4, 3, 2, 1];
    let index = 0;
    const timer = window.setInterval(() => {
      setSelected(order[index]);
      index += 1;
      if (index >= order.length) {
        window.clearInterval(timer);
        setSweep(false);
        setDone(true);
      }
    }, 650);

    return () => window.clearInterval(timer);
  }, [sweep, reduce]);

  const pick = (value) => {
    setSweep(false);
    setDone(false);
    setSelected(value);
  };

  const run = () => {
    if (sweep) return;
    setSelected(7);
    setDone(false);
    setSweep(true);
  };

  const phase = sweep ? 'running' : done ? 'done' : 'idle';
  const layer = BY_N[selected];

  return (
    <div className="scene scene--osi">
      <div className="osi-main">
        <div className="osi-canvas" aria-hidden="true">
          <Canvas
            dpr={[1, 1.6]}
            camera={{ position: [5.4, 2.7, 6.8], fov: 34, near: 0.1, far: 40 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={1.15} />
            <directionalLight position={[5, 8, 6]} intensity={2.2} />
            <pointLight position={[-5, 2, 4]} intensity={22} distance={18} color="#22d3ee" />
            <pointLight position={[4, -3, -3]} intensity={18} distance={18} color="#8b5cf6" />

            <Tower selected={selected} onSelect={pick} still={reduce} />

            <OrbitControls
              enablePan={false}
              enableZoom={false}
              minPolarAngle={0.55}
              maxPolarAngle={2.25}
              minAzimuthAngle={-1.5}
              maxAzimuthAngle={1.1}
              dampingFactor={0.08}
            />
          </Canvas>

          <span className="osi-canvas__hint mono">DRAG TO ORBIT</span>
          <span className="osi-canvas__pdu mono">PDU · {layer.pdu}</span>
        </div>

        <aside className="osi-side">
          <div className="osi-list" role="listbox" aria-label="طبقات نموذج OSI السبع">
            {PLACED.map((item) => (
              <button
                key={item.n}
                type="button"
                role="option"
                aria-selected={item.n === selected}
                className={`osi-row ${item.n === selected ? 'is-active' : ''}`}
                style={{ '--layer': item.color }}
                onClick={() => pick(item.n)}
              >
                <span className="osi-row__num mono">{item.n}</span>
                <span className="osi-row__name">
                  <b>{item.ar}</b>
                  <small>{item.en}</small>
                </span>
                <span className="osi-row__pdu mono">{item.pdu}</span>
              </button>
            ))}
          </div>

          <div
            className="osi-detail"
            style={{ '--layer': layer.color }}
            aria-live="polite"
          >
            <span className="mono osi-detail__kicker">
              LAYER {layer.n} · PDU {layer.pdu}
            </span>
            <h4>
              {layer.ar} <small>{layer.en}</small>
            </h4>
            <p>{layer.desc}</p>
            <div className="osi-chips">
              {layer.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <p className="osi-add">
              <b>التغليف:</b> {layer.add}
            </p>
          </div>
        </aside>
      </div>

      <div className="scene__bar">
        <span className={`scene__status is-${phase}`} aria-live="polite">
          {STATUS[phase]}
        </span>
        <div className="scene__actions">
          <button
            type="button"
            className="scene-btn scene-btn--primary"
            onClick={run}
            disabled={sweep}
          >
            {sweep ? 'جارٍ التغليف…' : done ? 'أعد التجربة' : 'شغّل التغليف'}
          </button>
        </div>
      </div>
    </div>
  );
}
