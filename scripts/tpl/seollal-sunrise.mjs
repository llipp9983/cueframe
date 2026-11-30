// 설날 새해 해돋이: 눈 덮인 한옥 마을 위로 새해 첫 해가 떠오르고, 방패연이 하늘을 난다. 현판에 새해 인사가 들어간다. (캐릭터 없음)
import { rng, svg, lin, rad, blur, savePng, saveJpg } from './_lib.mjs'
import { f1, hanok, pine, plaque, plaqueDefs, kite } from './_ko.mjs'

const W = 1920
const H = 1080
export const PLAQUE = { x: 330, y: 130, w: 900, h: 300 }
export const SUN = { x: 800, y: 620, r: 175 }
// 방패연: [종류, 가로, 세로, 그림 안 위치]
export const KITES = [['a', 300, 760], ['b', 280, 700], ['c', 260, 640]]

const ridge = (base, amp, seed, fill, step = 40) => {
  const rr = rng(seed)
  const pts = []
  for (let x = 0; x <= W + step; x += step) pts.push([x, base - Math.abs(Math.sin(x / 260 + seed) * amp) - Math.sin(x / 83 + seed * 3) * amp * 0.25 - rr() * 5])
  return `<path d="M0,${H} L${pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L')} L${W + step},${H} Z" fill="${fill}"/>`
}

