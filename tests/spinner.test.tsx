import { expect, test } from 'claude-code/testing'
import { FRAMES } from '../hooks/frames'

const SPINNER = {
  plugin: 'taxi-horse',
  component: 'Spinner',
  props: { word: 'Pondering', message: null, suffix: '…', mode: 'responding' },
} as const

test('터미널·데스크톱은 Client 로, VS Code 는 글자로 말을 그리고 원래 줄은 그대로', async ($, on) => {
  // 엔진 자리: 원래 스피너 줄
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine line</Text>
  })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...SPINNER, surface })
    // 말 자리는 크기를 고정해 긴 스피너 줄 옆에서 줄어들지(줄바꿈되지) 않게
    const client = await ui.find({ type: 'Client' })
    expect(client?.props.width).toBe(18)
    expect(client?.props.height).toBe(4)
    expect((await ui.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
    await ui.unmount()
  }

  const vs = await $.ui.mount({ ...SPINNER, surface: 'vscode' })
  const horse = await vs.find({ type: 'Text', text: /⣿/ })
  expect(horse?.text).toBe(FRAMES[0]!.join('\n'))
  expect((await vs.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await vs.unmount()
})

test('모바일에는 그리지 않는다', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine line</Text>
  })
  const ui = await $.ui.mount({ ...SPINNER, surface: 'mobile' })
  expect(await ui.find({ type: 'Text', text: /⣿/ })).toBeUndefined()
  await ui.unmount()
})
