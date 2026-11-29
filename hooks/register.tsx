import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { scene } from './scene'
import type { Mood } from './scene'

const { theme, problems } = makeColors({
  label: 'ASCII Lotus',
  only: 'dark',
  roles: { accent: '#b48cf0', danger: '#e0665f', success: '#7fc99a', warning: '#e0b25f', pro: '#b79ae8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#09070d',
        'surface-1': '#110d17',
        'surface-2': '#18131f',
        'surface-3': '#1f1927',
        'text-primary': '#f0eaf7',
        'text-secondary': '#cbc0d8',
        'text-muted': '#a497b3',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'lotus', glass: { blur: 2, tint: '#09070d', opacity: 0.45 } },
}

// 0 resting, 1 thinking (juggling), 2 working (typing), 3 asleep, 4 pleased, 5 long job (building)
let mood: Mood = 0
let tools = 0
let nap: { cancel: () => void } | undefined
let cheer: { cancel: () => void } | undefined

// the scene's clock in seconds, so every redraw carries the animations on
const sceneTime = async ($: { clock: { now: () => Promise<number> } }) => (await $.clock.now()) / 1000

type Live = {
  ui: { invalidate: (event: 'ui.render') => void }
  clock: { after: (ms: number, fn: () => void) => { cancel: () => void } }
}

const setMood = ($: Live, next: Mood) => {
  nap?.cancel()
  nap = undefined
  if (next !== 4) {
    cheer?.cancel()
    cheer = undefined
  }
  if (mood !== next) {
    mood = next
    $.ui.invalidate('ui.render')
  }
  // resting for five minutes, Claude dozes off
  if (next === 0) {
    nap = $.clock.after(5 * 60 * 1000, () => setMood($, 3))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
    }

    await $.command.register({ name: 'lotus', description: 'Turn the ASCII lotus theme back on' })

    return next(e)
  })

  on('command.run', { command: 'lotus' }, async $ => {
    try {
      const set = await $.theme.set(LOOK)

      return { text: set.isDrawn ? 'The lotus theme is on.' : `The lotus theme is set, but nothing draws it here: ${set.reason}` }
    } catch (error) {
      return { text: `Could not set the theme: ${String(error)}` }
    }
  })

  on('turn.start', async ($, e, next) => {
    tools = 0
    setMood($, 1)
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    tools += 1
    // typing for the first few calls, then the hard hat for a long job
    setMood($, tools >= 6 ? 5 : 2)
    try {
      return await next(e)
    } finally {
      setMood($, 1)
    }
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    // pleased for a moment, then back to resting
    setMood($, 4)
    cheer = $.clock.after(3000, () => setMood($, 0))
    return done
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    if (e.props.scene !== 'lotus') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    const now = await sceneTime($)

    return <Svg source={scene(mood, now)} alt="An ASCII lotus turning on the left, its petals blowing right to a small creature" />
  })
}
