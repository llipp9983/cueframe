// 한국 전통 무늬 그림 도구(설날 템플릿용): 매화, 복주머니, 방패연, 한옥 지붕, 현판, 소나무. 모두 SVG 조각을 돌려준다.
import { rng } from './_lib.mjs'

export const f1 = (n) => Number(n).toFixed(1)

/** 매화 한 송이(꽃잎 다섯 장). rot 는 도 단위 */
export function blossom(x, y, r, rot = 0, petal = '#fff3f5', edge = '#f0a0b4', center = '#f2c14e') {
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})">`
  for (let k = 0; k < 5; k++) s += `<ellipse cx="0" cy="${f1(-r * 0.6)}" rx="${f1(r * 0.52)}" ry="${f1(r * 0.62)}" transform="rotate(${k * 72})" fill="${petal}" stroke="${edge}" stroke-width="${f1(Math.max(1, r * 0.07))}"/>`
  s += `<circle r="${f1(r * 0.2)}" fill="${center}"/>`
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2
    s += `<circle cx="${f1(Math.cos(a) * r * 0.34)}" cy="${f1(Math.sin(a) * r * 0.34)}" r="${f1(r * 0.06)}" fill="#c8566e"/>`
  }
  return s + '</g>'
}

/** 매화 가지: (x0,y0)에서 angle 방향으로 뻗고, 곁가지와 꽃·봉오리가 달린다. */
export function plumBranch(seed, x0, y0, angle, len, { wood = '#4a2e22', flowers = 1 } = {}) {
  const r = rng(seed)
  let paths = ''
  const spots = []
  const grow = (x, y, a, l, w, depth) => {
    const bend = (r() - 0.5) * 0.7
    const x1 = x + Math.cos(a + bend * 0.5) * l * 0.5
    const y1 = y + Math.sin(a + bend * 0.5) * l * 0.5
    const x2 = x + Math.cos(a + bend) * l
    const y2 = y + Math.sin(a + bend) * l
    paths += `<path d="M${f1(x)} ${f1(y)} Q${f1(x1 + (r() - 0.5) * 14)} ${f1(y1 + (r() - 0.5) * 14)} ${f1(x2)} ${f1(y2)}" fill="none" stroke="${wood}" stroke-width="${f1(w)}" stroke-linecap="round"/>`
    if (depth <= 0 || l < 34) {
      spots.push([x2, y2])
      return
    }
    spots.push([x1, y1])
    grow(x2, y2, a + bend + 0.5 + r() * 0.3, l * (0.62 + r() * 0.15), w * 0.7, depth - 1)
    grow(x2, y2, a + bend - 0.5 - r() * 0.3, l * (0.6 + r() * 0.15), w * 0.65, depth - 1)
    if (r() < 0.6) grow(x1, y1, a + bend + (r() < 0.5 ? 1 : -1) * (0.9 + r() * 0.3), l * 0.5, w * 0.5, depth - 1)
  }
  grow(x0, y0, angle, len, 12, 4)
  let fl = ''
  for (const [x, y] of spots) {
    const n = 1 + Math.floor(r() * 2 * flowers)
    for (let i = 0; i < n; i++) {
      const dx = (r() - 0.5) * 50
      const dy = (r() - 0.5) * 50
      if (r() < 0.8) fl += blossom(x + dx, y + dy, 17 + r() * 15, r() * 72)
      else fl += `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${f1(6 + r() * 4)}" fill="#f4b6c4"/>` // 봉오리
    }
  }
  return paths + fl
}

/** 전통 매듭(국화매듭 느낌) + 술. 가운데 (cx,cy) */
export function knot(cx, cy, s, c1, c2, tassel = 70) {
  let g = `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${s})">`
  // 술(아래로 늘어진 실)
  for (let i = -5; i <= 5; i++) g += `<path d="M${i * 2.2} 14 C${i * 3} ${14 + tassel * 0.5} ${i * 3.6} ${14 + tassel * 0.8} ${i * 3} ${14 + tassel}" fill="none" stroke="${i % 2 ? c1 : c2}" stroke-width="2.4" stroke-linecap="round"/>`
  g += `<rect x="-9" y="8" width="18" height="9" rx="3" fill="#e0b13e"/>`
  g += `<path d="M0 -26 L20 0 L0 26 L-20 0 Z" fill="${c1}" stroke="${c2}" stroke-width="3"/><path d="M0 -14 L10 0 L0 14 L-10 0 Z" fill="${c2}"/><circle r="4" fill="#fff4c4"/>`
  return g + '</g>'
}

