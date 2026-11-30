import { useId, useMemo } from 'react'
import { WAVE } from '../../core/transitions.js'

// 파도 전환 덮개(위에서 내려다본 해변 파도 느낌).
//  - 청록색 물이 아래에서 밀려 올라와 화면을 덮고, 장면이 바뀐 뒤 다시 아래로 빠진다.
//  - 물 위에는 돌 모양 빛 무늬(물속 일렁임)가 두 겹으로 천천히 흐르고, 흰 물거품 가장자리에는 기포가 있다.
//  - 물거품 앞에는 젖은 모래 빛 띠가, 뒤에는 얕은 물 띠가 있고, 본 파도 뒤를 한 줄 더 따라오는 거품 선이 있다.
// 모든 길이는 1920×1080 화면 기준 px 이고, 그림(svg)은 화면 가로의 200%라 옆으로 반(1920px)만 옮기면 이어 붙는다.

const PERIOD = 1920
const FRONT_H = 200 // 앞머리(젖은 모래·거품·얕은 물) 그림 높이(px)
const TRAIL_H = 110 // 따라오는 거품 선 높이(px)
const H_REF = 1080
const pct = (px) => (px / H_REF) * 100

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

// 가로 1920px 안에 정수 번 반복되는 울퉁불퉁한 선(사인 여러 개를 겹침)
const HARM = [[1, 16, 0.3], [2, 12, 1.9], [3, 9, 4.1], [5, 6, 2.2], [8, 3.5, 5.0], [13, 2, 0.7]]
const wob = (x, shift = 0) => HARM.reduce((s, [f, a, p]) => s + a * Math.sin((2 * Math.PI * f * x) / PERIOD + p + shift), 0)
const thick = (x, base, shift = 0) => Math.max(8, base + 0.5 * base * Math.sin((4 * Math.PI * x) / PERIOD + 0.8 + shift) + 0.28 * base * Math.sin((14 * Math.PI * x) / PERIOD + 2.1) + 0.2 * base * Math.sin((34 * Math.PI * x) / PERIOD + shift))

function ribbon(top, bottom, step = 16) {
  const xs = []
  for (let x = 0; x <= PERIOD * 2; x += step) xs.push(x)
  const up = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${top(x).toFixed(1)}`).join(' ')
  const down = [...xs].reverse().map((x) => `L${x},${bottom(x).toFixed(1)}`).join(' ')
  return `${up} ${down} Z`
}

/** 돌 모양 빛 무늬 한 장(이어 붙는 그림). 한 번만 만들어 모두가 쓴다 */
let causticUrl = null
function caustics() {
  if (causticUrl) return causticUrl
  const S = 320
  const g = 5
  const rand = rng(77)
  const sites = []
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) sites.push([((i + 0.15 + rand() * 0.7) / g) * S, ((j + 0.15 + rand() * 0.7) / g) * S, Math.floor(rand() * 3)])
  const c = document.createElement('canvas')
  c.width = c.height = S
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(S, S)
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let d1 = 1e9
      let d2 = 1e9
      let id = 0
      for (const [sx, sy, k] of sites) {
        for (let oy = -S; oy <= S; oy += S) {
          for (let ox = -S; ox <= S; ox += S) {
            const dx = x - (sx + ox)
            const dy = y - (sy + oy)
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d < d1) { d2 = d1; d1 = d; id = k } else if (d < d2) d2 = d
          }
        }
      }
      const e = d2 - d1
      const line = Math.max(0, 1 - e / 11) // 칸 사이 가장자리일수록 밝다
      const o = (y * S + x) * 4
      img.data[o] = 205
      img.data[o + 1] = 255
      img.data[o + 2] = 248
      img.data[o + 3] = Math.round(255 * (line * line * 0.62 + (id === 1 ? 0.05 : id === 2 ? 0.02 : 0)))
    }
  }
  ctx.putImageData(img, 0, 0)
  causticUrl = c.toDataURL('image/png')
  return causticUrl
}

function Caustics({ id, size, dx, dy, dur, opacity }) {
  const url = caustics()
  return (
    <svg viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity }} aria-hidden="true">
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={size} height={size}>
          <image href={url} width={size} height={size} />
          <animateTransform attributeName="patternTransform" type="translate" from="0 0" to={`${dx} ${dy}`} dur={`${dur}s`} repeatCount="indefinite" />
        </pattern>
      </defs>
      <rect width="1920" height="1080" fill={`url(#${id})`} />
    </svg>
  )
}

