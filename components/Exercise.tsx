import * as React from 'react'

import {
  cacheBudget,
  cacheMiB,
  checkTimeline,
  consensus,
  expertLoads,
  fedAvg,
  relaxedSample
} from '@/lib/examples'
import { useChinese } from '@/lib/locale'

// A translated Notion paragraph can have a different block ID. Keep the
// controls in the current reader while React mounts the translated example.
type Input = number | boolean
const Parameters = React.createContext<Map<string, Input> | null>(null)

export function ExerciseScope({ children }: React.PropsWithChildren) {
  const [values] = React.useState(() => new Map<string, Input>())
  return <Parameters.Provider value={values}>{children}</Parameters.Provider>
}

function useParameter(
  key: string,
  initial: number
): [number, (n: number) => void]
function useParameter(
  key: string,
  initial: boolean
): [boolean, (b: boolean) => void]
function useParameter(
  key: string,
  initial: Input
): [Input, (n: Input) => void] {
  const values = React.useContext(Parameters)
  const [value, setValue] = React.useState(() => values?.get(key) ?? initial)
  return [
    value,
    (next) => {
      values?.set(key, next)
      setValue(next)
    }
  ]
}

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
  const zh = useChinese()
  const [heads, setHeads] = useParameter('heads', 8)
  const [speed, setSpeed] = useParameter('speed', 4)
  const [time, setTime] = useParameter('time', 180)
  const { gib, fetchMs, threshold } = cacheBudget(heads, speed, time)
  const difference = Math.abs(fetchMs - time)
  return (
    <>
      <h3>{zh ? '取回还是重算？' : 'Fetch or recompute?'}</h3>
      <div className='parameters'>
        <Slider
          label={zh ? '有效带宽' : 'Effective bandwidth'}
          min={1}
          max={16}
          step={0.25}
          value={speed}
          unit=' GiB/s'
          set={setSpeed}
        />
        <Slider
          label={zh ? '预填充时间' : 'Prefill time'}
          min={20}
          max={500}
          step={5}
          value={time}
          unit=' ms'
          set={setTime}
        />
      </div>
      <div className='choices'>
        <span>{zh ? 'KV 头数' : 'KV heads'}</span>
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
          [zh ? '取回' : 'Fetch', fetchMs],
          [zh ? '重算' : 'Recompute', time]
        ]}
        max={Math.max(fetchMs, time)}
        suffix=' ms'
        digits={1}
      />
      <p aria-live='polite'>
        {zh ? (
          <>
            容量为 {gib} GiB，
            {difference < 0.05
              ? '两种方法耗时相同'
              : (fetchMs < time ? '取回' : '重算') +
                '可节省 ' +
                difference.toFixed(1) +
                ' ms'}
            。临界带宽为 {threshold.toFixed(2)} GiB/s。
          </>
        ) : (
          <>
            For {gib} GiB,{' '}
            {difference < 0.05
              ? 'both options take the same time'
              : (fetchMs < time ? 'fetching' : 'recomputing') +
                ' saves ' +
                difference.toFixed(1) +
                ' ms'}
            . Break-even bandwidth is {threshold.toFixed(2)} GiB/s.
          </>
        )}
      </p>
    </>
  )
}

function Drift() {
  const zh = useChinese()
  const [steps, setSteps] = useParameter('steps', 2)
  const [rate, setRate] = useParameter('rate', 0.25)
  const { first, second, mean, fixed } = fedAvg(steps, rate)
  return (
    <>
      <h3>{zh ? '从全局最优点出发' : 'Start at the global optimum'}</h3>
      <div className='parameters'>
        <Slider
          label={zh ? '本地步数' : 'Local steps'}
          min={1}
          max={12}
          value={steps}
          set={setSteps}
        />
        <Slider
          label={zh ? '学习率' : 'Learning rate'}
          min={0.05}
          max={0.3}
          step={0.05}
          value={rate}
          set={setRate}
        />
      </div>
      <Bars
        values={[
          [zh ? '客户端 1' : 'Client 1', first],
          [zh ? '客户端 2' : 'Client 2', second],
          [zh ? '平均值' : 'Average', mean],
          [zh ? '最优点' : 'Optimum', 3]
        ]}
        max={4}
        digits={3}
      />
      <p aria-live='polite'>
        {zh ? (
          <>
            一轮后的平均值为 {mean.toFixed(4)}。如果每轮都采用相同设置，不动点为{' '}
            {fixed.toFixed(4)}。
          </>
        ) : (
          <>
            After one round the average is {mean.toFixed(4)}. Keeping these
            settings for every round gives a fixed point of {fixed.toFixed(4)}.
          </>
        )}
      </p>
    </>
  )
}

