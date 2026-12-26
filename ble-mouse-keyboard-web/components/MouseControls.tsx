import { useEffect, useRef, useState } from 'react';
import {
  Controller,
  directions,
  repeat,
  Speed,
  speeds,
} from '../../shared/controller';

export default function Mouse({ controller }: { controller: Controller }) {
  const [speed, setSpeed] = useState<Speed>('Normal');
  const [error, setError] = useState('');
  const cancel = useRef(() => {});
  useEffect(() => {
    try {
      const saved = localStorage.getItem('speed') as Speed;
      if (Object.hasOwn(speeds, saved)) setSpeed(saved);
    } catch {}
    const stop = () => cancel.current();
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', stop);
    return () => {
      stop();
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', stop);
    };
  }, []);
  async function send(command: string) {
    setError('');
    try {
      await controller.send(command);
    } catch (e) {
      setError('Could not send. Check the connection.');
      throw e;
    }
  }
  function button(
    label: string,
    command: string,
    hold = false,
    accessible = label,
  ) {
    return (
      <button
        key={label}
        aria-label={accessible}
        className={label === 'Click' ? 'primary' : ''}
        onPointerDown={(e) => {
          if (!hold || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          cancel.current();
          cancel.current = repeat(() => send(command));
        }}
        onPointerUp={() => cancel.current()}
        onPointerCancel={() => cancel.current()}
        onLostPointerCapture={() => cancel.current()}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          if (!hold || !e.detail) void send(command).catch(() => {});
        }}
      >
        {label}
      </button>
    );
  }
  return (
    <section>
      <div className="row">
        {(Object.keys(speeds) as Speed[]).map((s) => (
          <button
            key={s}
            aria-pressed={speed === s}
            onClick={() => {
              setSpeed(s);
              try {
                localStorage.setItem('speed', s);
              } catch {}
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <p className="hint">
        Tap to move once. Hold to keep moving or scrolling.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="pad">
        {directions.map(([label, dir]) =>
          dir
            ? button(
                label,
                'M:' + dir + '_' + speeds[speed],
                true,
                'Move ' + dir.toLowerCase().replace('_', ' '),
              )
            : button(label, 'MOUSE_LEFT_CLICK'),
        )}
      </div>
      <div className="row">
        {button('Double click', 'DOUBLE')}
        {button('Right click', 'MOUSE_RIGHT_CLICK')}
      </div>
      <div className="row">
        {button('Scroll up', 'SCROLL_UP', true)}
        {button('Scroll down', 'SCROLL_DOWN', true)}
      </div>
    </section>
  );
}
