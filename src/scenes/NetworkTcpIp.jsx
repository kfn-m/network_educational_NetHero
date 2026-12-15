import { useEffect, useRef, useState } from 'react';

const SOURCES = [
  { num: 7, ar: 'التطبيقات', en: 'Application' },
  { num: 6, ar: 'التمثيل', en: 'Presentation' },
  { num: 5, ar: 'الجلسة', en: 'Session' },
  { num: 4, ar: 'النقل', en: 'Transport' },
  { num: 3, ar: 'الشبكة', en: 'Network' },
  { num: 2, ar: 'ربط البيانات', en: 'Data Link' },
  { num: 1, ar: 'الفيزيائية', en: 'Physical' },
];

const TARGETS = [
  {
    id: 'application',
    ar: 'التطبيقات',
    en: 'Application',
    color: '#22d3ee',
    map: [7, 6, 5],
    protocols: ['HTTP', 'DNS', 'TLS'],
  },
  {
    id: 'transport',
    ar: 'النقل',
    en: 'Transport',
    color: '#8b5cf6',
    map: [4],
    protocols: ['TCP', 'UDP'],
  },
  {
    id: 'internet',
    ar: 'الإنترنت',
    en: 'Internet',
    color: '#f59e0b',
    map: [3],
    protocols: ['IP', 'ICMP'],
  },
  {
    id: 'access',
    ar: 'الوصول للشبكة',
    en: 'Network Access',
    color: '#34d399',
    map: [2, 1],
    protocols: ['Ethernet', 'Wi-Fi'],
  },
];

const SOURCE_Y = (index) => 42 + index * 46;
const TARGET_Y = (index) => 48 + index * 80;
const SOURCE_H = 40;

const TARGET_BY_ID = Object.fromEntries(TARGETS.map((target) => [target.id, target]));
const SOURCE_BY_NUM = Object.fromEntries(SOURCES.map((source) => [source.num, source]));

const INITIAL_STATUS = {
  tone: 'idle',
  text: 'اختر طبقة من OSI، ثم اضغط الطبقة المقابلة لها في TCP/IP.',
};

