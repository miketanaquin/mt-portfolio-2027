const tau = Math.PI * 2;
const normalize = (vector) => {
  const length = Math.hypot(...vector);
  return vector.map((value) => value / length);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const center = (t) => {
  const radius = 0.96 + 0.38 * Math.cos(3 * t);
  return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.44 * Math.sin(3 * t)];
};

export const baseRotation = [-0.42, 0.28, -0.30];

export function makeOrbit(sections = 224, sides = 24) {
  const vertices = [];
  const triangles = [];
  const edges = [];
  for (let i = 0; i <= sections; i++) {
    const t = i / sections * tau;
    const point = center(t);
    const ahead = center(t + 0.0001);
    const tangent = normalize(ahead.map((value, axis) => value - point[axis]));
    const radial = normalize(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, radial);
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * tau;
      const normal = radial.map((value, axis) => value * Math.cos(angle) + binormal[axis] * Math.sin(angle));
      const radius = 0.205 + 0.035 * Math.sin(3 * t + 0.7);
      vertices.push({ normal, point: point.map((value, axis) => value + normal[axis] * radius), uv: [i / sections, j / sides] });
      if (i < sections && j < sides) {
        const a = i * (sides + 1) + j;
        const b = a + sides + 1;
        triangles.push(a, b, a + 1, a + 1, b, b + 1);
        if (i % 4 === 0) edges.push(a, a + 1);
        if (j % 3 === 0) edges.push(a, b);
      }
    }
  }
  return { vertices, triangles, edges };
}

export function rotate([x, y, z], [angleX, angleY, angleZ]) {
  const [sx, sy, sz] = [angleX, angleY, angleZ].map(Math.sin);
  const [cx, cy, cz] = [angleX, angleY, angleZ].map(Math.cos);
  const a = x;
  const b = y * cx - z * sx;
  const c = y * sx + z * cx;
  const d = a * cy + c * sy;
  return [d * cz - b * sz, d * sz + b * cz, -a * sy + c * cy];
}
