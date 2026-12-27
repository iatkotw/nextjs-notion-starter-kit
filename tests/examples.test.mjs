import assert from 'node:assert/strict'
import test from 'node:test'

import {
  cacheBudget,
  cacheMiB,
  checkTimeline,
  consensus,
  expertLoads,
  fedAvg,
  relaxedSample
} from '../lib/examples.ts'
import { findEntry, matches, newArticles } from '../lib/writing.ts'

const close = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-9, String(a) + ' differs from ' + b)

test('KV payload includes both K and V, and uses binary units', () => {
  const base = cacheBudget(8, 4, 180)
  close(base.gib, 1)
  close(base.fetchMs, 260)
  close(base.threshold, 1 / 0.17)
  close(cacheBudget(8, 8, 180).fetchMs, 135)
  close(cacheBudget(1, 1, 180).gib, 1 / 8)
  close(cacheBudget(32, 16, 180).gib, 4)
  close(cacheBudget(8, base.threshold, 180).fetchMs, 180)
  assert.equal(cacheBudget(8, 8, 10).threshold, Infinity)
})

test('FedAvg illustration agrees with direct gradient descent for every slider setting', () => {
  for (let steps = 1; steps <= 12; steps++) {
    for (let k = 1; k <= 6; k++) {
      const rate = k / 20
      const calc = fedAvg(steps, rate)
      function simulate(w) {
        let x = w,
          y = w
        for (let n = 0; n < steps; n++) {
          x -= rate * x
          y -= 3 * rate * (y - 4)
        }
        return (x + y) / 2
      }
      close(calc.mean, simulate(3))
      close(calc.fixed, simulate(calc.fixed))
    }
  }
  close(fedAvg(2, 0.25).mean, 2.8125)
  close(fedAvg(2, 0.25).fixed, 30 / 11)
})

test('Consensus ADMM respects local optimality, dual balance and the analytic limit', () => {
  for (let k = 1; k <= 24; k++) {
    const rho = k / 4
    const path = consensus(500, rho)
    let z = 0,
      u1 = 0,
      u2 = 0
    for (const row of path) {
      close(row.x1 + rho * (row.x1 - z + u1), 0)
      close(3 * (row.x2 - 4) + rho * (row.x2 - z + u2), 0)
      close(row.u1 + row.u2, 0)
      close(row.z, (row.x1 + row.x2) / 2)
      close(row.primal, Math.abs(row.x1 - row.x2) / Math.SQRT2)
      close(row.dual, Math.SQRT2 * rho * Math.abs(row.z - z))
      z = row.z
      u1 = row.u1
      u2 = row.u2
    }
    close(z, 3)
    close(u1 * rho, -3)
    close(u2 * rho, 3)
  }
  const path = consensus(4, 1)
  close(path[0].z, 1.5)
  close(path[1].z, 2.25)
  close(path[3].z, 2.8125)
})

test('Positive temperatures leave the category order intact', () => {
  let max = 1
  for (let i = 1; i <= 60; i++) {
    const [a, b, c] = relaxedSample(i / 20)
    close(a + b + c, 1)
    assert.ok(a > b && b > c && c > 0 && a < max)
    max = a
  }
})

test('Archive lookup preserves the public Notion identifiers and topic search', () => {
  const entry = { slug: 'about', id: 'ef62cfd4-9764-4e0d-8af4-334d52a3968b' }
  assert.equal(findEntry([entry], entry.slug), entry)
  assert.equal(findEntry([entry], entry.id.replaceAll('-', '')), entry)
  assert.equal(findEntry([entry], 'constructor'), undefined)
  assert.equal(newArticles.filter((p) => matches(p, 'kv     CACHE')).length, 1)
  assert.equal(
    newArticles.filter((p) => matches(p, 'distributed optimization')).length,
    1
  )
})

test('MHA, GQA and MQA use the same width and element size', () => {
  assert.deepEqual(
    [32, 8, 1].map((h) => cacheMiB(8192, h)),
    [4096, 1024, 128]
  )
  for (let n = 1024; n <= 32768; n += 1024)
    assert.equal(cacheMiB(n, 8), cacheMiB(n * 2, 4))
})
test('Top-1 routing conserves tokens and counts only assignments above capacity', () => {
  for (let a = 4; a <= 16; a++)
    for (let cap = 4; cap <= 12; cap++) {
      const r = expertLoads(a, cap)
      assert.equal(
        r.loads.reduce((n, v) => n + v, 0),
        16
      )
      assert.equal(r.overflow, Math.max(0, a - cap))
    }
  assert.deepEqual(expertLoads(10, 6), {
    loads: [10, 2, 2, 2],
    ratio: 2.5,
    overflow: 4
  })
})
test('Parallel checks include coordination and refuse an unsupported comparison', () => {
  assert.equal(checkTimeline(false, false).total, 13)
  assert.equal(checkTimeline(true, false).total, 11)
  assert.equal(checkTimeline(true, true).verified, 1)
  assert.equal(checkTimeline(false, true).verified, 1)
})
