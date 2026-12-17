import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Rough token estimate from streamed characters; good enough to drive speed.
const CHARS_PER_TOKEN = 4
// 누적 토큰을 상태에 쓰는 최소 간격(ms). 쓸 때마다 스피너가 다시 그려지므로 출력 속도와 상관없이 초당 몇 번으로 묶는다.
// 말의 속도는 1.5초 평균이라 250ms 단위로 모아도 움직임은 거의 같다.
const FLUSH_MS = 250

const tokens = atom({ plugin: 'taxi-horse', key: 'tokens' } as const, 0)

export const register: Register = (on) => {
  on('turn.step', async function* ($, e, next) {
    const stream = next(e)
    let pending = 0
    let last = Date.now()
    // 쓰기를 기다리지 않는다: 기다리면 그동안 다음 조각이 화면으로 넘어가지 않아 응답 스트리밍이 늦어진다.
    const flush = () => {
      const add = pending / CHARS_PER_TOKEN
      pending = 0
      last = Date.now()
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
    if (e.surface !== 'terminal') return line
    const { Box, Client } = $.ui.resolve(e)
    const total = await read($, tokens)
    return (
      <Box flexDirection="row">
        <Client key="taxi-horse" module="./horse.tsx" props={{ tokens: total }} />
        {line}
      </Box>
    )
  })
}
