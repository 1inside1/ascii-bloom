# ascii-bloom

A live ASCII wallpaper for Claude Code in the desktop app. An ASCII lotus turns slowly on the left, under a glowing
dot-matrix browser logo. ASCII petals blow from the flower to the right, always to the right. A small violet pixel
creature stands alone in the bottom right corner and shows what Claude is doing.

## The mascot

| State | When |
| --- | --- |
| Resting | Nothing is happening: it blinks, glances aside, waves now and then |
| Thinking | A turn has started: it juggles three balls |
| Working | A tool is running: it types on a keyboard under a terminal window |
| Long job | Six or more tool calls in one turn: a hard hat and a hammer |
| Pleased | A turn has finished: it floats, sparkles twinkle |
| Asleep | Five minutes of rest: it lies flat, `z Z` drift up |

## Install

At the prompt of a Claude Code session in the desktop app:

```
/plugin install ascii-bloom --marketplace 1inside1/ascii-bloom
```

Answer `y` to add the marketplace, then pick a scope. The theme turns itself on at the start of each session. There is
no `/custom-theme` name for it, because the mod sets the theme itself.

## Notes

- The wallpaper is a single SVG that fits in 131,072 characters; the lotus is twelve pre-drawn frames of a turn.
- It needs the desktop app, which draws mod themes. The terminal draws none.
- The old browser logo and the mascot's pose set are redrawn from pictures made by others; keep a copy for yourself
  and do not publish it.
