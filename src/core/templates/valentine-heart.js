// 밸런타인 초콜릿 하트: 분홍 하트 무늬 바탕, 레이스 테두리, 금테 두른 큰 하트 카드에 제목이 들어간다.
const pendant = (n, x, len, size, floatSpeed) => ({
  kind: 'Prop', name: `하트 장식 ${n}`, file: `pendant-${n}.png`, x: x - (size + 20), y: 40, w: size * 2 + 40, h: len + size * 2 + 30, fx: { sway: 4, floatSpeed },
})
export default {
  id: 'valentine-heart',
  name: '밸런타인 초콜릿 하트',
  description: '분홍 하트 무늬와 레이스 테두리, 금테 두른 큰 하트 카드에 제목이 들어가는 밸런타인 대기화면',
  soonTitle: '곧 시작해요!',
  transition: 'iris',
  font: 'Jua',
  chatPreset: '밸런타인',
  chat: { x: 1250, y: 345, width: 580, height: 520 },
  wait: [
    { kind: 'Background', file: 'bg.jpg' },
    { kind: 'Prop', name: '반짝이 A', file: 'sparkles-a.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 2.3 } },
    { kind: 'Prop', name: '반짝이 B', file: 'sparkles-b.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 3.2 } },
    pendant(1, 1120, 80, 54, 3.6),
    pendant(2, 1260, 150, 66, 4.4),
    pendant(3, 1420, 60, 48, 3.2),
    pendant(4, 1600, 170, 60, 4.8),
    pendant(5, 1760, 100, 52, 3.9),
    { kind: 'Particles', type: 'heart', opts: { count: 26, size: 26, speed: 14, sway: 50, color: '#FF6F96', direction: 'up' } },
    { kind: 'Particles', type: 'petal', opts: { count: 14, size: 22, speed: 12, sway: 60, color: '#FFD1DE' } },
    {
      kind: 'Text', name: '제목', role: 'title', mode: 'text', box: { x: 330, y: 330, w: 560, h: 130 },
      style: { content: '방송 준비중', fontSize: 104, color: '#B0214A', bold: false, letterSpacing: 2, shadow: false },
    },
    {
      kind: 'Text', name: '안내 문구', mode: 'text', box: { x: 340, y: 470, w: 540, h: 70 },
      style: { content: '달콤하게 기다려 주세요', fontFamily: 'Gowun Dodum', fontSize: 40, color: '#7A3A22', bold: true, letterSpacing: 1, shadow: false },
    },
    {
      kind: 'Text', name: '카운트다운', role: 'countdown', mode: 'countdown', box: { x: 350, y: 560, w: 520, h: 110 },
      style: { prefix: '방송 시작까지', fontFamily: 'Do Hyeon', fontSize: 62, subScale: 0.5, color: '#E23D6F', bold: false, letterSpacing: 3, shadow: false, endText: 'HAPPY VALENTINE' },
    },
    { kind: 'Chat' },
  ],
  soon: 'same',
}
