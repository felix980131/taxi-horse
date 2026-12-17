import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import { FRAMES, RATE_WINDOW_MS, fpsForRate } from './frames'
import { horseSvg, speedLevel } from './svg'

// Rough token estimate from streamed characters; good enough to drive speed.
const CHARS_PER_TOKEN = 4
// 누적 토큰을 상태에 쓰는 최소 간격(ms). 쓸 때마다 스피너가 다시 그려지므로 출력 속도와 상관없이 초당 몇 번으로 묶는다.
// 말의 속도는 1.5초 평균이라 250ms 단위로 모아도 움직임은 거의 같다.
const FLUSH_MS = 250
// 말 자리 크기: 16칸 + 오른쪽 여백 2칸, 4줄. 고정하지 않으면 긴 스피너 줄 옆에서 줄어들어 말이 줄바꿈된다.
const HORSE_COLUMNS = 18
const HORSE_ROWS = 4
// VS Code 에는 Client 가 없어 훅이 프레임을 직접 그리고, 이 간격으로 다시 그리게 한다 (invalidate 는 초당 10번까지).
const VSCODE_TICK_MS = 100
// 데스크톱 스피너 줄의 SVG 말: 크기(px), 점 반지름, 색, 속도를 다시 볼 간격.
// 줄이 한 줄 높이라 말도 그 높이에 맞춘다. 작게 그리므로 점을 조금 키워 또렷하게.
// 프레임은 SVG 안의 애니메이션이 돌리고, 훅은 속도(fps)가 바뀔 때만 다시 그린다.
const DESKTOP_WIDTH = 48
const DESKTOP_HEIGHT = 24
const DESKTOP_DOT_RADIUS = 0.42
const DESKTOP_COLOR = '#3fb950'
const DESKTOP_TICK_MS = 250
// 속도 단계를 바꾼 뒤 이만큼은 유지한다: 단계가 오르내리며 그림이 자꾸 바뀌지 않게.
const DESKTOP_HOLD_MS = 1000

const tokens = atom({ plugin: 'taxi-horse', key: 'tokens' } as const, 0)

// VS Code 용 말 상태. 그 화면에서만 쓰므로 세션 상태가 아니라 모듈 변수로 둔다 (다시 로드되면 처음부터).
let streamed = 0 // 이 모듈이 센 누적 토큰
let vsFrame = 0
let vsPhase = 0
let vsSeen = 0
let vsHistory: number[] = []
let vsTimer: { cancel: () => void } | undefined
let turnRunning = false

// 데스크톱 말 상태: 최근 토큰 기록, 지금 그린 속도와 그때의 프레임 위치.
let deskSamples: { t: number; add: number }[] = []
let deskFps = 0
let deskAt = 0
let deskStart = 0
let deskTimer: { cancel: () => void } | undefined

/** 최근 구간 토큰 속도로 fps 단계를 정한다 (speedLevel 의 몇 단계 중 하나). */
const desktopFps = (): number => {
  const now = Date.now()
  deskSamples = deskSamples.filter((s) => now - s.t <= RATE_WINDOW_MS)
  const perSecond = deskSamples.reduce((a, s) => a + s.add, 0) / (RATE_WINDOW_MS / 1000)
  return speedLevel(fpsForRate(perSecond))
}

/** 지금 그린 속도를 바꿔도 되는지: 처음이거나, 단계가 달라졌고 유지 시간이 지났을 때. */
const desktopShouldChange = (fps: number): boolean =>
  deskFps === 0 || (fps !== deskFps && Date.now() - deskAt >= DESKTOP_HOLD_MS)

const stopDesktop = () => {
  deskTimer?.cancel()
  deskTimer = undefined
  deskSamples = []
  deskFps = 0
}

/** VS Code 말을 한 칸 진행하고, 프레임이 바뀌었으면 스피너를 다시 그리게 한다. */
const vsTick = ($: EngineInterface) => {
  const delta = Math.max(0, streamed - vsSeen)
  vsSeen = streamed
  vsHistory = [...vsHistory, delta].slice(-(RATE_WINDOW_MS / VSCODE_TICK_MS))
  const perSecond = vsHistory.reduce((a, b) => a + b, 0) / ((vsHistory.length * VSCODE_TICK_MS) / 1000)
  vsPhase += (fpsForRate(perSecond) * VSCODE_TICK_MS) / 1000
  const steps = Math.floor(vsPhase)
  vsPhase -= steps
  if (steps > 0) {
    vsFrame = (vsFrame + steps) % FRAMES.length
    $.ui.invalidate('ui.render')
  }
}

const stopVsTimer = () => {
  vsTimer?.cancel()
  vsTimer = undefined
  vsHistory = []
}

