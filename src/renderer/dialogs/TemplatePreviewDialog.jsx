import { useState } from 'react'
import { Shell } from './Shell.jsx'
import { useDialogs } from './dialogStore.js'
import { ScaledChat } from './ChatPresetDialog.jsx'
import { chatStyleOf, soonSpecs } from '../../core/templates.js'
import { TRANSITIONS } from '../../core/transitions.js'

const KIND_NAME = { Background: '배경', Prop: '소품', Text: '문구', Particles: '분위기 효과', Chat: '채팅창' }
const count = (specs) => {
  const c = {}
  for (const s of specs) c[s.kind] = (c[s.kind] ?? 0) + 1
  return Object.entries(c).map(([k, n]) => `${KIND_NAME[k] ?? k} ${n}`).join(' · ')
}

/** 템플릿 미리보기: 큰 그림, 채팅창 예시, 들어 있는 것을 보고 전체/일부만 고른다. */
export default function TemplatePreviewDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const { t, dir, thumb, mode, sceneName } = d.props
  const intoScene = mode === 'scene'
  const [which, setWhich] = useState('wait')
  const names = [t.sceneNames?.[0] ?? '대기 중', t.sceneNames?.[1] ?? '곧 시작']
  const chat = t.chat ?? { width: 420, height: 720 }
  let style = null
  try {
    style = chatStyleOf(t, dir ?? null)
  } catch {}
  const tr = TRANSITIONS.find((x) => x.id === t.transition)
  const soon = (() => {
    try {
      return soonSpecs(t)
    } catch {
      return []
    }
  })()
  const pick = (v) => () => close(d.id, v)
  return (
    <Shell id={d.id} title={t.name} width={860} cancelValue={null}
      foot={
        <>
          <button onClick={pick(null)}>뒤로</button>
          <button className="ghost" onClick={pick('chat')} title="이 템플릿의 채팅창 모양만 지금 장면의 채팅창에 입힙니다">채팅창만</button>
          {!t.justChat && <button className="ghost" onClick={pick('transition')} title="이 템플릿의 장면 전환 효과만 적용합니다">전환만</button>}
          {!t.justChat && <button className="ghost" onClick={pick('motion')} title="분위기 효과와 움직이는 그림만 지금 장면에 더합니다">움직임만</button>}
          <button className={intoScene ? '' : 'accent'} onClick={pick('start')} title="지금 작업을 닫고 이 템플릿으로 새 프로젝트를 만듭니다(장면 2개)">{intoScene ? '새 프로젝트로 시작' : '이 템플릿으로 시작'}</button>
          <button className={intoScene ? 'accent' : ''} onClick={pick(which === 'soon' ? 'scene-soon' : 'scene-wait')} title="지금 편집 중인 장면에만 넣습니다. 다른 장면은 그대로입니다">지금 장면에 넣기</button>
        </>
      }>
      <div className="body" style={{ whiteSpace: 'normal', display: 'flex', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ aspectRatio: '16 / 9', background: 'var(--bg0)', borderRadius: 8, overflow: 'hidden' }}>
            {thumb ? <img src={thumb} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
          </div>
          <div style={{ marginTop: 10, lineHeight: 1.6 }}>{t.description}</div>
          <div className="row" style={{ marginTop: 10, flexWrap: 'wrap', gap: 12 }} role="radiogroup" aria-label="지금 장면에 넣을 화면">
            <span>지금 장면{sceneName ? ` '${sceneName}'` : ''}에 넣을 화면:</span>
            {names.map((n, i) => {
              const v = i ? 'soon' : 'wait'
              return (
                <label key={v} className="check">
                  <input type="radio" name="tpl-which" checked={which === v} onChange={() => setWhich(v)} />
                  {n}
                </label>
              )
            })}
          </div>
          <div className="muted" style={{ marginTop: 10, lineHeight: 1.8 }}>
            <div>장면 2개: <b style={{ color: 'var(--text)' }}>{t.sceneNames?.[0] ?? '대기 중'}</b> · <b style={{ color: 'var(--text)' }}>{t.sceneNames?.[1] ?? '곧 시작'}</b></div>
            <div>{t.sceneNames?.[0] ?? '대기 중'}: {count(t.wait)}</div>
            <div>{t.sceneNames?.[1] ?? '곧 시작'}: {count(soon)}</div>
            <div>장면 전환: {tr?.label ?? t.transition}</div>
            {t.justChat && <div style={{ marginTop: 6 }}>캐릭터 그림(PNG)은 시작한 뒤 [＋ 추가 ▸ 캐릭터 그림 올리기…]로 소파·의자에 바로 앉히세요.</div>}
          </div>
        </div>
        <div style={{ width: 250, flex: '0 0 250px' }}>
          <div style={{ marginBottom: 6, fontWeight: 600 }}>채팅창 예시</div>
          {style ? <ScaledChat style={style} w={chat.width} h={chat.height} boxW={250} boxH={Math.min(420, Math.round((250 * chat.height) / chat.width))} projectDir={null} /> : <div className="muted">미리볼 수 없습니다.</div>}
          <div className="muted" style={{ marginTop: 8, lineHeight: 1.5 }}>[지금 장면에 넣기]는 편집 중인 장면만 바꿉니다. [{intoScene ? '새 프로젝트로 시작' : '이 템플릿으로 시작'}]은 지금 작업을 닫고 새로 만듭니다. [채팅창만]·[전환만]·[움직임만]은 그 부분만 적용합니다.</div>
        </div>
      </div>
    </Shell>
  )
}
