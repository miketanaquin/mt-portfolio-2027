import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeOrbit, rotate } from '../src/lib/orbit.mjs';
import { springStep } from '../src/lib/spring.mjs';

test('orbital mesh has closed seams, unit normals, and valid WebGL indices', () => {
  const sections = 224;
  const sides = 24;
  const { vertices, triangles, edges } = makeOrbit(sections, sides);
  assert.equal(vertices.length, (sections + 1) * (sides + 1));
  assert.equal(triangles.length, sections * sides * 6);
  assert.ok([...edges, ...triangles].every((index) => index >= 0 && index < vertices.length && index < 65536));
  assert.ok(vertices.every(({ normal }) => Math.abs(Math.hypot(...normal) - 1) < 1e-10));
  for (let side = 0; side <= sides; side++) {
    const start = vertices[side].point;
    const end = vertices[sections * (sides + 1) + side].point;
    assert.ok(start.every((value, axis) => Math.abs(value - end[axis]) < 1e-8));
  }
  assert.ok(Math.abs(Math.hypot(...rotate([1, 2, 3], [.3, .6, .9])) - Math.sqrt(14)) < 1e-10);
});

test('spring solver settles and remains stable at extreme control settings', () => {
  for (const settings of [{ stiffness: 150, damping: 12, mass: 1 }, { stiffness: 420, damping: 50, mass: .2 }]) {
    const state = { position: -160, velocity: 0 };
    for (let frame = 0; frame < 720; frame++) springStep(state, 0, settings, 1 / 60);
    assert.ok(Math.abs(state.position) < .01);
    assert.ok(Math.abs(state.velocity) < .01);
  }
});
