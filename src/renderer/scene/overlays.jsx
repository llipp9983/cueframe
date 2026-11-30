import PhotoTiles from './PhotoTiles.jsx'
import WaveSweep from './WaveSweep.jsx'
import SnowSweep from './SnowSweep.jsx'
import PixelBlocks from './PixelBlocks.jsx'

/** 화면을 덮은 뒤 장면을 바꾸는 전환(사진·파도·눈보라·도트)의 덮개를 그린다. 해당 없으면 null */
export function renderOverlay(id, phase, { images, projectDir } = {}) {
  switch (id) {
    case 'photo': return <PhotoTiles key={phase} phase={phase} images={images ?? []} projectDir={projectDir} />
    case 'wave': return <WaveSweep key={phase} phase={phase} />
    case 'snowstorm': return <SnowSweep key={phase} phase={phase} />
    case 'pixel': return <PixelBlocks key={phase} phase={phase} />
    default: return null
  }
}