/** 복주머니. 가운데 (cx,cy)는 주머니 윗부분, 위로 끈이 올라가고 아래로 매듭과 술이 달린다. */
export function pouch(cx, cy, s, body, light, trim = '#f2cf6a') {
  const P = `M-62 -4 C-76 44 -66 92 -34 112 Q0 130 34 112 C66 92 76 44 62 -4 Q34 -20 0 -14 Q-34 -20 -62 -4 Z`
  let g = `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(${s})">`
  g += `<path d="M0 -14 C-30 -70 -70 -62 -52 -22 M0 -14 C30 -70 70 -62 52 -22" fill="none" stroke="${trim}" stroke-width="7" stroke-linecap="round"/>`
  g += `<path d="${P}" fill="${body}"/>`
  g += `<path d="M-40 -4 C-52 40 -44 84 -22 104 M40 -4 C52 40 44 84 22 104 M0 -10 C-6 40 -6 80 0 118" fill="none" stroke="${light}" stroke-width="3.5" opacity="0.5"/>`
  g += `<path d="M-60 -2 Q-30 14 0 8 Q30 14 60 -2 L58 8 Q30 24 0 18 Q-30 24 -58 8 Z" fill="${trim}"/>`
  g += `<circle cx="0" cy="62" r="28" fill="${trim}"/><circle cx="0" cy="62" r="22" fill="${body}"/>`
  for (let k = 0; k < 4; k++) g += `<ellipse cx="0" cy="${62 - 11}" rx="6" ry="11" transform="rotate(${k * 90} 0 62)" fill="${light}"/>`
  g += `<circle cx="0" cy="62" r="5" fill="${trim}"/>`
  g += `<ellipse cx="-30" cy="38" rx="9" ry="20" transform="rotate(14 -30 38)" fill="#fff" opacity="0.28"/>`
  return g + '</g>'
}

/** 방패연: 가운데 둥근 구멍, 색 구획, 대나무 살, 긴 꼬리. 그림 크기 w x h (위쪽에 연, 아래로 꼬리) */
export function kite(w, h, kind, ink = '#2a1810') {
  const kw = w * 0.58
  const kh = kw * 1.3
  const x0 = (w - kw) / 2
  const y0 = 10
  const cxk = w / 2
  const cyk = y0 + kh / 2
  const PAL = {
    a: ['#d7283a', '#2a63c4', '#fff6e0'],
    b: ['#f3c63a', '#d7283a', '#2f9a5a'],
    c: ['#2a63c4', '#fff6e0', '#d7283a'],
  }[kind]
  let s = ''
  // 꼬리(지그재그 띠 두 줄)
  for (const [dx, col] of [[-kw * 0.18, PAL[0]], [kw * 0.18, PAL[1]]]) {
    let d = `M${f1(cxk + dx)} ${f1(y0 + kh - 4)}`
    const n = 16
    const L = h - (y0 + kh) - 12
    for (let i = 1; i <= n; i++) d += ` L${f1(cxk + dx + Math.sin(i * 0.9) * 12 * (i / n + 0.3))} ${f1(y0 + kh - 4 + (L * i) / n)}`
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
  }
  // 연 몸통(색 구획 + 구멍)
  s += `<clipPath id="kc${kind}"><rect x="${f1(x0)}" y="${y0}" width="${f1(kw)}" height="${f1(kh)}"/></clipPath>`
  s += `<g clip-path="url(#kc${kind})">`
  s += `<rect x="${f1(x0)}" y="${y0}" width="${f1(kw)}" height="${f1(kh)}" fill="${PAL[2]}"/>`
  s += `<path d="M${f1(x0)} ${y0} H${f1(x0 + kw)} L${f1(cxk)} ${f1(cyk)} Z" fill="${PAL[0]}"/>`
  s += `<path d="M${f1(x0)} ${f1(y0 + kh)} H${f1(x0 + kw)} L${f1(cxk)} ${f1(cyk)} Z" fill="${PAL[1]}"/>`
  s += `<path d="M${f1(x0)} ${y0} V${f1(y0 + kh)} L${f1(cxk)} ${f1(cyk)} Z" fill="${PAL[1]}" opacity="0.0"/>`
  s += `</g>`
  s += `<circle cx="${f1(cxk)}" cy="${f1(cyk)}" r="${f1(kw * 0.17)}" fill="#1a1230" opacity="0.0"/>`
  // 대나무 살과 테두리
  s += `<rect x="${f1(x0)}" y="${y0}" width="${f1(kw)}" height="${f1(kh)}" fill="none" stroke="${ink}" stroke-width="4"/>`
  s += `<path d="M${f1(cxk)} ${y0} V${f1(y0 + kh)} M${f1(x0)} ${f1(cyk)} H${f1(x0 + kw)} M${f1(x0)} ${y0} L${f1(x0 + kw)} ${f1(y0 + kh)} M${f1(x0 + kw)} ${y0} L${f1(x0)} ${f1(y0 + kh)}" stroke="${ink}" stroke-width="2.2" opacity="0.65"/>`
  s += `<circle cx="${f1(cxk)}" cy="${f1(cyk)}" r="${f1(kw * 0.17)}" fill="${PAL[2]}" stroke="${ink}" stroke-width="4"/><circle cx="${f1(cxk)}" cy="${f1(cyk)}" r="${f1(kw * 0.09)}" fill="${PAL[0]}"/>`
  return s
}

