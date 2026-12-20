// 저챗(저스트 채팅) 템플릿 8종: 캐릭터가 의자나 소파에 앉아 이야기하는 방 그림을 배경으로 쓰고, 오른쪽에 방 분위기에 맞춘 반투명 채팅창을 둔다.
// 방 그림은 그대로 쓰고(그림을 가리는 비네트·문구 없음), 캐릭터 그림(PNG)은 [＋ 추가 ▸ 캐릭터 그림 올리기…]로 소파·의자 위에 바로 앉힐 수 있다.
// seats: 캐릭터가 앉을 자리(방 그림 1920x1080 기준). cx = 가운데 x, bottom = 앉은 바닥 y, h = 앉은 캐릭터의 키
const make = (id, name, description, chatPreset, chat, seats) => ({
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
  seats,
  wait: [{ kind: 'Background', file: 'bg.jpg' }, { kind: 'Chat' }],
  soon: [{ kind: 'Background', file: 'bg.jpg' }],
})

const R = { x: 1390, y: 110, width: 490, height: 650 } // 오른쪽 기본 자리(아래 책상·키보드는 비워 둔다)

export default [
  make('jc-christmas-warm', '저챗 · 크리스마스 따뜻한 저녁', '벽난로와 트리가 있는 따뜻한 서재, 소파에 앉아 이야기하는 크리스마스 저녁', '저챗 따뜻한 저녁', { ...R }, [{ cx: 1000, bottom: 760, h: 420 }]),
  make('jc-christmas-snow', '저챗 · 크리스마스 눈 내린 블루', '하얀 트리와 눈 덮인 창가, 포근한 소파가 있는 푸른 겨울 거실', '저챗 눈 내린 블루', { ...R }, [{ cx: 940, bottom: 740, h: 460 }]),
  make('jc-sky-blue', '저챗 · 스카이 블루', '큰 창으로 하늘이 보이는 하늘색 방, 푹신한 소파 (평소용)', '저챗 스카이 블루', { ...R }, [{ cx: 1000, bottom: 900, h: 500 }]),
  make('jc-burgundy-dusk', '저챗 · 버건디 황혼', '노을 진 도시 야경과 붉은 조명이 있는 차분한 라운지 (평소용)', '저챗 버건디 황혼', { ...R }, [{ cx: 960, bottom: 760, h: 420 }]),
  make('jc-cream-sage', '저챗 · 크림 세이지', '아치 창과 식물이 있는 크림색 방, 햇살 드는 아늑한 소파 (평소용)', '저챗 크림 세이지', { ...R }, [{ cx: 820, bottom: 880, h: 440 }]),
  make('jc-violet-night', '저챗 · 바이올렛 나이트', '보랏빛 조명과 도시 야경이 보이는 밤의 방 (평소용)', '저챗 바이올렛 나이트', { ...R }, [{ cx: 880, bottom: 880, h: 440 }]),
  make('jc-seollal-morning', '저챗 · 설날 한옥 아침', '눈 쌓인 마당이 보이는 한옥 대청마루, 설날 아침', '저챗 한옥 아침', { ...R }, [{ cx: 960, bottom: 900, h: 480 }]),
  make('jc-seollal-evening', '저챗 · 설날 한옥 저녁', '달이 뜬 한옥 방, 복주머니와 다과상이 놓인 설날 저녁', '저챗 한옥 저녁', { ...R }, [{ cx: 640, bottom: 830, h: 420 }, { cx: 1250, bottom: 830, h: 420 }]),
]
