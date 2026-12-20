import { describe, it, expect } from 'vitest'
import WebSocket, { WebSocketServer } from 'ws'
import { ObsClient, obsAuthString } from '../electron/obsClient.js'
import { findByName } from '../electron/findFiles.js'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// 가짜 OBS: obs-websocket v5 의 인사·인증·요청 순서를 흉내 낸다
function fakeObs({ password = '' } = {}) {
  const wss = new WebSocketServer({ port: 0, host: '127.0.0.1' })
  let cam = false
  const log = []
  wss.on('connection', (ws) => {
    const salt = 'salty'
    const challenge = 'chal'
    ws.send(JSON.stringify({ op: 0, d: { obsWebSocketVersion: '5.5.0', rpcVersion: 1, ...(password ? { authentication: { salt, challenge } } : {}) } }))
    ws.on('message', (raw) => {
      const m = JSON.parse(String(raw))
      if (m.op === 1) {
        if (password && m.d.authentication !== obsAuthString(password, salt, challenge)) return ws.close(4009, 'Authentication failed')
        ws.send(JSON.stringify({ op: 2, d: { negotiatedRpcVersion: 1 } }))
      } else if (m.op === 6) {
        const { requestType, requestId } = m.d
        log.push(requestType)
        if (requestType === 'StartVirtualCam') cam = true
        if (requestType === 'StopVirtualCam') cam = false
        const ok = ['GetVirtualCamStatus', 'StartVirtualCam', 'StopVirtualCam'].includes(requestType)
        ws.send(JSON.stringify({ op: 7, d: { requestType, requestId, requestStatus: { result: ok, code: ok ? 100 : 204, ...(ok ? {} : { comment: 'unknown request' }) }, responseData: { outputActive: cam } } }))
      }
    })
  })
  return new Promise((r) => wss.on('listening', () => r({ port: wss.address().port, log, close: () => wss.close() })))
}

describe('OBS 연결(obs-websocket v5)', () => {
  it('인증 문자열은 공식 방식(sha256 두 번, base64)이다', () => {
    expect(obsAuthString('pw', 'salt', 'ch')).toMatch(/^[A-Za-z0-9+/]{43}=$/)
    expect(obsAuthString('pw', 'salt', 'ch')).toBe(obsAuthString('pw', 'salt', 'ch'))
    expect(obsAuthString('pw', 'salt', 'ch')).not.toBe(obsAuthString('pw2', 'salt', 'ch'))
  })
  it('비밀번호 없는 OBS에 붙어 가상 카메라를 켜고 끈다', async () => {
    const s = await fakeObs()
    const c = new ObsClient({ port: s.port, WebSocketImpl: WebSocket })
    await c.connect()
    expect((await c.request('GetVirtualCamStatus')).outputActive).toBe(false)
    await c.request('StartVirtualCam')
    expect((await c.request('GetVirtualCamStatus')).outputActive).toBe(true)
    await c.request('StopVirtualCam')
    expect((await c.request('GetVirtualCamStatus')).outputActive).toBe(false)
    c.close()
    s.close()
  })
  it('비밀번호가 맞으면 붙고, 틀리거나 없으면 이유를 알려 준다', async () => {
    const s = await fakeObs({ password: 'secret' })
    const ok = new ObsClient({ port: s.port, password: 'secret', WebSocketImpl: WebSocket })
    await ok.connect()
    ok.close()
    const bad = new ObsClient({ port: s.port, password: 'nope', WebSocketImpl: WebSocket })
    await expect(bad.connect()).rejects.toThrow('비밀번호가 맞지 않습니다')
    const none = new ObsClient({ port: s.port, WebSocketImpl: WebSocket })
    await expect(none.connect()).rejects.toThrow('비밀번호를 입력')
    none.close()
    s.close()
  })
  it('OBS가 꺼져 있으면 알아듣게 실패한다', async () => {
    const c = new ObsClient({ port: 1, WebSocketImpl: WebSocket, timeoutMs: 1500 })
    await expect(c.connect()).rejects.toThrow(/OBS/)
  })
  it('모르는 명령을 거절하면 오류로 돌려준다', async () => {
    const s = await fakeObs()
    const c = new ObsClient({ port: s.port, WebSocketImpl: WebSocket })
    await c.connect()
    await expect(c.request('Nope')).rejects.toThrow('unknown request')
    c.close()
    s.close()
  })
})

describe('빠진 파일 폴더에서 찾기', () => {
  it('이름이 같은 파일을 안쪽 폴더에서도 찾고, 대소문자·숨김 폴더·너무 깊은 곳은 가린다', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-find-'))
    const mk = (...p) => {
      fs.mkdirSync(path.dirname(path.join(root, ...p)), { recursive: true })
      fs.writeFileSync(path.join(root, ...p), 'x')
    }
    mk('a.png')
    mk('sub', 'deep', 'B.PNG')
    mk('.hidden', 'c.png')
    mk('1', '2', '3', '4', '5', 'far.png')
    const want = new Map([['a.png', 'a.png'], ['b.png', 'b.png'], ['c.png', 'c.png'], ['far.png', 'far.png'], ['none.png', 'none.png']])
    const r = findByName(root, want)
    expect(Object.keys(r).sort()).toEqual(['a.png', 'b.png'])
    expect(r['b.png']).toBe(path.join(root, 'sub', 'deep', 'B.PNG'))
    fs.rmSync(root, { recursive: true, force: true })
  })
})