/** 한옥 지붕(처마 끝이 위로 들린 기와지붕) + 벽 + 불 켜진 살창. x,y 는 처마 왼쪽 아래 기준 */
export function hanok(x, y, w, h, { roof = '#35303f', tile = '#4a4358', snow = '#f4f8ff', wall = '#e8d9bd', lit = '#ffd36a', beam = '#6a3a28' } = {}) {
  const rh = h * 0.42
  const top = y - h
  let s = ''
  // 벽과 기둥
  s += `<rect x="${f1(x + w * 0.06)}" y="${f1(top + rh * 0.82)}" width="${f1(w * 0.88)}" height="${f1(h - rh * 0.82)}" fill="${wall}"/>`
  for (const fx of [0.06, 0.35, 0.65, 0.94]) s += `<rect x="${f1(x + w * fx - 4)}" y="${f1(top + rh * 0.82)}" width="8" height="${f1(h - rh * 0.82)}" fill="${beam}"/>`
  // 살창(두 칸, 불빛)
  for (const fx of [0.12, 0.5]) {
    const wx = x + w * fx
    const ww = w * 0.34
    const wy = top + rh + 8
    const wh = h - rh - 22
    s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="${lit}"/>`
    for (let i = 1; i < 5; i++) s += `<line x1="${f1(wx + (ww * i) / 5)}" y1="${f1(wy)}" x2="${f1(wx + (ww * i) / 5)}" y2="${f1(wy + wh)}" stroke="${beam}" stroke-width="2.4"/>`
    for (let j = 1; j < 3; j++) s += `<line x1="${f1(wx)}" y1="${f1(wy + (wh * j) / 3)}" x2="${f1(wx + ww)}" y2="${f1(wy + (wh * j) / 3)}" stroke="${beam}" stroke-width="2.4"/>`
    s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="none" stroke="${beam}" stroke-width="4"/>`
  }
  // 지붕: 용마루는 높고, 처마 끝은 위로 살짝 들린다
  const L = x - w * 0.1
  const R = x + w * 1.1
  const ridgeL = x + w * 0.14
  const ridgeR = x + w * 0.86
  const eaveY = top + rh
  const lift = rh * 0.22
  s += `<path d="M${f1(ridgeL)} ${f1(top)} H${f1(ridgeR)} C${f1(x + w * 0.98)} ${f1(top + rh * 0.35)} ${f1(R - w * 0.04)} ${f1(eaveY - lift)} ${f1(R)} ${f1(eaveY - lift * 1.6)} C${f1(R - w * 0.12)} ${f1(eaveY + 2)} ${f1(L + w * 0.12)} ${f1(eaveY + 2)} ${f1(L)} ${f1(eaveY - lift * 1.6)} C${f1(L + w * 0.04)} ${f1(eaveY - lift)} ${f1(x + w * 0.02)} ${f1(top + rh * 0.35)} ${f1(ridgeL)} ${f1(top)} Z" fill="${roof}"/>`
  for (let i = 1; i < 9; i++) {
    const t = i / 9
    s += `<path d="M${f1(ridgeL + (L - ridgeL) * t)} ${f1(top + (eaveY - lift * 1.6 - top) * t)} Q${f1((L + R) / 2)} ${f1(top + (eaveY - top) * t + 8)} ${f1(ridgeR + (R - ridgeR) * t)} ${f1(top + (eaveY - lift * 1.6 - top) * t)}" fill="none" stroke="${tile}" stroke-width="3" opacity="0.8"/>`
  }
  // 쌓인 눈(용마루와 처마를 따라)
  s += `<path d="M${f1(ridgeL - 6)} ${f1(top - 3)} H${f1(ridgeR + 6)}" stroke="${snow}" stroke-width="11" stroke-linecap="round"/>`
  s += `<path d="M${f1(L + w * 0.06)} ${f1(eaveY - lift * 1.3)} Q${f1((L + R) / 2)} ${f1(eaveY + 8)} ${f1(R - w * 0.06)} ${f1(eaveY - lift * 1.3)}" fill="none" stroke="${snow}" stroke-width="8" stroke-linecap="round" opacity="0.92"/>`
  return s
}

