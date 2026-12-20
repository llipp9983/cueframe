// 대기화면 템플릿. 그림 파일은 assets/templates/<id>/ 에 있고(scripts/tpl/<id>.mjs 가 그린다),
// 각 템플릿의 레이어 구성은 src/core/templates/<id>.js 에 있다. 여기서는 그것을 프로젝트로 만든다.
//
// 템플릿 정의(src/core/templates/<id>.js 의 default export):
//   { id, name, description, transition, font, chatPreset, chat: {x,y,width,height}, wait: [레이어...], soon: [레이어...] | 'same' }
// 레이어는 뒤→앞 순서이고 종류는 다음과 같다. file 은 그 템플릿 폴더 안의 파일 이름.
//   { kind:'Background', file, fx? }                         1920x1080 배경
//   { kind:'Prop', name, file, x, y, w, h, fx?, opacity? }   자유롭게 놓는 그림(투명 PNG). 옆으로 흐르는 그림은 w 를 2배로(왼쪽 반 = 오른쪽 반)
//   { kind:'Text', name, role?, mode:'text'|'countdown'|'clock', box:{x,y,w,h}, style:{...textStyle}, fx? }
//        role 'title' = 곧 시작 장면에서 soonTitle 로 바뀜, 'countdown' = 곧 시작 장면에서 빠짐
//   { kind:'Particles', type, opts? }                        눈·꽃잎·별·하트·반짝이·거품
//   { kind:'Chat' }                                          채팅창(위치·크기는 chat, 모양은 chatPreset)
// soon 이 'same' 이면 wait 에서 role 'countdown' 문구와 채팅창을 빼고 role 'title' 문구를 soonTitle 로 바꾼다.
import { createLayer, CANVAS_W, CANVAS_H } from './layer.js'
import { defaultTextStyle } from './textStyle.js'
import { defaultParticles } from './particles.js'
import { normalizeChatStyle } from './chatStyle.js'
import { normalizeFx } from './fx.js'
import { BUILTIN_PRESETS } from './presets.js'
import { makeChat, makeParticles } from './scene.js'
import { emptyProject, newScene } from './project.js'
import { withDir } from './templatePack.js'
import skyOnline from './templates/sky-online.js'
import gamingRoom from './templates/gaming-room.js'
import winterPixel from './templates/winter-pixel.js'
import lofiWindow from './templates/lofi-window.js'
import starryNight from './templates/starry-night.js'
import neonCity from './templates/neon-city.js'
import sakuraCafe from './templates/sakura-cafe.js'
import sunsetBeach from './templates/sunset-beach.js'
import christmasAurora from './templates/christmas-aurora.js'
import christmasGift from './templates/christmas-gift.js'
import justChat from './templates/justchat.js'
import seollalHanji from './templates/seollal-hanji.js'
import seollalSunrise from './templates/seollal-sunrise.js'
import valentineHeart from './templates/valentine-heart.js'

/**
 * 모든 템플릿에 공통으로 비네트(가장자리를 은은하게 어둡게)를 깐다. 글자·채팅창 바로 아래, 그림 위에 놓인다.
 * t.vignette: 진하기(0~1). 0 이면 쓰지 않는다. 밝은 템플릿은 약하게.
 */
export function withVignette(t) {
  const v = t.vignette ?? 0.3
  if (!(v > 0)) return t
  const layer = { kind: 'Prop', name: '비네트', file: 'vignette.png', x: 0, y: 0, w: CANVAS_W, h: CANVAS_H, opacity: v }
  const put = (list) => {
    if (list.some((s) => s.file === 'vignette.png')) return list
    const at = list.findIndex((s) => s.kind === 'Text' || s.kind === 'Particles' || s.kind === 'Chat')
    return at < 0 ? [...list, layer] : [...list.slice(0, at), layer, ...list.slice(at)]
  }
  return { ...t, wait: put(t.wait), ...(Array.isArray(t.soon) ? { soon: put(t.soon) } : {}) }
}

