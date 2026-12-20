// OBS 연동: 상태를 들고 있고 화면(편집기)에 알린다. 비밀번호는 암호화해서만 저장한다.
import WebSocket from 'ws'
import { secureRead, secureWrite, secureDelete } from './store.js'
import { ObsClient } from './obsClient.js'
import { info, warn } from './log.js'

const FILE = 'obs-cueframe.bin'
let emit = () => {}
let client = null
let timer = null
let status = { state: 'disconnected', text: 'OBS 연결 안 됨', virtualCam: false, port: 4455, hasSaved: false }

export function init(emitFn) {
  emit = emitFn
  const saved = secureRead(FILE)
  if (saved?.port) status = { ...status, port: saved.port, hasSaved: true }
}
export const getStatus = () => ({ ...status })
function set(patch) {
  status = { ...status, ...patch }
  emit('obs:status', getStatus())
}
const cleanPort = (p) => {
  const n = Math.round(Number(p))
  return Number.isFinite(n) && n >= 1 && n <= 65535 ? n : 4455
}

async function refresh() {
  if (!client) return
  try {
    const r = await client.request('GetVirtualCamStatus')
    if (status.virtualCam !== !!r.outputActive) set({ virtualCam: !!r.outputActive })
  } catch (e) {
    warn(`OBS 상태 확인 실패: ${e.message}`)
  }
}

export function disconnect() {
  clearInterval(timer)
  const c = client
  client = null
  c?.close()
  set({ state: 'disconnected', text: 'OBS 연결 안 됨', virtualCam: false })
}

/** password 를 비워 두면 저장해 둔 것을 쓴다. remember 면 포트와 비밀번호를 암호화해 저장한다. */
export async function connect({ port, password, remember } = {}) {
  disconnect()
  const saved = secureRead(FILE)
  const p = cleanPort(port ?? saved?.port)
  const pw = typeof password === 'string' && password ? password : saved?.password ?? ''
  set({ state: 'connecting', text: 'OBS에 연결하는 중…', port: p })
  const c = new ObsClient({ port: p, password: pw, WebSocketImpl: WebSocket })
  try {
    await c.connect()
  } catch (e) {
    c.close()
    set({ state: 'disconnected', text: e.message })
    return getStatus()
  }
  client = c
  c.onClose = () => {
    if (client === c) {
      client = null
      clearInterval(timer)
      set({ state: 'disconnected', text: 'OBS와 연결이 끊어졌습니다', virtualCam: false })
    }
  }
  if (remember) {
    try {
      secureWrite(FILE, { port: p, password: pw })
      status.hasSaved = true
    } catch (e) {
      warn(`OBS 설정 저장 실패: ${e.message}`)
    }
  }
  info('OBS에 연결했습니다')
  set({ state: 'connected', text: 'OBS에 연결됨' })
  await refresh()
  timer = setInterval(refresh, 3000)
  return getStatus()
}

export async function setVirtualCam(on) {
  if (!client) throw new Error('OBS와 연결되어 있지 않습니다.')
  await client.request(on ? 'StartVirtualCam' : 'StopVirtualCam')
  await refresh()
  return getStatus()
}

export function forget() {
  secureDelete(FILE)
  set({ hasSaved: false })
}