/** 소나무: 굽은 줄기와 층층이 퍼진 가지 덩이(눈 얹힘). x,y 는 뿌리 */
export function pine(seed, x, y, h, { trunk = '#3a2418', leaf = '#1c4a38', leaf2 = '#276048', snow = '#f4f8ff' } = {}) {
  const r = rng(seed)
  const lean = (r() - 0.5) * h * 0.25
  let s = `<path d="M${f1(x)} ${f1(y)} C${f1(x - h * 0.06)} ${f1(y - h * 0.3)} ${f1(x + lean)} ${f1(y - h * 0.55)} ${f1(x + lean * 0.6)} ${f1(y - h * 0.95)}" fill="none" stroke="${trunk}" stroke-width="${f1(h * 0.045)}" stroke-linecap="round"/>`
  const clumps = 5 + Math.floor(r() * 2)
  for (let i = 0; i < clumps; i++) {
    const t = 0.36 + (0.6 * i) / clumps
    const side = i % 2 ? 1 : -1
    const cx = x + lean * t + side * h * (0.07 + r() * 0.07)
    const cy = y - h * t
    const w = h * (0.3 - i * 0.025) * (0.9 + r() * 0.25)
    s += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(w)}" ry="${f1(w * 0.24)}" fill="${i % 2 ? leaf : leaf2}"/>`
    s += `<ellipse cx="${f1(cx - w * 0.05)}" cy="${f1(cy - w * 0.17)}" rx="${f1(w * 0.82)}" ry="${f1(w * 0.09)}" fill="${snow}" opacity="0.92"/>`
  }
  return s
}

/** 현판(편액): 나무 바탕 + 금빛 테두리 + 모서리 구름 무늬. 위에서 끈 두 줄로 매달 때 hang 을 준다 */
export function plaque(x, y, w, h, { fill = '#7a1e2a', fill2 = '#56121c', gold = '#f2cf6a', hang = 0 } = {}) {
  let s = ''
  if (hang > 0) for (const fx of [0.18, 0.82]) s += `<path d="M${f1(x + w * fx)} ${f1(y)} V${f1(y - hang)}" stroke="#c8a24a" stroke-width="6"/><circle cx="${f1(x + w * fx)}" cy="${f1(y)}" r="9" fill="${gold}"/>`
  s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="18" fill="url(#plq)"/>`
  s += `<rect x="${f1(x + 12)}" y="${f1(y + 12)}" width="${f1(w - 24)}" height="${f1(h - 24)}" rx="10" fill="none" stroke="${gold}" stroke-width="5"/>`
  s += `<rect x="${f1(x + 24)}" y="${f1(y + 24)}" width="${f1(w - 48)}" height="${f1(h - 48)}" rx="6" fill="none" stroke="${gold}" stroke-width="2" opacity="0.7"/>`
  // 모서리 구름무늬(소용돌이)
  for (const [cx, cy, sx, sy] of [[x + 12, y + 12, 1, 1], [x + w - 12, y + 12, -1, 1], [x + 12, y + h - 12, 1, -1], [x + w - 12, y + h - 12, -1, -1]]) {
    s += `<path transform="translate(${f1(cx)} ${f1(cy)}) scale(${sx} ${sy})" d="M0 0 C26 2 40 14 38 30 C36 42 22 44 20 34 C19 27 27 25 28 30" fill="none" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>`
  }
  return s
}
export const plaqueDefs = (c1 = '#8a2433', c2 = '#5a1220') => `<linearGradient id="plq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
