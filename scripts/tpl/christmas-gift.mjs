// 크리스마스 선물 포장: 짙은 초록 포장지와 금빛 리본 테두리, 붉은 리본 매듭, 선물 꼬리표에 제목이 들어가고 위에서 장식 공이 흔들린다.
import { rng, svg, lin, rad, blur, savePng, saveJpg, sparkle4 } from './_lib.mjs'

const W = 1920
const H = 1080
const BAND = 64 // 금빛 리본 테두리 두께
const f1 = (n) => n.toFixed(1)

// 꼬리표(선물 이름표) 위치와 구멍
export const TAG = { x: 250, y: 290, w: 860, h: 430, cut: 70 }
const HOLE = { x: TAG.x + 34, y: TAG.y + 34 }
const BOWS = [{ x: 205, y: 120, s: 1.0 }, { x: 1000, y: 950, s: 0.8 }]
// 위에서 흔들리는 장식 공: [가로 위치, 끈 길이, 색]
export const BAUBLES = [
  [480, 60, ['#c4262e', '#ff7b7f']], [700, 40, ['#f2cf6a', '#fff4c4']], [930, 30, ['#2e8a5c', '#7be0ab']],
  [1480, 170, ['#3a6fd8', '#9ec0ff']], [1680, 100, ['#d9d9e8', '#ffffff']],
]

function snowflake(x, y, r, color, w) {
  let s = ''
  for (let k = 0; k < 3; k++) s += `<line x1="${x}" y1="${y - r}" x2="${x}" y2="${y + r}" transform="rotate(${k * 60} ${x} ${y})" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`
  for (let k = 0; k < 6; k++) s += `<path d="M${x - r * 0.28} ${y - r * 0.68} L${x} ${y - r * 0.45} L${x + r * 0.28} ${y - r * 0.68}" transform="rotate(${k * 60} ${x} ${y})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  return s
}

function bow(cx, cy, k) {
  const loop = (sign) => `<g transform="translate(${cx} ${cy}) scale(${sign * k} ${k})">
    <path d="M0 0 C-30 -110 -170 -150 -190 -70 C-205 -10 -110 40 0 0 Z" fill="#c4262e"/>
    <path d="M-20 -8 C-50 -80 -140 -118 -160 -70 C-170 -36 -110 -4 -20 -8 Z" fill="#a51d25"/>
    <path d="M-30 -30 C-70 -92 -128 -108 -150 -84" fill="none" stroke="#ff8a90" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
  </g>`
  const tail = (sign) => `<g transform="translate(${cx} ${cy}) scale(${sign * k} ${k})"><path d="M-6 8 C-60 60 -90 130 -140 205 L-86 188 L-58 222 C-50 150 -26 78 0 16 Z" fill="#a51d25"/><path d="M-6 8 C-48 56 -66 100 -92 150" fill="none" stroke="#e8555d" stroke-width="5" opacity="0.7"/></g>`
  return `${tail(1)}${tail(-1)}${loop(1)}${loop(-1)}<circle cx="${cx}" cy="${cy + 6 * k}" r="${30 * k}" fill="#e0b13e"/><circle cx="${cx - 9 * k}" cy="${cy - 3 * k}" r="${10 * k}" fill="#fff0b8" opacity="0.9"/>`
}

function holly(x, y, rot, k, r) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">`
  for (const [a, c] of [[-70, '#1f7a46'], [-20, '#2e9a58'], [30, '#1f7a46'], [80, '#2e9a58']]) s += `<path transform="rotate(${a})" d="M0 0 C30 -20 70 -20 100 0 C85 6 80 14 70 20 C62 12 52 12 44 24 C34 12 20 10 0 0 Z" fill="${c}" stroke="#0e4a2a" stroke-width="2"/>`
  for (const [dx, dy] of [[-10, 8], [10, 8], [0, -8]]) s += `<circle cx="${dx}" cy="${dy}" r="11" fill="#c4262e"/><circle cx="${dx - 3}" cy="${dy - 3.5}" r="3.2" fill="#ff9a9e"/>`
  return s + '</g>'
}

