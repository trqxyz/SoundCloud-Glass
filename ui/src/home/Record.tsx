import { memo, useEffect, useRef } from 'react';
import { startVisibleRaf, useSlice } from '../core';
import { useReducedMotion } from '../ui';

export const RecordDisc = memo(function RecordDisc() {
  const playing = useSlice('player.now', (n) => n?.playing ?? false);
  const light = useSlice('themes.look', (l) => l?.perfMode === 'light');
  const reduced = useReducedMotion();
  const disc = useRef<HTMLSpanElement>(null);
  const motor = useRef({ speed: 0, angle: 0 });
  useEffect(() => {
    const el = disc.current;
    if (!el || light || reduced) return;
    const state = motor.current;
    if (!playing && !state.speed) return;
    let last = performance.now();
    const stop = startVisibleRaf((now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // 33 1/3 rpm. The platter coasts longer than it takes to start.
      state.speed +=
        ((playing ? 200 : 0) - state.speed) * (1 - Math.exp(-dt / (playing ? 0.14 : 0.26)));
      state.angle = (state.angle + state.speed * dt) % 360;
      el.style.transform = `rotate(${state.angle}deg)`;
      if (!playing && state.speed < 0.8) {
        state.speed = 0;
        stop();
      }
    });
    return stop;
  }, [playing, light, reduced]);
  return (
    <span aria-hidden="true" className="record-disc" data-playing={playing}>
      <span ref={disc} className="record-platter">
        <span className="record-label" />
      </span>
    </span>
  );
});