export const register: Register = (on) => {
  // 메인 루프의 턴만 본다 (서브에이전트 턴이 끝나도 메인 턴은 계속). turn.complete 는 중단·오류로 끝날 때도 온다.
  on('turn.start', async ($, e, next) => {
    if (!e.agentId) turnRunning = true
    return next(e)
  })
  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      turnRunning = false
      stopVsTimer()
      stopDesktop()
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const stream = next(e)
    let pending = 0
    let last = Date.now()
    // 쓰기를 기다리지 않는다: 기다리면 그동안 다음 조각이 화면으로 넘어가지 않아 응답 스트리밍이 늦어진다.
    const flush = () => {
      const add = pending / CHARS_PER_TOKEN
      pending = 0
      last = Date.now()
      streamed += add
      deskSamples.push({ t: last, add })
      update($, tokens, (n) => n + add).catch(() => {})
    }
    for await (const chunk of stream) {
      if (chunk.kind === 'text' || chunk.kind === 'thinking') pending += chunk.text.length
      else if (chunk.kind === 'input') pending += chunk.json.length
      if (pending > 0 && Date.now() - last >= FLUSH_MS) flush()
      yield chunk
    }
    if (pending > 0) flush()
    return await stream.result
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const line = await next(e)
    if (e.surface === 'desktop') {
      // 데스크톱: 스피너 줄이 한 줄 높이라 점자 4줄은 잘리고, 글꼴은 점자를 흩어지게 그린다.
      // 그래서 점자 점을 동그란 도트로 바꾼 작은 SVG 말을 줄 높이에 맞춰 스피너 글자 앞에 둔다.
      // 토큰 기록(250ms 마다)에 따라 다시 그리지 않는다: 다시 그릴 때마다 깜빡일 수 있어서.
      // 대신 타이머가 속도 단계가 바뀌고 유지 시간이 지났을 때만 다시 그리게 한다.
      if (turnRunning && !deskTimer) {
        deskTimer = $.clock.every(DESKTOP_TICK_MS, () => {
          if (desktopShouldChange(desktopFps())) $.ui.invalidate('ui.render')
        })
      }
      const fps = desktopFps()
      if (desktopShouldChange(fps)) {
        // 속도가 바뀌면 SVG 를 새로 그리되, 지금까지 달린 위치에서 이어 달리게 한다.
        const now = Date.now()
        deskStart = deskFps ? (deskStart + ((now - deskAt) / 1000) * deskFps) % FRAMES.length : 0
        deskFps = fps
        deskAt = now
      }
      const { Box, Svg } = $.ui.resolve(e)
      return (
        <Box flexDirection="row" alignItems="center" gap="sm">
          {/* isInteractive 를 켜면 작은 창(iframe)으로 떠서, 스피너 글자가 바뀌어 줄이 다시 그려질 때마다
              새로 로드되며 깜빡였다. 그림(image)으로 두면 같은 소스는 바로 다시 그려지고 SMIL 도 돈다. */}
          <Box key="taxi-horse" flexShrink={0}>
            <Svg
              source={horseSvg(deskFps, deskStart, DESKTOP_COLOR, DESKTOP_DOT_RADIUS)}
              alt="달리는 말"
              width={DESKTOP_WIDTH}
              height={DESKTOP_HEIGHT}
            />
          </Box>
          {line}
        </Box>
      )
    }
    if (e.surface === 'terminal') {
      // 터미널: Client 가 화면 쪽에서 직접 움직인다. 크기를 고정해 긴 스피너 줄 옆에서 줄어들지 않게.
      const { Box, Client } = $.ui.resolve(e)
      const total = await read($, tokens)
      return (
        <Box flexDirection="row" alignItems="center">
          <Box mono flexShrink={0} width={HORSE_COLUMNS} height={HORSE_ROWS}>
            <Client key="taxi-horse" module="./horse.tsx" width="100%" height={HORSE_ROWS} props={{ tokens: total }} />
          </Box>
          {line}
        </Box>
      )
    }
    if (e.surface === 'vscode') {
      // VS Code: Client 가 없어 지금 프레임을 글자로 그리고, 턴 동안만 타이머로 다시 그린다.
      if (turnRunning && !vsTimer) vsTimer = $.clock.every(VSCODE_TICK_MS, () => vsTick($))
      await read($, tokens) // 토큰 기록 때마다 다시 그려져 타이머가 멈춰 있었어도 다시 잡힌다
      const { Box, Text } = $.ui.resolve(e)
      const frame = FRAMES[vsFrame] ?? []
      return (
        <Box flexDirection="row" alignItems="center">
          <Box mono flexShrink={0} width={HORSE_COLUMNS}>
            <Text color="green">{frame.join('\n')}</Text>
          </Box>
          {line}
        </Box>
      )
    }
    return line
  })
}
