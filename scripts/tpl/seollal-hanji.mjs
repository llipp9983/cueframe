// 설날 복주머니 한지: 한지 바탕에 색동 테두리, 매화 가지, 흔들리는 복주머니, 붉은 현판에 새해 인사가 들어간다. (캐릭터 없음)
import { rng, svg, lin, rad, savePng, saveJpg, sparkle4 } from './_lib.mjs'
import { f1, plumBranch, pouch, plaque, plaqueDefs, blossom } from './_ko.mjs'

const W = 1920
const H = 1080
export const PLAQUE = { x: 140, y: 340, w: 1040, h: 410 }
// 복주머니: [가로 위치, 끈 길이, 몸통색, 밝은색, 크기]
export const POUCHES = [
  [330, 40, '#d7283a', '#f26a76', 0.86], [600, 100, '#2a63c4', '#7aa8f2', 0.82], [880, 30, '#f3c63a', '#fff0a0', 0.84], [1130, 90, '#2f9a5a', '#8fe0b0', 0.8],
  [1520, 70, '#d7283a', '#f26a76', 0.82], [1740, 140, '#2a63c4', '#7aa8f2', 0.8],
]
export const POUCH_W = 220

export default async function build({ out, sharp }) {
  const r = rng(2027)

  // ===== 한지 바탕 =====
  let fibers = ''
  for (let i = 0; i < 700; i++) {
    const x = r() * W
    const y = r() * H
    const a = r() * Math.PI
    const l = 18 + r() * 60
    fibers += `<path d="M${f1(x)} ${f1(y)} q${f1(Math.cos(a) * l * 0.5 + (r() - 0.5) * 14)} ${f1(Math.sin(a) * l * 0.5 + (r() - 0.5) * 14)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}" fill="none" stroke="${r() < 0.5 ? '#c9a574' : '#e6d2a6'}" stroke-width="${(0.7 + r() * 1.2).toFixed(1)}" opacity="${(0.1 + r() * 0.2).toFixed(2)}"/>`
  }
  // 색동 테두리(바깥에서 안쪽: 적·황·청·백·녹)
  const sd = ['#d7283a', '#f3c63a', '#2a63c4', '#fff6e0', '#2f9a5a']
  const bw = 15
  let frame = ''
  sd.forEach((c, i) => { frame += `<rect x="${i * bw + bw / 2}" y="${i * bw + bw / 2}" width="${W - i * bw * 2 - bw}" height="${H - i * bw * 2 - bw}" fill="none" stroke="${c}" stroke-width="${bw}"/>` })
  const inner = sd.length * bw
  frame += `<rect x="${inner}" y="${inner}" width="${W - inner * 2}" height="${H - inner * 2}" fill="none" stroke="#b08a3a" stroke-width="3" opacity="0.8"/>`
  for (const [cx, cy] of [[inner, inner], [W - inner, inner], [inner, H - inner], [W - inner, H - inner]]) frame += `<circle cx="${cx}" cy="${cy}" r="13" fill="#f2cf6a" stroke="#b08a3a" stroke-width="3"/>`
  // 은은한 마름모 살문 무늬
  let lattice = ''
  for (let i = -10; i < 40; i++) lattice += `<path d="M${i * 90} 0 L${i * 90 + H} ${H} M${i * 90 + H} 0 L${i * 90} ${H}" stroke="#b08a3a" stroke-width="1.4" opacity="0.1"/>`

  const bg = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#hj)"/>
    ${lattice}
    ${fibers}
    <rect width="${W}" height="${H}" fill="url(#hv)"/>
    ${plumBranch(11, -10, -10, 0.82, 360, { flowers: 1.2 })}
    ${plumBranch(23, -10, H + 10, -0.78, 330, { flowers: 1.1 })}
    ${plumBranch(37, W + 10, -10, 2.3, 300, { flowers: 1.1 })}
    <g filter="url(#psh)">${plaque(PLAQUE.x, PLAQUE.y, PLAQUE.w, PLAQUE.h, {})}</g>
    ${frame}`,
  lin('hj', [[0, '#fbf2de'], [0.6, '#f5e6c4'], [1, '#ecd7aa']]) + rad('hv', [[0.55, '#6a4a1a', 0], [1, '#6a4a1a', 0.25]]) + plaqueDefs('#8f2434', '#5a1220') +
    `<filter id="psh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#3a1810" flood-opacity="0.5"/></filter>`)
  await saveJpg(sharp, bg, `${out}/bg.jpg`, 92)

  // ===== 흔들리는 복주머니(끈은 위쪽 테두리에서 내려온다) =====
  for (let i = 0; i < POUCHES.length; i++) {
    const [, len, body, light, s] = POUCHES[i]
    const h = Math.round(len + 240 * s + 90)
    const cx = POUCH_W / 2
    const g = `<line x1="${cx}" y1="0" x2="${cx}" y2="${len}" stroke="#c8a24a" stroke-width="5"/><circle cx="${cx}" cy="${len}" r="7" fill="#f2cf6a"/>` + pouch(cx, len + 58 * s, s, body, light)
    // 매듭과 술은 주머니 아래쪽에 따로
    const knotG = `<g transform="translate(${cx} ${len + 58 * s + 128 * s})"><path d="M0 -20 L16 0 L0 20 L-16 0 Z" fill="${light}" stroke="${body}" stroke-width="3"/>${[-6, -3, 0, 3, 6].map((d) => `<path d="M${d * 1.6} 18 C${d * 2.2} 50 ${d * 2.6} 66 ${d * 2.2} 84" fill="none" stroke="${d % 2 ? body : '#f2cf6a'}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`
    await savePng(sharp, svg(POUCH_W, h, `<g filter="url(#s)">${g}${knotG}</g>`, `<filter id="s" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#2a1208" flood-opacity="0.35"/></filter>`), `${out}/pouch-${i + 1}.png`)
  }

  // ===== 금빛 반짝이 두 벌 =====
  for (const set of [0, 1]) {
    const rr = rng(90 + set)
    let g = ''
    for (let i = 0; i < 34; i++) {
      const x = 90 + rr() * (W - 180)
      const y = 90 + rr() * (H - 180)
      g += sparkle4(Math.round(x), Math.round(y), 10 + rr() * 20, rr() < 0.6 ? '#f2c14e' : '#ffffff', 0.95)
    }
    await savePng(sharp, svg(W, H, g), `${out}/sparkles-${set ? 'b' : 'a'}.png`)
  }
}
