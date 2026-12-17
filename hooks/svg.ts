import { FRAMES } from './frames'

// 데스크톱 글꼴은 점자를 작게, 줄 간격은 넓게 그려 말 모양이 흩어진다.
// 그래서 데스크톱에서는 점자 프레임을 픽셀로 풀어 SVG 로 그린다 (점자 한 칸 = 2x4 픽셀).

/** 점자 비트 순서대로 [x, y] 위치 (U+2800 + 비트: 점 1,2,3,4,5,6,7,8). */
const DOTS: readonly (readonly [number, number])[] = [
  [0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [0, 3], [1, 3],
]

export const PIXELS_WIDE = 32
export const PIXELS_TALL = 16

/** 한 프레임(점자 4줄)을 32x16 픽셀 격자로. */
export const framePixels = (frame: readonly string[]): boolean[][] => {
  const grid = Array.from({ length: PIXELS_TALL }, () => Array<boolean>(PIXELS_WIDE).fill(false))
  frame.forEach((row, r) => {
    Array.from(row).forEach((ch, c) => {
      const bits = (ch.codePointAt(0) ?? 0) - 0x2800
      if (bits < 0 || bits > 0xff) return
      DOTS.forEach(([dx, dy], b) => {
        if (bits & (1 << b)) {
          const line = grid[r * 4 + dy]
          if (line && c * 2 + dx < PIXELS_WIDE) line[c * 2 + dx] = true
        }
      })
    })
  })
  return grid
}

/** 격자를 가로로 이어진 칸끼리 묶은 path 로. */
const framePath = (frame: readonly string[]): string => {
  let d = ''
  framePixels(frame).forEach((line, y) => {
    let x = 0
    while (x < line.length) {
      if (!line[x]) { x++; continue }
      const start = x
      while (x < line.length && line[x]) x++
      d += `M${start} ${y}h${x - start}v1h-${x - start}z`
    }
  })
  return d
}

const PATHS = FRAMES.map(framePath)

/**
 * 15 프레임을 한 SVG 에 담고, SMIL 로 fps 에 맞춰 차례로 보이게 한다.
 * startFrame 은 속도가 바뀌어 다시 그릴 때 이어서 달리게 하는 시작 위치(소수 가능).
 */
export const horseSvg = (fps: number, startFrame: number, color: string, radius = DOT_RADIUS): string => {
  const n = PATHS.length
  const dur = (n / fps).toFixed(3)
  const begin = (-(((startFrame % n) + n) % n) / fps).toFixed(3)
  const at = (i: number) => (i / n).toFixed(4)
  const frames = PATHS.map((d, i) => {
    const timing = i === 0 ? `values="1;0" keyTimes="0;${at(1)}"` : `values="0;1;0" keyTimes="0;${at(i)};${at(i + 1)}"`
    return `<path d="${d}" opacity="${i === 0 ? 1 : 0}"><animate attributeName="opacity" ${timing} calcMode="discrete" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></path>`
  })
  // 픽셀마다 동그란 점 하나: 터미널 점자처럼 도트 사이가 떨어져 보이게 패턴으로 채운다.
  const dot = `<pattern id="th-dot" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r="${radius}" fill="${color}"/></pattern>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PIXELS_WIDE} ${PIXELS_TALL}"><defs>${dot}</defs><g fill="url(#th-dot)">${frames.join('')}</g></svg>`
}

/** 데스크톱에서 쓰는 속도 단계 (fps). 속도가 바뀔 때만 SVG 소스가 바뀌므로 너무 잘게 나누지 않는다. */
export const SPEED_LEVELS = [8, 11, 14, 18, 22, 26, 30] as const

/** fps 를 가장 가까운 단계로. */
export const speedLevel = (fps: number): number =>
  SPEED_LEVELS.reduce((best, l) => (Math.abs(l - fps) < Math.abs(best - fps) ? l : best), SPEED_LEVELS[0])

/** 점 반지름 (픽셀 한 칸 = 1). 0.5 면 점끼리 닿는다. */
export const DOT_RADIUS = 0.34
