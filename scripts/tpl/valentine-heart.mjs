// 밸런타인 초콜릿 하트: 분홍 물방울 하트 무늬 바탕에 레이스 테두리, 가운데 큰 하트 카드(금테)에 제목이 들어가고 위에서 하트 장식이 흔들린다.
import { rng, svg, lin, rad, blur, savePng, saveJpg, sparkle4 } from './_lib.mjs'

const W = 1920
const H = 1080
const f1 = (n) => n.toFixed(1)
// 하트 카드: 가운데와 크기(안에 글자 상자를 둔다)
export const HEART = { cx: 610, cy: 540, s: 440 }
// 위에서 흔들리는 하트 장식: [가로 위치, 끈 길이, 크기, [진한색, 밝은색]]
export const PENDANTS = [
  [1120, 80, 54, ['#e23d6f', '#ff9db8']],
  [1260, 150, 66, ['#b0214a', '#f06a8d']],
  [1420, 60, 48, ['#ff7aa0', '#ffd1de']],
  [1600, 170, 60, ['#8c1c3d', '#d9577c']],
  [1760, 100, 52, ['#e23d6f', '#ff9db8']],
]

// 단위 하트(가로 -1..1, 세로 -0.86..0.9)를 (cx,cy) 중심, s 배로
const heartPath = (cx, cy, s) => {
  const p = (x, y) => `${f1(cx + x * s)} ${f1(cy + y * s)}`
  return `M${p(0, 0.9)} C${p(-1.2, 0.1)} ${p(-1.15, -0.8)} ${p(-0.5, -0.85)} C${p(-0.15, -0.87)} ${p(0, -0.6)} ${p(0, -0.45)} C${p(0, -0.6)} ${p(0.15, -0.87)} ${p(0.5, -0.85)} C${p(1.15, -0.8)} ${p(1.2, 0.1)} ${p(0, 0.9)} Z`
}
const miniHeart = (cx, cy, s, fill, op = 1) => `<path d="${heartPath(cx, cy, s)}" fill="${fill}" opacity="${op}"/>`

// 레이스 테두리: 가장자리를 따라 둥근 물결 모양 조각
function lace(w, h, step, rr, fill) {
  let s = ''
  for (let x = step / 2; x < w; x += step) s += `<circle cx="${x}" cy="0" r="${rr}" fill="${fill}"/><circle cx="${x}" cy="${h}" r="${rr}" fill="${fill}"/>`
  for (let y = step / 2; y < h; y += step) s += `<circle cx="0" cy="${y}" r="${rr}" fill="${fill}"/><circle cx="${w}" cy="${y}" r="${rr}" fill="${fill}"/>`
  return s
}

function ribbonBow(cx, cy, k) {
  const loop = (sg) => `<g transform="translate(${cx} ${cy}) scale(${sg * k} ${k})"><path d="M0 0 C-30 -100 -160 -130 -175 -60 C-185 -8 -100 36 0 0Z" fill="#e23d6f"/><path d="M-16 -6 C-44 -70 -125 -98 -146 -58 C-154 -30 -100 -4 -16 -6Z" fill="#b0214a"/><path d="M-30 -28 C-66 -80 -116 -92 -136 -72" fill="none" stroke="#ffb3c8" stroke-width="6" stroke-linecap="round" opacity="0.8"/></g>`
  const tail = (sg) => `<g transform="translate(${cx} ${cy}) scale(${sg * k * 0.8} ${k * 0.5})"><path d="M-6 8 C-50 56 -76 120 -118 186 L-72 172 L-48 204 C-42 138 -22 70 0 14Z" fill="#b0214a"/></g>`
  return `${tail(1)}${tail(-1)}${loop(1)}${loop(-1)}<circle cx="${cx}" cy="${cy + 5 * k}" r="${26 * k}" fill="#f2cf6a"/><circle cx="${cx - 8 * k}" cy="${cy - 2 * k}" r="${9 * k}" fill="#fff2c0" opacity="0.9"/>`
}

// 포장된 초콜릿(은박 + 리본)
function bonbon(cx, cy, r, c1, c2) {
  return `<g><ellipse cx="${cx}" cy="${cy + r * 0.95}" rx="${r * 0.95}" ry="${r * 0.22}" fill="#000" opacity="0.28"/>
    <path d="M${cx - r * 1.5} ${cy - r * 0.6} L${cx - r * 0.7} ${cy} L${cx - r * 1.5} ${cy + r * 0.6} Z" fill="${c1}"/><path d="M${cx + r * 1.5} ${cy - r * 0.6} L${cx + r * 0.7} ${cy} L${cx + r * 1.5} ${cy + r * 0.6} Z" fill="${c1}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bb${c1.slice(1)})"/>
    <ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.38}" rx="${r * 0.3}" ry="${r * 0.18}" fill="#fff" opacity="0.6" transform="rotate(-25 ${cx - r * 0.3} ${cy - r * 0.38})"/></g>`
}

