'use client';

import { useEffect, useRef, useState } from 'react';
import { Lab, Range, Reset, reducedMotion } from './controls';

export default function Particles() {
  const [density, setDensity] = useState(100);
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);
  const [revision, setRevision] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;
    let width = 1;
    let height = 1;
    let frame = 0;
    let previous = 0;
    let visible = false;
    const points = Array.from({ length: density }, (_, index) => {
      const fraction = (value: number) => value - Math.floor(value);
      return {
        x: fraction(index * .6180339887),
        y: fraction((index + 1) * .754877666),
        vx: Math.sin(index * 2.4) * .09,
        vy: Math.cos(index * 2.4) * .09,
      };
    });

    const draw = (elapsed: number) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = '#9eafff';
      for (const point of points) {
        if (elapsed) {
          point.x = (point.x + point.vx * elapsed * speed + 1) % 1;
          point.y = (point.y + point.vy * elapsed * speed + 1) % 1;
          if (pointer.current) {
            const dx = point.x - pointer.current.x;
            const dy = point.y - pointer.current.y;
            const distance = Math.hypot(dx * width, dy * height);
            if (distance < 82 && distance > 1) {
              point.x += dx / distance * elapsed * 23;
              point.y += dy / distance * elapsed * 23;
            }
          }
        }
        context.beginPath();
        context.arc(point.x * width, point.y * height, 1.45, 0, Math.PI * 2);
        context.fill();
      }
      if (pointer.current) {
        context.beginPath();
        context.strokeStyle = '#b2c0ff';
        context.arc(pointer.current.x * width, pointer.current.y * height, 8, 0, Math.PI * 2);
        context.stroke();
      }
    };
    const tick = (time: number) => {
      const elapsed = previous ? Math.min((time - previous) / 1000, .043) : 1 / 60;
      previous = time;
      if (reducedMotion()) { draw(0); frame = 0; return; }
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && running && !document.hidden && !reducedMotion()) frame = requestAnimationFrame(tick);
      else draw(0);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 1.5);
      width = element.clientWidth;
      height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    });
    const intersect = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    resize.observe(element);
    intersect.observe(element);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change', resume);
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('portfolio-motion', resume);
    const redraw = () => draw(0);
    element.addEventListener('portfolio-attractor', redraw);
    return () => {
      resize.disconnect();
      intersect.disconnect();
      media.removeEventListener('change', resume);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('portfolio-motion', resume);
      element.removeEventListener('portfolio-attractor', redraw);
      cancelAnimationFrame(frame);
    };
  }, [density, speed, running, revision]);

  const update = (position: typeof pointer.current) => {
    pointer.current = position;
    canvas.current?.dispatchEvent(new Event('portfolio-attractor'));
  };

  return <Lab controls={<>
    <Range label="Particle density" min={20} max={260} value={density} onChange={setDensity} />
    <Range label="Movement speed" min={0} max={3} step={.1} value={speed} onChange={setSpeed} />
    <p id="particle-help">Move the pointer or focus the field and use arrow keys to steer.</p>
    <button type="button" className="button primary" onClick={() => setRunning(!running)}>{running ? 'Pause particles' : 'Play particles'}</button>
    <Reset onClick={() => { setDensity(100); setSpeed(1); setRunning(true); update(null); setRevision((value) => value + 1); }} />
  </>}>
    <canvas className="particle-canvas" ref={canvas} tabIndex={0} role="img" aria-label="Interactive particle field" aria-describedby="particle-help"
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        update({ x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height });
      }} onPointerLeave={() => update(null)} onBlur={() => update(null)} onKeyDown={(event) => {
        const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        const direction = directions[event.key];
        if (!direction) return;
        event.preventDefault();
        const point = pointer.current ?? { x: .5, y: .5 };
        update({ x: Math.min(1, Math.max(0, point.x + direction[0] * .07)), y: Math.min(1, Math.max(0, point.y + direction[1] * .07)) });
      }}>A field of particles that move around an attractor.</canvas>
  </Lab>;
}
