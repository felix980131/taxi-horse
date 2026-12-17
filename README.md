# taxi-horse

A Claude Code mod that puts a galloping horse next to the working spinner, like the running horse on a Korean taxi meter. The more tokens the model streams, the faster the horse runs.

택시 미터기의 달리는 말처럼, Claude Code가 일하는 동안 스피너 옆에서 말이 달립니다. 토큰이 많이 나올수록 빨리 달립니다.

![The horse galloping beside the spinner](assets/demo.gif)

![Still frame](assets/screenshot.png)

Video: [assets/demo.mp4](assets/demo.mp4)

> The images above are a rendering made from the mod's own frames, not a recording of a real terminal. Fonts and spacing in your terminal will differ slightly.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install taxi-horse --marketplace felix980131/taxi-horse
```

Answer `y` to add the marketplace, then pick a scope (user scope is first; press Enter).

From a shell:

```
claude plugin install taxi-horse --marketplace felix980131/taxi-horse
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `felix980131/taxi-horse`, then Add plugin.

## What it does

- Draws a green horse while a turn runs. In the terminal and VS Code it sits to the left of the spinner line (`Pondering… (12s · ↓ 480 tokens)`). The desktop app draws its spinner row one line tall, which would cut the 4-row braille horse to a single row of dots, and its font draws braille small with its rows spaced apart. So in the desktop app each braille dot becomes a round dot of a small SVG drawing (32x16 dots, 48x24 px), animated inside the SVG and placed in the spinner row before its text. The spinner text itself is unchanged.
- Surfaces: the terminal, the desktop app and the VS Code extension. The terminal and the desktop app animate the horse on their side (`Client`); VS Code has no `Client`, so the hook draws the current frame and redraws it up to 10 times a second, only while a turn runs. Mobile apps draw no spinner, so no horse.
- 터미널, 데스크톱 앱, VS Code 확장에서 나옵니다. 데스크톱 앱은 스피너 줄이 한 줄 높이고 글꼴이 점자를 흩어지게 그려서, 점자 점을 동그란 도트로 바꾼 작은 SVG 말(48x24px)을 스피너 글자 앞에 그립니다. VS Code 는 화면 쪽 애니메이션(`Client`)이 없어 턴이 도는 동안만 초당 최대 10번 다시 그립니다.
- The horse is 16 cells wide and 4 rows tall, drawn with braille characters, so in the terminal and VS Code the spinner line becomes 4 rows tall.
- One stride is 15 frames.
- Speed follows the token rate: the mod counts streamed characters (reply, thinking, tool input), treats 4 ASCII characters (English, code) or 1 other character (Korean, Chinese, Japanese and so on) as 1 token, and measures the rate over the last 1.5 seconds. This is an estimate, not the exact token count Claude Code shows.
- With no tokens streaming (a tool is running, or the model is waiting) the horse runs at 10 frames per second. Every 3 tokens per second adds 1 frame per second, up to 30. In the desktop app the speed moves in steps (10, 13, 16, 20, 25, 30) and holds each step for at least a second, so the drawing changes less often.
- The token total is written to session state at most every 250 ms, without holding up the stream.
- In the terminal and the desktop app the horse stops while the window is not focused or when reduced motion is on.

## Tuning

Edit the constants in `hooks/frames.ts`:

| Constant | Meaning | Default |
| --- | --- | --- |
| `MIN_FPS` | Frames per second with no tokens streaming | 10 |
| `MAX_FPS` | Top speed | 30 |
| `TOKENS_PER_FPS` | Tokens per second that add one frame per second | 3 |
| `RATE_WINDOW_MS` | Length of the rate window, in ms | 1500 |

## Files

- `hooks/register.tsx`: counts streamed tokens (`turn.step`), places the horse beside the spinner (`ui.render`, `Spinner`) (in the desktop app as an SVG) and runs the VS Code frame timer (`turn.start`, `turn.complete`).
- `hooks/horse.tsx`: the animation for the terminal and the desktop app.
- `hooks/frames.ts`: the frames and the speed settings.
- `hooks/svg.ts`: turns the braille frames into an animated dot SVG for the desktop app.
- `tests/spinner.test.tsx`: draws the spinner on each surface and checks the braille-to-dot conversion (`claude plugin test .`).
- `types/index.d.ts`: the type of the one value the mod keeps in session state.

## Credits

The frames are traced from Eadweard Muybridge's race horse photographs (1887), which are in the public domain, taken from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muybridge_race_horse_animated.gif). The rider was removed.

## License

MIT
