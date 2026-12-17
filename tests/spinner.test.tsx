import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { FRAMES } from '../hooks/frames'

const SPINNER = {
  plugin: 'taxi-horse',
  component: 'Spinner',
  props: { word: 'Pondering', message: null, suffix: '…', mode: 'responding' },
} as const

const BAND_PROPS = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: true,
  maxRows: 12,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 12 },
  view: {},
}

const engineLine = (on: Parameters<TestBody>[1]) =>
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine line</Text>
  })

test('터미널은 스피너 옆에 Client 로, VS Code 는 글자로 말을 그리고 원래 줄은 그대로', async ($, on) => {
  engineLine(on)

  const ui = await $.ui.mount({ ...SPINNER, surface: 'terminal' })
  // 말 자리는 크기를 고정해 긴 스피너 줄 옆에서 줄어들지(줄바꿈되지) 않게
  const cell = (await ui.findAll({ type: 'Box' })).find((b) => b.props.mono === true)
  expect(cell?.props.width).toBe(18)
  expect(cell?.props.height).toBe(4)
  const client = await ui.find({ type: 'Client' })
  expect(client?.props.width).toBe('100%')
  expect(client?.props.height).toBe(4)
  expect((await ui.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await ui.unmount()

  const vs = await $.ui.mount({ ...SPINNER, surface: 'vscode' })
  const horse = await vs.find({ type: 'Text', text: /⣿/ })
  expect(horse?.text).toBe(FRAMES[0]!.join('\n'))
  expect((await vs.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await vs.unmount()
})

test('데스크톱은 스피너 줄을 그대로 두고, 턴 동안 프롬프트 위 띠에 4줄 말을 그린다', async ($, on) => {
  engineLine(on)

  const spinner = await $.ui.mount({ ...SPINNER, surface: 'desktop' })
  expect(await spinner.find({ type: 'Client' })).toBeUndefined()
  expect((await spinner.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await spinner.unmount()

  const band = await $.ui.mount({ plugin: 'taxi-horse', surface: 'desktop', component: 'AbovePrompt', props: BAND_PROPS })
  const cell = (await band.findAll({ type: 'Box' })).find((b) => b.props.mono === true)
  expect(cell?.props.width).toBe(18)
  expect(cell?.props.height).toBe(4)
  expect((await band.find({ type: 'Client' }))?.props.height).toBe(4)
  await band.unmount()

  // 턴이 없거나 설문이 띠를 쓰는 동안에는 비켜 준다
  for (const props of [{ ...BAND_PROPS, isWorking: false }, { ...BAND_PROPS, hasSurvey: true }]) {
    const idle = await $.ui.mount({ plugin: 'taxi-horse', surface: 'desktop', component: 'AbovePrompt', props })
    expect(await idle.find({ type: 'Client' })).toBeUndefined()
    await idle.unmount()
  }

  // 터미널 띠에는 그리지 않는다 (터미널은 스피너 옆에 있다)
  const term = await $.ui.mount({ plugin: 'taxi-horse', surface: 'terminal', component: 'AbovePrompt', props: BAND_PROPS })
  expect(await term.find({ type: 'Client' })).toBeUndefined()
  await term.unmount()
})

test('모바일에는 그리지 않는다', async ($, on) => {
  engineLine(on)
  const ui = await $.ui.mount({ ...SPINNER, surface: 'mobile' })
  expect(await ui.find({ type: 'Text', text: /⣿/ })).toBeUndefined()
  await ui.unmount()
})
