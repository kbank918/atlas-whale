import { expect, test } from 'claude-code/testing'

import { ACTS, COLORS, HEIGHT, SKY, TRICKS, WATER, WIDTH } from './acts'
import type { Act } from './acts'

const TICK = 125
const SEA = { columns: 120, rows: 40 }
const PROPS = { ...SEA, isWorking: false, view: {} }
const WORKING = { ...PROPS, isWorking: true }
const SITE = {
  plugin: 'atlas',
  surface: 'terminal',
  component: 'Underlay',
  requestId: 'underlay',
  props: PROPS,
} as const
const IN = { in: 'whale' } as const

type Node = { type?: string; props?: Record<string, unknown>; children?: unknown }

const kids = (n: Node): unknown[] => {
  const c = n.children ?? n.props?.children ?? []

  return (Array.isArray(c) ? c : [c]).flat(9)
}
const textOf = (n: unknown): string =>
  typeof n === 'string'
    ? n
    : n && typeof n === 'object'
      ? kids(n as Node).map(textOf).join('')
      : ''

/** Where he is drawn, his letters, and how many half cells have each colour. */
const read = (tree: unknown) => {
  const box = kids(tree as Node)[0] as Node | undefined
  if (!box) {
    return undefined
  }
  const inks = new Map<string, number>()
  let back = Infinity
  kids(box).forEach((row, y) =>
    kids(row as Node).forEach(c => {
      const p = (c as Node)?.props
      for (const ink of [p?.color, p?.backgroundColor]) {
        if (typeof ink === 'string') {
          inks.set(ink, (inks.get(ink) ?? 0) + 1)
          back = ink === COLORS.B ? Math.min(back, y) : back
        }
      }
    }),
  )

  return {
    x: Number(box.props?.left),
    y: Number(box.props?.top),
    rows: kids(box).map(textOf),
    // The canvas row his back is on.
    back,
    count: (ink: string) => inks.get(COLORS[ink] ?? '') ?? 0,
  }
}

test('every picture fits the canvas and uses known colours', () => {
  for (const [name, act] of Object.entries(ACTS) as [string, Act][]) {
    for (const f of act.frames) {
      const art = f.art ?? []
      const lift = f.lift ?? 0
      const top = (f.bottom ?? SKY * 2 + 1 - lift) - art.length
      expect([name, top >= 0 && lift <= SKY * 2]).toEqual([name, true])
      expect((f.bottom ?? 0) <= (SKY + HEIGHT + WATER) * 2).toBe(true)
      for (const row of art) {
        expect([name, (f.left ?? 0) + row.length <= WIDTH]).toEqual([name, true])
        expect([...row].every(c => c === '.' || c in COLORS)).toBe(true)
      }
    }
  }
})

test('he swims all over, a cell at a time, clear of the prompt, without a word', async $ => {
  const ui = await $.ui.mount({ ...SITE, props: WORKING })
  await ui.resize(SEA)
  const xs: number[] = []
  const ys: number[] = []

  for (let i = 0; i < 1500; i++) {
    await ui.advance(TICK)
    const at = read(await ui.drawn(IN))
    const [x, y] = [at?.x ?? -1, at?.y ?? -1]
    expect(x >= 0 && x + WIDTH <= SEA.columns).toBe(true)
    expect(y >= 0 && y + (at?.rows.length ?? 99) <= SEA.rows - 10).toBe(true)
    expect(at?.rows.every(r => /^[ ▀▄]{14}$/.test(r))).toBe(true)
    expect(Math.abs(x - (xs.at(-1) ?? x)) <= 1).toBe(true)
    expect(Math.abs(y - (ys.at(-1) ?? y)) <= 1).toBe(true)
    xs.push(x)
    ys.push(y)
  }
  expect(Math.max(...xs) - Math.min(...xs) > 40).toBe(true)
  expect(Math.max(...ys) - Math.min(...ys) > 5).toBe(true)
  await ui.unmount()
})

test('he does every trick in time', { timeoutMs: 60_000 }, async $ => {
  const ui = await $.ui.mount({ ...SITE, props: WORKING })
  await ui.resize(SEA)
  const seen = new Set<string>()
  for (let i = 0; i < 1200; i++) {
    await ui.advance(TICK * 7)
    const at = read(await ui.drawn(IN))
    // What only that trick draws.
    if (at?.count('C')) seen.add('calf')
    if (at?.count('R')) seen.add('rainbow')
    if (at?.count('O') && !at.count('R')) seen.add('duck')
    if (at?.count('P')) seen.add('fireworks')
    if ((at?.count('w') ?? 0) > 40) seen.add('heart')
    if ((at?.back ?? 9) < 2) seen.add('leap')
  }
  expect([...seen].sort()).toEqual(
    ['calf', 'duck', 'fireworks', 'heart', 'leap', 'rainbow'],
  )
  expect(TRICKS).toHaveLength(8)
  await ui.unmount()
})

test('he naps when idle, leaps when work starts, makes a heart when it ends', async $ => {
  const ui = await $.ui.mount(SITE)
  await ui.resize(SEA)
  const at = async () => read(await ui.drawn(IN))
  await ui.advance(TICK)
  expect((await at())?.count('E')).toBe(1)

  // Thirty seconds up, a trick to finish and a few seconds to sink.
  await ui.advance(50_000)
  const bed = await at()
  expect(bed?.count('E')).toBe(0)
  expect(bed?.y).toBe(SEA.rows - 10 - (bed?.rows.length ?? 0))
  await ui.advance(4_000)
  expect((await at())?.x).toBe(bed?.x)

  await ui.redraw(WORKING)
  await ui.advance(TICK * 7)
  expect((await at())?.back).toBe(0)
  expect((await at())?.count('E')).toBe(1)

  await ui.redraw(PROPS)
  await ui.advance(TICK * 12)
  expect(((await at())?.count('w') ?? 0) > 40).toBe(true)
  await ui.unmount()
})

test('a smaller window brings him inside at once, a short or narrow one hides him', async $ => {
  const ui = await $.ui.mount(SITE)
  await ui.resize(SEA)
  await ui.advance(50_000)
  await ui.resize({ columns: 30, rows: 24 })
  for (let i = 0; i < 60; i++) {
    const at = read(await ui.drawn(IN))
    expect((at?.x ?? 99) + WIDTH <= 30).toBe(true)
    expect((at?.y ?? 99) + (at?.rows.length ?? 99) <= 14).toBe(true)
    await ui.advance(TICK)
  }
  for (const size of [{ columns: 80, rows: 20 }, { columns: 13, rows: 40 }]) {
    await ui.resize(size)
    await ui.advance(TICK * 10)
    expect(read(await ui.drawn(IN))).toBeUndefined()
  }
  await ui.resize(SEA)
  await ui.advance(TICK)
  expect(read(await ui.drawn(IN))).toBeDefined()
  await ui.unmount()
})

test('/atlas hides him and brings him back, in the middle of a turn too', async ($, on) => {
  let isImmediate: unknown
  on('command.register', (_, e) => {
    isImmediate = e.immediate

    return { value: { command: 'atlas' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(isImmediate).toBe(true)
  const toggle = () =>
    $.command.run({
      command: 'atlas',
      args: '',
      origin: { kind: 'composer' },
      presentation: { isFullscreen: true, columns: 120 },
    })

  const ui = await $.ui.mount(SITE)
  expect(await ui.find({ type: 'Client' })).toBeDefined()
  await toggle()
  expect(await ui.find({ type: 'Client' })).toBeUndefined()
  await toggle()
  expect(await ui.find({ type: 'Client' })).toBeDefined()
  await ui.unmount()
})
