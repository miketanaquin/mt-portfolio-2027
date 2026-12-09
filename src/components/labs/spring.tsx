'use client';

import { useEffect, useRef, useState } from 'react';
import { Lab, Range, Reset, reducedMotion } from './controls';
import { springStep } from '@/lib/spring.mjs';

const defaults = { stiffness: 150, damping: 12, mass: 1 };

export default function Spring() {
  const [settings, setSettings] = useState(defaults);
  const [state, setState] = useState('Ready');
  const currentSettings = useRef(defaults);
  const ball = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const update = (key: keyof typeof settings, value: number) => {
    currentSettings.current = { ...currentSettings.current, [key]: value };
    setSettings(currentSettings.current);
  };
  const reset = () => {
    cancelAnimationFrame(frame.current);
    currentSettings.current = defaults;
    setSettings(defaults);
    setState('Ready');
    if (ball.current) ball.current.style.transform = '';
  };
  const launch = () => {
    cancelAnimationFrame(frame.current);
    if (!ball.current || !track.current) return;
    if (reducedMotion()) { setState('At rest · reduced motion'); return; }
    const displacement = Math.min(165, track.current.clientWidth * .36);
    const spring = { position: -displacement, velocity: 0 };
    let last = 0;
    setState('In motion');
    const tick = (time: number) => {
      springStep(spring, 0, currentSettings.current, last ? Math.min((time - last) / 1000, .035) : 1 / 60);
      last = time;
      if (ball.current) ball.current.style.transform = `translateX(${spring.position}px)`;
      if (Math.abs(spring.position) + Math.abs(spring.velocity) < .3) {
        if (ball.current) ball.current.style.transform = '';
        setState('At rest');
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  return <Lab controls={<>
    <Range label="Stiffness" min={35} max={420} value={settings.stiffness} onChange={(value) => update('stiffness', value)} />
    <Range label="Damping" min={2} max={50} value={settings.damping} onChange={(value) => update('damping', value)} />
    <Range label="Mass" min={.2} max={4} step={.1} value={settings.mass} onChange={(value) => update('mass', value)} />
    <button className="button primary" type="button" onClick={launch}>Launch spring</button><Reset onClick={reset} />
  </>}><div className="spring-track" ref={track} aria-hidden="true"><div ref={ball} className="spring-ball" /></div><p className="magnet-status mono" role="status">{state}</p></Lab>;
}