export default async function build({ out, sharp }) {
  const r = rng(214)

  // ===== 바탕: 분홍 그라데이션 + 물방울 하트 무늬 =====
  let dots = ''
  const step = 120
  for (let j = 0; j * step < H + step; j++) for (let i = 0; i * step < W + step; i++) {
    const ox = (j % 2) * (step / 2)
    const x = i * step + ox + (r() - 0.5) * 10
    const y = j * step + (r() - 0.5) * 10
    dots += miniHeart(x, y, 15 + r() * 6, (i + j) % 3 === 0 ? '#ffffff' : '#ff9db8', (i + j) % 3 === 0 ? 0.2 : 0.3)
  }
  const { cx, cy, s } = HEART
  const hp = heartPath(cx, cy, s)
  const hpIn = heartPath(cx, cy, s * 0.9)
  const hpIn2 = heartPath(cx, cy, s * 0.84)
  // 하트 카드 안쪽 점선 + 작은 하트 테
  let ring = ''
  for (let k = 0; k < 22; k++) {
    const t = (k / 22) * Math.PI * 2
    const px = cx + Math.cos(t) * s * 0.0
    void px
  }
  let cardDots = ''
  for (let i = 0; i < 140; i++) cardDots += `<circle cx="${f1(cx - s + r() * 2 * s)}" cy="${f1(cy - s * 0.86 + r() * s * 1.76)}" r="${(0.8 + r() * 1.2).toFixed(1)}" fill="#e7b6a0" opacity="${(0.12 + r() * 0.18).toFixed(2)}"/>`

  const bg = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#pinkbg)"/>
    ${dots}
    <rect width="${W}" height="${H}" fill="url(#vig)"/>
    <g filter="url(#lsh)">${lace(W, H, 44, 26, '#fff4f1')}</g>
    <rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="20" fill="none" stroke="#f2cf6a" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.95"/>
    <g filter="url(#csh)"><path d="${hp}" fill="#fff6ee"/></g>
    <path d="${hp}" fill="url(#cardfill)"/>
    ${cardDots}
    <path d="${hp}" fill="none" stroke="#f2cf6a" stroke-width="12" stroke-linejoin="round"/>
    <path d="${hp}" fill="none" stroke="#fff0b8" stroke-width="3" stroke-linejoin="round" opacity="0.8" transform="translate(-2 -2)"/>
    <path d="${hpIn}" fill="none" stroke="#e23d6f" stroke-width="4" stroke-dasharray="14 10" stroke-linecap="round"/>
    <path d="${hpIn2}" fill="none" stroke="#f6a9bd" stroke-width="2.5"/>
    <g filter="url(#bsh)">${ribbonBow(cx, cy - s * 0.84, 0.95)}</g>
    ${bonbon(1180, 930, 48, '#e23d6f', '#ff9db8')}${bonbon(1290, 960, 40, '#7a3a22', '#c98a63')}${bonbon(1400, 925, 46, '#f2cf6a', '#fff0b8')}
    ${bonbon(120, 960, 46, '#7a3a22', '#c98a63')}${bonbon(226, 985, 38, '#e23d6f', '#ff9db8')}
  `,
  lin('pinkbg', [[0, '#ffbfd0'], [0.55, '#ff8fb0'], [1, '#e8578a']], 0, 0, 0.4, 1) +
    rad('vig', [[0.55, '#000000', 0], [1, '#5a0b2c', 0.38]]) +
    lin('cardfill', [[0, '#ffffff', 0.55], [1, '#f6d9c8', 0.3]], 0, 0, 1, 1) +
    ['e23d6f', '7a3a22', 'f2cf6a'].map((c) => rad(`bb${c}`, [[0, c === '7a3a22' ? '#c98a63' : c === 'e23d6f' ? '#ff9db8' : '#fff0b8'], [0.6, `#${c}`], [1, `#${c}`]], 0.38, 0.32, 0.8)).join('') +
    `<filter id="lsh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#7a1a3c" flood-opacity="0.35"/></filter>` +
    `<filter id="csh" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#5a0b2c" flood-opacity="0.55"/></filter>` +
    `<filter id="bsh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#5a0b2c" flood-opacity="0.45"/></filter>`)
  await saveJpg(sharp, bg, `${out}/bg.jpg`, 92)

  // ===== 흔들리는 하트 장식 =====
  for (let i = 0; i < PENDANTS.length; i++) {
    const [, len, size, [c1, c2]] = PENDANTS[i]
    const w = size * 2 + 40
    const h = len + size * 2 + 30
    const x = w / 2
    const hy = len + size * 0.95 + 14
    const body = `<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#f2cf6a" stroke-width="4"/><circle cx="${x}" cy="${len + 2}" r="8" fill="#f2cf6a"/>
      <path d="${heartPath(x, hy, size)}" fill="url(#h${i})"/>
      <path d="${heartPath(x, hy, size * 0.78)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" opacity="0.55"/>
      <ellipse cx="${x - size * 0.48}" cy="${hy - size * 0.45}" rx="${size * 0.16}" ry="${size * 0.26}" fill="#fff" opacity="0.6" transform="rotate(35 ${x - size * 0.48} ${hy - size * 0.45})"/>`
    await savePng(sharp, svg(w, h, `<g filter="url(#s)">${body}</g>`, rad(`h${i}`, [[0, c2], [0.6, c1], [1, c1]], 0.35, 0.3, 0.9) + `<filter id="s" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#5a0b2c" flood-opacity="0.4"/></filter>`), `${out}/pendant-${i + 1}.png`)
  }

  // ===== 반짝이(두 벌) =====
  for (const set of [0, 1]) {
    const rr = rng(70 + set)
    let g = ''
    for (let i = 0; i < 34; i++) g += sparkle4(Math.round(70 + rr() * (W - 140)), Math.round(70 + rr() * (H - 140)), 12 + rr() * 22, rr() < 0.5 ? '#fff4c4' : '#ffffff', 0.9)
    await savePng(sharp, svg(W, H, g), `${out}/sparkles-${set ? 'b' : 'a'}.png`)
  }
}
