// Deterministic worked examples, using binary memory and bandwidth units.
export function cacheBudget(
  heads: number,
  bandwidth: number,
  prefillMs: number
) {
  const gib = (2 * 32 * 8192 * heads * 128 * 2) / 2 ** 30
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
