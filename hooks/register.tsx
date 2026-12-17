import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import { FRAMES, RATE_WINDOW_MS, fpsForRate } from './frames'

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

const tokens = atom({ plugin: 'taxi-horse', key: 'tokens' } as const, 0)

// VS Code 용 말 상태. 그 화면에서만 쓰므로 세션 상태가 아니라 모듈 변수로 둔다 (다시 로드되면 처음부터).
let streamed = 0 // 이 모듈이 센 누적 토큰
let vsFrame = 0
let vsPhase = 0
let vsSeen = 0
let vsHistory: number[] = []
let vsTimer: { cancel: () => void } | undefined
let turnRunning = false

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

  // 데스크톱: 스피너 줄은 한 줄 높이라 4줄 말이 잘려 점 한 줄만 보였다.
  // 그래서 데스크톱에서는 턴이 도는 동안 프롬프트 위 띠에 말을 그린다.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || !e.props.isWorking || e.props.hasSurvey) return next(e)
    const { Box, Client } = $.ui.resolve(e)
    const total = await read($, tokens)
    return (
      <Box mono flexShrink={0} width={HORSE_COLUMNS} height={HORSE_ROWS}>
        <Client key="taxi-horse" module="./horse.tsx" width="100%" height={HORSE_ROWS} props={{ tokens: total }} />
      </Box>
    )
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const line = await next(e)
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
