// 카운트다운·시계 표시 문자열.
const p2 = (n) => String(n).padStart(2, '0')

/** ms가 0 이하이면 null(끝). */
export function formatCountdown(ms, format = 'auto') {
  if (ms <= 0) return null
  const total = Math.ceil(ms / 1000)
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const allH = Math.floor(total / 3600)
  const allM = Math.floor(total / 60)
  switch (format) {
    case 'dhms': return `${d}일 ${p2(h)}:${p2(m)}:${p2(s)}`
    case 'hms': return `${p2(allH)}:${p2(m)}:${p2(s)}`
    case 'ms': return `${p2(allM)}:${p2(s)}`
    default:
      if (d > 0) return `${d}일 ${p2(h)}:${p2(m)}:${p2(s)}`
      if (h > 0) return `${p2(h)}:${p2(m)}:${p2(s)}`
      return `${p2(m)}:${p2(s)}`
  }
}

export function formatClock(date, fmt = 'HH:mm:ss') {
  const h24 = date.getHours()
  const m = p2(date.getMinutes())
  const s = p2(date.getSeconds())
  if (fmt.startsWith('a')) {
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12
    const ap = h24 < 12 ? '오전' : '오후'
    return fmt === 'a h:mm' ? `${ap} ${h12}:${m}` : `${ap} ${h12}:${m}:${s}`
  }
  return fmt === 'HH:mm' ? `${p2(h24)}:${m}` : `${p2(h24)}:${m}:${s}`
}

/** 화면에 그릴 줄들. now = ms(Date.now()). */
export function textLines(style, now = Date.now()) {
  if (style.mode === 'text') return style.content.split('\n')
  let value
  if (style.mode === 'clock') value = formatClock(new Date(now), style.clockFormat)
  else if (!style.targetAt) value = '--:--'
  else {
    const f = formatCountdown(Date.parse(style.targetAt) - now, style.format)
    if (f === null) return style.endText ? style.endText.split('\n') : ['']
    value = f
  }
  return [style.prefix, value, style.suffix].filter((x) => x !== '')
}

/** 줄마다 작은 글자(윗·아랫줄 문구)인지 함께 돌려준다. */
export function textParts(style, now = Date.now()) {
  if (style.mode === 'text') return style.content.split(/\r?\n/).map((text) => ({ text, sub: false }))
  const lines = textLines(style, now)
  // 카운트다운이 끝나면 '끝난 뒤 문구'만 보이는데, 이건 큰 글자로 보인다
  const ended = style.mode === 'countdown' && style.targetAt && Date.parse(style.targetAt) - now <= 0
  if (ended) return lines.map((text) => ({ text, sub: false }))
  const valueIndex = style.prefix !== '' ? 1 : 0
  return lines.map((text, i) => ({ text, sub: i !== valueIndex }))
}

/** 장면 안에서 방송에 보이는 카운트다운(목표 시각이 있는 것) 하나의 목표 시각(ms). 없으면 null. */
export function sceneCountdownTarget(layers) {
  for (const l of layers ?? []) {
    if (l.kind !== 'Text' || l.visible === false || l.text?.mode !== 'countdown' || !l.text.targetAt) continue
    const t = Date.parse(l.text.targetAt)
    if (Number.isFinite(t)) return t
  }
  return null
}

/**
 * 카운트다운이 0이 되는 순간을 알아챈다. seen 은 호출하는 쪽이 들고 있는 Set.
 * 이 장면에서 남은 시간이 있는 걸 먼저 봤고(= 예전 목표 시각을 켜자마자 넘어가지 않게) 지금 0 이하가 되면 true.
 * 같은 목표 시각으로는 한 번만 true.
 */
export function countdownJustEnded(seen, sceneId, layers, now = Date.now()) {
  const t = sceneCountdownTarget(layers)
  if (t === null) return false
  const key = `${sceneId}|${t}`
  if (t > now) {
    seen.add(key)
    return false
  }
  if (!seen.has(key)) return false
  seen.delete(key)
  return true
}