export default async function build({ out, sharp }) {
  const r = rng(2027)
  // ===== 하늘, 해, 햇살 =====
  let rays = ''
  for (let k = 0; k < 28; k++) {
    const a = (-Math.PI * (k / 27)) // 위쪽 반원 방향
    const len = 900 + (k % 3) * 160
    const w = 0.035
    rays += `<path d="M${SUN.x} ${SUN.y} L${f1(SUN.x + Math.cos(a - w) * len)} ${f1(SUN.y + Math.sin(a - w) * len)} L${f1(SUN.x + Math.cos(a + w) * len)} ${f1(SUN.y + Math.sin(a + w) * len)} Z" fill="#fff0b8" opacity="${k % 2 ? 0.1 : 0.17}"/>`
  }
  let stars = ''
  for (let i = 0; i < 80; i++) stars += `<circle cx="${f1(r() * W)}" cy="${f1(r() * 330)}" r="${(0.6 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`

  // 마을(먼 곳은 푸르게 흐리고, 가까울수록 진하다)
  const far = [[40, 760, 190, 130], [420, 770, 220, 140], [880, 765, 200, 135], [1250, 772, 230, 142], [1640, 765, 210, 136]]
    .map(([x, y, w, h]) => hanok(x, y, w, h, { roof: '#3b3a6a', tile: '#4a4880', snow: '#dbe6fa', wall: '#8a86b8', lit: '#ffdc8a', beam: '#4a4880' })).join('')
  const near = [[-30, 905, 360, 245], [380, 925, 300, 215], [790, 900, 340, 235], [1170, 925, 310, 220], [1560, 905, 350, 240]]
    .map(([x, y, w, h]) => hanok(x, y, w, h, {})).join('')
  // 담장(기와를 얹은 낮은 돌담)
  let wall = `<rect x="0" y="965" width="${W}" height="${H - 965}" fill="url(#wl)"/>`
  for (let x = 0; x < W; x += 70) wall += `<rect x="${x + 4}" y="975" width="60" height="38" rx="6" fill="#8e8a98" opacity="0.5"/>`
  wall += `<rect x="0" y="948" width="${W}" height="26" fill="#3a3544"/><path d="M0 948 H${W}" stroke="#f4f8ff" stroke-width="10"/>`

  const bg = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars}
    <ellipse cx="${SUN.x}" cy="${SUN.y + 40}" rx="1300" ry="420" fill="url(#hz)"/>
    ${rays}
    <circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r * 1.9}" fill="url(#sg)"/>
    <circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r * 1.3}" fill="#ffd27a" opacity="0.5"/>
    <circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="url(#sc)"/>
    ${ridge(780, 150, 2.2, '#5b4f93')}
    ${ridge(850, 110, 5.7, '#3f3a78')}
    ${far}
    <rect x="0" y="880" width="${W}" height="${H - 880}" fill="url(#sn)"/>
    ${near}
    ${pine(5, 160, 1010, 560)}
    ${pine(9, 330, 1030, 360, { leaf: '#1a4436', leaf2: '#235a46' })}
    ${wall}`,
  lin('sky', [[0, '#26336f'], [0.32, '#5a4f9c'], [0.55, '#d9799a'], [0.74, '#ffb277'], [1, '#ffe2a0']]) +
    rad('hz', [[0, '#ffd88a', 0.55], [1, '#ffd88a', 0]]) + rad('sg', [[0, '#fff0b8', 0.7], [0.5, '#ffd27a', 0.2], [1, '#ffd27a', 0]]) +
    rad('sc', [[0, '#fffbe8'], [0.7, '#ffe49a'], [1, '#ffc766']], 0.45, 0.4, 0.7) +
    lin('sn', [[0, '#c9d6f0', 0], [0.2, '#d8e2f6', 0.9], [1, '#9fb0d8']]) + lin('wl', [[0, '#b9c4e0'], [1, '#7a86b4']]))
  await saveJpg(sharp, bg, `${out}/bg.jpg`, 92)

  // ===== 현판(걸린 모양) + 안쪽 은은한 빛 =====
  await savePng(sharp, svg(W, H, `<g filter="url(#psh)">${plaque(PLAQUE.x, PLAQUE.y, PLAQUE.w, PLAQUE.h, { hang: PLAQUE.y })}</g>`, plaqueDefs('#8f2434', '#5a1220') +
    `<filter id="psh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#1a1030" flood-opacity="0.55"/></filter>`), `${out}/plaque.png`)

  // ===== 방패연 3개(몸통 위, 꼬리 아래) =====
  for (let i = 0; i < KITES.length; i++) {
    const [k, w, h] = KITES[i]
    await savePng(sharp, svg(w, h, `<g filter="url(#s)">${kite(w, h, k)}</g>`, `<filter id="s" x="-20%" y="-10%" width="140%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#1a1030" flood-opacity="0.35"/></filter>`), `${out}/kite-${i + 1}.png`)
  }

  // ===== 해 빛 번짐, 새벽 안개(옆으로 흐르는 이어 붙는 그림) =====
  await savePng(sharp, svg(W, H, `<circle cx="${SUN.x}" cy="${SUN.y}" r="520" fill="url(#g)"/>`, rad('g', [[0, '#fff3c4', 0.6], [0.4, '#ffd88a', 0.22], [1, '#ffd88a', 0]])), `${out}/sun-glow.png`)
  const mist = (seed, y0, h, op) => {
    const rr = rng(seed)
    let s = ''
    for (let i = 0; i < 7; i++) {
      const cx = (i + rr() * 0.8) * (W / 7)
      const cy = y0 + rr() * h
      const rx = 260 + rr() * 260
      for (const dx of [0, W]) s += `<ellipse cx="${f1(cx + dx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(28 + rr() * 32)}" fill="#fff4f0" opacity="${op}"/>`
    }
    return svg(W * 2, H, `<g filter="url(#b)">${s}</g>`, blur('b', 22))
  }
  await savePng(sharp, mist(3, 700, 120, 0.34), `${out}/mist-a.png`)
  await savePng(sharp, mist(8, 820, 100, 0.28), `${out}/mist-b.png`)
  // 창문 불빛(깜빡이는 따뜻한 빛)
  const lights = [[120, 770], [520, 790], [980, 765], [1330, 790], [1700, 770], [200, 905], [560, 925], [920, 900], [1280, 925], [1660, 905]]
  await savePng(sharp, svg(W, H, lights.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="40" fill="#ffd36a" opacity="0.2"/>`).join(''), blur('b', 14)), `${out}/windows-glow.png`)
}
