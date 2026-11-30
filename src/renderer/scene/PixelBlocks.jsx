import { useMemo } from 'react'
import { PIXEL } from '../../core/transitions.js'

// 도트 전환 덮개: 16x9 블록이 무작위 순서로 톡톡 나타나 화면을 덮고, 장면이 바뀐 뒤 같은 식으로 사라진다.
const COLORS = ['#2a1f4e', '#33265e', '#3d2f70', '#241a44']
export default function PixelBlocks({ phase }) {
  const blocks = useMemo(() => {
    const n = PIXEL.cols * PIXEL.rows
    // 같은 순서가 나오도록 씨앗이 고정된 섞기(피셔-예이츠)
    let a = 7919
    const rand = () => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    const order = Array.from({ length: n }, (_, i) => i)
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const rank = new Array(n)
    order.forEach((cell, idx) => (rank[cell] = idx))
    return Array.from({ length: n }, (_, i) => ({ i, delay: Math.round((rank[i] / n) * PIXEL.spread), color: COLORS[Math.floor(rand() * COLORS.length)] }))
  }, [])
  const inn = phase === 'in'
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none', overflow: 'hidden' }}>
      {blocks.map((b) => (
        <div
          key={b.i}
          style={{
            position: 'absolute',
            left: `${((b.i % PIXEL.cols) / PIXEL.cols) * 100}%`,
            top: `${(Math.floor(b.i / PIXEL.cols) / PIXEL.rows) * 100}%`,
            width: `${100 / PIXEL.cols + 0.1}%`,
            height: `${100 / PIXEL.rows + 0.2}%`,
            background: b.color,
            transform: inn ? undefined : 'scale(1.04)',
            animation: `${inn ? 'cf-pix-in' : 'cf-pix-out'} ${PIXEL.pop}ms steps(4, end) ${b.delay}ms both`,
          }}
        />
      ))}
    </div>
  )
}