export default function WaveSweep({ phase }) {
  const uid = useId().replace(/:/g, '')
  const art = useMemo(() => {
    const r = rng(2024)
    const e1 = (x) => 78 + wob(x)
    const e2 = (x) => e1(x) + thick(x, 36)
    const front = {
      wet: ribbon((x) => e1(x) - 44 - 6 * Math.sin((6 * Math.PI * x) / PERIOD), (x) => e1(x) + 6),
      foam: ribbon(e1, e2),
      shallow: ribbon(e2, (x) => e2(x) + 34),
      water: ribbon((x) => e2(x) + 30, () => FRONT_H + 2),
      holes: [],
      spray: [],
    }
    // 거품 속 기포(청록 구멍)와 물속 하얀 물방울. 가로로 1920px마다 같은 모양이 반복된다
    for (let i = 0; i < 80; i++) {
      const x = r() * PERIOD
      const y = e1(x) + 4 + r() * thick(x, 36) * 0.8
      const rad = 2.5 + r() * 6.5
      for (const k of [0, PERIOD]) front.holes.push({ x: x + k, y, r: rad, tan: r() < 0.3 })
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * PERIOD
      const y = e2(x) + 14 + r() * 68
      const rad = 2.5 + r() * 6.5
      for (const k of [0, PERIOD]) front.spray.push({ x: x + k, y, r: rad, o: 0.45 + r() * 0.5 })
    }
    // 본 파도 뒤를 따라오는 얇은 거품 선
    const t1 = (x) => 38 + wob(x + 400, 1.3) * 0.8
    const t2 = (x) => t1(x) + thick(x, 11, 0.9)
    const trail = { foam: ribbon(t1, t2), holes: [] }
    for (let i = 0; i < 26; i++) {
      const x = r() * PERIOD
      const y = t1(x) + 2 + r() * thick(x, 11, 0.9) * 0.7
      for (const k of [0, PERIOD]) trail.holes.push({ x: x + k, y, r: 1.8 + r() * 3.6 })
    }
    const body = []
    for (let i = 0; i < 46; i++) body.push({ x: r() * 1920, y: r() * 1080 * 0.55, r: 2.5 + r() * 6, o: 0.25 + r() * 0.45 })
    return { front, trail, body }
  }, [])

  const inn = phase === 'in'
  const ms = inn ? WAVE.rise : WAVE.fall
  const ease = inn ? 'cubic-bezier(.2,.7,.25,1)' : 'cubic-bezier(.5,0,.55,1)'
  const name = inn ? 'cf-wv-in' : 'cf-wv-out'
  // 들어올 때는 본 파도가 먼저, 거품 선이 조금 늦게 따라오고 / 빠질 때는 거품 선이 먼저 물러나고 본 파도가 뒤따른다
  const delayMain = inn ? 0 : WAVE.lag
  const delayTrail = inn ? WAVE.lag : 0
  const frontTop = `${-pct(FRONT_H)}%`
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* 물 몸통: 앞머리에 가까울수록 밝고 얕은 물빛, 아래로 갈수록 깊은 청록 */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #58d2d6 0%, #2db5d0 22%, #1b97c2 60%, #0f7aa8 100%)', animation: `${name} ${ms}ms ${ease} ${delayMain}ms both`, willChange: 'transform' }}>
        <Caustics id={`${uid}a`} size={820} dx={820} dy={410} dur={26} opacity={0.55} />
        <Caustics id={`${uid}b`} size={520} dx={-520} dy={260} dur={19} opacity={0.4} />
        <svg viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
          {art.body.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#e9fffb" opacity={d.o} />)}
        </svg>
        {/* 앞머리: 젖은 모래 빛 띠 → 하얀 물거품(기포) → 얕은 물 */}
        <div style={{ position: 'absolute', left: 0, top: frontTop, width: '100%', height: `calc(${pct(FRONT_H)}% + 16px)`, overflow: 'hidden', animation: 'cf-wv-bob 2.1s ease-in-out infinite' }}>
          <svg viewBox={`0 0 ${PERIOD * 2} ${FRONT_H}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, width: '200%', height: '100%', animation: 'cf-wv-drift 13000ms linear infinite', willChange: 'transform' }} aria-hidden="true">
            <defs>
              <filter id={`${uid}s`} x="-2%" y="-30%" width="104%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
              <filter id={`${uid}f`} x="-2%" y="-30%" width="104%" height="160%"><feGaussianBlur stdDeviation="1.2" /></filter>
            </defs>
            <path d={art.front.wet} fill="#e6d29a" opacity="0.6" filter={`url(#${uid}s)`} />
            <path d={art.front.shallow} fill="#9bece0" opacity="0.8" filter={`url(#${uid}s)`} />
            <path d={art.front.water} fill="#58d2d6" />
            {art.front.spray.map((d, i) => <circle key={`s${i}`} cx={d.x} cy={d.y} r={d.r} fill="#f1fffc" opacity={d.o} />)}
            <path d={art.front.foam} fill="#f7fdfc" filter={`url(#${uid}f)`} />
            {art.front.holes.map((d, i) => <circle key={`h${i}`} cx={d.x} cy={d.y} r={d.r} fill={d.tan ? '#e6d8a4' : '#8fdccf'} opacity="0.85" />)}
          </svg>
        </div>
      </div>
      {/* 본 파도 뒤를 따라오는 얇은 거품 선 */}
      <div style={{ position: 'absolute', inset: 0, animation: `${name} ${ms}ms ${ease} ${delayTrail}ms both`, willChange: 'transform' }}>
        <div style={{ position: 'absolute', left: 0, top: `${-pct(TRAIL_H)}%`, width: '100%', height: `${pct(TRAIL_H)}%`, overflow: 'hidden' }}>
          <svg viewBox={`0 0 ${PERIOD * 2} ${TRAIL_H}`} preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, width: '200%', height: '100%', animation: 'cf-wv-drift 9000ms linear infinite reverse', willChange: 'transform' }} aria-hidden="true">
            <path d={art.trail.foam} fill="#f2fcfb" opacity="0.92" />
            {art.trail.holes.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#8fdccf" opacity="0.8" />)}
          </svg>
        </div>
      </div>
    </div>
  )
}
