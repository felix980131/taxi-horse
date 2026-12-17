// Green galloping horse like a Korean taxi meter, drawn in braille dots (2x4 pixels per cell).
// 16 cells x 4 rows, 15 frames of one gallop stride, traced from Eadweard Muybridge's
// 1887 race horse photographs (public domain, Wikimedia Commons), rider removed.
export const FRAMES: readonly (readonly string[])[] = [["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣶⣦⡀⠀", "⠀⠰⠶⠲⣾⣿⣿⣿⣿⣿⣿⡿⠋⠉⠛⠀", "⠀⠀⠀⠀⠸⣿⣏⠉⢛⡿⢟⠁⠀⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠙⠓⠚⠓⠈⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⣀⣀⠀⠀⠀⣠⣤⣶⣦⡀⠀", "⠀⠲⠖⠲⣾⣿⣿⣿⣿⣿⣿⡿⠋⠉⠛⠀", "⠀⠀⠀⠀⠀⢿⣿⡉⠛⡿⠿⣅⠀⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠈⠙⠓⠃⠒⠁⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣤⣶⣦⡀⠀", "⠀⢲⠶⠶⣾⣿⣿⣿⣿⣿⣿⣿⠋⠉⠛⠀", "⠀⠀⠀⠀⠈⢹⣿⣉⡛⢿⠿⠧⡄⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠈⠛⠏⠙⠁⠘⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⣤⣤⣦⡀⠀", "⠀⠰⠶⠶⣶⣿⣿⣿⣿⣿⣿⣿⠋⠙⠳⠀", "⠀⠀⠀⠀⠈⠻⣿⡛⠛⢻⣿⠧⢄⠀⠀⠀", "⠀⠀⠀⠀⠀⠀⠫⡉⠉⠉⠉⠀⠘⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⡀⠀", "⠀⠰⠶⠶⣶⣿⣿⣿⣿⣿⣿⣿⠟⠛⠿⠀", "⠀⠀⠀⠀⠘⣿⢿⡛⠛⠻⠿⢿⣤⡀⠀⠀", "⠀⠀⠀⠀⠘⡇⠈⠙⠲⠀⠀⠁⠀⠙⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⠶⣶⣾⣿⣿⣿⣿⣿⣿⠟⠛⠻⠆", "⠀⠀⠀⢀⣿⠿⣿⠙⠛⠛⠻⠿⣦⡀⠀⠀", "⠀⠀⠀⢸⠁⠀⠙⢤⡀⠀⠀⠐⠁⠙⠢⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⠶⣶⣾⣶⣶⣿⣻⣿⣿⠟⠛⢿⡆", "⠀⠀⠀⣸⡿⣿⠏⠛⠛⠛⠻⠿⣶⠀⠀⠀", "⠀⠀⡞⠁⠘⢏⠀⠀⠀⠀⠀⠀⠘⠢⡀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⣤⣄⠀", "⠀⠰⠶⢶⣶⣶⣶⣶⣾⣻⣿⣿⠟⠙⢿⡄", "⠀⠀⢀⣼⣿⠿⠉⠛⠛⠛⠛⢿⠲⠄⠀⠀", "⠀⠐⠋⢸⠁⠀⠀⠀⠀⠀⠀⠈⢂⠘⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠰⠖⢲⣶⣶⣶⣶⣶⣻⣿⣿⡟⠛⢿⠄", "⠀⠀⣠⣼⠿⠛⠉⠛⠛⠛⢿⠻⠦⣄⠀⠀", "⠈⠉⡟⠀⠀⠀⠀⠀⠀⠀⢘⠀⠀⠀⠁⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠺⠖⢻⣾⣿⣶⣶⣶⣻⣿⣿⠟⠛⢿⡄", "⠀⣀⣤⡾⠟⠉⠉⠛⠛⣻⠟⠿⣄⠀⠀⠀", "⠉⠘⠁⠀⠀⠀⠀⠀⢀⡇⠀⠀⠀⠑⠦⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⣄⠀", "⠀⠺⠖⢿⣿⣿⣿⣿⣷⣻⣿⣿⠟⠛⠿⠄", "⠀⢀⣴⠾⠟⠋⠉⠙⢻⡿⠛⢿⡀⠀⠀⠀", "⠈⠉⠀⠀⠀⠀⠀⡠⠃⠀⠀⠀⠑⠄⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣤⡄⠀", "⠀⠰⠶⠶⣾⣿⣿⣿⣿⣻⣿⣿⠟⠙⠻⠄", "⠀⢀⡴⡶⠿⠛⠉⠙⢛⡿⢿⡏⠀⠀⠀⠀", "⠀⠁⠐⠁⠀⠀⠤⠔⠋⠀⠈⣇⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣤⣤⡀⠀", "⠀⠰⠶⠶⣿⣿⣿⣿⣷⣻⣿⣿⠟⠙⠷⠀", "⠀⠀⡰⢲⠛⠛⠉⠙⢛⣿⠟⠁⠀⠀⠀⠀", "⠀⠈⠀⠀⠁⠀⠈⠒⠊⢸⠀⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣦⡀⠀", "⠀⢴⠴⠶⣾⣿⣿⣿⣿⣻⣿⣿⠏⠙⠛⠀", "⠀⠀⠀⡶⣿⠟⠉⠙⢛⡿⠟⠁⠀⠀⠀⠀", "⠀⠀⠐⠃⠘⠃⠀⠙⡞⠁⠀⠀⠀⠀⠀⠀"], ["⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣠⣤⣦⡀⠀", "⠀⣤⡤⠶⣾⣿⣿⣿⣿⣻⣿⡿⠋⠙⠛⠀", "⠀⠀⠀⠰⣿⡟⠋⠙⢛⣿⠟⠁⠀⠀⠀⠀", "⠀⠀⠀⠀⠘⠈⢃⠜⠛⠚⠀⠀⠀⠀⠀⠀"]]

// 속도 설정. 터미널·데스크톱(horse.tsx)과 VS Code(register.tsx)가 같이 쓴다.
export const MIN_FPS = 10 // slow trot while no tokens stream (tool runs, waiting)
export const MAX_FPS = 30
export const TOKENS_PER_FPS = 3 // each 3 tokens/s adds one frame per second
export const RATE_WINDOW_MS = 1500 // rate measured over the last 1.5s

/** 최근 구간 토큰 수(초당)로 초당 프레임 수를 정한다. */
export const fpsForRate = (tokensPerSecond: number): number =>
  Math.min(MAX_FPS, MIN_FPS + tokensPerSecond / TOKENS_PER_FPS)

// 토큰 어림: 영어 등 ASCII 는 4글자에 1토큰, 한글·한자 같은 그 밖의 글자는 1글자에 1토큰쯤.
// 전부 4글자에 1토큰으로 세면 한국어 답변은 실제의 1/4 정도로만 세져 말이 느렸다.
export const ASCII_CHARS_PER_TOKEN = 4

/** 스트리밍된 글자 조각의 토큰 수 어림. */
export const estimateTokens = (text: string): number => {
  let ascii = 0
  let other = 0
  for (const ch of text) {
    if ((ch.codePointAt(0) ?? 0) < 0x80) ascii++
    else other++
  }
  return ascii / ASCII_CHARS_PER_TOKEN + other
}
