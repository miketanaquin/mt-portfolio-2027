'use client';

import { useEffect, useRef, useState } from 'react';
import { Lab, Range, Reset, reducedMotion } from './controls';
import { springStep } from '@/lib/spring.mjs';

const settings = { stiffness: 160, damping: 18, mass: 1 };

export default function Magnetic() {
  const [strength, setStrength] = useState(35);
  const button = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  const target = useRef({ x: 0, y: 0 });
  const x = useRef({ position: 0, velocity: 0 });
  const y = useRef({ position: 0, velocity: 0 });
  const last = useRef(0);
  const [activated, setActivated] = useState(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const move = (nextX: number, nextY: number) => {
    target.current = { x: nextX, y: nextY };
    if (frame.current) return;
    const tick = (time: number) => {
      const dt = last.current ? Math.min((time - last.current) / 1000, .035) : 1 / 60;
      last.current = time;
      const xp = springStep(x.current, target.current.x, settings, dt).position;
      const yp = springStep(y.current, target.current.y, settings, dt).position;
      if (button.current) button.current.style.transform = `translate(${xp}px,${yp}px)`;
      if (Math.abs(xp - target.current.x) + Math.abs(yp - target.current.y) + Math.abs(x.current.velocity) + Math.abs(y.current.velocity) < .2) {
        frame.current = 0;
        last.current = 0;
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    if (reducedMotion()) {
      if (button.current) button.current.style.transform = 'none';
      return;
    }
    frame.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    last.current = 0;
    x.current = { position: 0, velocity: 0 };
    y.current = { position: 0, velocity: 0 };
    setStrength(35);
    setActivated(false);
    if (button.current) button.current.style.transform = 'none';
  };

  return <Lab controls={<><Range label="Attraction strength" value={strength} min={0} max={75} onChange={setStrength} />
    <p>Move your pointer within the ring, or use the focused button’s arrow keys.</p><Reset onClick={reset} /></>}>
    <div className="magnet-ring" aria-hidden="true" />
    <div className="magnet-sensor" onPointerMove={(event) => {
      const bounds = event.currentTarget.getBoundingClientRect();
      move((event.clientX - bounds.left - bounds.width / 2) * strength / 100, (event.clientY - bounds.top - bounds.height / 2) * strength / 100);
    }} onPointerLeave={() => move(0, 0)}>
      <button ref={button} className="button primary magnet" type="button" onClick={() => setActivated((value) => !value)}
        aria-pressed={activated} onBlur={() => move(0, 0)} onKeyDown={(event) => {
          const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
          const direction = directions[event.key];
          if (!direction) return;
          event.preventDefault();
          move(direction[0] * strength, direction[1] * strength);
        }} onKeyUp={(event) => { if (event.key.startsWith('Arrow')) move(0, 0); }}>Magnetic button</button>
    </div>
    <p className="magnet-status mono" aria-live="polite">{activated ? 'Button activated' : 'Button ready'}</p>
  </Lab>;
}
