import { useEffect, useState } from 'react';
import { audio } from '../audio/engine.js';

export default function AudioToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => () => audio.disable(), []);

  const toggle = () => {
    if (on) {
      audio.disable();
      setOn(false);
      return;
    }
    const ok = audio.enable();
    setOn(ok);
    if (ok) audio.blip(660);
  };

  return (
    <button
      type="button"
      className={`audio ${on ? 'is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'إيقاف صوت الخلفية' : 'تشغيل صوت الخلفية'}
    >
      <span className="audio__wave" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>{on ? 'الصوت يعمل' : 'تشغيل الصوت'}</span>
    </button>
  );
}
