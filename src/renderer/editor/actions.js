import { useStore } from '../store.js'
import { api } from '../api.js'
import { createLayer, isVideoPath, fileNameOf } from '../../core/layer.js'
import { parseProject, serializeProject } from '../../core/project.js'
import { normalizeChatStyle } from '../../core/chatStyle.js'
import { BUILTIN_PRESETS } from '../../core/presets.js'
import { donationMessage, SAMPLE_DONATIONS } from '../../core/donation.js'
import {
  insertLayer, hasKind, makeBackground, makeTable, makeProp, makeChat, makeText, makeWidget, makeAlert, makeParticles, referenceTable, surfaceY, placeOnSurface,
  duplicateLayers, moveLayers, removeLayers, canDuplicate,
} from '../../core/scene.js'
import { hitTest } from '../../core/geometry.js'
import { alignLayers, distributeLayers } from '../../core/align.js'
import { mediaUrl, resolveMedia, loadImageInfo, loadVideoInfo, estimateGifMemory } from '../scene/media.js'
import { buildTemplateProject, exportDefinition, templateParts, templateSceneLayers, chatStyleOf, seatsFor, fitToSeat } from '../../core/templates.js'
import { projectToTemplateDef, isTemplateFileName } from '../../core/templatePack.js'
import { ask, askSave, inform, promptName, showText } from '../dialogs/dialogStore.js'
import { OBS_GUIDE, SHORTCUTS_TEXT, ABOUT_TEXT } from '../dialogs/texts.js'

const st = () => useStore.getState()
const MB = 1024 * 1024

export const snapOn = { value: true } // "테이블 윗면에 자동으로 맞추기"

// ── 미디어 검사
async function inspect(path, kind) {
  const url = mediaUrl(st().projectDir, path)
  let info
  try {
    info = isVideoPath(path) ? await loadVideoInfo(url) : await loadImageInfo(url, kind !== 'background')
  } catch (e) {
    await inform(`${fileNameOf(path)}\n${isVideoPath(path) ? 'H.264 MP4를 권장합니다. 이 파일은 재생할 수 없습니다.' : '이미지를 읽을 수 없습니다.'}`, { warn: true })
    return null
  }
  if (/\.gif$/i.test(path)) {
    const mem = await estimateGifMemory(url, info.width, info.height)
    if (mem > 1024 * MB) {
      await inform(`${fileNameOf(path)}\nGIF가 너무 큽니다(약 ${Math.round(mem / MB)}MB). 1GB를 넘는 GIF는 사용할 수 없습니다.`, { warn: true })
      return null
    }
    if (mem > 256 * MB) {
      const ok = await ask({
        title: 'CUEFRAME',
        warn: true,
        message: `${fileNameOf(path)}\nGIF가 메모리를 많이 씁니다(약 ${Math.round(mem / MB)}MB). 그래도 추가할까요?`,
        buttons: [{ label: '추가', value: true, accent: true }, { label: '취소', value: false }],
        cancelValue: false,
      })
      if (!ok) return null
    }
  }
  return info
}

