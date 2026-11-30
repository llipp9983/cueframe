// 크리스마스 오로라 숲: 오로라가 흐르는 겨울 밤하늘, 전구 줄을 감은 전나무 숲, 큰 호랑가시 리스(화환)에 제목이 들어간다.
import { rng, svg, lin, rad, blur, savePng, saveJpg } from './_lib.mjs'

const W = 1920
const H = 1080
const WREATH = { x: 790, y: 455, R: 340, T: 104 } // 리스 가운데·바깥 반지름·두께

const f1 = (n) => n.toFixed(1)

/** 전나무 실루엣(층층이 늘어진 가지). 맨 위가 (cx, top), 밑은 base. */
function fir(cx, top, base, w, tiers = 6) {
  const h = base - top
  const right = []
  for (let k = 1; k <= tiers; k++) {
    const y = top + (h * 0.88 * k) / tiers
    const wk = w * (0.38 + (0.62 * k) / tiers)
    right.push([cx + wk, y], [cx + wk * 0.52, y - h * 0.02])
  }
  right.pop() // 마지막 안쪽 꺾임은 줄기로 이어진다
  const left = right.map(([x, y]) => [2 * cx - x, y]).reverse()
  const P = ([x, y]) => `${f1(x)},${f1(y)}`
  return `M${P([cx, top])} L${right.map(P).join(' L')} L${P([cx + 6, top + h * 0.88])} L${P([cx + 6, base])} L${P([cx - 6, base])} L${P([cx - 6, top + h * 0.88])} L${left.map(P).join(' L')} Z`
}

/** 한 주기(1920)에 정수 번 반복되는 숲(좌우 이음매 없음). 이어 붙여 옆으로 흐르게 쓴다. */
function forest(seed, { count, yBase, hMin, hMax, wRatio, fill, snow, lights }) {
  const r = rng(seed)
  const trees = []
  for (let i = 0; i < count; i++) {
    const cx = ((i + 0.2 + r() * 0.6) * W) / count
    const h = hMin + r() * (hMax - hMin)
    trees.push({ cx, top: yBase - h, w: h * wRatio * (0.85 + r() * 0.3), h })
  }
  let body = ''
  let dots = ''
  for (const dx of [0, W]) {
    for (const t of trees) {
      body += `<path d="${fir(t.cx + dx, t.top, yBase + 40, t.w)}" fill="${fill}"/>`
      // 가지 끝에 쌓인 눈
      body += `<path d="${fir(t.cx + dx, t.top, yBase + 40, t.w)}" fill="none" stroke="${snow}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="26 40" opacity="0.7"/>`
      if (lights) {
        const n = 7 + Math.floor(r() * 5)
        for (let k = 0; k < n; k++) {
          const y = t.top + t.h * (0.12 + 0.7 * r())
          const span = t.w * (0.38 + (0.62 * (y - t.top)) / (t.h * 0.88)) * 0.8
          dots += `${[lights[Math.floor(r() * lights.length)]].map((c) => `<circle cx="${f1(t.cx + dx + (r() * 2 - 1) * span)}" cy="${f1(y)}" r="${(4 + r() * 2.5).toFixed(1)}" fill="${c}"/>`)}`
        }
      }
    }
  }
  return { body, dots }
}

function leaf(x, y, len, wid, ang, fill) {
  return `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})" d="M0 0 C${f1(wid)} ${f1(-len * 0.3)} ${f1(wid)} ${f1(-len * 0.7)} 0 ${f1(-len)} C${f1(-wid)} ${f1(-len * 0.7)} ${f1(-wid)} ${f1(-len * 0.3)} 0 0Z" fill="${fill}"/>`
}