function cane(x, y, rot, k) {
  const body = 'M0 0 V-170 A46 46 0 0 1 92 -170'
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" stroke-linecap="butt" fill="none">
    <path d="${body}" stroke="#7a1017" stroke-width="30" opacity="0.5" transform="translate(5 6)"/>
    <path d="${body}" stroke="#ffffff" stroke-width="28"/>
    <path d="${body}" stroke="#d3303a" stroke-width="28" stroke-dasharray="20 26"/>
    <path d="${body}" stroke="#ffffff" stroke-width="5" opacity="0.35" transform="translate(-8 0)"/>
  </g>`
}

export default async function build({ out, sharp }) {
  const r = rng(1225)

  // ===== 포장지 무늬 =====
  let motif = ''
  const step = 130
  for (let j = 0; j * step < H + step; j++) for (let i = 0; i * step < W + step; i++) {
    const ox = (j % 2) * (step / 2)
    const x = i * step + ox + (r() - 0.5) * 16
    const y = j * step + (r() - 0.5) * 16
    const t = (i + j) % 3
    if (t === 0) motif += snowflake(x, y, 24, '#2a8a68', 3.2)
    else if (t === 1) motif += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(5 + r() * 3).toFixed(1)}" fill="#e0b13e" opacity="0.45"/>`
    else motif += `<path d="M${x} ${y - 16} L${x + 5} ${y - 5} L${x + 16} ${y} L${x + 5} ${y + 5} L${x} ${y + 16} L${x - 5} ${y + 5} L${x - 16} ${y} L${x - 5} ${y - 5} Z" fill="#9bd8b8" opacity="0.4"/>`
  }

  // ===== 금빛 리본 테두리 =====
  const band = (x, y, w, h, horizontal) => {
    const id = horizontal ? 'gh' : 'gv'
    const stripe = horizontal ? `<rect x="${x}" y="${y + h / 2 - 7}" width="${w}" height="14" fill="#c4262e"/><rect x="${x}" y="${y + h / 2 - 7}" width="${w}" height="3" fill="#ff8a90" opacity="0.7"/>` : `<rect x="${x + w / 2 - 7}" y="${y}" width="14" height="${h}" fill="#c4262e"/><rect x="${x + w / 2 - 7}" y="${y}" width="3" height="${h}" fill="#ff8a90" opacity="0.7"/>`
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>${stripe}`
  }
  const frame = band(0, 0, W, BAND, true) + band(0, H - BAND, W, BAND, true) + band(0, 0, BAND, H, false) + band(W - BAND, 0, BAND, H, false)

  // ===== 꼬리표 =====
  const { x: tx, y: ty, w: tw, h: th, cut } = TAG
  const tagPath = `M${tx + cut} ${ty} H${tx + tw - 26} Q${tx + tw} ${ty} ${tx + tw} ${ty + 26} V${ty + th - 26} Q${tx + tw} ${ty + th} ${tx + tw - 26} ${ty + th} H${tx + 26} Q${tx} ${ty + th} ${tx} ${ty + th - 26} V${ty + cut} Z`
  const inset = 16
  const tagIn = `M${tx + cut + 6} ${ty + inset} H${tx + tw - 30} Q${tx + tw - inset} ${ty + inset} ${tx + tw - inset} ${ty + 32} V${ty + th - 32} Q${tx + tw - inset} ${ty + th - inset} ${tx + tw - 30} ${ty + th - inset} H${tx + 32} Q${tx + inset} ${ty + th - inset} ${tx + inset} ${ty + th - 32} V${ty + cut + 6} Z`
  let paperDots = ''
  for (let i = 0; i < 160; i++) paperDots += `<circle cx="${f1(tx + r() * tw)}" cy="${f1(ty + r() * th)}" r="${(0.8 + r() * 1.2).toFixed(1)}" fill="#c9b48a" opacity="${(0.15 + r() * 0.25).toFixed(2)}"/>`
  // 꼬리표 끈(붉은 줄과 흰 줄을 꼬은 모양)
  const sx = BOWS[0].x
  const sy = BOWS[0].y
  const twine = `M${HOLE.x} ${HOLE.y} C${HOLE.x - 80} ${HOLE.y - 40} ${sx + 60} ${sy + 120} ${sx} ${sy + 10}`
  const tag = `
    <g filter="url(#tsh)">
      <path d="${tagPath}" fill="#fff4dc"/>
    </g>
    <path d="${tagPath}" fill="url(#paper)"/>
    ${paperDots}
    <path d="${tagIn}" fill="none" stroke="#c4262e" stroke-width="4" stroke-dasharray="16 11" stroke-linecap="round"/>
    <path d="${twine}" fill="none" stroke="#c4262e" stroke-width="9" stroke-linecap="round"/>
    <path d="${twine}" fill="none" stroke="#fff4dc" stroke-width="9" stroke-dasharray="7 14" stroke-linecap="round"/>
    <circle cx="${HOLE.x}" cy="${HOLE.y}" r="21" fill="#e0b13e"/><circle cx="${HOLE.x}" cy="${HOLE.y}" r="12" fill="#2a1a10"/><circle cx="${HOLE.x}" cy="${HOLE.y}" r="21" fill="none" stroke="#fff0b8" stroke-width="3" opacity="0.8"/>`

  const bg = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#paperbg)"/>
    ${motif}
    <rect width="${W}" height="${H}" fill="url(#vig)"/>
    <g filter="url(#fsh)">${frame}</g>
    ${tag}
    ${BOWS.map((b) => `<g filter="url(#bsh)">${bow(b.x, b.y, b.s)}</g>`).join('')}
    ${holly(330, 150, 20, 0.8, r)}${holly(150, 280, -70, 0.8, r)}${holly(1540, 880, 200, 0.85, r)}
    ${cane(120, 1010, -12, 1)}${cane(250, 1010, 14, 0.9)}
  `,
  lin('paperbg', [[0, '#0f5038'], [1, '#07301f']], 0, 0, 1, 1) +
    rad('vig', [[0.5, '#000000', 0], [1, '#000000', 0.5]]) +
    lin('gh', [[0, '#fbe49a'], [0.35, '#e0b13e'], [0.7, '#c99524'], [1, '#f0cd6a']]) +
    lin('gv', [[0, '#fbe49a'], [0.35, '#e0b13e'], [0.7, '#c99524'], [1, '#f0cd6a']], 0, 0, 1, 0) +
    lin('paper', [[0, '#ffffff', 0.5], [1, '#d8c39a', 0.25]], 0, 0, 1, 1) +
    `<filter id="fsh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000" flood-opacity="0.5"/></filter>` +
    `<filter id="tsh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity="0.55"/></filter>` +
    `<filter id="bsh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity="0.45"/></filter>`)
  await saveJpg(sharp, bg, `${out}/bg.jpg`, 92)

  // ===== 흔들리는 장식 공(끈이 위 리본에 걸려 있음) =====
  for (let i = 0; i < BAUBLES.length; i++) {
    const [, len, [c1, c2]] = BAUBLES[i]
    const w = 170
    const h = len + 190
    const cx = w / 2
    const by = len + 38 + 66
    const ball = `
      <line x1="${cx}" y1="0" x2="${cx}" y2="${len + 12}" stroke="#e0b13e" stroke-width="4"/>
      <rect x="${cx - 14}" y="${len + 10}" width="28" height="28" rx="6" fill="#e0b13e"/><rect x="${cx - 14}" y="${len + 10}" width="10" height="28" rx="4" fill="#fff0b8" opacity="0.7"/>
      <circle cx="${cx}" cy="${by}" r="66" fill="url(#b${i})"/>
      <path d="M${cx - 62} ${by - 8} Q${cx} ${by + 22} ${cx + 62} ${by - 8}" fill="none" stroke="#fff" stroke-width="7" opacity="0.5"/>
      <path d="M${cx - 56} ${by + 22} Q${cx} ${by + 50} ${cx + 56} ${by + 22}" fill="none" stroke="#fff" stroke-width="5" opacity="0.4"/>
      <ellipse cx="${cx - 24}" cy="${by - 30}" rx="14" ry="22" fill="#fff" opacity="0.65" transform="rotate(25 ${cx - 24} ${by - 30})"/>`
    await savePng(sharp, svg(w, h, `<g filter="url(#s)">${ball}</g>`, rad(`b${i}`, [[0, c2], [0.55, c1], [1, c1]], 0.38, 0.32, 0.8) + `<filter id="s" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity="0.4"/></filter>`), `${out}/bauble-${i + 1}.png`)
  }

  // ===== 반짝이(두 벌, 번갈아) =====
  for (const set of [0, 1]) {
    const rr = rng(40 + set)
    let g = ''
    for (let i = 0; i < 36; i++) {
      const x = BAND + 20 + rr() * (W - BAND * 2 - 40)
      const y = BAND + 20 + rr() * (H - BAND * 2 - 40)
      g += sparkle4(Math.round(x), Math.round(y), 12 + rr() * 22, rr() < 0.5 ? '#fff4c4' : '#ffffff', 0.9)
    }
    await savePng(sharp, svg(W, H, g), `${out}/sparkles-${set ? 'b' : 'a'}.png`)
  }
}
