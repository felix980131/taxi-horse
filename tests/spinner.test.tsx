import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { FRAMES, estimateTokens, fpsForRate } from '../hooks/frames'
import { framePixels, horseSvg, speedLevel } from '../hooks/svg'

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

test('데스크톱은 스피너 줄 안, 글자 앞에 줄 높이에 맞춘 도트 SVG 말을 그린다', async ($, on) => {
  engineLine(on)

  const spinner = await $.ui.mount({ ...SPINNER, surface: 'desktop' })
  const svg = await spinner.find({ type: 'Svg' })
  expect(svg?.props.width).toBe(48)
  expect(svg?.props.height).toBe(24)
  expect(String(svg?.props.source)).toContain('<animate')
  expect(String(svg?.props.source)).toContain('<circle') // 네모 픽셀이 아니라 동그란 도트
  expect(svg?.props.isInteractive).toBeUndefined() // 작은 창(iframe)은 다시 그릴 때마다 깜빡인다
  expect(await spinner.find({ type: 'Client' })).toBeUndefined() // 점자 4줄은 한 줄 높이에서 잘린다
  expect((await spinner.find({ type: 'Text', text: /engine line/ }))?.text).toBe('engine line')
  await spinner.unmount()

  // 프롬프트 위 띠에는 그리지 않는다 (한 줄에 다 나오므로)
  for (const surface of ['desktop', 'terminal'] as const) {
    const band = await $.ui.mount({ plugin: 'taxi-horse', surface, component: 'AbovePrompt', props: BAND_PROPS })
    expect(await band.find({ type: 'Svg' })).toBeUndefined()
    expect(await band.find({ type: 'Client' })).toBeUndefined()
    await band.unmount()
  }
})

test('모바일에는 그리지 않는다', async ($, on) => {
  engineLine(on)
  const ui = await $.ui.mount({ ...SPINNER, surface: 'mobile' })
  expect(await ui.find({ type: 'Text', text: /⣿/ })).toBeUndefined()
  await ui.unmount()
})

test('점자 프레임을 픽셀로 풀면 점 수가 그대로다', () => {
  for (const frame of FRAMES) {
    const dots = frame.join('').split('').reduce((n, ch) => {
      let bits = ch.codePointAt(0)! - 0x2800
      let c = 0
      while (bits) { c += bits & 1; bits >>= 1 }
      return n + c
    }, 0)
    const pixels = framePixels(frame).flat().filter(Boolean).length
    expect(pixels).toBe(dots)
  }
  expect(horseSvg(8, 0, '#3fb950').length).toBeLessThan(131072)
})

test('데스크톱 속도는 몇 단계로만 나눈다 (SVG 를 덜 다시 띄우게)', () => {
  expect(speedLevel(10)).toBe(10)
  expect(speedLevel(12)).toBe(13)
  expect(speedLevel(18.5)).toBe(20)
  expect(speedLevel(29)).toBe(30)
  expect(new Set(Array.from({ length: 21 }, (_, i) => speedLevel(10 + i))).size).toBe(6)
})

test('토큰 어림: 영어는 4글자에 1토큰, 한글은 1글자에 1토큰', () => {
  expect(estimateTokens('abcd')).toBe(1)
  expect(estimateTokens('안녕하세요')).toBe(5)
  expect(estimateTokens('hi 말')).toBe(0.75 + 1)
  // 초당 60토큰 정도로 답이 나오면 거의 최고 속도
  expect(fpsForRate(0)).toBe(10)
  expect(fpsForRate(60)).toBe(30)
})