export default function NetworkTcpIp() {
  const [mapping, setMapping] = useState({});
  const [selected, setSelected] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [status, setStatus] = useState(INITIAL_STATUS);
  const wrongTimer = useRef(null);

  useEffect(
    () => () => {
      if (wrongTimer.current) window.clearTimeout(wrongTimer.current);
    },
    []
  );

  const pickSource = (num) => {
    setWrong(null);
    if (mapping[num]) return;
    setSelected(num);
    setStatus({
      tone: 'idle',
      text: `اخترت «${SOURCE_BY_NUM[num].ar}». إلى أي طبقة في TCP/IP تنتمي؟`,
    });
  };

  const attempt = (target) => {
    if (selected == null) {
      setStatus({
        tone: 'idle',
        text: 'اختر طبقة OSI أولًا، ثم اختر الطبقة المقابلة في TCP/IP.',
      });
      return;
    }

    const source = SOURCE_BY_NUM[selected];

    if (target.map.includes(selected)) {
      const nextMapping = { ...mapping, [selected]: target.id };
      setMapping(nextMapping);
      setWrong(null);

      if (Object.keys(nextMapping).length === SOURCES.length) {
        setSelected(null);
        setStatus({
          tone: 'ok',
          text: 'اكتملت المطابقة: طبقات OSI السبع تتجمّع داخل أربع طبقات TCP/IP.',
        });
        return;
      }

      const next = SOURCES.find((item) => !nextMapping[item.num]);
      setSelected(next.num);
      setStatus({
        tone: 'ok',
        text: `صحيح: «${source.ar}» تندرج ضمن ${target.en}. التالي: «${next.ar}».`,
      });
      return;
    }

    setWrong(target.id);
    setStatus({
      tone: 'error',
      text: `ليست صحيحة: «${source.ar}» لا تنتمي إلى ${target.en}.`,
    });
    if (wrongTimer.current) window.clearTimeout(wrongTimer.current);
    wrongTimer.current = window.setTimeout(() => setWrong(null), 750);
  };

  const reset = () => {
    setMapping({});
    setSelected(null);
    setWrong(null);
    setStatus(INITIAL_STATUS);
  };

  const onKey = (event, action) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  const mappedCount = Object.keys(mapping).length;

  return (
    <div className="scene scene--tcp">
      <div className="scene__canvas tcp-canvas">
        <svg
          viewBox="0 0 760 400"
          role="group"
          aria-label="مطابقة طبقات OSI السبع مع طبقات TCP/IP الأربع"
        >
          <text className="tcp-colhead" x="20" y="26">
            OSI · 7 LAYERS
          </text>
          <text className="tcp-colhead" x="430" y="26">
            TCP/IP · 4 LAYERS
          </text>

          {Object.entries(mapping).map(([num, targetId]) => {
            const value = Number(num);
            const sourceIndex = SOURCES.findIndex((item) => item.num === value);
            const targetIndex = TARGETS.findIndex((item) => item.id === targetId);
            const target = TARGET_BY_ID[targetId];
            const sy = SOURCE_Y(sourceIndex) + SOURCE_H / 2;
            const ty = TARGET_Y(targetIndex) + 32;

            return (
              <path
                key={`link-${num}`}
                className="tcp-link"
                d={`M350 ${sy} C 388 ${sy}, 394 ${ty}, 430 ${ty}`}
                style={{ stroke: target.color }}
              />
            );
          })}

          {SOURCES.map((source, index) => {
            const y = SOURCE_Y(index);
            const target = mapping[source.num] ? TARGET_BY_ID[mapping[source.num]] : null;
            const isSelected = selected === source.num;

            return (
              <g
                key={source.num}
                className={`tcp-source ${isSelected ? 'is-selected' : ''} ${
                  target ? 'is-mapped' : ''
                }`}
                style={{ '--layer': target ? target.color : '#34d399' }}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`طبقة OSI ${source.num}: ${source.ar} ${source.en}`}
                onClick={() => pickSource(source.num)}
                onKeyDown={(event) => onKey(event, () => pickSource(source.num))}
              >
                <rect x="20" y={y} width="330" height={SOURCE_H} rx="10" />
                <circle className="tcp-source__dot" cx="44" cy={y + SOURCE_H / 2} r="12" />
                <text
                  className="tcp-source__num"
                  x="44"
                  y={y + SOURCE_H / 2 + 3.5}
                  textAnchor="middle"
                >
                  {source.num}
                </text>
                <text className="tcp-source__ar" x="66" y={y + 17}>
                  {source.ar}
                </text>
                <text className="tcp-source__en" x="66" y={y + 31}>
                  {source.en}
                </text>

                {target && (
                  <g className="tcp-check" transform={`translate(332 ${y + SOURCE_H / 2})`}>
                    <circle r="9" />
                    <path d="M-4 0l3 3 6-7" />
                  </g>
                )}
              </g>
            );
          })}

          {TARGETS.map((target, index) => {
            const y = TARGET_Y(index);
            const hits = target.map.filter((num) => mapping[num] === target.id);

            return (
              <g
                key={target.id}
                className={`tcp-target ${hits.length ? 'has-match' : ''} ${
                  wrong === target.id ? 'is-wrong' : ''
                }`}
                style={{ '--target': target.color }}
                role="button"
                tabIndex={0}
                aria-label={`طبقة TCP/IP: ${target.ar} ${target.en}`}
                onClick={() => attempt(target)}
                onKeyDown={(event) => onKey(event, () => attempt(target))}
              >
                <rect x="430" y={y} width="310" height="64" rx="12" />
                <text className="tcp-target__ar" x="450" y={y + 23}>
                  {target.ar}
                </text>
                <text className="tcp-target__en" x="450" y={y + 38}>
                  {target.en}
                </text>
                <text className="tcp-target__proto" x="450" y={y + 54}>
                  {target.protocols.join(' · ')}
                </text>

                {hits.map((num, badgeIndex) => (
                  <g
                    key={`badge-${num}`}
                    className="tcp-badge"
                    transform={`translate(${706 - badgeIndex * 25} ${y + 20})`}
                  >
                    <circle r="9.5" />
                    <text y="3.5" textAnchor="middle">
                      {num}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="scene__bar">
        <span
          className={`scene__status ${
            status.tone === 'ok'
              ? 'is-done'
              : status.tone === 'error'
                ? 'is-cut'
                : 'is-idle'
          }`}
          aria-live="polite"
        >
          {status.text}
        </span>
        <div className="scene__actions">
          <span className="tcp-score mono">{mappedCount} / 7</span>
          <button
            type="button"
            className="scene-btn"
            onClick={reset}
            disabled={!mappedCount && selected === null}
          >
            إعادة
          </button>
        </div>
      </div>
    </div>
  );
}
