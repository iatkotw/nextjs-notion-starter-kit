// Deterministic worked examples, using binary memory and bandwidth units.
export function cacheBudget(
  heads: number,
  bandwidth: number,
  prefillMs: number
) {
  const gib = cacheMiB(8192, heads) / 1024
  const setup = 10
  const fetchMs = setup + (1000 * gib) / bandwidth
  return {
    gib,
    fetchMs,
    threshold: prefillMs > setup ? (1000 * gib) / (prefillMs - setup) : Infinity
  }
}

export function fedAvg(steps: number, rate: number) {
  const a = (1 - rate) ** steps
  const b = (1 - 3 * rate) ** steps
  const first = 3 * a
  const second = 4 - b
  return {
    first,
    second,
    mean: (first + second) / 2,
    fixed: (4 * (1 - b)) / (2 - a - b)
  }
}

export function consensus(rounds: number, rho: number) {
  let z = 0,
    u1 = 0,
    u2 = 0
  return Array.from({ length: rounds }, () => {
    const x1 = (rho * (z - u1)) / (1 + rho)
    const x2 = (12 + rho * (z - u2)) / (3 + rho)
    const previous = z
    z = (x1 + u1 + x2 + u2) / 2
    u1 += x1 - z
    u2 += x2 - z
    return {
      x1,
      x2,
      z,
      u1,
      u2,
      primal: Math.hypot(x1 - z, x2 - z),
      dual: Math.SQRT2 * rho * Math.abs(z - previous)
    }
  })
}

export function relaxedSample(temperature: number) {
  const scores = [1.2, 0.8, -0.2]
  const weights = scores.map((value) =>
    Math.exp((value - Math.max(...scores)) / temperature)
  )
  const sum = weights.reduce((a, b) => a + b)
  return weights.map((w) => w / sum)
}

// Example decoder has 32 layers, width 128 and two-byte KV elements.
export function cacheMiB(tokens: number, heads: number) {
  return (2 * 32 * tokens * heads * 128 * 2) / 2 ** 20
}

// Each of 16 tokens selects one expert. The remaining load is split evenly.
export function expertLoads(first: number, capacity: number) {
  const left = 16 - first
  const loads = [
    first,
    ...[0, 1, 2].map((i) => Math.floor(left / 3) + (i < left % 3 ? 1 : 0))
  ]
  return {
    loads,
    ratio: Math.max(...loads) / 4,
    overflow: loads.reduce((n, v) => n + Math.max(0, v - capacity), 0)
  }
}

// Fixed costs from the worked example. This trace performs no network I/O.
export function checkTimeline(parallel: boolean, timeout: boolean) {
  const startA = parallel ? 3 : 1
  const startB = parallel ? startA : startA + 4
  const finish = Math.max(startA + 4, startB + 6)
  return {
    startA,
    startB,
    finish,
    total: finish + 2,
    verified: timeout ? 1 : 2
  }
}