export const TEMPLATES = [valentineHeart, seollalHanji, seollalSunrise, christmasAurora, christmasGift, skyOnline, gamingRoom, winterPixel, lofiWindow, starryNight, neonCity, sakuraCafe, sunsetBeach, ...justChat,
].map(withVignette)

const presetStyle = (name) => (BUILTIN_PRESETS.find((p) => p.name === name) ?? BUILTIN_PRESETS[0]).style

/** 템플릿의 채팅창 모양. 직접 담아 둔 것(chatStyle)이 있으면 그것, 없으면 프리셋. dir 이 있으면 그림 이름 앞에 폴더를 붙인다. */
export function chatStyleOf(t, dir = null) {
  const base = normalizeChatStyle(t.chatStyle ?? presetStyle(t.chatPreset))
  if (!dir) return base
  return { ...base, bgImage: withDir(dir, t.id, base.bgImage), images: base.images.map((i) => ({ ...i, src: withDir(dir, t.id, i.src) })) }
}

/**
 * "곧 시작" 장면의 제목. 카운트다운·채팅창이 빠져 화면이 비므로, 템플릿이 soonBox(자리)와 soonScale(글자 키우기)를 정해 두면
 * 제목을 가운데로 옮기고 크게 보여 준다.
 */
function soonTitleSpec(t, s) {
  const style = { ...s.style, content: t.soonTitle ?? '잠시 후 방송이 시작됩니다' }
  if (t.soonScale > 0) style.fontSize = Math.round((style.fontSize ?? 72) * t.soonScale)
  return { ...s, style, ...(t.soonBox ? { box: { ...t.soonBox } } : {}) }
}

/** 'same' 이면 wait 에서 곧 시작 장면용 목록을 만든다 */
export function soonSpecs(t) {
  if (Array.isArray(t.soon)) return t.soon
  return t.wait
    .filter((s) => s.kind !== 'Chat' && s.role !== 'countdown')
    .map((s) => (s.role === 'title' ? soonTitleSpec(t, s) : s))
}

function layerFromSpec(t, dir, s) {
  const f = (file) => `${dir}/${t.id}/${file}`
  const fx = s.fx ? normalizeFx(s.fx) : null
  switch (s.kind) {
    case 'Background':
      return createLayer('Background', { name: s.name ?? '배경', mediaPath: f(s.file), x: 0, y: 0, width: CANVAS_W, height: CANVAS_H, keepAspect: false, fx })
    case 'Prop':
      return createLayer('Prop', { name: s.name ?? '소품', mediaPath: f(s.file), x: s.x, y: s.y, width: s.w, height: s.h, opacity: s.opacity ?? 1, rotation: s.rotation ?? 0, flipX: s.flipX === true, fx })
    case 'Text': {
      const text = { ...defaultTextStyle(s.mode ?? 'text'), fontFamily: t.font ?? '', ...s.style }
      return createLayer('Text', { name: s.name ?? '문구', x: s.box.x, y: s.box.y, width: s.box.w, height: s.box.h, keepAspect: false, text, fx })
    }
    case 'Particles': {
      const pt = makeParticles(s.type)
      pt.particles = { ...defaultParticles(s.type), ...s.opts }
      return pt
    }
    case 'Chat': {
      const chat = makeChat()
      const c = t.chat ?? {}
      Object.assign(chat, { x: c.x ?? chat.x, y: c.y ?? chat.y, width: c.width ?? chat.width, height: c.height ?? chat.height })
      chat.chat = chatStyleOf(t, dir)
      return chat
    }
    default:
      throw new Error(`알 수 없는 템플릿 레이어: ${s.kind}`)
  }
}

export const templateLayers = (t, dir, which) => (which === 'soon' ? soonSpecs(t) : t.wait).map((s) => layerFromSpec(t, dir, s))

