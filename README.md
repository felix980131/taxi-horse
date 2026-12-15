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

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `felix980131/taxi-horse`, then Add plugin. Note that the horse is drawn in the terminal only.

## What it does

- Draws a green horse to the left of the spinner line (`Pondering… (12s · ↓ 480 tokens)`) while a turn runs. The spinner text itself is unchanged.
- The horse is 16 cells wide and 4 rows tall, drawn with braille characters, so the spinner line becomes 4 rows tall.
- One stride is 15 frames.
- Speed follows the token rate: the mod counts streamed characters (reply, thinking, tool input), treats 4 characters as 1 token, and measures the rate over the last 1.5 seconds. This is an estimate, not the exact token count Claude Code shows.
- With no tokens streaming (a tool is running, or the model is waiting) the horse runs at 8 frames per second. Every 4 tokens per second adds 1 frame per second, up to 30.
- The horse stops while the terminal window is not focused or when reduced motion is on.

## Tuning

Edit the constants at the top of `hooks/horse.tsx`:

| Constant | Meaning | Default |
| --- | --- | --- |
| `MIN_FPS` | Frames per second with no tokens streaming | 8 |
| `MAX_FPS` | Top speed | 30 |
| `TOKENS_PER_FPS` | Tokens per second that add one frame per second | 4 |
| `WINDOW_TICKS` | Length of the rate window, in 50 ms ticks | 30 |

## Files

- `hooks/register.tsx`: counts streamed tokens (`turn.step`) and places the horse beside the spinner (`ui.render`, `Spinner`).
- `hooks/horse.tsx`: the frames and the animation.
- `types/index.d.ts`: the type of the one value the mod keeps in session state.

## Credits

The frames are traced from Eadweard Muybridge's race horse photographs (1887), which are in the public domain, taken from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muybridge_race_horse_animated.gif). The rider was removed.

## License

MIT
