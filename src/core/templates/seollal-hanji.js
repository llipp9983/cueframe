// 설날 복주머니 한지: 한지 바탕에 색동 테두리, 매화 가지, 흔들리는 복주머니, 붉은 현판에 새해 인사가 들어간다.
const pouch = (n, x, len, s, floatSpeed) => ({
  kind: 'Prop', name: `복주머니 ${n}`, file: `pouch-${n}.png`, x: x - 110, y: 12, w: 220, h: Math.round(len + 240 * s + 90), fx: { sway: 2.5, floatSpeed },
})
export default {
  id: 'seollal-hanji',
  name: '설날 복주머니 한지',
  description: '한지 바탕에 색동 테두리와 매화, 흔들리는 복주머니, 붉은 현판에 새해 인사가 들어가요',
  soonTitle: '곧 시작해요!',
  transition: 'curtain',
  font: 'Black Han Sans',
  chatPreset: '설날 한지',
  chat: { x: 1390, y: 460, width: 470, height: 530 },
  wait: [
    { kind: 'Background', file: 'bg.jpg' },
    { kind: 'Prop', name: '금빛 반짝이 A', file: 'sparkles-a.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 2.4 } },
    { kind: 'Prop', name: '금빛 반짝이 B', file: 'sparkles-b.png', x: 0, y: 0, w: 1920, h: 1080, fx: { twinkle: 0.9, floatSpeed: 3.3 } },
    pouch(1, 330, 40, 0.86, 3.6),
    pouch(2, 600, 100, 0.82, 4.4),
    pouch(3, 880, 30, 0.84, 3.9),
    pouch(4, 1130, 90, 0.8, 4.8),
    pouch(5, 1520, 70, 0.82, 4.1),
    pouch(6, 1740, 140, 0.8, 3.4),
    { kind: 'Particles', type: 'petal', opts: { count: 30, size: 20, speed: 13, sway: 80, color: '#FFB3C6' } },
    {
      kind: 'Text', name: '제목', role: 'title', mode: 'text', box: { x: 190, y: 392, w: 940, h: 140 },
      style: { content: '새해 복 많이 받으세요', fontSize: 100, color: '#FFF2CF', bold: false, letterSpacing: 2, shadow: true, shadowColor: '#2A0A10' },
      fx: { glow: 0.3, glowColor: '#F2CF6A' },
    },
    {
      kind: 'Text', name: '안내 문구', mode: 'text', box: { x: 190, y: 540, w: 940, h: 70 },
      style: { content: '곧 방송을 시작할게요', fontFamily: 'Gowun Dodum', fontSize: 46, color: '#F2CF6A', bold: true, letterSpacing: 2, shadow: true, shadowColor: '#2A0A10' },
    },
    {
      kind: 'Text', name: '카운트다운', role: 'countdown', mode: 'countdown', box: { x: 190, y: 618, w: 940, h: 100 },
      style: { prefix: '방송 시작까지', fontFamily: 'Do Hyeon', fontSize: 58, subScale: 0.5, color: '#FFF2CF', bold: false, letterSpacing: 3, shadow: true, shadowColor: '#2A0A10', endText: '새해 복 많이 받으세요' },
    },
    { kind: 'Chat' },
  ],
  soon: 'same',
}
