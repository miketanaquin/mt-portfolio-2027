import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { makeOrbit, rotate, baseRotation } from '../src/lib/orbit.mjs';

const brand = new URL('../public/branding/', import.meta.url);
const image = new URL('../public/images/', import.meta.url);
const svg = (width, height, content) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
const monogram = `<path fill="#f5f5f7" d="M17 47V17h7l9 14 9-14h7v30h-7V29l-9 13-9-13v18z"/><circle cx="54" cy="45" r="3.5" fill="#5271ff"/>`;
const wordmark = `<path fill="currentColor" d="M0 21V1h4l6 9 6-9h4v20h-4V8l-6 9-6-9v13zM24 1h4v20h-4zM33 1h4v8l8-8h5l-9 9 10 11h-5l-9-9v9h-4zM54 1h15v4H58v4h10v4H58v4h11v4H54z"/><circle cx="76" cy="19" r="2.5" fill="#5271ff"/>`;
for (const [name, color] of [['wordmark', '#f5f5f7'], ['wordmark-dark', '#f5f5f7'], ['wordmark-light', '#08090c']]) {
  await writeFile(new URL(name + '.svg', brand), svg(80, 22, wordmark.replace('currentColor', color)));
}
await writeFile(new URL('monogram.svg', brand), svg(64, 64, monogram));
const icon = svg(64, 64, '<rect width="64" height="64" rx="12" fill="#08090c"/>' + monogram);
await writeFile(new URL('favicon.svg', brand), icon);
await writeFile(new URL('apple-touch-icon.png', brand), await sharp(Buffer.from(icon)).resize(180, 180).png().toBuffer());

const { vertices, triangles } = makeOrbit(300, 44);
const rotated = vertices.map(({point, normal, uv}) => ({
  p: rotate(point, baseRotation),
  n: rotate(normal, baseRotation),
  uv,
}));
const dot = (a,b) => a.reduce((total, value, i) => total + value * b[i], 0);
const faces = [];
for (let i = 0; i < triangles.length; i += 6) {
  const face = [0, 1, 5, 2].map((offset) => rotated[triangles[i + offset]]);
  const depth = face.reduce((sum, vertex) => sum + vertex.p[2], 0) / 4;
  const n = [0, 1, 2].map((axis) => face.reduce((sum, vertex) => sum + vertex.n[axis], 0) / 4);
  if (n[2] < -0.23) continue;
  const diffuse = Math.max(0, dot(n, [-0.5, 0.7, 0.48]));
  const specular = Math.max(0, dot(n, [-0.22, 0.34, 0.91])) ** 29;
  const blue = Math.max(0, dot(n, [0.75, -0.22, 0.61])) ** 11;
  const rim = (1 - Math.max(0, n[2])) ** 3;
  const brush = Math.sin(face[0].uv[1] * 246 + Math.sin(face[0].uv[0] * 168) * 0.42);
  const rgb = [
    13 + diffuse * 44 + specular * 165 + blue * 27 + rim * 14 + brush * 5,
    19 + diffuse * 48 + specular * 171 + blue * 49 + rim * 26 + brush * 5,
    31 + diffuse * 63 + specular * 181 + blue * 119 + rim * 75 + brush * 7,
  ].map((value) => Math.min(255, Math.round(value))).join(',');
  const path = face.map(({p: [x,y,z]}) => {
    const s = 219 / (1 - z * 0.08);
    return `${(380 + x * s).toFixed(2)},${(325 - y * s).toFixed(2)}`;
  }).join(' ');
  faces.push({depth, path, rgb});
}
faces.sort((a,b) => a.depth - b.depth);
const orbit = svg(760, 650, faces.map(({path, rgb}) => `<polygon points="${path}" fill="rgb(${rgb})" stroke="rgb(${rgb})" stroke-width=".55"/>`).join(''));
const orbitBuffer = await sharp(Buffer.from(orbit)).webp({quality: 87}).toBuffer();
await writeFile(new URL('orbit.webp', image), orbitBuffer);

const social = svg(1200, 630, `
<defs><pattern id="g" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M0 38V0H38" fill="none" stroke="#262c3f"/></pattern></defs>
<rect width="1200" height="630" fill="#08090c"/><rect x="30" y="30" width="1140" height="570" fill="url(#g)" stroke="#2c3347"/>
<rect x="30" y="30" width="650" height="570" fill="#08090c"/>
<g transform="translate(81 83) scale(1.5)">${wordmark.replace('currentColor', '#f5f5f7')}</g>
<text x="82" y="249" font-family="monospace" fill="#8ea0ff" font-size="18">FRONT-END ENGINEER</text>
<text x="76" y="349" font-family="Arial,sans-serif" font-weight="bold" fill="#f5f5f7" font-size="91">Beyond the</text>
<text x="76" y="441" font-family="Arial,sans-serif" font-weight="bold" fill="#a1a1aa" font-size="91">interface<tspan fill="#5271ff">.</tspan></text>
<text x="82" y="526" font-family="Arial,sans-serif" fill="#d2d3de" font-size="25">Mike Tañaquin</text>`);
const smallOrbit = await sharp(orbitBuffer).resize(610).toBuffer();
await writeFile(new URL('social.png', brand), await sharp(Buffer.from(social)).composite([{input: smallOrbit, left: 570, top: 47}]).png().toBuffer());

if (process.argv[2]) {
  await writeFile(new URL('portrait.webp', image), await sharp(await readFile(process.argv[2])).resize({width: 720, withoutEnlargement: true}).webp({quality: 84}).toBuffer());
}
