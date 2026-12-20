import { useEffect, useRef, useState } from 'react'
import { useDialogs } from './dialogStore.js'
import { Shell } from './Shell.jsx'
import ConnectDialog from './ConnectDialog.jsx'
import TemplatesDialog from './TemplatesDialog.jsx'
import StartDialog from './StartDialog.jsx'
import TemplatePreviewDialog from './TemplatePreviewDialog.jsx'
import ChatPresetDialog from './ChatPresetDialog.jsx'
import { CHZZK_GUIDE_STEPS, START_GUIDE_STEPS } from './texts.js'
import { useStore } from '../store.js'
import { api } from '../api.js'

function AskDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const { title, message, buttons, warn, cancelValue } = d.props
  const ref = useRef(null)
  useEffect(() => void ref.current?.focus(), [])
  return (
    <Shell id={d.id} title={title} width={420} warn={warn} cancelValue={cancelValue}
      foot={buttons.map((b, i) => (
        <button key={i} ref={b.accent ? ref : null} className={b.accent ? 'accent' : ''} onClick={() => close(d.id, b.value)}>{b.label}</button>
      ))}>
      <div className="body">{message}</div>
    </Shell>
  )
}

function PromptDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const [v, setV] = useState(d.props.initial ?? '')
  const ok = () => v.trim() && close(d.id, v.trim())
  return (
    <Shell id={d.id} title={d.props.title} width={380} cancelValue={null}
      foot={<><button onClick={() => close(d.id, null)}>취소</button><button className="accent" disabled={!v.trim()} onClick={ok}>확인</button></>}>
      <div className="body" style={{ whiteSpace: 'normal' }}>
        <div style={{ marginBottom: 6 }}>{d.props.label}</div>
        <input type="text" autoFocus maxLength={d.props.max ?? 60} value={v} style={{ width: '100%' }}
          onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ok()} />
      </div>
    </Shell>
  )
}

function TextDialog({ d }) {
  const close = useDialogs((s) => s.close)
  return (
    <Shell id={d.id} title={d.props.title} width={d.props.width ?? 560} cancelValue={true}
      foot={<>{d.props.extra}<button className="accent" onClick={() => close(d.id, true)}>닫기</button></>}>
      <div className="body" style={{ maxHeight: 400 }}>{d.props.text}</div>
    </Shell>
  )
}

function WhatsNewDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const ref = useRef(null)
  useEffect(() => void ref.current?.focus(), [])
  return (
    <Shell id={d.id} title="CUEFRAME 업데이트 내용" width={560} cancelValue={true}
      foot={<button ref={ref} className="accent" onClick={() => close(d.id, true)}>확인</button>}>
      <div className="body" style={{ whiteSpace: 'normal', maxHeight: 400, userSelect: 'text' }}>
        {d.props.notes.map((n) => (
          <section key={n.version} style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--accent)', marginBottom: 6 }}>{n.version} 에서 새로워진 점</div>
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
              {n.items.map((x) => <li key={x} style={{ marginBottom: 4 }}>{x}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </Shell>
  )
}

function ObsDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const obs = useStore((s) => s.obs)
  const [port, setPort] = useState(String(obs.port ?? 4455))
  const [pw, setPw] = useState('')
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const connected = obs.state === 'connected'
  const run = (f) => async () => {
    setBusy(true)
    try {
      await f()
    } finally {
      setBusy(false)
    }
  }
  return (
    <Shell id={d.id} title="OBS 가상 카메라" width={520} cancelValue={true} foot={<button className="accent" onClick={() => close(d.id, true)}>닫기</button>}>
      <div className="body" style={{ whiteSpace: 'normal', lineHeight: 1.6 }}>
        <div className="muted" style={{ marginBottom: 10 }}>
          OBS가 켜져 있으면 여기서 가상 카메라를 켜고 끌 수 있습니다. 이 PC의 OBS에만 연결합니다. OBS에서 <b>[도구 ▸ WebSocket 서버 설정]</b> 을 열어 <b>WebSocket 서버 활성화</b> 를 켜 주세요. (OBS 28 이상)
        </div>
        <div style={{ marginBottom: 10 }}>상태: <b style={{ color: connected ? 'var(--ok)' : 'var(--warn)' }}>{obs.text}</b></div>
        {connected ? (
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <button className={obs.virtualCam ? '' : 'accent'} disabled={busy} onClick={run(async () => { const r = await api.obs.virtualCam(!obs.virtualCam).catch((e) => ({ text: String(e.message ?? e).replace(/^Error invoking remote method '[^']*': (Error: )?/, '') })); if (r?.text && r.state !== 'connected') useStore.getState().set({ notice: r.text }) })}>
              {obs.virtualCam ? '가상 카메라 끄기' : '가상 카메라 켜기'}
            </button>
            <button className="ghost" disabled={busy} onClick={() => api.obs.disconnect()}>연결 끊기</button>
            <span className="muted">{obs.virtualCam ? '가상 카메라가 켜져 있습니다' : '꺼져 있습니다'}</span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: 8, alignItems: 'center' }}>
            <label htmlFor="obs-port">포트</label>
            <input id="obs-port" type="text" inputMode="numeric" value={port} onChange={(e) => setPort(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))} style={{ width: 90 }} />
            <label htmlFor="obs-pw">비밀번호</label>
            <input id="obs-pw" type="password" autoComplete="off" value={pw} placeholder={obs.hasSaved ? '저장된 비밀번호를 씁니다' : '없으면 비워 두세요'} onChange={(e) => setPw(e.target.value)} />
            <span />
            <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />이 PC에 암호화해서 저장</label>
            <span />
            <div className="row">
              <button className="accent" disabled={busy || obs.state === 'connecting'} onClick={run(async () => { await api.obs.connect({ port: Number(port) || 4455, password: pw, remember }) })}>연결</button>
              {obs.hasSaved && <button className="ghost" onClick={() => api.obs.forget()}>저장한 정보 지우기</button>}
            </div>
          </div>
        )}
      </div>
    </Shell>
  )
}

function GuideDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const kind = d.props.kind ?? 'chzzk'
  const steps = kind === 'start' ? START_GUIDE_STEPS : CHZZK_GUIDE_STEPS
  const title = kind === 'start' ? '시작하기 안내' : '치지직 연결 방법 (그림)'
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  const step = steps[i]
  const imgs = step.images ?? []
  return (
    <Shell id={d.id} title={title} width={640} cancelValue={true}
      foot={<>
        <button disabled={i === 0} onClick={() => setI(i - 1)}>← 이전</button>
        <button disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>다음 →</button>
        <button className="accent" onClick={() => close(d.id, true)}>닫기</button>
      </>}>
      <div className="body" style={{ whiteSpace: 'normal', minHeight: 360 }}>
        <div className="muted">{i + 1} / {steps.length}</div>
        <div style={{ fontWeight: 600, fontSize: 15, margin: '4px 0 10px' }}>{step.title}</div>
        {imgs.length > 0 ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', justifyContent: 'center', background: 'var(--bg0)', border: '1px solid var(--border)', borderRadius: 6, padding: 8 }}>
            {imgs.map((f) => (
              <img key={f} src={`./guide/${f}`} alt={step.title} title="누르면 크게 보입니다" draggable={false} onClick={() => setZoom(f)}
                style={{ flex: imgs.length > 1 ? '1 1 0' : undefined, minWidth: 0, maxWidth: '100%', maxHeight: imgs.length > 1 ? 200 : 280, objectFit: 'contain', borderRadius: 4, cursor: 'zoom-in' }} />
            ))}
          </div>
        ) : (
          <div style={{ height: 96, borderRadius: 6, background: 'var(--bg0)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center' }}>
            <svg width="220" height="70" viewBox="0 0 220 70" fill="none" stroke="var(--accent)" strokeWidth="2" aria-hidden="true">
              <circle cx="110" cy="30" r="22" />
              <text x="110" y="38" textAnchor="middle" fill="var(--accent)" stroke="none" fontSize="24" fontWeight="700">{i + 1}</text>
              <rect x="40" y="58" width="140" height="6" rx="3" stroke="var(--track)" />
            </svg>
          </div>
        )}
        <div style={{ marginTop: 12, whiteSpace: 'pre-line', userSelect: 'text', lineHeight: 1.6 }}>{step.body}</div>
      </div>
      {zoom && (
        <div className="backdrop" style={{ zIndex: 200, cursor: 'zoom-out' }} onMouseDown={() => setZoom(null)}>
          <img src={`./guide/${zoom}`} alt="" style={{ maxWidth: '92vw', maxHeight: '90vh', borderRadius: 8, boxShadow: '0 12px 40px rgba(0,0,0,.6)' }} />
        </div>
      )}
    </Shell>
  )
}

export default function Dialogs() {
  const stack = useDialogs((s) => s.stack)
  return stack.map((d) => {
    switch (d.type) {
      case 'ask': return <AskDialog key={d.id} d={d} />
      case 'prompt': return <PromptDialog key={d.id} d={d} />
      case 'text': return <TextDialog key={d.id} d={d} />
      case 'obs': return <ObsDialog key={d.id} d={d} />
      case 'guide': return <GuideDialog key={d.id} d={d} />
      case 'whatsNew': return <WhatsNewDialog key={d.id} d={d} />
      case 'connect': return <ConnectDialog key={d.id} d={d} />
      case 'templates': return <TemplatesDialog key={d.id} d={d} />
      case 'start': return <StartDialog key={d.id} d={d} />
      case 'templatePreview': return <TemplatePreviewDialog key={d.id} d={d} />
      case 'chatPresets': return <ChatPresetDialog key={d.id} d={d} />
      default: return null
    }
  })
}
