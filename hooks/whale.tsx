import type { ClientModule } from 'claude-code'

import { ACTS, HEIGHT, SKY, TRICKS, WATER, WIDTH, paint } from './acts'
import type { Act, ActName } from './acts'

type Whale = {
  x: number
  y: number
  // Where he is swimming to.
  toX: number
  toY: number
  dir: 1 | -1
  t: number
  act: ActName | null
  // The tick his act began.
  since: number
  // Ticks since Claude last worked.
  idle: number
  wasWorking: boolean
}
type Sea = { columns: number; rows: number }

const TICK_MS = 125
const NAP_AFTER = 240 // 30 s
const NAP_UNTIL = 480
// shortcut: the layer is not told how tall the prompt is, so he keeps out of
// this many rows, change it if he shows behind the prompt.
const PROMPT_ROWS = 10

// Kept here because the clock's closure sees only the first props.
let isWorking = false

const rightmost = (sea: Sea) => sea.columns - WIDTH
const lowest = (sea: Sea) => sea.rows - PROMPT_ROWS - WATER - HEIGHT
const hasRoom = (sea: Sea) => rightmost(sea) >= 0 && lowest(sea) >= SKY
const upTo = (n: number) => Math.floor(Math.random() * (n + 1))

/** Him, brought back inside a window that was made smaller. */
const inside = (w: Whale, sea: Sea): Whale => ({
  ...w,
  x: Math.min(w.x, rightmost(sea)),
  y: Math.min(w.y, lowest(sea)),
  toX: Math.min(w.toX, rightmost(sea)),
  toY: Math.min(w.toY, lowest(sea)),
})
const frameOf = (w: Whale) => {
  const act: Act | null = w.act && ACTS[w.act]

  return act?.frames[Math.floor((w.t - w.since) / act.beat)]
}

const step = (last: Whale, sea: Sea): Whale => {
  const w: Whale = {
    ...inside(last, sea),
    t: last.t + 1,
    idle: isWorking ? 0 : (last.idle + 1) % NAP_UNTIL,
    wasWorking: isWorking,
  }
  const begin = (act: ActName) => {
    w.act = act
    w.since = w.t
  }
  const isSleepy = w.idle >= NAP_AFTER
  if (isSleepy) {
    // He sinks to just above the prompt.
    w.toX = w.x
    w.toY = lowest(sea)
  }
  const isThere = w.x === w.toX && w.y === w.toY

  if (isWorking !== last.wasWorking) {
    begin(isWorking ? 'breach' : 'heart')
  } else if (!frameOf(w)) {
    w.act = null
    if (isSleepy && isThere) {
      begin('nap')
    } else if (!isSleepy && Math.random() < 1 / 60) {
      begin(TRICKS[upTo(TRICKS.length - 1)] ?? 'spout')
    }
  }

  const isSlow = !isWorking && !isSleepy && w.t % 3 !== 0
  if (isSlow || (w.act && ACTS[w.act].isStill)) {
    return w
  }

  if (isThere) {
    w.toX = upTo(rightmost(sea))
    w.toY = SKY + upTo(lowest(sea) - SKY)
  }
  const across = w.toX - w.x
  const down = w.toY - w.y
  w.x += Math.sign(across)
  // Up or down now and then, so both ends of the way come together.
  if (Math.random() * (Math.abs(across) + 1) < Math.abs(down)) {
    w.y += Math.sign(down)
  }
  if (across !== 0) {
    w.dir = across > 0 ? 1 : -1
  }

  return w
}

const atlas: ClientModule<{ isWorking: boolean }, Whale> = (
  props,
  surface,
) => {
  const { Box, Text } = surface.elements
  isWorking = props.isWorking

  if (!hasRoom(surface)) {
    return <Box />
  }

  if (!surface.state) {
    const x = upTo(rightmost(surface))
    const y = SKY + upTo(lowest(surface) - SKY)
    surface.setState({
      x,
      y,
      toX: x,
      toY: y,
      dir: -1,
      t: 0,
      act: 'spout',
      since: 0,
      idle: 0,
      wasWorking: isWorking,
    })
    surface.every(TICK_MS, () => {
      if (surface.state && hasRoom(surface)) {
        surface.setState(step(surface.state, surface))
      }
    })

    return <Box />
  }

  const w = inside(surface.state, surface)
  const isAsleep = w.act === 'nap'
  const isTailUp = !isAsleep && Math.floor(w.t / (isWorking ? 2 : 5)) % 2 === 0
  const pixels = paint(frameOf(w) ?? {}, isTailUp, isAsleep, w.dir === 1)

  const cell = (upper: string | undefined, lower: string | undefined) => {
    if (!upper) {
      return lower ? <Text color={lower}>▄</Text> : ' '
    }

    return lower ? (
      <Text color={upper} backgroundColor={lower}>
        ▀
      </Text>
    ) : (
      <Text color={upper}>▀</Text>
    )
  }

  return (
    <Box width={surface.columns} height={surface.rows}>
      <Box position="absolute" left={w.x} top={w.y - SKY} flexDirection="column">
        {Array.from({ length: SKY + HEIGHT + WATER }, (_, row) => (
          <Text>
            {Array.from({ length: WIDTH }, (_, column) =>
              cell(pixels[row * 2]?.[column], pixels[row * 2 + 1]?.[column]),
            )}
          </Text>
        ))}
      </Box>
    </Box>
  )
}

export default atlas
