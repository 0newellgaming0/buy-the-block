/** Deterministic primitives for repeatable gameplay simulation and tests. */
export function createSeededRandom(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return function random() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function createSimulationClock(startAt = 0) {
  let current = Number.isFinite(Number(startAt)) ? Number(startAt) : 0;
  return Object.freeze({
    now: () => current,
    advance: (milliseconds) => {
      const amount = Number(milliseconds);
      if (!Number.isFinite(amount) || amount < 0) throw new RangeError('Clock advances must be finite and non-negative.');
      current += amount;
      return current;
    }
  });
}
export function createSimulationContext({ seed = 1, startAt = 0 } = {}) {
  const random = createSeededRandom(seed);
  const clock = createSimulationClock(startAt);
  return Object.freeze({ random, now: clock.now, advance: clock.advance, seed: Number(seed) >>> 0 });
}
