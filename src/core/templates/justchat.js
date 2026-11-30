// 저챗(저스트 채팅) 템플릿 8종: 캐릭터가 의자나 소파에 앉아 이야기하는 방 그림을 배경으로 쓰고, 오른쪽에 방 분위기에 맞춘 반투명 채팅창을 둔다.
// 방 그림은 그대로 쓰고(그림을 가리는 비네트·문구 없음), 캐릭터 그림(PNG)은 [＋ 추가 ▸ 소품 추가…]로 소파·의자 위에 올리면 된다.
const make = (id, name, description, chatPreset, chat) => ({
  id,
  name,
  description,
  justChat: true,
  font: '',
  vignette: 0, // 그림 그대로
  transition: 'fade',
  sceneNames: ['저스트 채팅', '채팅 없이'],
  chatPreset,
  chat,
  wait: [{ kind: 'Background', file: 'bg.jpg' }, { kind: 'Chat' }],
  soon: [{ kind: 'Background', file: 'bg.jpg' }],
})

const R = { x: 1390, y: 110, width: 490, height: 650 } // 오른쪽 기본 자리(아래 책상·키보드는 비워 둔다)

export default [
  make('jc-christmas-warm', '저챗 · 크리스마스 따뜻한 저녁', '벽난로와 트리가 있는 따뜻한 서재, 소파에 앉아 이야기하는 크리스마스 저녁', '저챗 따뜻한 저녁', { ...R }),
  make('jc-christmas-snow', '저챗 · 크리스마스 눈 내린 블루', '하얀 트리와 눈 덮인 창가, 포근한 소파가 있는 푸른 겨울 거실', '저챗 눈 내린 블루', { ...R }),
  make('jc-sky-blue', '저챗 · 스카이 블루', '큰 창으로 하늘이 보이는 하늘색 방, 푹신한 소파 (평소용)', '저챗 스카이 블루', { ...R }),
  make('jc-burgundy-dusk', '저챗 · 버건디 황혼', '노을 진 도시 야경과 붉은 조명이 있는 차분한 라운지 (평소용)', '저챗 버건디 황혼', { ...R }),
  make('jc-cream-sage', '저챗 · 크림 세이지', '아치 창과 식물이 있는 크림색 방, 햇살 드는 아늑한 소파 (평소용)', '저챗 크림 세이지', { ...R }),
  make('jc-violet-night', '저챗 · 바이올렛 나이트', '보랏빛 조명과 도시 야경이 보이는 밤의 방 (평소용)', '저챗 바이올렛 나이트', { ...R }),
  make('jc-seollal-morning', '저챗 · 설날 한옥 아침', '눈 쌓인 마당이 보이는 한옥 대청마루, 설날 아침', '저챗 한옥 아침', { ...R }),
  make('jc-seollal-evening', '저챗 · 설날 한옥 저녁', '달이 뜬 한옥 방, 복주머니와 다과상이 놓인 설날 저녁', '저챗 한옥 저녁', { ...R }),
]
