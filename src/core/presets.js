// 기본 채팅 프리셋 31종: 기본 3 + 디자인 6 + 템플릿 22(겨울·크리스마스 5, 설날 2, 저챗 8 포함). (순서 고정)
import { defaultChatStyle, normalizeChatStyle } from './chatStyle.js'

const mk = (name, group, patch) => ({ name, group, style: normalizeChatStyle({ ...defaultChatStyle(), ...patch }) })
// 도형 장식: anchor(기준 모서리)에서 x,y 만큼 안쪽에 둔다. 제목 띠는 약 49px, 하단 띠는 약 40px 높이라 그 안에 가운데 맞춰 둔다.
const sh = (shape, anchor, x, y, size, color, rotation = 0, front = true) => ({ shape, anchor, x, y, size, color, rotation, front })

export const BUILTIN_PRESETS = [
  // ── 기본 3
  mk('기본 어두운 창', '기본', {}),
  mk('기본 밝은 창', '기본', {
    bgColor: '#F4F5F7', bgColor2: '#F4F5F7', bgOpacity: 0.92, borderColor: '#C9CED4', textColor: '#1F2328',
    nickColor: '#0E8F73', bubbleColor: '#FFFFFF', bubbleColor2: '#FFFFFF', bubbleBorderColor: '#DADFE4',
    shadow: false, titleBg: '#E3E6EA', titleColor: '#1F2328', footerBg: '#E3E6EA', footerColor: '#59616A',
    streamerNickColor: '#B8741A', streamerBubbleColor: '#FFF2D6',
  }),
  mk('투명 오버레이', '기본', {
    bgOpacity: 0, borderWidth: 0, bubble: false, shadow: true, titleBg: '#000000', footerBg: '#000000', radius: 0,
  }),
  // ── 디자인 6
  mk('파스텔 핑크', '디자인', {
    bgColor: '#FFE3EC', bgColor2: '#FFF4F8', bgOpacity: 0.95, borderColor: '#FF8FB1', borderWidth: 4, radius: 28,
    textColor: '#5A2A3C', nickColor: '#E0457B', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF0F5', bubbleBorderColor: '#FFB6CC',
    bubbleRadius: 22, shadow: false, titleBg: '#FF8FB1', titleColor: '#FFFFFF', footerBg: '#FFC4D6', footerColor: '#8C3B57',
    streamerNickColor: '#9C3BD6', streamerBubbleColor: '#F3E3FF',
  }),
  mk('민트 소다', '디자인', {
    bgColor: '#D9FAF0', bgColor2: '#EFFFFA', bgOpacity: 0.95, borderColor: '#4FD1B1', borderWidth: 4, radius: 24,
    textColor: '#12413A', nickColor: '#0E8F73', bubbleColor: '#FFFFFF', bubbleColor2: '#F4FFFC', bubbleBorderColor: '#9FE8D4',
    shadow: false, pattern: 'dots', patternColor: '#4FD1B1', patternOpacity: 0.12, titleBg: '#4FD1B1', titleColor: '#07130F',
    footerBg: '#A9EEDC', footerColor: '#12413A', streamerNickColor: '#B8741A', streamerBubbleColor: '#FFF0B8',
  }),
  mk('네온 사이버', '디자인', {
    bgColor: '#0A0420', bgColor2: '#1B0B3A', bgOpacity: 0.9, borderColor: '#FF2BD6', borderWidth: 3, radius: 6,
    textColor: '#E6F7FF', nickColor: '#00E5FF', bubbleColor: '#14093A', bubbleColor2: '#2A0E52', bubbleBorderColor: '#00E5FF',
    glow: true, glowColor: '#FF2BD6', pattern: 'grid', patternColor: '#00E5FF', patternOpacity: 0.1,
    titleBg: '#1B0B3A', titleColor: '#00E5FF', footerBg: '#1B0B3A', footerColor: '#FF2BD6',
  }),
  mk('레트로 터미널', '디자인', {
    bgColor: '#051A08', bgColor2: '#051A08', bgOpacity: 0.95, borderColor: '#39FF14', borderWidth: 2, radius: 0,
    textColor: '#7CFF6B', nickColor: '#B6FF9E', bubble: false, shadow: false, glow: true, glowColor: '#39FF14',
    pattern: 'stripes', patternColor: '#39FF14', patternOpacity: 0.06, titleBg: '#0A2E10', titleColor: '#39FF14',
    footerBg: '#0A2E10', footerColor: '#39FF14', direction: 'bottom-up',
  }),
  mk('미니멀 화이트', '디자인', {
    bgColor: '#FFFFFF', bgColor2: '#FFFFFF', bgOpacity: 0.96, borderColor: '#E1E4E8', borderWidth: 1, radius: 10,
    textColor: '#24292F', nickColor: '#24292F', bubble: false, shadow: false, titleBg: '#FFFFFF', titleColor: '#24292F',
    footerBg: '#FFFFFF', footerColor: '#8B949E', streamerNickColor: '#0969DA',
  }),
  mk('다크 골드', '디자인', {
    bgColor: '#14110A', bgColor2: '#262012', bgOpacity: 0.92, borderColor: '#D4AF37', borderWidth: 3, radius: 10,
    textColor: '#F3E9C8', nickColor: '#D4AF37', bubbleColor: '#1D1810', bubbleColor2: '#2B2314', bubbleBorderColor: '#8A6D1F',
    titleBg: '#2B2314', titleColor: '#D4AF37', footerBg: '#2B2314', footerColor: '#B39640', streamerNickColor: '#FFE08A',
  }),
  // ── 템플릿 7
  mk('하트 편지지', '템플릿', {
    title: 'LOVE LETTER', footer: '오늘도 와줘서 고마워요', bgColor: '#FFF1F5', bgColor2: '#FFD9E6', bgOpacity: 1,
    borderColor: '#FF6F9C', borderWidth: 4, radius: 30, textColor: '#6B2640', nickColor: '#E0457B', bubbleColor: '#FFFFFF',
    bubbleColor2: '#FFE9F0', bubbleBorderColor: '#FFB3CB', shadow: false, stitch: true, stitchColor: '#FF6F9C',
    pattern: 'dots', patternColor: '#FF6F9C', patternOpacity: 0.1, titleBg: '#FF6F9C', titleColor: '#FFFFFF', footerBg: '#FFC1D5',
    footerColor: '#8C2B52', profileCircle: true, streamerNickColor: '#B0246B', streamerBubbleColor: '#FFD2E3',
    shapes: [sh('heart', 'tl', 12, 10, 30, '#FFFFFF', -12), sh('heart', 'tr', 12, 10, 30, '#FFFFFF', 12), sh('heart', 'bl', 12, 8, 24, '#FF6F9C', -10), sh('heart', 'br', 12, 8, 24, '#FF6F9C', 10)],
  }),
  mk('별빛 밤하늘', '템플릿', {
    title: 'STAR NIGHT', footer: '별이 빛나는 밤', bgColor: '#0B1030', bgColor2: '#2A1B5E', bgOpacity: 0.96, borderColor: '#FFD86B',
    borderWidth: 3, radius: 22, textColor: '#F2F4FF', nickColor: '#FFD86B', bubbleColor: '#1A1F4D', bubbleColor2: '#2C2766',
    bubbleBorderColor: '#6A63C9', glow: true, glowColor: '#FFD86B', titleBg: '#1A1F4D', titleColor: '#FFD86B', footerBg: '#1A1F4D',
    footerColor: '#B9B4FF', pattern: 'dots', patternColor: '#FFFFFF', patternOpacity: 0.12,
    shapes: [sh('star', 'tl', 12, 10, 30, '#FFD86B', -10), sh('star', 'tr', 12, 10, 30, '#FFD86B', 10), sh('sparkle', 'bl', 12, 8, 24, '#FFD86B'), sh('sparkle', 'br', 12, 8, 24, '#FFD86B')],
  }),
  mk('클로버 정원', '템플릿', {
    title: 'LUCKY GARDEN', footer: '행운을 나눠 드려요', bgColor: '#E6F6DA', bgColor2: '#C7EBB0', bgOpacity: 1, borderColor: '#4CAF50',
    borderWidth: 4, radius: 26, textColor: '#1F4A22', nickColor: '#2E7D32', bubbleColor: '#FFFFFF', bubbleColor2: '#F2FBEA',
    bubbleBorderColor: '#9ED68A', shadow: false, stitch: true, stitchColor: '#4CAF50', titleBg: '#4CAF50', titleColor: '#FFFFFF',
    footerBg: '#A5DB8C', footerColor: '#1F4A22', streamerNickColor: '#B8741A', streamerBubbleColor: '#FFF0B8',
    shapes: [sh('clover', 'tl', 12, 9, 32, '#E8F5E9', -10), sh('clover', 'tr', 12, 9, 32, '#E8F5E9', 10), sh('leaf', 'bl', 12, 8, 24, '#2E7D32', -20), sh('leaf', 'br', 12, 8, 24, '#2E7D32', 20)],
  }),
  mk('리본 선물', '템플릿', {
    title: 'GIFT BOX', footer: '선물 같은 하루', bgColor: '#FFF4E5', bgColor2: '#FFE0B8', bgOpacity: 1, borderColor: '#E53935', borderWidth: 5,
    radius: 14, textColor: '#5C2A1A', nickColor: '#C62828', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF4E5', bubbleBorderColor: '#F0B27A',
    shadow: false, pattern: 'stripes', patternColor: '#E53935', patternOpacity: 0.07, titleBg: '#E53935', titleColor: '#FFFFFF',
    footerBg: '#FFBF80', footerColor: '#5C2A1A', stitch: true, stitchColor: '#FFFFFF', streamerNickColor: '#B8741A', streamerBubbleColor: '#FFE0B2',
    shapes: [sh('ribbon', 'tl', 12, 9, 32, '#FFE0A3'), sh('ribbon', 'tr', 12, 9, 32, '#FFE0A3'), sh('ribbon', 'bl', 12, 8, 24, '#E53935'), sh('ribbon', 'br', 12, 8, 24, '#E53935')],
  }),
  mk('왕관 로열', '템플릿', {
    title: 'ROYAL CHAT', footer: 'Long live the stream', bgColor: '#2B0F3F', bgColor2: '#4B1A6E', bgOpacity: 0.97, borderColor: '#FFD04A',
    borderWidth: 4, radius: 18, textColor: '#FFF2D0', nickColor: '#FFD04A', bubbleColor: '#3A1856', bubbleColor2: '#552277',
    bubbleBorderColor: '#FFD04A', titleBg: '#FFD04A', titleColor: '#2B0F3F', footerBg: '#3A1856', footerColor: '#FFD04A',
    crown: true, profileCircle: true, streamerNickColor: '#FFFFFF', streamerBubbleColor: '#6B2A94',
    shapes: [sh('crown', 'tl', 12, 9, 32, '#2B0F3F', -8), sh('crown', 'tr', 12, 9, 32, '#2B0F3F', 8), sh('sparkle', 'bl', 12, 9, 22, '#FFD04A'), sh('sparkle', 'br', 12, 9, 22, '#FFD04A')],
  }),
  mk('잎사귀 숲', '템플릿', {
    title: 'FOREST', footer: '조용한 숲속 대기실', bgColor: '#12261B', bgColor2: '#1F3D2B', bgOpacity: 0.95, borderColor: '#7BC47F', borderWidth: 3,
    radius: 20, textColor: '#E7F5E4', nickColor: '#A5E1A0', bubbleColor: '#1B3626', bubbleColor2: '#244633', bubbleBorderColor: '#4C8F55',
    shadow: true, titleBg: '#244633', titleColor: '#BFEFB9', footerBg: '#244633', footerColor: '#8FCB93', pattern: 'checks',
    patternColor: '#7BC47F', patternOpacity: 0.05,
    shapes: [sh('leaf', 'tl', 12, 10, 30, '#A5E1A0', -20), sh('leaf', 'tr', 12, 10, 30, '#A5E1A0', 20), sh('leaf', 'bl', 12, 8, 24, '#7BC47F', -20), sh('leaf', 'br', 12, 8, 24, '#7BC47F', 20)],
  }),
  mk('반짝이 파티', '템플릿', {
    title: 'PARTY TIME', footer: '함께라서 즐거워요', bgColor: '#FFF0FB', bgColor2: '#E4F2FF', bgOpacity: 1, borderColor: '#B66DFF', borderWidth: 4,
    radius: 28, textColor: '#3A2A5C', nickColor: '#8A3FFC', bubbleColor: '#FFFFFF', bubbleColor2: '#F6EEFF', bubbleBorderColor: '#D5B3FF',
    shadow: false, stitch: true, stitchColor: '#B66DFF', titleBg: '#B66DFF', titleColor: '#FFFFFF', footerBg: '#CBA6FF',
    footerColor: '#3A2A5C', pattern: 'dots', patternColor: '#B66DFF', patternOpacity: 0.1, profileCircle: true, streamerNickColor: '#6A1FD0', streamerBubbleColor: '#EAD9FF',
    shapes: [sh('sparkle', 'tl', 12, 8, 34, '#FFD93D'), sh('sparkle', 'tr', 12, 8, 34, '#FFFFFF'), sh('star', 'bl', 12, 8, 24, '#FF6F9C', -12), sh('star', 'br', 12, 8, 24, '#5CC8FF', 12)],
  }),
  // ── 겨울·크리스마스 5 (템플릿 그룹)
  mk('밸런타인', '템플릿', {
    title: 'SWEET CHAT', footer: '달콤한 하루 되세요', bgColor: '#FFE3EB', bgColor2: '#FFC2D4', bgOpacity: 0.92, borderColor: '#F2CF6A', borderWidth: 4, radius: 22,
    textColor: '#5A1A30', nickColor: '#C42A5C', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF1F4', bubbleBorderColor: '#F6A9BD', shadow: false, stitch: true, stitchColor: '#FFFFFF',
    pattern: 'dots', patternColor: '#FFFFFF', patternOpacity: 0.25, titleBg: '#E23D6F', titleColor: '#FFFFFF', footerBg: '#7A3A22', footerColor: '#FFE3C8',
    streamerNickColor: '#8C1C3D', streamerBubbleColor: '#FFD1DE',
    shapes: [sh('heart', 'tl', 12, 8, 28, '#E23D6F', -10), sh('heart', 'tr', 12, 8, 28, '#E23D6F', 10), sh('heart', 'bl', 12, 8, 22, '#FF9DB8', -15), sh('heart', 'br', 12, 8, 22, '#FF9DB8', 15)],
  }),
  mk('크리스마스 선물', '템플릿', {
    title: 'MERRY CHRISTMAS', footer: '메리 크리스마스!', bgColor: '#0F3D2A', bgColor2: '#1E6B46', bgOpacity: 0.96, borderColor: '#E0B84A', borderWidth: 4,
    radius: 20, textColor: '#4A2418', nickColor: '#C42A32', bubbleColor: '#FFF6E0', bubbleColor2: '#FFE9C4', bubbleBorderColor: '#E0B84A',
    shadow: false, stitch: true, stitchColor: '#F6EAD0', titleBg: '#C42A32', titleColor: '#FFF6E0', footerBg: '#C42A32', footerColor: '#FFF6E0',
    pattern: 'dots', patternColor: '#FFFFFF', patternOpacity: 0.08, streamerNickColor: '#9A1C24', streamerBubbleColor: '#FFD9D0',
    shapes: [sh('star', 'tl', 12, 8, 30, '#FFD24A', -10), sh('star', 'tr', 12, 8, 30, '#FFD24A', 10), sh('leaf', 'bl', 12, 8, 26, '#2F8A4C', -20), sh('leaf', 'br', 12, 8, 26, '#2F8A4C', 20)],
  }),
  mk('눈꽃 유리', '템플릿', {
    title: 'WINTER CHAT', footer: '눈 오는 밤 따뜻한 대화', bgColor: '#E6F4FF', bgColor2: '#BCDDF6', bgOpacity: 0.74, borderColor: '#FFFFFF', borderWidth: 3, radius: 26,
    textColor: '#1D3A5A', nickColor: '#2A7AB8', bubbleColor: '#FFFFFF', bubbleColor2: '#EAF6FF', bubbleOpacity: 0.86, bubbleBorderColor: '#CFE8FB',
    shadow: false, glow: true, glowColor: '#BFE6FF', titleBg: '#7FC3EE', titleColor: '#FFFFFF', footerBg: '#9BD0F2', footerColor: '#1D3A5A',
    pattern: 'dots', patternColor: '#FFFFFF', patternOpacity: 0.3, streamerNickColor: '#1B5E9A', streamerBubbleColor: '#D7ECFF',
    shapes: [sh('sparkle', 'tl', 12, 8, 30, '#FFFFFF'), sh('sparkle', 'tr', 12, 8, 30, '#FFFFFF'), sh('sparkle', 'br', 12, 8, 24, '#FFFFFF')],
  }),
  mk('캔디 케인', '템플릿', {
    title: 'CANDY CANE', footer: '달콤한 하루 되세요', bgColor: '#FFFAF8', bgColor2: '#FFE9E6', bgOpacity: 1, borderColor: '#D03A38', borderWidth: 5, radius: 22,
    textColor: '#4A2220', nickColor: '#D03A38', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF1EF', bubbleBorderColor: '#F2A0A0', shadow: false,
    stitch: true, stitchColor: '#FFFFFF', pattern: 'stripes', patternColor: '#D03A38', patternOpacity: 0.1, titleBg: '#D03A38', titleColor: '#FFFFFF',
    footerBg: '#2F8A4C', footerColor: '#FFFFFF', streamerNickColor: '#2F8A4C', streamerBubbleColor: '#DDF3E3',
    shapes: [sh('heart', 'tl', 12, 8, 26, '#FFFFFF', -12), sh('heart', 'tr', 12, 8, 26, '#FFFFFF', 12), sh('ribbon', 'bl', 12, 6, 30, '#D03A38'), sh('ribbon', 'br', 12, 6, 30, '#2F8A4C')],
  }),
  mk('벽난로 불빛', '템플릿', {
    title: 'FIRESIDE', footer: '따뜻한 이야기를 나눠요', bgColor: '#1C0F0A', bgColor2: '#3A1A10', bgOpacity: 0.95, borderColor: '#FF9A3A', borderWidth: 3, radius: 14,
    textColor: '#FFE6C8', nickColor: '#FFB35A', bubbleColor: '#2A150E', bubbleColor2: '#3B1D12', bubbleBorderColor: '#6A3418', glow: true, glowColor: '#FF7A1A',
    titleBg: '#4A2012', titleColor: '#FFB35A', footerBg: '#4A2012', footerColor: '#E8B27A', streamerNickColor: '#FFD27A', streamerBubbleColor: '#5A2A14',
    shapes: [sh('sparkle', 'tl', 12, 8, 26, '#FF9A3A'), sh('sparkle', 'tr', 12, 8, 26, '#FFD27A')],
  }),
  mk('도트 창', '템플릿', {
    title: 'PIXEL CHAT', footer: 'PRESS START', bgColor: '#EFE9FF', bgColor2: '#D9CCFF', bgOpacity: 1, borderColor: '#3A2B5E', borderWidth: 6, radius: 0,
    textColor: '#2D2250', nickColor: '#6A4AD8', bubbleColor: '#FFFFFF', bubbleColor2: '#FFFFFF', bubbleBorderColor: '#3A2B5E', bubbleBorderWidth: 2, bubbleRadius: 0,
    shadow: false, pattern: 'checks', patternColor: '#3A2B5E', patternOpacity: 0.07, titleBg: '#6A4AD8', titleColor: '#FFFFFF', footerBg: '#3A2B5E', footerColor: '#D9CCFF',
    streamerNickColor: '#D8324A', streamerBubbleColor: '#FFE0E6',
    shapes: [sh('star', 'tl', 12, 8, 22, '#FFD93D'), sh('star', 'tr', 12, 8, 22, '#FFD93D')],
  }),
  // ── 설날 2 (템플릿 그룹)
  mk('설날 한지', '템플릿', {
    title: '새해 복 많이 받으세요', footer: '복 많이 받으세요', bgColor: '#FFF6E2', bgColor2: '#F3E2BC', bgOpacity: 0.94, borderColor: '#D7283A', borderWidth: 5, radius: 14,
    textColor: '#3A2418', nickColor: '#C21F32', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF1D2', bubbleBorderColor: '#E3C98A', shadow: false,
    stitch: true, stitchColor: '#2A63C4', pattern: 'grid', patternColor: '#B08A3A', patternOpacity: 0.08, titleBg: '#D7283A', titleColor: '#FFF6E0',
    footerBg: '#2A63C4', footerColor: '#FFFFFF', streamerNickColor: '#1F4FA8', streamerBubbleColor: '#DCE8FF',
    shapes: [sh('sparkle', 'tl', 12, 8, 26, '#F2C14E'), sh('sparkle', 'tr', 12, 8, 26, '#F2C14E'), sh('star', 'bl', 12, 6, 22, '#F2C14E'), sh('star', 'br', 12, 6, 22, '#F2C14E')],
  }),
  mk('설날 새벽', '템플릿', {
    title: 'HAPPY NEW YEAR', footer: '새해 첫 방송', bgColor: '#1B1C4A', bgColor2: '#3A2C6E', bgOpacity: 0.88, borderColor: '#F2CF6A', borderWidth: 3, radius: 18,
    textColor: '#FFF4DC', nickColor: '#FFD88A', bubbleColor: '#2A2A66', bubbleColor2: '#3C3478', bubbleBorderColor: '#7A6AC0', glow: true, glowColor: '#FFD88A',
    titleBg: '#7A1E2A', titleColor: '#F2CF6A', footerBg: '#7A1E2A', footerColor: '#F2CF6A', streamerNickColor: '#FFE9A0', streamerBubbleColor: '#5A2A5A',
    shapes: [sh('star', 'tl', 12, 8, 24, '#F2CF6A'), sh('star', 'tr', 12, 8, 24, '#F2CF6A'), sh('sparkle', 'bl', 12, 6, 22, '#FFE9A0'), sh('sparkle', 'br', 12, 6, 22, '#FFE9A0')],
  }),
  // ── 저챗 8 (저챗 템플릿에 들어가는 대화창 틀: 방 그림이 비치는 반투명 프레임)
  mk('저챗 따뜻한 저녁', '템플릿', {
    bgColor: '#2A130E', bgColor2: '#3C1E14', bgOpacity: 0.55, borderColor: '#D9A441', borderWidth: 7, radius: 22, textColor: '#FFEBD0', nickColor: '#FFC46B', bubbleColor: '#3A1D14', bubbleColor2: '#4A2618', bubbleOpacity: 0.88, bubbleBorderColor: '#8A5A30', shadow: false, glow: true, glowColor: '#FFB347', streamerNickColor: '#FFE08A', streamerBubbleColor: '#6A2A1E',
  }),
  mk('저챗 눈 내린 블루', '템플릿', {
    bgColor: '#FFFFFF', bgColor2: '#E3F0FB', bgOpacity: 0.55, borderColor: '#C4DDF3', borderWidth: 8, radius: 26, textColor: '#27476B', nickColor: '#4A86C8', bubbleColor: '#FFFFFF', bubbleColor2: '#F2F8FE', bubbleOpacity: 0.9, bubbleBorderColor: '#D3E6F7', shadow: false, glow: true, glowColor: '#FFFFFF', streamerNickColor: '#1F5FA8', streamerBubbleColor: '#DCEBFA',
  }),
  mk('저챗 스카이 블루', '템플릿', {
    bgColor: '#EAF4FF', bgColor2: '#D6E9FF', bgOpacity: 0.6, borderColor: '#9CC4F0', borderWidth: 9, radius: 30, textColor: '#24406E', nickColor: '#3A78D6', bubbleColor: '#FFFFFF', bubbleColor2: '#F4F9FF', bubbleOpacity: 0.9, bubbleBorderColor: '#CFE0FA', shadow: false, glow: true, glowColor: '#FFFFFF', streamerNickColor: '#1B4FA8', streamerBubbleColor: '#D9E8FF',
  }),
  mk('저챗 버건디 황혼', '템플릿', {
    bgColor: '#26090F', bgColor2: '#3A1019', bgOpacity: 0.6, borderColor: '#C0405A', borderWidth: 7, radius: 18, textColor: '#FFE8EA', nickColor: '#FF8AA0', bubbleColor: '#3A1620', bubbleColor2: '#4A1C28', bubbleOpacity: 0.88, bubbleBorderColor: '#7A2C3C', shadow: false, glow: true, glowColor: '#FF4A6A', streamerNickColor: '#FFC1CD', streamerBubbleColor: '#5A2030',
  }),
  mk('저챗 크림 세이지', '템플릿', {
    bgColor: '#FBF5E6', bgColor2: '#F1EAD2', bgOpacity: 0.66, borderColor: '#A9BF9A', borderWidth: 8, radius: 26, textColor: '#45463A', nickColor: '#6B8C55', bubbleColor: '#FFFDF4', bubbleColor2: '#F7F2E0', bubbleOpacity: 0.92, bubbleBorderColor: '#D9D6B8', shadow: false, streamerNickColor: '#4F7340', streamerBubbleColor: '#E3EEDC',
  }),
  mk('저챗 바이올렛 나이트', '템플릿', {
    bgColor: '#190F30', bgColor2: '#2A1A4C', bgOpacity: 0.62, borderColor: '#A98CF0', borderWidth: 7, radius: 22, textColor: '#F0E8FF', nickColor: '#C9A6FF', bubbleColor: '#2A1E4E', bubbleColor2: '#382A66', bubbleOpacity: 0.88, bubbleBorderColor: '#6A56B0', shadow: false, glow: true, glowColor: '#9A7CFF', streamerNickColor: '#E6D6FF', streamerBubbleColor: '#4A2E7A',
  }),
  mk('저챗 한옥 아침', '템플릿', {
    bgColor: '#FFFAF0', bgColor2: '#F6EBD6', bgOpacity: 0.7, borderColor: '#C9A779', borderWidth: 8, radius: 12, textColor: '#4A3424', nickColor: '#B0463A', bubbleColor: '#FFFFFF', bubbleColor2: '#FFF6E4', bubbleOpacity: 0.92, bubbleBorderColor: '#E0CFAE', shadow: false, stitch: true, stitchColor: '#C9A779', streamerNickColor: '#8F2A22', streamerBubbleColor: '#F6DAD2',
  }),
  mk('저챗 한옥 저녁', '템플릿', {
    bgColor: '#2A1A14', bgColor2: '#3A241A', bgOpacity: 0.64, borderColor: '#D9A441', borderWidth: 7, radius: 12, textColor: '#FFE9C8', nickColor: '#FFB347', bubbleColor: '#3A2418', bubbleColor2: '#4A2E1E', bubbleOpacity: 0.88, bubbleBorderColor: '#7A5430', shadow: false, glow: true, glowColor: '#FFB347', stitch: true, stitchColor: '#D9A441', streamerNickColor: '#FFD98A', streamerBubbleColor: '#5A3020',
  }),
]

export const PRESET_GROUPS = ['기본', '디자인', '템플릿']