// ── 추가
export async function addBackground() {
  const [path] = await api.pickMedia({ kind: 'background' })
  if (!path) return
  const info = await inspect(path, 'background')
  if (!info) return
  const layer = makeBackground(path, info.width, info.height)
  st().setAnalysis(path, info.analysis)
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

export async function addTable() {
  const [path] = await api.pickMedia({ kind: 'table' })
  if (!path) return
  const info = await inspect(path, 'table')
  if (!info) return
  const layer = makeTable(path, info.width, info.height)
  st().setAnalysis(path, info.analysis)
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

/** 캐릭터 그림(PNG)을 골라 방의 소파·의자 자리에 바로 앉힌다 */
export async function addCharacter() {
  const paths = await api.pickMedia({ kind: 'prop', multi: true })
  await addPropsFromPaths(paths, null, { seat: true })
}

/** 선택한 소품을 n번째 자리로 옮긴다(키는 그 자리 기준으로 다시 맞춘다) */
export function seatSelected(n = 0) {
  const { layers, selectedIds } = st()
  const seats = seatsFor(layers)
  const seat = seats[Math.min(n, seats.length - 1)]
  st().commit(layers.map((l) => (selectedIds.includes(l.id) && l.kind === 'Prop' && !l.locked ? { ...l, ...fitToSeat(l, seat) } : l)))
}

/** 선택한 소품의 키를 배율만큼 바꾼다. 발(아래 가운데)은 그대로 둔다. */
export function scaleSelected(factor) {
  const { layers, selectedIds } = st()
  st().commit(layers.map((l) => {
    if (!selectedIds.includes(l.id) || l.kind !== 'Prop' || l.locked) return l
    const h = Math.max(8, Math.round(l.height * factor))
    const w = Math.max(8, Math.round((l.width / Math.max(1, l.height)) * h))
    return { ...l, width: w, height: h, x: Math.round(l.x + l.width / 2 - w / 2), y: Math.round(l.y + l.height - h) }
  }), { key: 'scale-sel' })
}

export async function addProps() {
  const paths = await api.pickMedia({ kind: 'prop', multi: true })
  await addPropsFromPaths(paths, null)
}

/** at = 끌어다 놓은 캔버스 좌표. 테이블 위에 놓으면 윗면에 바로 올린다. */
export async function addPropsFromPaths(paths, at, { seat = false } = {}) {
  if (!paths.length) return
  let layers = st().layers
  const ids = []
  const dropTable = at ? [...layers].reverse().find((l) => l.kind === 'Table' && l.visible && hitTest(l, at.x, at.y)) : null
  const table = dropTable ?? referenceTable(layers, st().selectedIds)
  const sy = table ? surfaceY(table, st().analysis[table.mediaPath]) : null
  for (let i = 0; i < paths.length; i++) {
    const info = await inspect(paths[i], 'prop')
    if (!info) continue
    st().setAnalysis(paths[i], info.analysis)
    let layer = makeProp(paths[i], info.width, info.height)
    const spread = Math.round((i - (paths.length - 1) / 2) * (layer.width + 20))
    if (at) layer = { ...layer, x: Math.round(at.x - layer.width / 2 + spread), y: Math.round(at.y - layer.height / 2) }
    else layer = { ...layer, x: Math.round(layer.x + spread) }
    if (seat) { const seats = seatsFor(layers); layer = { ...layer, ...fitToSeat(layer, seats[i % seats.length]) } }
    if (sy != null && (dropTable || (!at && snapOn.value))) layer = placeOnSurface(layer, sy, info.analysis)
    layers = insertLayer(layers, layer)
    ids.push(layer.id)
  }
  if (ids.length) st().commit(layers, { selection: ids })
}

export async function addBackgroundFromPath(path) {
  const info = await inspect(path, 'background')
  if (!info) return
  const layer = makeBackground(path, info.width, info.height)
  st().setAnalysis(path, info.analysis)
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

/** 탐색기에서 끌어다 놓은 파일들. 영상은 배경, 이미지는 소품으로 추가한다. */
export async function dropFiles(files, at) {
  const paths = files.map((f) => api.pathForFile(f)).filter(Boolean)
  if (paths[0]) api.setSettings({ lastMediaDir: paths[0].replace(/[\\/][^\\/]*$/, '') }) // 끌어다 놓은 폴더도 기억
  const video = paths.find((x) => isVideoPath(x))
  const images = paths.filter((x) => /.(png|jpe?g|gif|webp|bmp)$/i.test(x))
  if (!video && !images.length) {
    st().set({ notice: '이미지(PNG·JPG·GIF·WEBP)나 영상(MP4)만 끌어다 놓을 수 있습니다.' })
    return
  }
  if (video) await addBackgroundFromPath(video)
  if (images.length) await addPropsFromPaths(images, at)
}

export async function addChat() {
  if (hasKind(st().layers, 'Chat')) {
    await inform('채팅창은 하나만 추가할 수 있습니다.')
    return
  }
  const layer = { ...makeChat(), chat: normalizeChatStyle(BUILTIN_PRESETS[0].style) }
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

export async function relink(id) {
  const [path] = await api.pickMedia({ kind: 'any' })
  if (!path) return
  st().patchLayer(id, { mediaPath: path })
  st().setMissing(id, false)
}

/** 빠진 파일이 있는 요소들을 한 폴더에서 이름으로 한꺼번에 다시 연결한다(지금 장면) */
export async function relinkMissingInFolder() {
  const { layers, missing } = st()
  const lost = layers.filter((l) => missing[l.id] && l.mediaPath)
  if (!lost.length) return
  const names = [...new Set(lost.map((l) => fileNameOf(l.mediaPath)))]
  const { folder, found } = await api.findInFolder(names)
  if (!folder) return
  const fixed = lost.filter((l) => found[fileNameOf(l.mediaPath)])
  if (fixed.length) {
    st().commit(st().layers.map((l) => (fixed.some((f) => f.id === l.id) ? { ...l, mediaPath: found[fileNameOf(l.mediaPath)] } : l)))
    for (const l of fixed) st().setMissing(l.id, false)
  }
  const rest = lost.length - fixed.length
  st().set({ notice: fixed.length ? `${fixed.length}개 파일을 다시 연결했습니다.${rest ? ` 못 찾은 ${rest}개는 직접 연결해 주세요.` : ''}` : '그 폴더에서 같은 이름의 파일을 찾지 못했습니다.' })
}

// ── 레이어 조작
export function selectAll() {
  st().select(st().layers.map((l) => l.id))
}
export function setOpacitySelected(v) {
  const { layers, selectedIds } = st()
  if (!layers.some((l) => selectedIds.includes(l.id) && l.opacity !== v)) return
  st().commit(layers.map((l) => (selectedIds.includes(l.id) ? { ...l, opacity: v } : l)), { key: 'opacity-key' })
}

export function toggleVisible(id) {
  const l = st().layers.find((x) => x.id === id)
  if (l) st().patchLayer(id, { visible: !l.visible })
}
export function toggleLock(id) {
  const l = st().layers.find((x) => x.id === id)
  if (l) st().patchLayer(id, { locked: !l.locked })
}
export function moveSelected(dir) {
  const { layers, selectedIds } = st()
  st().commit(moveLayers(layers, selectedIds, dir))
}
export function duplicateSelected() {
  const { layers, selectedIds } = st()
  if (!layers.some((l) => selectedIds.includes(l.id) && canDuplicate(l))) return
  const r = duplicateLayers(layers, selectedIds)
  st().commit(r.layers, { selection: r.newIds })
}
export function deleteSelected() {
  const { layers, selectedIds } = st()
  const next = removeLayers(layers, selectedIds)
  if (next.length === layers.length) return
  st().commit(next, { selection: [] })
}
export function alignSelected(mode) {
  const { layers, selectedIds } = st()
  const next = alignLayers(layers, selectedIds, mode)
  if (next.some((l, i) => l !== layers[i])) st().commit(next)
}
export function distributeSelected(axis) {
  const { layers, selectedIds } = st()
  const next = distributeLayers(layers, selectedIds, axis)
  if (next.some((l, i) => l !== layers[i])) st().commit(next)
}
export function flipSelected() {
  const { layers, selectedIds } = st()
  const flippable = (l) => selectedIds.includes(l.id) && (l.kind === 'Prop' || l.kind === 'Table') && !l.locked
  const first = layers.find(flippable)
  if (!first) return
  const v = !first.flipX
  st().commit(layers.map((l) => (flippable(l) ? { ...l, flipX: v } : l)))
}
export function nudgeSelected(dx, dy) {
  const { layers, selectedIds } = st()
  const ok = (l) => selectedIds.includes(l.id) && !l.locked && l.kind !== 'Background'
  if (!layers.some(ok)) return
  st().commit(layers.map((l) => (ok(l) ? { ...l, x: l.x + dx, y: l.y + dy } : l)), { key: 'nudge' })
}
export function placeSelectedOnTable() {
  const { layers, selectedIds, analysis } = st()
  const table = referenceTable(layers, selectedIds)
  if (!table) return
  const sy = surfaceY(table, analysis[table.mediaPath])
  st().commit(layers.map((l) => (selectedIds.includes(l.id) && l.kind === 'Prop' && !l.locked ? placeOnSurface(l, sy, analysis[l.mediaPath]) : l)))
}

// ── 프로젝트
export async function confirmDiscard() {
  const s = st()
  if (!s.dirty) return true
  const r = await askSave(s.projectName)
  if (r === 'cancel') return false
  if (r === 'save') return saveProject()
  clearAutosave() // 저장하지 않기로 했으니 복구용 자동 저장본도 필요 없다
  return true
}

export async function newProject() {
  if (!(await confirmDiscard())) return
  st().newProject()
  clearAutosave()
}

export async function openProject(dir) {
  if (!(await confirmDiscard())) return
  const res = await api.openProject(dir)
  if (res.canceled) return
  if (res.error === 'newer') return void (await inform('이 프로젝트는 더 새로운 버전의 CUEFRAME으로 만들어졌습니다.\n프로그램을 업데이트한 뒤 열어 주세요.', { warn: true }))
  if (res.error === 'missing') return void (await inform('프로젝트 폴더를 찾을 수 없습니다.', { warn: true }))
  if (res.error) return void (await inform('프로젝트 파일이 손상되어 열 수 없습니다.', { warn: true }))
  st().loadProject(res)
  clearAutosave()
  const notes = [...res.warnings]
  if (res.recovered) notes.push('프로젝트 파일이 손상되어 백업(.bak)에서 복구했습니다.')
  st().set({ notice: notes.join(' ') })
  refreshRecent()
}

export async function saveProject(saveAs = false) {
  const s = st()
  if (s.saving) return false
  let dir = s.projectDir
  let name = s.projectName
  if (saveAs || !dir) {
    const n = await promptName({ title: '프로젝트 이름', label: '프로젝트 이름을 입력하세요.', initial: s.projectName === '제목 없음' ? '' : s.projectName })
    if (!n) return false
    dir = await api.chooseNewDir(n)
    if (!dir) return false
    name = n
  }
  // 다른 폴더로 저장하면 기존 상대 경로 미디어를 절대 경로로 풀어 새 폴더로 복사한다.
  const from = s.projectDir
  const abs = (p) => (from && from !== dir ? resolveMedia(from, p) : p)
  const scenes = s.allScenes().map((sc) => ({
    ...sc,
    layers: sc.layers.map((l) => ({
      ...l,
      mediaPath: l.mediaPath ? abs(l.mediaPath) : null,
      chat: l.chat ? { ...l.chat, bgImage: l.chat.bgImage ? abs(l.chat.bgImage) : '', images: l.chat.images.map((i) => ({ ...i, src: abs(i.src) })) } : null,
    })),
  }))
  st().set({ saving: { done: 0, total: 0 }, notice: '' })
  try {
    const output = { ...s.output, transitionImages: (s.output.transitionImages ?? []).map(abs) }
    const res = await api.saveProject({ dir, project: { name, output, scenes, activeSceneId: s.activeSceneId }, recovered: s.recovered })
    if (res.cancelled) {
      st().set({ notice: '저장을 취소했습니다.' })
      return false
    }
    st().markSaved({ scenes: res.scenes, dir, name })
    clearAutosave()
    refreshRecent()
    return true
  } catch (e) {
    st().set({ notice: `저장하지 못했습니다: ${String(e.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')}` })
    return false
  } finally {
    st().set({ saving: null })
  }
}

export async function refreshRecent() {
  st().set({ recent: await api.getRecent() })
}

// ── 자동 저장과 복구
let clearing = null
export function clearAutosave() {
  clearing = api.autosave.clear()
  return clearing
}

/** 저장하지 않은 변경이 있으면 이 PC에 임시로 적어 둔다(프로그램이 갑자기 꺼져도 복구할 수 있게). */
export async function writeAutosaveIfDirty() {
  const s = st()
  if (!s.dirty || s.saving) return
  if (clearing) await clearing
  const savedAt = Date.now()
  await api.autosave.write({ savedAt, projectDir: s.projectDir, text: serializeProject(s.getProject()) })
  st().set({ autosavedAt: savedAt })
}

/** 시작할 때: 남아 있는 자동 저장본이 있으면 복구할지 묻는다. 복구했으면 true. */
export async function offerRecovery() {
  const a = await api.autosave.read()
  if (!a?.text) return false
  let parsed
  try {
    parsed = parseProject(a.text, { fromDisk: false })
  } catch {
    await clearAutosave()
    return false
  }
  const when = new Date(a.savedAt).toLocaleString('ko-KR')
  const ok = await ask({
    title: 'CUEFRAME',
    warn: true,
    message: `저장하지 않은 작업이 남아 있습니다.\n프로젝트: ${parsed.project.name}\n마지막 자동 저장: ${when}\n\n복구할까요?`,
    buttons: [{ label: '복구', value: true, accent: true }, { label: '버리기', value: false }],
    cancelValue: false,
  })
  if (!ok) {
    await clearAutosave()
    return false
  }
  st().loadProject({ project: parsed.project, dir: a.projectDir ?? null })
  st().set({ dirty: true, notice: '자동 저장본을 복구했습니다. 저장해 주세요.' })
  return true
}

// ── 도움말
export const showObsGuide = () => showText({ title: 'OBS 설정 안내', text: OBS_GUIDE })
export const showShortcuts = () => showText({ title: '단축키', text: SHORTCUTS_TEXT })
export async function showAbout() {
  showText({ title: '정보', text: ABOUT_TEXT(await api.appInfo()) })
}

// ── 프리셋
export async function loadUserPresets() {
  st().set({ userPresets: await api.getPresets() })
}
export async function saveUserPreset(layerId) {
  const l = st().layers.find((x) => x.id === layerId)
  if (!l?.chat) return
  const name = await promptName({ title: '프리셋 이름', label: '프리셋 이름을 입력하세요.', initial: '' })
  if (!name) return
  const list = st().userPresets.filter((p) => p.name !== name)
  const next = [...list, { name, style: l.chat }]
  await api.savePresets(next)
  st().set({ userPresets: next })
  return name
}
export async function deleteUserPreset(name) {
  const next = st().userPresets.filter((p) => p.name !== name)
  await api.savePresets(next)
  st().set({ userPresets: next })
}

export { createLayer }

// ── 문구·타이머, 치지직 위젯
export function addText(mode) {
  const layer = makeText(mode)
  if (mode === 'countdown') layer.text = { ...layer.text, targetAt: new Date(Date.now() + 10 * 60 * 1000).toISOString() } // 처음엔 10분 뒤로
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

export function addAlert() {
  if (hasKind(st().layers, 'Alert')) {
    const l = st().layers.find((x) => x.kind === 'Alert')
    st().set({ selectedIds: [l.id] })
    return
  }
  const layer = makeAlert()
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

/** 후원 알림 시험: 가짜 후원을 하나씩 채팅으로 보낸다(채팅창에도 나온다) */
export function testAlerts(only) {
  const list = only ? SAMPLE_DONATIONS.filter((d) => d.kind === only) : SAMPLE_DONATIONS
  list.forEach((d, i) => {
    const m = donationMessage({ id: `t${Date.now()}-${i}`, ...d, time: Date.now() })
    if (m) st().addChat(m)
  })
}

export async function addWidget() {
  const name = await promptName({ title: '치지직 위젯', label: '위젯 이름을 입력하세요. (예: 후원 알림)', initial: '후원 알림' })
  if (!name) return
  const layer = makeWidget(name)
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

// ── 레이어 이름 바꾸기
export function startRename(id) {
  st().set({ renameId: id })
}
export function finishRename(id, name) {
  const n = String(name ?? '').trim().slice(0, 100)
  st().set({ renameId: null })
  if (n) st().patchLayer(id, { name: n })
}

// ── 채팅 프리셋 내보내기·가져오기
export async function exportPresets() {
  const list = st().userPresets
  if (!list.length) return void (await inform('내보낼 내 프리셋이 없습니다.\n먼저 "현재 설정 저장…"으로 프리셋을 만들어 주세요.'))
  if (await api.exportPresets(list)) st().set({ notice: '' })
}
export async function importPresets() {
  let incoming
  try {
    incoming = await api.importPresets()
  } catch (e) {
    return void (await inform(`프리셋을 가져오지 못했습니다.\n${String(e.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')}`, { warn: true }))
  }
  if (incoming === null) return
  if (!incoming.length) return void (await inform('가져올 프리셋이 없습니다.'))
  const fresh = incoming.map((p) => ({ name: p.name, style: normalizeChatStyle(p.style) }))
  const names = new Set(fresh.map((p) => p.name))
  const merged = [...st().userPresets.filter((p) => !names.has(p.name)), ...fresh].slice(0, 200)
  await api.savePresets(merged)
  st().set({ userPresets: merged })
  await inform(`프리셋 ${fresh.length}개를 가져왔습니다. 이름이 같은 것은 바뀌었습니다.`)
}

export function addParticles(type = 'snow') {
  const layer = makeParticles(type)
  st().commit(insertLayer(st().layers, layer), { selection: [layer.id] })
}

/** 템플릿으로 새 프로젝트를 만든다(지금 작업은 저장 여부를 먼저 묻는다). 그림은 저장할 때 프로젝트 폴더로 복사된다. */
/** dir = 그 템플릿의 그림이 있는 폴더(기본 템플릿이면 비워 두면 된다) */
async function dirOf(dir) {
  return (dir || (await api.templatesDir())).split(String.fromCharCode(92)).join('/')
}

export async function applyTemplate(t, dir) {
  if (!(await confirmDiscard())) return
  const d = await dirOf(dir)
  st().loadProject({ project: buildTemplateProject(t, d), dir: null })
  st().set({ dirty: true, notice: `'${t.name}' 템플릿으로 시작했습니다. 카운트다운 시각과 문구를 바꿔 보세요.` })
  clearAutosave()
}

/** 지금 장면에만 템플릿 화면을 넣는다. 다른 장면과 프로젝트 설정(전환 효과 등)은 그대로 둔다. */
export async function applyTemplateScene(t, dir, which = 'wait') {
  if (st().broadcastLock) {
    st().set({ notice: '방송 중 잠금이 켜져 있어 템플릿을 넣지 않았습니다.' })
    return
  }
  const d = await dirOf(dir)
  const { scenes, activeSceneId, layers } = st()
  const scene = scenes.find((x) => x.id === activeSceneId)
  // 후원 알림 칸은 템플릿에 없는 기능 칸이라 남겨 둔다
  const keep = layers.filter((l) => l.kind === 'Alert')
  if (layers.length > keep.length) {
    const ok = await ask({
      title: '지금 장면에 템플릿 넣기',
      message: `'${scene?.name}' 장면의 레이어를 '${t.name}' 템플릿으로 바꿀까요?\n다른 장면은 그대로이고, Ctrl+Z로 되돌릴 수 있습니다.${keep.length ? ' 후원 알림 칸은 남겨 둡니다.' : ''}`,
      buttons: [{ label: '바꾸기', value: true, accent: true }, { label: '취소', value: false }],
      cancelValue: false,
    })
    if (!ok) return
  }
  // 물어보는 사이에 장면이 바뀌었으면 넣지 않는다
  if (st().activeSceneId !== activeSceneId) return
  let next = templateSceneLayers(t, d, which)
  for (const l of keep) next = insertLayer(next, l)
  st().commit(next, { selection: [] })
  st().set({ notice: `'${scene?.name}' 장면에 '${t.name}' 템플릿을 넣었습니다. 다른 장면은 그대로입니다.` })
}

/** 채팅창 모양만: 지금 장면의 채팅창에 입히고, 없으면 새로 만든다 */
export async function applyTemplateChat(t, dir) {
  const parts = templateParts(t, await dirOf(dir))
  const layers = st().layers
  if (layers.some((l) => l.kind === 'Chat')) {
    st().commit(layers.map((l) => (l.kind === 'Chat' ? { ...l, chat: parts.chat } : l)))
  } else {
    const c = makeChat()
    c.chat = parts.chat
    st().commit(insertLayer(layers, c), { selection: [c.id] })
  }
  st().set({ notice: `'${t.name}' 템플릿의 채팅창 모양을 적용했습니다.` })
}

/** 장면 전환 효과만(사진 전환이면 그 사진도) */
export async function applyTemplateTransition(t, dir) {
  const parts = templateParts(t, await dirOf(dir))
  st().setOutput({ transition: parts.transition, transitionImages: parts.transitionImages })
  api.outputConfig({ ...st().output })
  st().set({ notice: `'${t.name}' 템플릿의 장면 전환 효과를 적용했습니다.` })
}

/** 움직임만: 분위기 효과와 흐르는·반짝이는·흔들리는 그림 레이어를 지금 장면에 더한다 */
export async function applyTemplateMotion(t, dir) {
  const parts = templateParts(t, await dirOf(dir))
  if (!parts.motion.length) {
    await inform('이 템플릿에는 따로 가져올 움직임 레이어가 없습니다.')
    return
  }
  let layers = st().layers
  for (const l of parts.motion) layers = insertLayer(layers, l)
  st().commit(layers, { selection: parts.motion.map((l) => l.id) })
  st().set({ notice: `'${t.name}' 템플릿의 움직임 레이어 ${parts.motion.length}개를 더했습니다.` })
}

/** 기본·내 템플릿을 파일(.cftemplate)로 저장 */
export async function exportTemplate(t, source) {
  try {
    const path = await api.templates.exportFile({ source, id: t.id, def: exportDefinition(t) })
    if (path) st().set({ notice: `템플릿 파일로 저장했습니다: ${path}` })
  } catch (e) {
    await inform(`템플릿을 저장하지 못했습니다: ${cleanErr(e)}`, { warn: true })
  }
}

/** 파일(.cftemplate)에서 내 템플릿 가져오기. 가져온 템플릿을 돌려준다. */
export async function importTemplate() {
  try {
    const t = await api.templates.importFile()
    if (t) st().set({ notice: `'${t.name}' 템플릿을 가져왔습니다.` })
    return t
  } catch (e) {
    await inform(`템플릿을 가져오지 못했습니다: ${cleanErr(e)}`, { warn: true })
    return null
  }
}

export async function removeTemplate(t) {
  if (!(await ask({ title: '내 템플릿 삭제', message: `'${t.name}' 템플릿을 지울까요? 파일도 함께 지워지며 되돌릴 수 없습니다. (이미 이 템플릿으로 만든 프로젝트는 그대로입니다)`, warn: true, buttons: [{ label: '지우기', value: true }, { label: '취소', value: false, accent: true }], cancelValue: false }))) return false
  try {
    await api.templates.remove(t.id)
    return true
  } catch (e) {
    await inform(`지우지 못했습니다: ${cleanErr(e)}`, { warn: true })
    return false
  }
}

const cleanErr = (e) => String(e?.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

/** 지금 화면을 내 템플릿으로 저장: 지금 장면 = "대기 중", 바로 다음 장면이 있으면 "곧 시작" */
export async function saveCurrentAsTemplate() {
  const s = st()
  const scenes = s.allScenes()
  const i = scenes.findIndex((x) => x.id === s.activeSceneId)
  // 뒤에 장면이 더 있으면 어디까지 담을지 묻는다(지금 장면만 담으면 "곧 시작"은 지금 장면에서 자동으로 만든다)
  let withNext = false
  if (scenes[i + 1]) {
    const pick = await ask({
      title: '내 템플릿으로 저장',
      message: `'${scenes[i].name}' 장면만 템플릿으로 저장할까요, 다음 장면 '${scenes[i + 1].name}' 까지 함께 담을까요?\n장면 하나만 담은 템플릿도 [지금 장면에 넣기]로 어느 장면에든 넣을 수 있습니다.`,
      buttons: [{ label: '지금 장면만', value: 'one', accent: true }, { label: '다음 장면까지', value: 'two' }, { label: '취소', value: null }],
      cancelValue: null,
    })
    if (!pick) return null
    withNext = pick === 'two'
  }
  const name = await promptName({ title: '내 템플릿으로 저장', label: '템플릿 이름을 입력하세요.', initial: s.projectName === '제목 없음' ? '' : s.projectName })
  if (!name) return null
  const names = new Map() // 원본 경로 → 템플릿 안의 그림 이름
  const files = []
  const fileFor = (p) => {
    const abs = resolveMedia(s.projectDir, p)
    if (!abs) return null
    if (names.has(abs)) return names.get(abs)
    const base = fileNameOf(abs).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^[._-]+/, '').slice(-60)
    const n = `${names.size + 1}-${base}`
    if (!isTemplateFileName(n)) return null
    names.set(abs, n)
    files.push({ name: n, src: abs })
    return n
  }
  const { def, skipped } = projectToTemplateDef({
    name,
    waitLayers: scenes[i].layers,
    soonLayers: withNext ? scenes[i + 1].layers : null,
    output: s.output,
    fileFor,
  })
  try {
    const saved = await api.templates.saveFromProject({ def, files })
    st().set({ notice: `'${saved.name}' 을(를) 내 템플릿으로 저장했습니다.${skipped ? ` (영상·위젯 등 ${skipped}개 레이어는 템플릿에 넣을 수 없어 뺐습니다)` : ''}` })
    return saved
  } catch (e) {
    await inform(`템플릿으로 저장하지 못했습니다: ${cleanErr(e)}`, { warn: true })
    return null
  }
}
