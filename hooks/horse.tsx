import type { ClientSurface } from 'claude-code'

// Green galloping horse like a Korean taxi meter, drawn in braille dots (2x4 pixels per cell).
// 16 cells x 4 rows, 15 frames of one gallop stride, traced from Eadweard Muybridge's
// 1887 race horse photographs (public domain, Wikimedia Commons), rider removed.
const FRAMES: readonly (readonly string[])[] = [["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣶⣦⡀⠀", "⠀⠰⠶⠲⣾⣿⣿⣿⣿⣿⣿⡿⠋⠉⠛⠀", "⠀⠀⠀⠀⠸⣿⣏⠉⢛⡿⢟⠁⠀⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠙⠓⠚⠓⠈⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⣀⣀⠀⠀⠀⣠⣤⣶⣦⡀⠀", "⠀⠲⠖⠲⣾⣿⣿⣿⣿⣿⣿⡿⠋⠉⠛⠀", "⠀⠀⠀⠀⠀⢿⣿⡉⠛⡿⠿⣅⠀⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠈⠙⠓⠃⠒⠁⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣤⣶⣦⡀⠀", "⠀⢲⠶⠶⣾⣿⣿⣿⣿⣿⣿⣿⠋⠉⠛⠀", "⠀⠀⠀⠀⠈⢹⣿⣉⡛⢿⠿⠧⡄⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠈⠛⠏⠙⠁⠘⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣤⣤⣦⡀⠀", "⠀⠰⠶⠶⣶⣿⣿⣿⣿⣿⣿⣿⠋⠙⠳⠀", "⠀⠀⠀⠀⠈⠻⣿⡛⠛⢻⣿⠧⢄⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠫⡉⠉⠉⠉⠀⠘⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⡀⠀", "⠀⠰⠶⠶⣶⣿⣿⣿⣿⣿⣿⣿⠟⠛⠿⠀", "⠀⠀⠀⠀⠘⣿⢿⡛⠛⠻⠿⢿⣤⡀⠀⠀", "⠀⠀⠀⠀⠘⡇⠈⠙⠲⠀⠀⠁⠀⠙⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⠶⣶⣾⣿⣿⣿⣿⣿⣿⠟⠛⠻⠆", "⠀⠀⠀⢀⣿⠿⣿⠙⠛⠛⠻⠿⣦⡀⠀⠀", "⠀⠀⠀⢸⠁⠀⠙⢤⡀⠀⠀⠐⠁⠙⠢⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⠶⣶⣾⣶⣶⣿⣻⣿⣿⠟⠛⢿⡆", "⠀⠀⠀⣸⡿⣿⠏⠛⠛⠛⠻⠿⣶⠀⠀⠀", "⠀⠀⡞⠁⠘⢏⠀⠀⠀⠀⠀⠀⠘⠢⡀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⢶⣶⣶⣶⣶⣾⣻⣿⣿⠟⠙⢿⡄", "⠀⠀⢀⣼⣿⠿⠉⠛⠛⠛⠛⢿⠲⠄⠀⠀", "⠀⠐⠋⢸⠁⠀⠀⠀⠀⠀⠀⠈⢂⠘⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠰⠖⢲⣶⣶⣶⣶⣶⣻⣿⣿⡟⠛⢿⠄", "⠀⠀⣠⣼⠿⠛⠉⠛⠛⠛⢿⠻⠦⣄⠀⠀", "⠈⠉⡟⠀⠀⠀⠀⠀⠀⠀⢘⠀⠀⠀⠁⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠺⠖⢻⣾⣿⣶⣶⣶⣻⣿⣿⠟⠛⢿⡄", "⠀⣀⣤⡾⠟⠉⠉⠛⠛⣻⠟⠿⣄⠀⠀⠀", "⠉⠘⠁⠀⠀⠀⠀⠀⢀⡇⠀⠀⠀⠑⠦⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠺⠖⢿⣿⣿⣿⣿⣷⣻⣿⣿⠟⠛⠿⠄", "⠀⢀⣴⠾⠟⠋⠉⠙⢻⡿⠛⢿⡀⠀⠀⠀", "⠈⠉⠀⠀⠀⠀⠀⡠⠃⠀⠀⠀⠑⠄⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⡄⠀", "⠀⠰⠶⠶⣾⣿⣿⣿⣿⣻⣿⣿⠟⠙⠻⠄", "⠀⢀⡴⡶⠿⠛⠉⠙⢛⡿⢿⡏⠀⠀⠀⠀", "⠀⠁⠐⠁⠀⠀⠤⠔⠋⠀⠈⣇⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣤⣤⡀⠀", "⠀⠰⠶⠶⣿⣿⣿⣿⣷⣻⣿⣿⠟⠙⠷⠀", "⠀⠀⡰⢲⠛⠛⠉⠙⢛⣿⠟⠁⠀⠀⠀⠀", "⠀⠈⠀⠀⠁⠀⠈⠒⠊⢸⠀⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣦⡀⠀", "⠀⢴⠴⠶⣾⣿⣿⣿⣿⣻⣿⣿⠏⠙⠛⠀", "⠀⠀⠀⡶⣿⠟⠉⠙⢛⡿⠟⠁⠀⠀⠀⠀", "⠀⠀⠐⠃⠘⠃⠀⠙⡞⠁⠀⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣦⡀⠀", "⠀⣤⡤⠶⣾⣿⣿⣿⣿⣻⣿⡿⠋⠙⠛⠀", "⠀⠀⠀⠰⣿⡟⠋⠙⢛⣿⠟⠁⠀⠀⠀⠀", "⠀⠀⠀⠀⠘⠈⢃⠜⠛⠚⠀⠀⠀⠀⠀⠀"]]

const TICK_MS = 50
const WINDOW_TICKS = 30 // rate measured over the last 1.5s
const MIN_FPS = 8 // slow trot while no tokens stream (tool runs, waiting)
const MAX_FPS = 30
const TOKENS_PER_FPS = 4 // each 4 tokens/s adds one frame per second

type Props = { tokens?: number }
type State = { frame: number; phase: number; seen: number; history: readonly number[] }

// Latest total from props; the frame clock callback reads it.
let latestTokens = 0

const fpsFor = (history: readonly number[]): number => {
  const perSecond = history.reduce((a, b) => a + b, 0) / ((history.length * TICK_MS) / 1000 || 1)
  return Math.min(MAX_FPS, MIN_FPS + perSecond / TOKENS_PER_FPS)
}

const advance = (s: State): State => {
  const delta = Math.max(0, latestTokens - s.seen)
  const history = [...s.history, delta].slice(-WINDOW_TICKS)
  const phase = s.phase + (fpsFor(history) * TICK_MS) / 1000
  const steps = Math.floor(phase)
  return { frame: (s.frame + steps) % FRAMES.length, phase: phase - steps, seen: latestTokens, history }
}

export default function Horse(props: Props, surface: ClientSurface<State>) {
  const { Box, Text } = surface.elements
  latestTokens = props.tokens ?? 0
  if (surface.state === undefined) {
    surface.setState({ frame: 0, phase: 0, seen: latestTokens, history: [] })
    surface.every(TICK_MS, () => {
      const s = surface.state
      if (!s || !surface.isWindowFocused || surface.isMotionReduced) return
      surface.setState(advance(s))
    })
  }
  const frame = FRAMES[surface.state?.frame ?? 0] ?? []
  return (
    <Box marginRight={2}>
      <Text color="green">{frame.join('\n')}</Text>
    </Box>
  )
}
