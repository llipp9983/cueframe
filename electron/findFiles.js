// 폴더(와 그 안쪽 몇 단계)에서 이름이 같은 파일을 찾는다. 이름 대소문자는 가리지 않는다.
import fs from 'node:fs'
import path from 'node:path'

/** want: Map(소문자 이름 → 원래 이름). 돌려주는 값: { 원래 이름: 찾은 전체 경로 } */
export function findByName(root, want, { maxDepth = 4, maxEntries = 30000 } = {}) {
  const found = {}
  let seen = 0
  const walk = (dir, depth) => {
    let ents
    try {
      ents = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of ents) {
      if (++seen > maxEntries) return
      if (e.isFile()) {
        const orig = want.get(e.name.toLowerCase())
        if (orig && !found[orig]) found[orig] = path.join(dir, e.name)
      }
    }
    if (depth < maxDepth) for (const e of ents) if (e.isDirectory() && !e.name.startsWith('.') && seen <= maxEntries) walk(path.join(dir, e.name), depth + 1)
  }
  walk(root, 0)
  return found
}
