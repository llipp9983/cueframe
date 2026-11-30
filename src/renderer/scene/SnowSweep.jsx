import { useMemo } from 'react'
import { SNOW } from '../../core/transitions.js'

// 눈보라 전환 덮개: 하얀 눈보라 덩어리(두 겹)가 왼쪽에서 몰아쳐 화면을 덮고, 장면이 바뀐 뒤 오른쪽으로 빠져나간다.
// 덩어리 가장자리는 부드럽게 흐려지고, 안에서는 눈송이가 계속 떨어진다.
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function Flakes({ seed, n, rMin, rMax, dur, color = '#ffffff' }) {
  const flakes = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100, r: rMin + r() * (rMax - rMin), o: 0.5 + r() * 0.5 }))
  }, [seed, n, rMin, rMax])
  // 위아래로 두 장을 이어 붙여 끊김 없이 떨어지게 한다
  return (
    <svg viewBox="0 0 100 200" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '200%', animation: `cf-sn-fall ${dur}ms linear infinite`, willChange: 'transform' }} aria-hidden="true">
      {[0, 100].map((dy) => flakes.map((f, i) => <ellipse key={`${dy}-${i}`} cx={f.x} cy={f.y + dy} rx={f.r * 0.56} ry={f.r} fill={color} opacity={f.o} />))}
    </svg>
  )
}

/** 바람에 날리는 느낌의 옅은 푸른 줄기(가로로 흐른다) */
function Streaks() {
  const lines = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 22 }, () => ({ x: r() * 100, y: r() * 100, w: 8 + r() * 22, o: 0.18 + r() * 0.25 }))
  }, [])
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
      {lines.map((l, i) => <ellipse key={i} cx={l.x} cy={l.y} rx={l.w} ry={0.28} fill="#a9cdf0" opacity={l.o} transform={`rotate(-8 ${l.x} ${l.y})`} />)}
    </svg>
  )
}

export default function SnowSweep({ phase }) {
  const inn = phase === 'in'
  const ms = inn ? SNOW.rise : SNOW.fall
  const ease = inn ? 'cubic-bezier(.2,.65,.3,1)' : 'cubic-bezier(.55,0,.6,1)'
  const name = inn ? 'cf-sn-in' : 'cf-sn-out'
  // 들어올 때는 옅은 안개 덩어리가 먼저, 눈보라 본체가 조금 뒤에 / 빠질 때는 본체가 먼저 빠지고 안개가 따라간다
  const layers = [
    { bg: 'linear-gradient(90deg, rgba(214,232,250,0) 0%, rgba(214,232,250,0.95) 24%, rgba(214,232,250,0.95) 76%, rgba(214,232,250,0) 100%)', delay: inn ? 0 : SNOW.lag, flakes: <Flakes seed={11} n={46} rMin={1} rMax={2.4} dur={4200} color="#ffffff" /> },
    { bg: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, #eaf3fd 22%, #f7fbff 50%, #eaf3fd 78%, rgba(255,255,255,0) 100%)', delay: inn ? SNOW.lag : 0, flakes: <><Streaks /><Flakes seed={29} n={70} rMin={0.8} rMax={2} dur={2600} color="#a9cdf0" /></> },
  ]
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none', overflow: 'hidden' }}>
      {layers.map((L, i) => (
        <div key={i} style={{ position: 'absolute', left: '-45%', top: 0, width: '190%', height: '100%', background: L.bg, animation: `${name} ${ms}ms ${ease} ${L.delay}ms both`, willChange: 'transform', overflow: 'hidden' }}>
          {L.flakes}
        </div>
      ))}
    </div>
  )
}