/** 호랑가시 리스 + 붉은 리본 매듭 + 솔방울 */
function wreath(r) {
  const { x: cx, y: cy, R, T } = WREATH
  let s = `<circle cx="${cx}" cy="${cy}" r="${R - T * 0.35}" fill="none" stroke="#0a2a1c" stroke-width="${T * 0.9}" opacity="0.85"/>`
  const greens = ['#0f4a2a', '#17673a', '#238a4c', '#2fa860', '#0b3a21']
  for (let layer = 0; layer < 3; layer++) {
    const n = 250 - layer * 30
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.1
      const rr = R - T * 0.5 + (r() - 0.5) * T * (0.9 - layer * 0.12)
      const x = cx + Math.cos(a) * rr
      const y = cy + Math.sin(a) * rr
      const rot = (a * 180) / Math.PI + 90 + (r() - 0.5) * 150
      s += leaf(x, y, 54 + r() * 34, 13 + r() * 8, rot, greens[Math.floor(r() * (layer === 0 ? 2 : greens.length))])
    }
  }
  // 호랑가시 열매(붉은 구슬 세 개씩)
  for (let k = 0; k < 7; k++) {
    const a = ((k + 0.3) / 7) * Math.PI * 2
    const bx = cx + Math.cos(a) * (R - T * 0.5)
    const by = cy + Math.sin(a) * (R - T * 0.5)
    for (const [dx, dy] of [[-9, 5], [9, 5], [0, -8]]) {
      s += `<circle cx="${f1(bx + dx)}" cy="${f1(by + dy)}" r="10" fill="#c4262e"/><circle cx="${f1(bx + dx - 3)}" cy="${f1(by + dy - 3.5)}" r="3" fill="#ff8f93" opacity="0.9"/>`
    }
  }
  // 솔방울
  for (const a of [0.55, 2.5, 4.2, 5.6]) {
    const px = cx + Math.cos(a) * (R - T * 0.5)
    const py = cy + Math.sin(a) * (R - T * 0.5)
    s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1((a * 180) / Math.PI + 90)})"><ellipse rx="15" ry="24" fill="#6a4226"/>${[-12, -4, 4, 12].map((dy) => `<path d="M-14 ${dy} Q0 ${dy - 8} 14 ${dy}" fill="none" stroke="#a87a4a" stroke-width="3"/>`).join('')}</g>`
  }
  // 금빛 구슬 장식
  for (const [a, c] of [[1.2, '#f2cf6a'], [3.3, '#e8b24a'], [5.0, '#f2cf6a'], [2.0, '#ffffff']]) {
    const bx = cx + Math.cos(a) * (R - T * 0.5)
    const by = cy + Math.sin(a) * (R - T * 0.5)
    s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="14" fill="${c}"/><circle cx="${f1(bx - 5)}" cy="${f1(by - 5)}" r="4.5" fill="#fff" opacity="0.9"/>`
  }
  // 아래쪽 붉은 리본
  const bx = cx
  const by = cy + R - T * 0.35
  s += `<path d="M${bx} ${by} C${bx - 120} ${by - 70} ${bx - 170} ${by + 10} ${bx - 90} ${by + 40} C${bx - 50} ${by + 55} ${bx - 20} ${by + 20} ${bx} ${by} Z" fill="#c4262e"/>`
  s += `<path d="M${bx} ${by} C${bx + 120} ${by - 70} ${bx + 170} ${by + 10} ${bx + 90} ${by + 40} C${bx + 50} ${by + 55} ${bx + 20} ${by + 20} ${bx} ${by} Z" fill="#c4262e"/>`
  s += `<path d="M${bx - 6} ${by + 10} C${bx - 60} ${by + 50} ${bx - 70} ${by + 110} ${bx - 100} ${by + 150} L${bx - 60} ${by + 138} L${bx - 40} ${by + 160} C${bx - 36} ${by + 100} ${bx - 20} ${by + 60} ${bx} ${by + 14} Z" fill="#a51d25"/>`
  s += `<path d="M${bx + 6} ${by + 10} C${bx + 60} ${by + 50} ${bx + 70} ${by + 110} ${bx + 100} ${by + 150} L${bx + 60} ${by + 138} L${bx + 40} ${by + 160} C${bx + 36} ${by + 100} ${bx + 20} ${by + 60} ${bx} ${by + 14} Z" fill="#a51d25"/>`
  s += `<path d="M${bx - 100} ${by + 18} Q${bx - 70} ${by - 14} ${bx - 20} ${by + 6}" fill="none" stroke="#e8555d" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`
  s += `<path d="M${bx + 100} ${by + 18} Q${bx + 70} ${by - 14} ${bx + 20} ${by + 6}" fill="none" stroke="#e8555d" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`
  s += `<circle cx="${bx}" cy="${by + 6}" r="22" fill="#f2cf6a"/><circle cx="${bx - 7}" cy="${by - 1}" r="7" fill="#fff4c4" opacity="0.9"/>`
  return s
}

export default async function build({ out, sharp }) {
  const r = rng(2412)

  // ===== 배경 =====
  let stars = ''
  for (let i = 0; i < 260; i++) {
    const x = r() * W
    const y = r() * 700
    stars += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(0.5 + r() * 1.5).toFixed(1)}" fill="${r() < 0.2 ? '#ffe9b0' : '#ffffff'}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`
  }
  // 베들레헴 별(여덟 갈래) — 오른쪽 위
  const sx = 1580
  const sy = 190
  const ray = (len, wid, ang) => `<path transform="translate(${sx} ${sy}) rotate(${ang})" d="M0 ${-len} L${wid} 0 L0 ${len} L${-wid} 0 Z" fill="#fff4c9"/>`
  const bigStar = ray(120, 9, 0) + ray(120, 9, 90) + ray(70, 7, 45) + ray(70, 7, 135) + `<circle cx="${sx}" cy="${sy}" r="14" fill="#ffffff"/>`
  // 먼 산(눈 덮인 봉우리)
  const ridge = (base, amp, seed, fill, cap) => {
    const rr = rng(seed)
    const pts = []
    for (let x = 0; x <= W + 40; x += 40) pts.push([x, base - Math.abs(Math.sin(x / 210 + seed) * amp) - Math.sin(x / 70 + seed * 2) * amp * 0.25 - rr() * 6])
    const d = `M0,${H} L${pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L')} L${W + 40},${H} Z`
    const caps = pts.filter(([, y]) => y < base - amp * 0.62).map(([x, y]) => `<path d="M${x - 46},${f1(y + 40)} L${x},${f1(y)} L${x + 46},${f1(y + 40)} L${x + 22},${f1(y + 30)} L${x},${f1(y + 44)} L${x - 22},${f1(y + 30)} Z" fill="${cap}"/>`).join('')
    return `<path d="${d}" fill="${fill}"/>${caps}`
  }
  // 작은 오두막(오른쪽 아래, 창에 불이 켜짐)
  const cab = (x, y) => `
    <rect x="${x}" y="${y}" width="150" height="86" fill="#2c1e24"/>
    <path d="M${x - 16} ${y + 4} L${x + 75} ${y - 62} L${x + 166} ${y + 4} Z" fill="#101c32"/>
    <path d="M${x - 16} ${y + 4} L${x + 75} ${y - 62} L${x + 166} ${y + 4} L${x + 150} ${y + 4} L${x + 75} ${y - 46} L${x} ${y + 4} Z" fill="#e8f1fb"/>
    <rect x="${x + 108}" y="${y - 74}" width="22" height="40" fill="#241a22"/><rect x="${x + 104}" y="${y - 80}" width="30" height="9" fill="#e8f1fb"/>
    <rect x="${x + 22}" y="${y + 24}" width="34" height="32" fill="#ffd36a"/><rect x="${x + 90}" y="${y + 24}" width="34" height="32" fill="#ffd36a"/>
    <path d="M${x + 39} ${y + 24} v32 M${x + 22} ${y + 40} h34 M${x + 107} ${y + 24} v32 M${x + 90} ${y + 40} h34" stroke="#2c1e24" stroke-width="3"/>
    <rect x="${x + 64}" y="${y + 36}" width="22" height="50" fill="#1a1218"/>`
  // 눈밭
  const ground = `<path d="M0 ${H} L0 880 C260 835 480 905 760 872 C1040 838 1230 910 1500 868 C1700 838 1830 872 1920 858 L1920 ${H} Z" fill="url(#gr)"/>
    <path d="M0 ${H} L0 960 C300 920 560 990 900 950 C1240 912 1560 985 1920 940 L1920 ${H} Z" fill="url(#gr2)"/>`
  const bg = svg(W, H, `
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    <ellipse cx="960" cy="860" rx="1100" ry="260" fill="url(#hz)"/>
    <circle cx="${sx}" cy="${sy}" r="260" fill="url(#sg)"/>
    ${stars}
    ${bigStar}
    ${ridge(700, 150, 1.3, '#16385f', '#9fc0e6')}
    ${ridge(780, 110, 4.1, '#0f2b4d', '#7fa4d0')}
    ${cab(1500, 780)}
    ${ground}
    <rect width="${W}" height="${H}" fill="url(#bgrain)" opacity="0"/>`,
    lin('sky', [[0, '#030a20'], [0.45, '#0b2447'], [0.78, '#15506a'], [1, '#1f7a76']]) +
      rad('hz', [[0, '#3fc4a8', 0.38], [1, '#3fc4a8', 0]]) +
      rad('sg', [[0, '#ffe9a8', 0.5], [0.4, '#ffe9a8', 0.14], [1, '#ffe9a8', 0]]) +
      lin('gr', [[0, '#bcd5ee'], [1, '#6f94bd']]) + lin('gr2', [[0, '#dcebf8'], [1, '#9db8d6']]) + lin('bgrain', [[0, '#000']]),
  )
  await saveJpg(sharp, bg, `${out}/bg.jpg`, 92)

  // ===== 오로라 두 겹(숨 쉬듯 번갈아) =====
  const aurora = (seed, colors, base, amp) => {
    const rr = rng(seed)
    let bands = ''
    for (let b = 0; b < 3; b++) {
      const ph = rr() * 6
      const top = []
      const bot = []
      for (let x = 0; x <= W; x += 30) {
        const y = base + b * 46 + Math.sin(x / 260 + ph) * amp + Math.sin(x / 90 + ph * 2) * amp * 0.22
        top.push([x, y])
        bot.push([x, y + 150 + Math.sin(x / 180 + ph) * 60])
      }
      const d = `M${top.map(([x, y]) => `${x},${f1(y)}`).join(' L')} L${bot.reverse().map(([x, y]) => `${x},${f1(y)}`).join(' L')} Z`
      bands += `<path d="${d}" fill="url(#ab${b})" filter="url(#ab)"/>`
      // 세로 빛줄기
      for (let x = 0; x < W; x += 22) {
        const y = base + b * 46 + Math.sin(x / 260 + ph) * amp
        bands += `<rect x="${x}" y="${f1(y)}" width="${(3 + rr() * 4).toFixed(1)}" height="${(90 + rr() * 150).toFixed(0)}" fill="${colors[b]}" opacity="${(0.05 + rr() * 0.12).toFixed(2)}"/>`
      }
    }
    const defs = [0, 1, 2].map((b) => lin(`ab${b}`, [[0, colors[b], 0], [0.35, colors[b], 0.55], [1, colors[b], 0]])).join('') + blur('ab', 16)
    return svg(W, H, bands, defs)
  }
  await savePng(sharp, aurora(8, ['#3dffb0', '#38d6e8', '#8a5cff'], 150, 46), `${out}/aurora-a.png`)
  await savePng(sharp, aurora(21, ['#5affc8', '#6a8cff', '#c46bff'], 215, 38), `${out}/aurora-b.png`)

  // ===== 숲 두 겹(좌우 이음매 없이 흐름) + 전구 =====
  const far = forest(31, { count: 11, yBase: 940, hMin: 220, hMax: 320, wRatio: 0.3, fill: '#0b2a40', snow: '#7aa0c8' })
  const mid = forest(77, { count: 7, yBase: 1000, hMin: 330, hMax: 470, wRatio: 0.34, fill: '#06202f', snow: '#cfe2f4', lights: ['#ffd84a', '#ff6a6a', '#6ad8ff', '#ff9ad0', '#9aff8a'] })
  await savePng(sharp, svg(W * 2, H, far.body), `${out}/trees-far.png`)
  await savePng(sharp, svg(W * 2, H, mid.body), `${out}/trees-mid.png`)
  await savePng(sharp, svg(W * 2, H, `<g filter="url(#g)">${mid.dots}</g>${mid.dots}`, blur('g', 5)), `${out}/trees-lights.png`)

  // ===== 천장 전구 줄 =====
  const strand = (y0, sag, phase) => {
    let d = `M-20 ${y0}`
    const pts = []
    for (let x = 0; x <= W + 40; x += 20) pts.push([x - 20, y0 + sag * Math.sin(((x - 20) / W) * Math.PI * 3 + phase)])
    d = `M${pts.map(([x, y]) => `${x},${f1(y)}`).join(' L')}`
    return { d, pts }
  }
  const mkLights = (set) => {
    const s1 = strand(60, 34, 0.3)
    const s2 = strand(36, 24, 2.1)
    let g = ''
    for (const [st, off] of [[s1, 0], [s2, 1]]) {
      st.pts.forEach(([x, y], i) => {
        if (i % 6 !== (set * 3 + off) % 6) return
        const c = ['#ffd84a', '#ff6a6a', '#6ad8ff', '#ff9ad0', '#9aff8a'][(i + off * 2) % 5]
        g += `<circle cx="${f1(x)}" cy="${f1(y + 12)}" r="26" fill="${c}" opacity="0.28"/><circle cx="${f1(x)}" cy="${f1(y + 12)}" r="9" fill="${c}"/><circle cx="${f1(x - 3)}" cy="${f1(y + 8)}" r="3" fill="#fff"/>`
      })
    }
    return g
  }
  const wires = [strand(60, 34, 0.3), strand(36, 24, 2.1)].map((s) => `<path d="${s.d}" fill="none" stroke="#10241e" stroke-width="3"/>`).join('')
  await savePng(sharp, svg(W, H, wires), `${out}/string-wire.png`)
  await savePng(sharp, svg(W, H, mkLights(0), blur('b', 1)), `${out}/string-lights-a.png`)
  await savePng(sharp, svg(W, H, mkLights(1), blur('b', 1)), `${out}/string-lights-b.png`)

  // ===== 호랑가시 리스 =====
  const wr = wreath(rng(1225))
  await savePng(sharp, svg(W, H, `<g filter="url(#sh)">${wr}</g>`, `<filter id="sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>`), `${out}/wreath.png`)
  // 리스 안쪽 은은한 빛(글자 뒤)
  await savePng(sharp, svg(W, H, `<circle cx="${WREATH.x}" cy="${WREATH.y}" r="${WREATH.R - WREATH.T}" fill="url(#in)"/>`, rad('in', [[0, '#0a2a3a', 0.55], [0.8, '#0a2a3a', 0.35], [1, '#0a2a3a', 0.1]])), `${out}/wreath-inner.png`)
  // 리스 전구(깜빡)
  const wl = (set) => {
    let g = ''
    const n = 26
    for (let i = 0; i < n; i++) {
      if (i % 2 !== set) continue
      const a = (i / n) * Math.PI * 2
      const rr = WREATH.R - WREATH.T * 0.5 + (i % 3 - 1) * 18
      const x = WREATH.x + Math.cos(a) * rr
      const y = WREATH.y + Math.sin(a) * rr
      const c = ['#ffd84a', '#ff6a6a', '#6ad8ff', '#ff9ad0', '#fff2b0'][i % 5]
      g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="28" fill="${c}" opacity="0.3"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="${c}"/><circle cx="${f1(x - 2.5)}" cy="${f1(y - 3)}" r="2.6" fill="#fff"/>`
    }
    return g
  }
  await savePng(sharp, svg(W, H, wl(0)), `${out}/wreath-lights-a.png`)
  await savePng(sharp, svg(W, H, wl(1)), `${out}/wreath-lights-b.png`)

  // ===== 별 빛 =====
  await savePng(sharp, svg(W, H, `<circle cx="${sx}" cy="${sy}" r="300" fill="url(#g)"/>`, rad('g', [[0, '#fff1bd', 0.75], [0.3, '#ffe28a', 0.25], [1, '#ffe28a', 0]])), `${out}/star-glow.png`)
}
