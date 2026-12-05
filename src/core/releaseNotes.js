// 버전별 "새로워진 점". 업데이트한 뒤 처음 켤 때와 [도움말 > 업데이트 내용 보기]에서 보여 준다.
// 새 버전을 낼 때 맨 위에 항목을 하나 더한다(맨 위 버전이 package.json 과 다르면 테스트가 실패한다).
// 쓰는 사람이 읽는 글이므로 개발 용어 없이, 달라진 것과 쓰는 방법만 적는다.
export const RELEASE_NOTES = [
  {
    version: '1.10.1',
    items: [
      '템플릿을 지금 장면에만 넣을 수 있습니다. 장면 탭의 ＋ 를 누른 뒤 [이 장면에 템플릿 넣기]를 누르세요. 다른 장면은 그대로 남습니다.',
      '[파일 > 지금 장면에 템플릿 넣기…]에서도 할 수 있고, "대기 중"과 "곧 시작" 화면 중 하나를 골라 넣습니다.',
      '업데이트한 뒤 처음 켜면 이렇게 새로워진 점을 알려 드립니다. [도움말 > 업데이트 내용 보기]에서 다시 볼 수 있습니다.',
    ],
  },
  {
    version: '1.10.0',
    items: [
      '저챗(저스트 채팅) 템플릿 8종과 크리스마스·설날 템플릿 4종이 추가되었습니다.',
      '새 화면 효과 5종(눈송이·낙엽·색종이·불씨·빗방울)과 새 장면 전환(파도·눈보라·도트 블록·별 모양)이 생겼습니다.',
      '채팅창 프리셋이 31종으로 늘었습니다.',
      '출력 창을 [-]로 내려도 OBS에 화면이 계속 나옵니다.',
    ],
  },
]

const parts = (v) => String(v ?? '').split('.').map((n) => parseInt(n, 10) || 0)
/** a 가 b 보다 새 버전이면 양수 */
export function compareVersions(a, b) {
  const x = parts(a)
  const y = parts(b)
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  return 0
}

/**
 * 켤 때 자동으로 보여 줄 항목들(새 것부터). 처음 설치한 사람에게는 보여 주지 않는다.
 * lastSeen 이 없는 기존 사용자(이 기능이 없던 버전에서 올라온 사람)에게는 최근 두 버전을 보여 준다.
 */
export function notesToShow({ current, lastSeen, existingUser }, notes = RELEASE_NOTES) {
  const upToNow = notes.filter((n) => compareVersions(n.version, current) <= 0)
  if (lastSeen) return upToNow.filter((n) => compareVersions(n.version, lastSeen) > 0)
  return existingUser ? upToNow.slice(0, 2) : []
}