function Consensus() {
  const zh = useChinese()
  const [rounds, setRounds] = useParameter('rounds', 4)
  const [rho, setRho] = useParameter('rho', 1)
  const path = consensus(25, rho)
  const current = path[rounds - 1]
  const y = (value: number) => 148 - 32 * value
  const x = (i: number) => 30 + i * 20
  const series = ['x1', 'x2', 'z'] as const
  const colors = ['var(--accent)', 'var(--red)', 'var(--ink)']
  return (
    <>
      <h3>
        {zh ? '两个节点多久能达成共识？' : 'How quickly do the workers agree?'}
      </h3>
      <div className='parameters'>
        <Slider
          label={zh ? '迭代轮数' : 'Round'}
          min={1}
          max={25}
          value={rounds}
          set={setRounds}
        />
        <Slider
          label={zh ? '惩罚参数 ρ' : 'Penalty ρ'}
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
        aria-label={
          zh
            ? '25 轮迭代中两个工作节点的取值与共识值，目标为 3。'
            : 'Worker values and consensus over 25 rounds. The target is 3.'
        }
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
            {
              (zh
                ? ['节点 1', '节点 2', '共识值']
                : ['Worker 1', 'Worker 2', 'Consensus'])[i]
            }{' '}
            <b>{current[key].toFixed(3)}</b>
          </span>
        ))}
      </div>
      <p aria-live='polite'>
        {zh ? (
          <>
            第 {rounds} 轮的原始残差为 {current.primal.toPrecision(3)}
            ，对偶残差为 {current.dual.toPrecision(3)}。
          </>
        ) : (
          <>
            At round {rounds}, the primal residual is{' '}
            {current.primal.toPrecision(3)} and the dual residual is{' '}
            {current.dual.toPrecision(3)}.
          </>
        )}
      </p>
    </>
  )
}

function Temperature() {
  const zh = useChinese()
  const [temperature, setTemperature] = useParameter('temperature', 1)
  const sample = relaxedSample(temperature)
  return (
    <>
      <h3>{zh ? '固定噪声，观察温度的影响' : 'Keep the noise fixed'}</h3>
      <Slider
        label={zh ? '温度 τ' : 'Temperature τ'}
        min={0.05}
        max={3}
        step={0.05}
        value={temperature}
        set={setTemperature}
      />
      <Bars
        values={sample.map((x, i) => [
          (zh ? '选项 ' : 'Choice ') + (i + 1),
          100 * x
        ])}
        max={100}
        suffix='%'
        digits={1}
      />
      <p aria-live='polite'>
        {zh ? (
          <>选项 1 仍然胜出。松弛后的权重为 {sample[0].toFixed(4)}。</>
        ) : (
          <>
            Choice 1 still wins. Its relaxed weight is {sample[0].toFixed(4)}.
          </>
        )}
      </p>
    </>
  )
}

export function Exercise({ slug }: { slug: string }) {
  const zh = useChinese()
  const values = React.useContext(Parameters)
  const [version, reset] = React.useReducer((n) => n + 1, 0)
  const Widget = {
    'efficient-llm-inference-episode-2': Cache,
    'fedavg-client-drift': Drift,
    'consensus-admm': Consensus,
    'gumbel-softmax': Temperature,
    'mha-mqa-gqa': HeadBudget,
    'moe-routing': Routing,
    'multi-agent-coordination': Verification
  }[slug]
  if (!Widget) return null
  return (
    <section
      id='example'
      className='exercise'
      aria-label={zh ? '交互算例' : 'Interactive example'}
    >
      <div className='exercise-label'>
        {zh ? '交互算例' : 'Worked example'}
        <button
          type='button'
          onClick={() => {
            values?.clear()
            reset()
          }}
        >
          {zh ? '重置' : 'Reset'}
        </button>
      </div>
      <Widget key={version} />
    </section>
  )
}

