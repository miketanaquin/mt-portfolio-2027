export function springStep(state, target, { stiffness, damping, mass }, elapsed) {
  const steps = Math.max(1, Math.ceil(elapsed / (1 / 240)));
  const dt = elapsed / steps;
  for (let step = 0; step < steps; step++) {
    const acceleration = (stiffness * (target - state.position) - damping * state.velocity) / mass;
    state.velocity += acceleration * dt;
    state.position += state.velocity * dt;
  }
  return state;
}
