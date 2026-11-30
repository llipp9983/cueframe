// 크리스마스 선물 포장: 짙은 초록 포장지와 금빛 리본 테두리, 위에서 흔들리는 장식 공, 선물 꼬리표에 제목이 들어간다.
const bauble = (n, x, len, floatSpeed) => ({
  kind: 'Prop', name: `장식 공 ${n}`, file: `bauble-${n}.png`, x: x - 85, y: 60, w: 170, h: len + 190, fx: { sway: 3, floatSpeed },
})
export default {
  id: 'christmas-gift',
  name: '크리스마스 선물 포장',
  description: '초록 포장지와 금빛 리본, 흔들리는 장식 공 아래 선물 꼬리표에 제목이 들어가요',
  soonTitle: '곧 시작해요!',
  transition: 'star',
  font: 'Black Han Sans',
  chatPreset: '크리스마스 선물',
  chat: { x: 1260, y: 440, width: 560, height: 520 },
  wait: [
    { kind: 'Background', file: 'bg.jpg' },
    { kind: 'Prop', name: '반짝이 A', file: 'sparkles-a.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 2.2 } },
    { kind: 'Prop', name: '반짝이 B', file: 'sparkles-b.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 3.1 } },
    bauble(1, 480, 60, 3.4),
    bauble(2, 700, 40, 4.2),
    bauble(3, 930, 30, 3.8),
    bauble(4, 1480, 170, 4.6),
    bauble(5, 1680, 100, 3.2),
    { kind: 'Particles', type: 'snow', opts: { count: 50, size: 8, speed: 11, sway: 40, color: '#FFFFFF' } },
    {
      kind: 'Text', name: '제목', role: 'title', mode: 'text', box: { x: 300, y: 340, w: 760, h: 150 },
      style: { content: '방송 준비중', fontSize: 118, color: '#A51D25', bold: false, letterSpacing: 2, shadow: false },
    },
    {
      kind: 'Text', name: '안내 문구', mode: 'text', box: { x: 300, y: 500, w: 760, h: 80 },
      style: { content: '잠시만 기다려 주세요', fontFamily: 'Jua', fontSize: 52, color: '#14573D', bold: false, letterSpacing: 1, shadow: false },
    },
    {
      kind: 'Text', name: '카운트다운', role: 'countdown', mode: 'countdown', box: { x: 300, y: 580, w: 760, h: 110 },
      style: { prefix: '방송 시작까지', fontFamily: 'Do Hyeon', fontSize: 64, subScale: 0.5, color: '#C4262E', bold: false, letterSpacing: 3, shadow: false, endText: 'MERRY CHRISTMAS' },
    },
    { kind: 'Chat' },
  ],
  soon: 'same',
}
