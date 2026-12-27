import * as React from 'react'

import { cacheBudget, consensus, fedAvg, relaxedSample } from '@/lib/examples'

function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  unit = '',
  set
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  unit?: string
  set: (value: number) => void
}) {
  return (
    <label className='slider'>
      <span>
        {label}
        <strong>
          {value}
          {unit}
        </strong>
      </span>
      <input
        type='range'
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={value + unit}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </label>
  )
}

function Bars({
  values,
  max,
  suffix = '',
  digits = 2
}: {
  values: [string, number][]
  max: number
  suffix?: string
  digits?: number
}) {
  return (
    <div className='bars'>
      {values.map(([name, value]) => (
        <div key={name}>
          <span>{name}</span>
          <div>
            <i style={{ width: (100 * value) / max + '%' }} />
          </div>
          <b>
            {value.toFixed(digits)}
            {suffix}
          </b>
        </div>
      ))}
    </div>
  )
}

function Cache() {
  const [heads, setHeads] = React.useState(8)
  const [speed, setSpeed] = React.useState(4)
  const [time, setTime] = React.useState(180)
  const { gib, fetchMs, threshold } = cacheBudget(heads, speed, time)
  const difference = Math.abs(fetchMs - time)
  return (
    <>
      <h3>Fetch or recompute?</h3>
      <div className='parameters'>
        <Slider
          label='Effective bandwidth'
          min={1}
          max={16}
          step={0.25}
          value={speed}
          unit=' GiB/s'
          set={setSpeed}
        />
        <Slider
          label='Prefill time'
          min={20}
          max={500}
          step={5}
          value={time}
          unit=' ms'
          set={setTime}
        />
      </div>
      <div className='choices'>
        <span>KV heads</span>
        {[1, 8, 32].map((n) => (
          <button
            key={n}
            type='button'
            aria-pressed={heads === n}
            onClick={() => setHeads(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <Bars
        values={[
          ['Fetch', fetchMs],
          ['Recompute', time]
        ]}
        max={Math.max(fetchMs, time)}
        suffix=' ms'
        digits={1}
      />
      <p aria-live='polite'>
        For {gib} GiB,{' '}
        {difference < 0.05
          ? 'both options take the same time'
          : (fetchMs < time ? 'fetching' : 'recomputing') +
            ' saves ' +
            difference.toFixed(1) +
            ' ms'}
        . Break-even bandwidth is {threshold.toFixed(2)} GiB/s.
      </p>
    </>
  )
}

function Drift() {
  const [steps, setSteps] = React.useState(2)
  const [rate, setRate] = React.useState(0.25)
  const { first, second, mean, fixed } = fedAvg(steps, rate)
  return (
    <>
      <h3>Start at the global optimum</h3>
      <div className='parameters'>
        <Slider
          label='Local steps'
          min={1}
          max={12}
          value={steps}
          set={setSteps}
        />
        <Slider
          label='Learning rate'
          min={0.05}
          max={0.3}
          step={0.05}
          value={rate}
          set={setRate}
        />
      </div>
      <Bars
        values={[
          ['Client 1', first],
          ['Client 2', second],
          ['Average', mean],
          ['Optimum', 3]
        ]}
        max={4}
        digits={3}
      />
      <p aria-live='polite'>
        After one round the average is {mean.toFixed(4)}. Keeping these settings
        for every round gives a fixed point of {fixed.toFixed(4)}.
      </p>
    </>
  )
}

function Consensus() {
  const [rounds, setRounds] = React.useState(4)
  const [rho, setRho] = React.useState(1)
  const path = consensus(25, rho)
  const current = path[rounds - 1]
  const y = (value: number) => 148 - 32 * value
  const x = (i: number) => 30 + i * 20
  const series = ['x1', 'x2', 'z'] as const
  const colors = ['var(--accent)', 'var(--red)', 'var(--ink)']
  return (
    <>
      <h3>How quickly do the workers agree?</h3>
      <div className='parameters'>
        <Slider label='Round' min={1} max={25} value={rounds} set={setRounds} />
        <Slider
          label='Penalty ρ'
          min={0.25}
          max={6}
          step={0.25}
          value={rho}
          set={setRho}
        />
      </div>
      <svg
        className='plot'
        role='img'
        aria-label='Worker values and consensus over 25 rounds. The target is 3.'
        viewBox='0 0 534 178'
      >
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <text x='6' y={y(n) + 4}>
              {n}
            </text>
            <path
              d={'M26 ' + y(n) + 'H518'}
              stroke={n === 3 ? 'var(--quiet)' : 'var(--line)'}
              strokeDasharray={n === 3 ? '4 4' : undefined}
            />
          </g>
        ))}
        {[1, 5, 10, 15, 20, 25].map((n) => (
          <text key={n} textAnchor='middle' x={x(n - 1)} y={170}>
            {n}
          </text>
        ))}
        <line
          x1={x(rounds - 1)}
          y1='10'
          x2={x(rounds - 1)}
          y2='148'
          stroke='var(--quiet)'
        />
        {series.map((key, i) => (
          <g key={key}>
            <polyline
              points={path.map((row, j) => x(j) + ',' + y(row[key])).join(' ')}
              fill='none'
              stroke={colors[i]}
              strokeWidth='2'
              strokeDasharray={i === 1 ? '6 3' : undefined}
            />
            <circle
              cx={x(rounds - 1)}
              cy={y(current[key])}
              r='4'
              fill={colors[i]}
            />
          </g>
        ))}
      </svg>
      <div className='reading-values'>
        {series.map((key, i) => (
          <span key={key} style={{ color: colors[i] }}>
            {['Worker 1', 'Worker 2', 'Consensus'][i]}{' '}
            <b>{current[key].toFixed(3)}</b>
          </span>
        ))}
      </div>
      <p aria-live='polite'>
        At round {rounds}, the primal residual is{' '}
        {current.primal.toPrecision(3)} and the dual residual is{' '}
        {current.dual.toPrecision(3)}.
      </p>
    </>
  )
}

function Temperature() {
  const [temperature, setTemperature] = React.useState(1)
  const sample = relaxedSample(temperature)
  return (
    <>
      <h3>Keep the noise fixed</h3>
      <Slider
        label='Temperature τ'
        min={0.05}
        max={3}
        step={0.05}
        value={temperature}
        set={setTemperature}
      />
      <Bars
        values={sample.map((x, i) => ['Choice ' + (i + 1), 100 * x])}
        max={100}
        suffix='%'
        digits={1}
      />
      <p aria-live='polite'>
        Choice 1 still wins. Its relaxed weight is {sample[0].toFixed(4)}.
      </p>
    </>
  )
}

export function Exercise({ slug }: { slug: string }) {
  const [version, reset] = React.useReducer((n) => n + 1, 0)
  const Widget = {
    'efficient-llm-inference-episode-2': Cache,
    'fedavg-client-drift': Drift,
    'consensus-admm': Consensus,
    'gumbel-softmax': Temperature
  }[slug]
  if (!Widget) return null
  return (
    <section id='example' className='exercise' aria-label='Interactive example'>
      <div className='exercise-label'>
        Worked example
        <button type='button' onClick={reset}>
          Reset
        </button>
      </div>
      <Widget key={version} />
    </section>
  )
}
