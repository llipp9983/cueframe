// OBS Studio 내장 원격 제어(obs-websocket v5, OBS 28 이상)에 붙는 아주 작은 클라이언트.
// 이 PC의 OBS(127.0.0.1)에만 붙고, 쓰는 명령은 가상 카메라 상태 확인·켜기·끄기 정도다.
import crypto from 'node:crypto'

const sha256b64 = (s) => crypto.createHash('sha256').update(s).digest('base64')

/** obs-websocket v5 인증 문자열 */
export function obsAuthString(password, salt, challenge) {
  return sha256b64(sha256b64(password + salt) + challenge)
}

export class ObsClient {
  constructor({ port, password = '', WebSocketImpl, timeoutMs = 4000 }) {
    this.port = port
    this.password = password
    this.WS = WebSocketImpl
    this.timeoutMs = timeoutMs
    this.pending = new Map()
    this.seq = 0
    this.ws = null
    this.onClose = () => {}
  }

  connect() {
    return new Promise((resolve, reject) => {
      let done = false
      const finish = (err) => {
        if (done) return
        done = true
        clearTimeout(timer)
        err ? reject(err) : resolve()
      }
      const timer = setTimeout(() => {
        finish(new Error('OBS가 응답하지 않습니다. OBS가 켜져 있고 [도구 > WebSocket 서버 설정]에서 서버가 켜져 있는지 확인하세요.'))
        this.close()
      }, this.timeoutMs)
      let ws
      try {
        ws = new this.WS(`ws://127.0.0.1:${this.port}`)
      } catch (e) {
        return finish(e)
      }
      this.ws = ws
      ws.on('error', () => finish(new Error('OBS에 연결하지 못했습니다. OBS가 켜져 있는지, 포트가 맞는지 확인하세요.')))
      ws.on('close', (code) => {
        finish(new Error(code === 4009 ? 'OBS 비밀번호가 맞지 않습니다.' : 'OBS와 연결이 끊어졌습니다.'))
        for (const p of this.pending.values()) p.reject(new Error('OBS와 연결이 끊어졌습니다.'))
        this.pending.clear()
        if (this.identified) this.onClose()
        this.identified = false
      })
      ws.on('message', (raw) => {
        let m
        try {
          m = JSON.parse(String(raw))
        } catch {
          return
        }
        if (m.op === 0) {
          const a = m.d?.authentication
          const id = { rpcVersion: 1, eventSubscriptions: 0 }
          if (a) {
            if (!this.password) return finish(new Error('OBS에 비밀번호가 설정되어 있습니다. 비밀번호를 입력해 주세요.'))
            id.authentication = obsAuthString(this.password, a.salt, a.challenge)
          }
          ws.send(JSON.stringify({ op: 1, d: id }))
        } else if (m.op === 2) {
          this.identified = true
          finish()
        } else if (m.op === 7) {
          const p = this.pending.get(m.d?.requestId)
          if (!p) return
          this.pending.delete(m.d.requestId)
          m.d.requestStatus?.result ? p.resolve(m.d.responseData ?? {}) : p.reject(new Error(m.d?.requestStatus?.comment || 'OBS가 명령을 거절했습니다.'))
        }
      })
    })
  }

  request(requestType, requestData) {
    return new Promise((resolve, reject) => {
      if (!this.identified || !this.ws) return reject(new Error('OBS와 연결되어 있지 않습니다.'))
      const requestId = `cf${++this.seq}`
      const t = setTimeout(() => {
        this.pending.delete(requestId)
        reject(new Error('OBS가 응답하지 않습니다.'))
      }, this.timeoutMs)
      this.pending.set(requestId, { resolve: (v) => (clearTimeout(t), resolve(v)), reject: (e) => (clearTimeout(t), reject(e)) })
      this.ws.send(JSON.stringify({ op: 6, d: { requestType, requestId, ...(requestData ? { requestData } : {}) } }))
    })
  }

  close() {
    try {
      this.ws?.close()
    } catch {}
  }
}
