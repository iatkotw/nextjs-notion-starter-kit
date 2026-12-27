// Four small diagrams, drawn in a shared coordinate space and palette.
function Cache() {
  return (
    <>
      <path
        d='M5 80l112-47 111 47M29 94l91-39 92 39M39 44l90 39 102-44M32 58l97 42 90-39'
        opacity='.28'
        strokeDasharray='3 4'
      />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(0 ' + (50 - 21 * i) + ')'}>
          <path d='M58 30l68-28 68 28v6l-68 29-68-29Z' fill='var(--tone2)' />
          <path d='M126 58v7M58 30l68 28 68-28-68-28Z' fill='var(--tone0)' />
          <g transform='matrix(1,.414,-1,.414,126,6)' strokeWidth='1.25'>
            {Array.from({ length: 16 }, (_, j) => (
              <rect
                key={j}
                x={(j % 4) * 15}
                y={Math.floor(j / 4) * 15}
                width='13'
                height='13'
                rx='1.2'
                fill={
                  j === 6 && i === 2
                    ? '#e8895c'
                    : i === 2 && [0, 1, 4, 5, 8].includes(j)
                    ? 'var(--tone)'
                    : i === 2 && [12, 9, 2].includes(j)
                    ? 'var(--tone2)'
                    : 'var(--tone0)'
                }
              />
            ))}
          </g>
        </g>
      ))}
      <path
        d='M192 48l22-9h20M58 59l-19-8H18M192 78l20 8h12'
        strokeDasharray='3 3'
      />
      <g fill='var(--tone)'>
        <circle cx='234' cy='39' r='2' />
        <circle cx='18' cy='51' r='2' />
        <circle cx='224' cy='86' r='2' />
      </g>
    </>
  )
}
function Network() {
  const layout = [
    [42, [32, 62, 92]],
    [99, [17, 47, 77, 107]],
    [155, [17, 47, 77, 107]],
    [212, [32, 62, 92]]
  ] as const
  return (
    <>
      {layout.slice(1).map(([x, ys], i) => (
        <g key={x}>
          {layout[i][1].map((y) =>
            ys.map((oy) => (
              <line
                key={'' + y + '-' + oy}
                x1={layout[i][0]}
                y1={y}
                x2={x}
                y2={oy}
                opacity='.4'
                strokeWidth='.8'
              />
            ))
          )}
        </g>
      ))}
      <path
        d='M10 62h32l57-45 56 30 57 15h32M42 62l57 15 56-30M99 77l56 30 57-45'
        strokeWidth='2'
      />
      {layout.map(([x, ys], i) => (
        <g key={x}>
          {ys.map((y, j) => (
            <g key={y}>
              <circle cx={x} cy={y} r='8.4' fill='var(--tone0)' />
              <circle
                cx={x}
                cy={y}
                r='5.3'
                stroke='none'
                fill={
                  i === 2 && j === 1
                    ? '#e69257'
                    : [[1], [0, 2], [1, 3], [1]][i].includes(j)
                    ? 'var(--tone)'
                    : 'var(--tone2)'
                }
              />
            </g>
          ))}
        </g>
      ))}
      <g fill='var(--tone)'>
        <circle cx='10' cy='62' r='2' />
        <circle cx='244' cy='62' r='2' />
      </g>
    </>
  )
}
function Agents() {
  return (
    <>
      <path
        d='M17 62h59q11 0 11-11V36q0-9 10-9h45m-55 24v22q0 9 10 9h24M65 62h86q11 0 11-11V37q0-10-10-10h-18m28 24v23q0 8 8 8h59M109 82v16q0 10 10 10h56'
        opacity='.86'
        strokeWidth='1.6'
      />
      <path
        d='M22 30h21q11 0 11 11v19m76-34h56q8 0 8 9v20h34M20 93h26q8 0 8-9V62'
        strokeDasharray='3 4'
      />
      {[
        [54, 62],
        [126, 27],
        [126, 82],
        [193, 82]
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <rect
            x='-17'
            y='-13'
            width='34'
            height='26'
            rx='7'
            fill='var(--tone2)'
            opacity='.9'
          />
          <rect
            x='-19'
            y='-16'
            width='34'
            height='26'
            rx='7'
            fill={i ? 'var(--tone0)' : 'var(--tone)'}
          />
          <path
            d='M-8-6v6M3-6v6'
            stroke={i ? 'var(--tone)' : 'var(--tone0)'}
            strokeWidth='3'
          />
        </g>
      ))}
      <path d='M78 58l4 4-4 4M206 104l4 4-4 4' strokeWidth='1.6' />
      <g fill='var(--tone)'>
        <circle cx='22' cy='30' r='2' />
        <circle cx='20' cy='93' r='2' />
        <circle cx='228' cy='55' r='2' />
        <circle cx='175' cy='108' r='2' />
      </g>
      <circle cx='229' cy='82' r='4' fill='#e79264' />
    </>
  )
}
function Radar() {
  return (
    <>
      <g opacity='.5'>
        {[21, 36, 51].map((r) => (
          <circle
            cx='128'
            cy='62'
            r={r}
            key={r}
            strokeDasharray={r === 36 ? '2 3' : undefined}
          />
        ))}
        <path d='M128 4v116M49 62h159M88 22l80 80M168 22l-80 80' />
      </g>
      <path
        d='M128 62l6-50a51 51 0 0 1 43 36Z'
        fill='var(--tone2)'
        fillOpacity='.8'
        stroke='none'
      />
      <path d='M128 62l57-17' strokeWidth='1.9' />
      <path d='M4 63h30l7-12 9 27 10-34 9 19h18m82 0h23l6 10 10-31 9 32 7-11h23' />
      <g fill='var(--tone)'>
        <circle cx='128' cy='62' r='3.3' />
        <circle cx='104' cy='82' r='3' />
        <circle cx='95' cy='35' r='2' />
        <circle cx='155' cy='89' r='3' />
      </g>
      <circle cx='164' cy='33' r='5' fill='#e7844d' />
      <circle cx='164' cy='33' r='9' opacity='.6' />
    </>
  )
}
export function TopicDrawing({ slug }: { slug: string }) {
  const Drawing = {
    'kv-cache-management': Cache,
    'agent-infra': Agents,
    'ai-infra': Network,
    'industry-watch': Radar
  }[slug]
  return (
    <span className={'drawing ' + slug} aria-hidden='true'>
      <svg
        viewBox='0 0 252 124'
        width='252'
        height='124'
        fill='none'
        stroke='var(--tone)'
        strokeWidth='1.2'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        {Array.from({ length: 6 }, (_, r) => (
          <g key={r} strokeDasharray='.35 13.65' opacity='.24'>
            <path d={'M8 ' + (r * 19 + 14) + 'H246'} />
          </g>
        ))}
        <Drawing />
      </svg>
    </span>
  )
}
