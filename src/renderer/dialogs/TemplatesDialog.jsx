import { useCallback, useEffect, useRef, useState } from 'react'
import { Shell } from './Shell.jsx'
import { useDialogs, showTemplatePreview } from './dialogStore.js'
import { api } from '../api.js'
import { TEMPLATES } from '../../core/templates.js'
import { useStore } from '../store.js'
import { mediaUrl } from '../scene/media.js'
import { applyTemplate, applyTemplateScene, applyTemplateChat, applyTemplateTransition, applyTemplateMotion, exportTemplate, importTemplate, removeTemplate, saveCurrentAsTemplate } from '../editor/actions.js'

const small = { padding: '2px 8px', minHeight: 24, fontSize: 12 }

function Card({ t, thumb, onStart, children }) {
  return (
    <div style={{ borderRadius: 8, background: 'var(--bg1)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <button onClick={onStart} title={`${t.description || t.name} — 눌러서 크게 미리 보고 고르기`} style={{ padding: 0, textAlign: 'left', borderRadius: 0, background: 'transparent', display: 'block', flex: 1 }}>
        <div style={{ aspectRatio: '16 / 9', background: 'var(--bg0)' }}>
          {thumb ? <img src={thumb} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
        </div>
        <div style={{ padding: '8px 10px 4px' }}>
          <div style={{ fontWeight: 600 }}>{t.name}</div>
          <div className="muted" style={{ marginTop: 2, lineHeight: 1.5, whiteSpace: 'normal' }}>{t.description}</div>
        </div>
      </button>
      <div className="row" style={{ flexWrap: 'wrap', gap: 4, padding: '4px 8px 8px' }}>{children}</div>
    </div>
  )
}

export default function TemplatesDialog({ d }) {
  const close = useDialogs((s) => s.close)
  const intoScene = d.props?.mode === 'scene'
  const sceneName = useStore((s) => s.scenes.find((x) => x.id === s.activeSceneId)?.name)
  const [dir, setDir] = useState(null)
  const [user, setUser] = useState({ dir: '', items: [] })
  const chatSection = useRef(null)
  const normal = TEMPLATES.filter((t) => !t.justChat)
  const justChat = TEMPLATES.filter((t) => t.justChat)
  useEffect(() => {
    if (d.props?.focus === 'justchat') setTimeout(() => chatSection.current?.scrollIntoView({ block: 'start' }), 80)
  }, [d.props?.focus])
  const refresh = useCallback(() => api.templates.listUser().then((u) => setUser(u ?? { dir: '', items: [] })), [])
  useEffect(() => {
    api.templatesDir().then((x) => setDir(x || ''))
    refresh()
  }, [refresh])

  const run = (fn) => async () => {
    close(d.id, true)
    await fn()
  }
  const parts = (t, tdir) => (
    <>
      <button className="ghost" style={small} title="이 템플릿의 채팅창 모양만 지금 장면의 채팅창에 입힙니다" onClick={run(() => applyTemplateChat(t, tdir))}>채팅창만</button>
      {!t.justChat && <button className="ghost" style={small} title="이 템플릿의 장면 전환 효과만 적용합니다" onClick={run(() => applyTemplateTransition(t, tdir))}>전환만</button>}
      {!t.justChat && <button className="ghost" style={small} title="눈·꽃잎 같은 분위기 효과와 흐르는·반짝이는 그림 레이어를 지금 장면에 더합니다" onClick={run(() => applyTemplateMotion(t, tdir))}>움직임만</button>}
    </>
  )
  // 카드를 누르면 바로 시작하지 않고, 큰 미리보기 창에서 보고 고른다
  const preview = (t, tdir, thumb) => async () => {
    const r = await showTemplatePreview({ t, dir: tdir ?? dir, thumb, mode: d.props?.mode, sceneName })
    if (!r) return
    close(d.id, true)
    if (r === 'start') await applyTemplate(t, tdir)
    else if (r === 'scene-wait') await applyTemplateScene(t, tdir, 'wait')
    else if (r === 'scene-soon') await applyTemplateScene(t, tdir, 'soon')
    else if (r === 'chat') await applyTemplateChat(t, tdir)
    else if (r === 'transition') await applyTemplateTransition(t, tdir)
    else if (r === 'motion') await applyTemplateMotion(t, tdir)
  }
  const thumbOf = (t) => {
    const f = t.thumb ?? t.wait.find((s) => s.kind === 'Background')?.file
    return user.dir && f ? mediaUrl(null, `${user.dir}\\${t.id}\\${f}`) : null
  }

  return (
    <Shell id={d.id} title={intoScene ? `템플릿 · '${sceneName}' 장면에 넣기` : '템플릿'} width={820} cancelValue={false} foot={<button onClick={() => close(d.id, false)}>닫기</button>}>
      <div className="body" style={{ whiteSpace: 'normal' }}>
        <div className="muted" style={{ marginBottom: 10, lineHeight: 1.6 }}>
          템플릿을 누르면 큰 미리보기 창이 열립니다. [지금 장면에 넣기]는 편집 중인 장면에만 배경, 소품, 문구, 채팅창, 효과를 넣고 다른 장면은 그대로 둡니다. [{intoScene ? '새 프로젝트로 시작' : '이 템플릿으로 시작'}]은 장면 2개짜리 프로젝트를 새로 만듭니다. 장면마다 다른 템플릿을 쓰려면 장면 탭의 ＋ 를 누른 뒤 넣으세요.
        </div>
        <div className="row" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          <button
            title="다른 사람이나 내가 만든 템플릿 파일(.cftemplate)을 가져와 내 템플릿으로 씁니다"
            onClick={async () => {
              const t = await importTemplate()
              if (t) refresh()
            }}
          >
            템플릿 파일 가져오기…
          </button>
          <button title="지금 작업 중인 화면(지금 장면 = 대기 중, 다음 장면 = 곧 시작)을 내 템플릿으로 저장합니다" onClick={async () => {
            const t = await saveCurrentAsTemplate()
            if (t) refresh()
          }}>
            지금 화면을 내 템플릿으로 저장…
          </button>
        </div>

        {user.items.length > 0 && (
          <>
            <div className="section-title">내 템플릿</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 }}>
              {user.items.map((t) => (
                <Card key={t.id} t={t} thumb={thumbOf(t)} onStart={preview(t, user.dir, thumbOf(t))}>
                  {parts(t, user.dir)}
                  <button className="ghost" style={small} title="이 템플릿을 파일로 저장해 다른 곳에서 가져올 수 있게 합니다" onClick={() => exportTemplate(t, 'user')}>파일로 저장</button>
                  <button className="ghost" style={{ ...small, color: 'var(--error)' }} onClick={async () => { if (await removeTemplate(t)) refresh() }}>삭제</button>
                </Card>
              ))}
            </div>
          </>
        )}

        <div className="section-title">기본 템플릿</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {normal.map((t) => (
            <Card key={t.id} t={t} thumb={dir ? mediaUrl(null, `${dir}/${t.id}/thumb.jpg`) : null} onStart={preview(t, undefined, dir ? mediaUrl(null, `${dir}/${t.id}/thumb.jpg`) : null)}>
              {parts(t)}
              <button className="ghost" style={small} title="이 템플릿을 파일(.cftemplate)로 저장합니다" onClick={() => exportTemplate(t, 'builtin')}>파일로 저장</button>
            </Card>
          ))}
        </div>

        <div ref={chatSection} className="section-title" style={{ marginTop: 18 }}>저챗 템플릿 (캐릭터가 앉아 이야기하는 방)</div>
        <div className="muted" style={{ marginBottom: 10, lineHeight: 1.6 }}>
          방 그림이 배경이고 오른쪽에 방 분위기에 맞춘 반투명 채팅창이 있습니다. 시작한 뒤 캐릭터 그림(PNG)을 [＋ 추가 ▸ 캐릭터 그림 올리기…]로 올리면 소파나 의자에 바로 앉습니다. 장면은 "저스트 채팅"과 채팅창 없는 "채팅 없이" 두 개입니다.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {justChat.map((t) => (
            <Card key={t.id} t={t} thumb={dir ? mediaUrl(null, `${dir}/${t.id}/thumb.jpg`) : null} onStart={preview(t, undefined, dir ? mediaUrl(null, `${dir}/${t.id}/thumb.jpg`) : null)}>
              {parts(t)}
            </Card>
          ))}
        </div>
      </div>
    </Shell>
  )
}