/** 템플릿의 화면 하나(which: 'wait' 대기 | 'soon' 곧 시작)를 레이어 목록으로. 카운트다운은 10분 뒤로 맞춰 둔다. */
export function templateSceneLayers(t, dir, which = 'wait', now = Date.now()) {
  const layers = templateLayers(t, dir, which)
  for (const l of layers) if (l.kind === 'Text' && l.text.mode === 'countdown') l.text = { ...l.text, targetAt: new Date(now + 10 * 60 * 1000).toISOString() }
  return layers
}

/** 템플릿 → 프로젝트(장면 2개: 대기, 곧 시작). dir = 템플릿 그림이 있는 폴더 */
export function buildTemplateProject(t, dir, now = Date.now()) {
  const base = emptyProject(t.name)
  const wait = newScene(t.sceneNames?.[0] ?? '대기 중', templateSceneLayers(t, dir, 'wait', now))
  // 카운트다운이 있는 대기 화면은 0이 되면 "곧 시작"으로 저절로 넘어가게 해 둔다([방송] 메뉴에서 끌 수 있다)
  if (wait.layers.some((l) => l.kind === 'Text' && l.text.mode === 'countdown')) wait.autoNext = true
  const soon = newScene(t.sceneNames?.[1] ?? '곧 시작', templateSceneLayers(t, dir, 'soon', now))
  const transitionImages = (t.transitionImages ?? []).map((f) => `${dir}/${t.id}/${f}`)
  return { ...base, output: { ...base.output, transition: t.transition ?? 'fade', transitionImages }, scenes: [wait, soon], activeSceneId: wait.id, layers: wait.layers }
}

/** 파일로 내보낼 정의(채팅창 모양을 프리셋 이름이 아니라 모양 그대로 담는다) */
export function exportDefinition(t) {
  const { id: _id, ...rest } = t
  return JSON.parse(JSON.stringify({ ...rest, chatStyle: chatStyleOf(t), soon: t.soon ?? 'same' }))
}

/**
 * 템플릿의 일부만 지금 프로젝트에 적용할 때 쓸 것들.
 *  chat: 채팅창 모양, transition/transitionImages: 장면 전환, motion: 움직임이 있는 레이어(분위기 효과, 흐르는·반짝이는·흔들리는 그림)
 */
export function templateParts(t, dir) {
  const fxMoves = (fx) => !!fx && (fx.scroll > 0 || fx.twinkle > 0 || fx.pulse > 0 || fx.float > 0 || fx.sway > 0 || fx.spin > 0)
  const motion = t.wait.filter((s) => s.kind === 'Particles' || (s.kind === 'Prop' && fxMoves(s.fx ? normalizeFx(s.fx) : null))).map((s) => layerFromSpec(t, dir, s))
  return {
    chat: chatStyleOf(t, dir),
    transition: t.transition ?? 'fade',
    transitionImages: (t.transitionImages ?? []).map((f) => `${dir}/${t.id}/${f}`),
    motion,
  }
}

/** 저챗 방 그림이 아닌 화면에서 캐릭터를 놓을 때 쓰는 자리 */
export const DEFAULT_SEATS = [{ cx: 700, bottom: 1000, h: 560 }]

/** 지금 장면의 배경이 저챗 템플릿 방 그림이면 그 방의 앉는 자리들, 아니면 기본 자리 */
export function seatsFor(layers) {
  const bg = (layers ?? []).find((l) => l.kind === 'Background')
  const id = /(jc-[a-z0-9-]+)[\\/][^\\/]*$/.exec(bg?.mediaPath ?? '')?.[1]
  return TEMPLATES.find((t) => t.id === id)?.seats ?? DEFAULT_SEATS
}

/** 그림(비율 유지)을 자리에 앉힌 위치와 크기. scale = 키 배율 */
export function fitToSeat(layer, seat, scale = 1) {
  const h = Math.max(8, Math.round(seat.h * scale))
  const w = Math.max(8, Math.round((layer.width / Math.max(1, layer.height)) * h))
  return { width: w, height: h, x: Math.round(seat.cx - w / 2), y: Math.round(seat.bottom - h) }
}