function HeadBudget() {
  const zh = useChinese()
  const [tokens, setTokens] = useParameter('tokens', 8192)
  const [heads, setHeads] = useParameter('heads', 8)
  const size = cacheMiB(tokens, heads)
  return (
    <>
      <h3>
        {zh
          ? '改变上下文长度与 KV 头数'
          : 'Change the context and KV head count'}
      </h3>
      <Slider
        label={zh ? '上下文 token 数' : 'Context length'}
        min={1024}
        max={32768}
        step={1024}
        value={tokens}
        set={setTokens}
      />
      <div className='choices'>
        <span>{zh ? 'GQA 的 KV 头数' : 'GQA heads'}</span>
        {[2, 4, 8, 16].map((h) => (
          <button
            type='button'
            key={h}
            aria-pressed={heads === h}
            onClick={() => setHeads(h)}
          >
            {h}
          </button>
        ))}
      </div>
      <Bars
        values={[
          ['MHA', cacheMiB(tokens, 32)],
          ['GQA', size],
          ['MQA', cacheMiB(tokens, 1)]
        ]}
        max={cacheMiB(tokens, 32)}
        suffix=' MiB'
        digits={0}
      />
      <p aria-live='polite'>
        {zh ? (
          <>
            每个 KV 头对应 {32 / heads} 个查询头。GQA 每个 token 占 {heads * 16}{' '}
            KiB，合计 {size} MiB，是 MHA 的 {(100 * heads) / 32}%。
          </>
        ) : (
          <>
            Each KV head serves {32 / heads} query heads. GQA uses {heads * 16}{' '}
            KiB per token and {size} MiB in total, {(100 * heads) / 32}% of the
            MHA payload.
          </>
        )}
      </p>
    </>
  )
}

function Routing() {
  const zh = useChinese()
  const [first, setFirst] = useParameter('first', 10)
  const [cap, setCap] = useParameter('cap', 6)
  const { loads, ratio, overflow } = expertLoads(first, cap)
  return (
    <>
      <h3>
        {zh ? '给 16 个 token 分配专家' : 'Route 16 tokens to four experts'}
      </h3>
      <div className='parameters'>
        <Slider
          label={zh ? '分给 A 的 token' : 'Tokens sent to A'}
          min={4}
          max={16}
          value={first}
          set={setFirst}
        />
        <Slider
          label={zh ? '每个专家的容量' : 'Capacity per expert'}
          min={4}
          max={12}
          value={cap}
          set={setCap}
        />
      </div>
      <div className='assignments'>
        {loads.map((load, i) => (
          <div key={i}>
            <b>{'ABCD'[i]}</b>
            <div>
              {Array.from({ length: 16 }, (_, j) => (
                <i
                  key={j}
                  className={j >= load ? '' : j >= cap ? 'excess' : 'used'}
                />
              ))}
            </div>
            <strong>{load}</strong>
          </div>
        ))}
      </div>
      <div className='route-key'>
        <span>{zh ? '容量内' : 'Within capacity'}</span>
        <span>{zh ? '超出容量' : 'Overflow'}</span>
      </div>
      <p aria-live='polite'>
        {zh ? (
          <>
            最忙的专家收到平均负载的 {ratio} 倍。超出容量的分配共 {overflow}{' '}
            次。其余 token 尽量均分给 B、C、D。
          </>
        ) : (
          <>
            Peak load is {ratio}× the mean. Assignments above capacity total{' '}
            {overflow}. The other tokens are split as evenly as possible across
            B, C and D.
          </>
        )}
      </p>
    </>
  )
}

