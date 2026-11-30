// 설날 새해 해돋이: 눈 덮인 한옥 마을 위로 새해 첫 해가 떠오르고 방패연이 하늘을 난다. 현판에 새해 인사가 들어간다.
export default {
  id: 'seollal-sunrise',
  name: '설날 새해 해돋이',
  description: '눈 덮인 한옥 마을 위로 새해 첫 해가 뜨고, 방패연이 나는 설날 아침',
  soonTitle: '곧 시작해요!',
  transition: 'iris',
  font: 'Black Han Sans',
  chatPreset: '설날 새벽',
  chat: { x: 1390, y: 380, width: 480, height: 600 },
  wait: [
    { kind: 'Background', file: 'bg.jpg' },
    { kind: 'Prop', name: '해 빛', file: 'sun-glow.png', x: 0, y: 0, w: 1920, h: 1080, fx: { pulse: 0.35, floatSpeed: 5 } },
    { kind: 'Prop', name: '새벽 안개 뒤', file: 'mist-a.png', x: 0, y: 0, w: 3840, h: 1080, fx: { scroll: 6 } },
    { kind: 'Prop', name: '새벽 안개 앞', file: 'mist-b.png', x: 0, y: 0, w: 3840, h: 1080, fx: { scroll: 11 } },
    { kind: 'Prop', name: '창문 불빛', file: 'windows-glow.png', x: 0, y: 0, w: 1920, h: 1080, fx: { pulse: 0.3, floatSpeed: 3.6 } },
    { kind: 'Prop', name: '방패연 1', file: 'kite-1.png', x: 1450, y: 40, w: 300, h: 760, fx: { sway: 4, float: 12, floatSpeed: 4 } },
    { kind: 'Prop', name: '방패연 2', file: 'kite-2.png', x: 1680, y: 150, w: 280, h: 700, fx: { sway: 5, float: 10, floatSpeed: 5.2 } },
    { kind: 'Prop', name: '방패연 3', file: 'kite-3.png', x: 120, y: 20, w: 260, h: 640, fx: { sway: 4.5, float: 14, floatSpeed: 4.6 } },
    { kind: 'Prop', name: '현판', file: 'plaque.png', x: 0, y: 0, w: 1920, h: 1080 },
    { kind: 'Particles', type: 'snow', opts: { count: 50, size: 7, speed: 12, sway: 40, color: '#FFFFFF' } },
    { kind: 'Particles', type: 'sparkle', opts: { count: 12, size: 14, speed: 12, sway: 30, color: '#FFE9A0' } },
    {
      kind: 'Text', name: '제목', role: 'title', mode: 'text', box: { x: 360, y: 168, w: 840, h: 110 },
      style: { content: '새해 복 많이 받으세요', fontSize: 78, color: '#FFF2CF', bold: false, letterSpacing: 2, shadow: true, shadowColor: '#2A0A10' },
      fx: { glow: 0.3, glowColor: '#F2CF6A' },
    },
    {
      kind: 'Text', name: '안내 문구', mode: 'text', box: { x: 380, y: 282, w: 800, h: 56 },
      style: { content: '곧 방송을 시작할게요', fontFamily: 'Gowun Dodum', fontSize: 38, color: '#F2CF6A', bold: true, letterSpacing: 2, shadow: true, shadowColor: '#2A0A10' },
    },
    {
      kind: 'Text', name: '카운트다운', role: 'countdown', mode: 'countdown', box: { x: 380, y: 336, w: 800, h: 80 },
      style: { prefix: '방송 시작까지', fontFamily: 'Do Hyeon', fontSize: 50, subScale: 0.5, color: '#FFF2CF', bold: false, letterSpacing: 3, shadow: true, shadowColor: '#2A0A10', endText: '새해 복 많이 받으세요' },
    },
    { kind: 'Chat' },
  ],
  soon: 'same',
}
