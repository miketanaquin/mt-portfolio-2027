'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export function HeroOrbit() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = box.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const media = matchMedia('(min-width: 850px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let cleanup: (() => void) | undefined;
    let generation = 0;
    let visible = false;

    const update = async () => {
      const request = ++generation;
      if (!media.matches || document.documentElement.dataset.motion === 'reduced') {
        cleanup?.();
        cleanup = undefined;
        setReady(false);
        return;
      }
      if (!visible || cleanup || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4)) return;
      try {
        const { createOrbit } = await import('@/lib/orbit-renderer');
        if (generation !== request) return;
        const scene = createOrbit(surface);
        if (!scene) return;
        const pointer = { x: 0, y: 0 };
        const rotate = (event: PointerEvent) => {
          const bounds = element.getBoundingClientRect();
          pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.52;
          pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.42;
        };
        const resetPointer = () => { pointer.x = 0; pointer.y = 0; };
        const loseContext = () => {
          cleanup?.();
          cleanup = undefined;
          setReady(false);
        };
        let frame = 0;
        let x = 0;
        let y = 0;
        const animate = (time: number) => {
          if (!visible || document.hidden) return;
          x += (pointer.x - x) * 0.065;
          y += (pointer.y - y) * 0.065;
          const scroll = Math.min(window.scrollY / 800, 1);
          scene.draw(y + Math.sin(time * 0.00055) * 0.07, x + Math.cos(time * 0.00045) * 0.10, scroll * 0.12);
          frame = requestAnimationFrame(animate);
        };
        const resume = () => {
          cancelAnimationFrame(frame);
          if (visible && !document.hidden) frame = requestAnimationFrame(animate);
        };
        document.addEventListener('visibilitychange', resume);
        element.addEventListener('pointermove', rotate);
        element.addEventListener('pointerleave', resetPointer);
        surface.addEventListener('webglcontextlost', loseContext);
        const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
        visibility.observe(element);
        cleanup = () => {
          cancelAnimationFrame(frame);
          visibility.disconnect();
          document.removeEventListener('visibilitychange', resume);
          element.removeEventListener('pointermove', rotate);
          element.removeEventListener('pointerleave', resetPointer);
          surface.removeEventListener('webglcontextlost', loseContext);
          scene.dispose();
        };
        scene.draw();
        setReady(true);
        resume();
      } catch {
        cleanup?.();
        cleanup = undefined;
        setReady(false);
      }
    };
    const initial = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void update();
    });
    const idle = window.setTimeout(() => initial.observe(element), 450);
    const refresh = () => { void update(); };
    media.addEventListener('change', refresh);
    window.addEventListener('portfolio-motion', refresh);
    return () => {
      generation++;
      clearTimeout(idle);
      initial.disconnect();
      cleanup?.();
      media.removeEventListener('change', refresh);
      window.removeEventListener('portfolio-motion', refresh);
    };
  }, []);

  return <div className={`hero-orbit ${ready ? 'orbit-ready' : ''}`} ref={box} aria-hidden="true">
    <div className="orbit-rings" />
    <Image className="orbit-fallback" src="/images/orbit.webp" alt="" fill priority unoptimized sizes="(max-width: 850px) 94vw, 52vw" />
    <canvas ref={canvas} />
  </div>;
}
