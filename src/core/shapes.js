// 장식 도형 8종: 100×100 path 데이터.
// 분위기 효과용: 눈송이는 세 축(6갈래)에 잔가지를 붙인 모양을 계산해서 만든다
function snowflakePath() {
  const poly = (angle, len, wid, off = 0, along = 0) => {
    const a = (angle * Math.PI) / 180
    const c = Math.cos(a)
    const s = Math.sin(a)
    const pts = [[-wid / 2, -len / 2 + off], [wid / 2, -len / 2 + off], [wid / 2, len / 2 + off], [-wid / 2, len / 2 + off]]
    return 'M' + pts.map(([x, y]) => `${(50 + x * c - (y + along) * s).toFixed(1)} ${(50 + x * s + (y + along) * c).toFixed(1)}`).join(' L') + ' Z'
  }
  let d = ''
  for (const ang of [0, 60, 120]) {
    d += poly(ang, 92, 7) + ' '
    for (const side of [-1, 1]) for (const r of [24, 38]) {
      // 잔가지: 줄기 위 r 지점에서 바깥쪽으로 45° 뻗는다
      const a = (ang * Math.PI) / 180
      for (const dir of [-1, 1]) {
        const bx = 50 + side * r * -Math.sin(a)
        const by = 50 + side * r * Math.cos(a)
        const ba = a + (side * dir * 45 * Math.PI) / 180
        const bl = r > 30 ? 9 : 14
        const x2 = bx + side * bl * -Math.sin(ba)
        const y2 = by + side * bl * Math.cos(ba)
        const nx = Math.cos(ba) * 2.2
        const ny = Math.sin(ba) * 2.2
        d += `M${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} L${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L${(x2 + nx).toFixed(1)} ${(y2 + ny).toFixed(1)} L${(x2 - nx).toFixed(1)} ${(y2 - ny).toFixed(1)} Z `
      }
    }
  }
  return d.trim()
}

export const SHAPE_PATHS = {
  snowflake: snowflakePath(),
  chip: 'M24 12 H76 V88 H24 Z',
  streak: 'M50 2 C57 28 57 72 50 98 C43 72 43 28 50 2 Z',
  heart: 'M50 88 C20 66 6 48 6 32 C6 17 17 8 29 8 C39 8 46 14 50 22 C54 14 61 8 71 8 C83 8 94 17 94 32 C94 48 80 66 50 88 Z',
  sparkle: 'M50 4 C53 30 70 47 96 50 C70 53 53 70 50 96 C47 70 30 53 4 50 C30 47 47 30 50 4 Z',
  star: 'M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37 Z',
  ribbon: 'M50 42 C38 22 12 14 10 30 C8 46 30 52 50 46 C70 52 92 46 90 30 C88 14 62 22 50 42 Z M44 50 L26 92 L42 82 L50 94 L50 54 Z M56 50 L74 92 L58 82 L50 94 L50 54 Z',
  clover: 'M50 50 C38 34 38 10 50 10 C62 10 62 34 50 50 C66 38 90 38 90 50 C90 62 66 62 50 50 C62 66 62 90 50 90 C38 90 38 66 50 50 C34 62 10 62 10 50 C10 38 34 38 50 50 Z',
  leaf: 'M12 88 C8 40 40 8 90 10 C92 60 60 92 14 88 L40 60 C46 56 40 62 38 64 Z',
  crown: 'M8 76 L14 28 L34 50 L50 18 L66 50 L86 28 L92 76 Z M10 84 H90 V94 H10 Z',
  petal: 'M50 4 C84 26 84 74 50 96 C16 74 16 26 50 4 Z',
  dot: 'M50 14 A36 36 0 1 0 50.01 14 Z',
}