function Verification() {
  const zh = useChinese()
  const [parallel, setParallel] = useParameter('parallel', true)
  const [timeout, setTimeoutCase] = useParameter('timeout', false)
  const [step, advance] = useParameter('step', 0)
  const { startA, startB, finish, total, verified } = checkTimeline(
    parallel,
    timeout
  )
  const trace = [
    [zh ? '已把问题拆成两次只读核对。' : 'Plan two read-only checks.', 1],
    [
      parallel
        ? zh
          ? '并行派发两项任务，计入 2 秒协调开销。'
          : 'Dispatch both checks with 2 s of coordination.'
        : zh
        ? '先查 A，再查 B。'
        : 'Start A and queue B.',
      startA
    ],
    [
      zh
        ? 'A 核实 GQA 首次提交于 2023 年 5 月 22 日。'
        : 'A verifies the GQA submission on May 22, 2023.',
      startA + 4
    ],
    [
      timeout
        ? zh
          ? 'B 超时。保留缺失标记。'
          : 'B times out. Keep the missing record unresolved.'
        : zh
        ? 'B 核实 PagedAttention 首次提交于 2023 年 9 月 12 日。'
        : 'B verifies the PagedAttention submission on September 12, 2023.',
      finish
    ],
    [
      timeout
        ? zh
          ? '仅核实了 GQA，无法比较先后。'
          : 'Only GQA was verified. The comparison stays open.'
        : zh
        ? '两次核对均成功，GQA 预印本提交得更早。'
        : 'Both records verified. The GQA preprint came first.',
      total
    ]
  ] as const
  const lanes: [string, number, number][] = [
    [zh ? '规划' : 'Plan', 0, 1],
    ...(parallel
      ? [[zh ? '协调' : 'Dispatch', 1, 2] as [string, number, number]]
      : []),
    ['A · GQA', startA, 4],
    ['B · KV', startB, 6],
    [zh ? '汇总' : 'Review', finish, 2]
  ]
  return (
    <>
      <h3>{zh ? '逐步跟踪引用核对任务' : 'Step through the citation check'}</h3>
      <div className='choices'>
        {[false, true].map((v) => (
          <button
            key={String(v)}
            type='button'
            aria-pressed={parallel === v}
            onClick={() => {
              setParallel(v)
              advance(0)
            }}
          >
            {v ? (zh ? '并行' : 'Parallel') : zh ? '串行' : 'Sequential'}
          </button>
        ))}
        <label>
          <input
            type='checkbox'
            checked={timeout}
            onChange={(e) => {
              setTimeoutCase(e.target.checked)
              advance(0)
            }}
          />
          {zh ? 'B 超时' : 'B times out'}
        </label>
      </div>
      <div className='bars timeline'>
        {lanes.map(([name, start, duration]) => (
          <div key={name}>
            <span>{name}</span>
            <div>
              <i
                style={{
                  marginLeft: (start / 13) * 100 + '%',
                  width: (duration / 13) * 100 + '%',
                  opacity: trace[step][1] >= start + duration ? 1 : 0.26
                }}
              />
            </div>
            <b>
              {start}–{start + duration} s
            </b>
          </div>
        ))}
      </div>
      <div className='trace-actions'>
        <button
          type='button'
          disabled={!step}
          onClick={() => advance(step - 1)}
        >
          {zh ? '上一步' : 'Back'}
        </button>
        <span>
          {step + 1} / {trace.length} · {trace[step][1]} s
        </span>
        <button
          type='button'
          onClick={() => advance((step + 1) % trace.length)}
        >
          {step === trace.length - 1
            ? zh
              ? '重跑'
              : 'Replay'
            : zh
            ? '下一步'
            : 'Next step'}
        </button>
      </div>
      <p aria-live='polite'>
        {trace[step][0]}{' '}
        {zh ? (
          <>
            模拟总耗时 {total} 秒，最终核实 {verified}/2 条。
          </>
        ) : (
          <>
            Simulated total of {total} s with {verified}/2 records verified.
          </>
        )}
      </p>
    </>
  )
}
