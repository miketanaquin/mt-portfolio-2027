'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Lab, Range, Reset } from './controls';
import { createOrbit } from '@/lib/orbit-renderer';

const defaults = { x: 0, y: 0, light: 100, wire: false };

export default function Geometry() {
  const [settings, setSettings] = useState(defaults);
  const [available, setAvailable] = useState<boolean | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createOrbit>>(null);
  const parameters = useRef(defaults);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const redraw = () => {
      const { x, y, light, wire } = parameters.current;
      scene.current?.draw(x * Math.PI / 180, y * Math.PI / 180, 0, wire, light / 100);
    };
    const initialize = () => {
      scene.current = createOrbit(element);
      setAvailable(Boolean(scene.current));
      redraw();
    };
    const lost = (event: Event) => {
      event.preventDefault();
      scene.current?.dispose();
      scene.current = null;
      setAvailable(false);
    };
    initialize();
    const observer = new ResizeObserver(redraw);
    observer.observe(element);
    element.addEventListener('webglcontextlost', lost);
    element.addEventListener('webglcontextrestored', initialize);
    return () => {
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
      element.removeEventListener('webglcontextlost', lost);
      element.removeEventListener('webglcontextrestored', initialize);
    };
  }, []);

  const update = (value: typeof defaults) => {
    parameters.current = value;
    setSettings(value);
    scene.current?.draw(value.x * Math.PI / 180, value.y * Math.PI / 180, 0, value.wire, value.light / 100);
  };

  return <Lab controls={available ? <>
    <Range label="Pitch" value={settings.x} min={-180} max={180} onChange={(x) => update({ ...settings, x })} />
    <Range label="Yaw" value={settings.y} min={-180} max={180} onChange={(y) => update({ ...settings, y })} />
    <Range label="Light intensity" value={settings.light} min={35} max={155} onChange={(light) => update({ ...settings, light })} />
    <label className="check-label"><input type="checkbox" checked={settings.wire} onChange={(event) => update({ ...settings, wire: event.target.checked })} /> Wireframe</label>
    <Reset onClick={() => update(defaults)} />
  </> : <p role="status">{available === null ? 'Preparing interactive geometry…' : 'WebGL is unavailable. The static rendering is shown.'}</p>}>
    <div className="geometry-scene">
      <canvas ref={canvas} aria-label="Rendered orbital geometry" role="img" style={{ visibility: available ? 'visible' : 'hidden' }} />
      {!available && <Image src="/images/orbit.webp" alt="Dark metallic orbital knot with blue rim lighting" fill unoptimized />}
    </div>
  </Lab>;
}
