// Everything here is drawn facing left, one letter to a pixel, two pixels to a
// cell's height, on one canvas: sky above him, his body, water below.
export const WIDTH = 14
export const SKY = 5
export const HEIGHT = 3
export const WATER = 3
const BACK = SKY * 2 + 1 // the pixel row where his back begins

export const COLORS: Record<string, string> = {
  B: '#4a90d9', // body
  D: '#2f6db3', // fin
  W: '#dce9f5', // belly, foam
  E: '#0b1b2b', // eye
  C: '#86bdf0', // calf
  w: '#8fd3ff', // water
  R: '#ff5d6c',
  O: '#ff9f43',
  Y: '#ffd93d',
  G: '#6bcb77',
  P: '#ff8fc7',
  V: '#b28dff',
}

const TAIL_UP = [
  '...........B.B',
  '..BBBBB....BBB',
  '.BBBBBBBB...B.',
  'BBEBBBBBBBBBB.',
  'BBBBBBBBDBBB..',
  '.WWWWWWBDB....',
]
const TAIL_DOWN = [
  '..............',
  '..BBBBB....B.B',
  '.BBBBBBBB..BBB',
  'BBEBBBBBBBBBB.',
  'BBBBBBBBDBBB..',
  '.WWWWWWBDB....',
]

/** One moment of an act: what he does, and what is drawn with him. */
export type Frame = {
  // Pixels he is off his line.
  lift?: number
  isTurned?: boolean
  art?: readonly string[]
  left?: number
  // The pixel row the art stands on; without it the art stands on his back.
  bottom?: number
}
export type Act = { beat: number; isStill: boolean; frames: readonly Frame[] }

const times = <T,>(n: number, list: readonly T[]): T[] =>
  Array.from({ length: n }, () => list).flat()
const above = (left: number, ...arts: (readonly string[])[]): Frame[] =>
  arts.map(art => ({ art, left }))

const JET = [['w', 'w'], ['w.w', '.w.', '.w.', '.w.']] as const
const HEART = [
  '.ww...ww.',
  'wwww.wwww',
  'wWwwwwwww',
  'wwwwwwwww',
  '.wwwwwww.',
  '..wwwww..',
  '...www...',
  '....w....',
  '....w....',
  '....w....',
]
const DROPS = [
  ['.w..w..w.', '.........', 'w...w...w', '.........', '..w...w..', 'w.......w', '....w....', '.........', '.w.....w.', '.........'],
  ['w.......w', '.........', '.........', '..w...w..', '.........', 'w.......w', '.........', '...w.w...'],
]
const RAINBOW = [
  '....RRRRRR....',
  '..RROOOOOORR..',
  '.ROOYYYYYYOOR.',
  'ROYYGGGGGGYYOR',
  'ROYGVVVVVVGYOR',
  'OYGVV....VVGYO',
  'YGV........VGY',
  'YGV........VGY',
]
const DUCK = [
  '.YY....',
  'YEY....',
  'OYYY..Y',
  '.YYYYYY',
  '..YYYY.',
]
const FOUNTAIN = [
  ['w..w..w', '.w.w.w.', '...w...', '...w...'],
  ['.w.w.w.', 'w..w..w', '...w...', '...w...'],
]
const BURSTS = [
  ['....Y....', '...YWY...', '....Y....', '.........', '....w....', '.........', '....w....'],
  ['....P....', '..P.Y.P..', '...YWY...', '.PY.W.YP.', '...YWY...', '..P.Y.P..', '....P....', '.........', '.........'],
  ['P...G...P', '..V...V..', '.........', 'G...Y...G', '.........', '..V...V..', 'P...G...P', '.........', '.........'],
  ['V...P...V', '.........', '.........', 'P.......P', '.........', '.........', 'V...P...V', '.........', '.........'],
]
const SPLASHES = [
  ['.....w..w.....', '...w.WWWW.w...'],
  ['..w...w...w...', '....w...w...w.', '.w.WWWWWWWW.w.'],
  ['w....w....w..w', '..w.....w.....', '..............', 'w.wWWWWWWWWw.w'],
]
const CALF = [
  ['.CCCC..C.C', 'CECCCC..C.', 'CCCCCCCCC.', '.WWWCCC...'],
  ['.CCCC.....', 'CECCCC.C.C', 'CCCCCCCCC.', '.WWWCCC...'],
]
const BUBBLES = [
  ['w'],
  ['.w.', 'w.w', '.w.'],
  ['.www.', 'w...w', 'w.W.w', 'w...w', '.www.'],
  ['w...w', '.....', '.....', '.....', 'w...w'],
]
const calf = (bottom: number, i: number): Frame => ({
  art: CALF[i % 2] ?? [],
  left: 4,
  bottom,
})

export const ACTS = {
  // A plain breath.
  spout: {
    beat: 3,
    isStill: false,
    frames: [
      ...above(4, JET[0]),
      ...above(3, JET[1]),
      ...above(1, ...times(2, FOUNTAIN)),
      ...above(0, DROPS[1] ?? []),
    ],
  },
  // His spout falls into the shape of a heart, then bursts.
  heart: {
    beat: 2,
    isStill: true,
    frames: [
      ...above(4, JET[0]),
      ...above(3, JET[1]),
      ...above(0, HEART.slice(4), ...times(8, [HEART]), ...DROPS),
    ],
  },
  // A rainbow grows out of his spout and travels with him.
  rainbow: {
    beat: 2,
    isStill: false,
    frames: above(
      0,
      ...[4, 6, 8, 10, 12, ...times(16, [14]), 12, 8, 4].map(n =>
        RAINBOW.map(row => row.slice(0, n)),
      ),
    ),
  },
  // A rubber duck bobs on his fountain.
  duck: {
    beat: 3,
    isStill: false,
    frames: [
      ...above(3, JET[1]),
      ...times(8, [
        ...above(1, [...DUCK, ...(FOUNTAIN[0] ?? [])]),
        ...above(1, [...DUCK, ...(FOUNTAIN[1] ?? []).slice(0, 3)]),
      ]),
      ...above(0, ...DROPS),
    ],
  },
  fireworks: {
    beat: 2,
    isStill: true,
    frames: above(0, ...times(2, [['....w....', '....w....'], ...BURSTS])),
  },
  // Out of the water, and a splash where he comes down.
  breach: {
    beat: 1,
    isStill: true,
    frames: [
      ...[2, 4, 6, 8, 9, 10, 10, 9, 8, 6, 4, 2].map((lift, i) => ({
        lift,
        art: SPLASHES[Math.min(2, i >> 1)] ?? [],
        left: 0,
        bottom: BACK + 5,
      })),
      ...above(0, ...times(3, [SPLASHES[2] ?? []]), ...times(2, [SPLASHES[0] ?? []])),
    ],
  },
  somersault: {
    beat: 2,
    isStill: true,
    frames: [2, 5, 7, 8, 7, 5, 2].map((lift, i) => ({
      lift,
      isTurned: i > 1 && i < 5,
    })),
  },
  // His calf comes out from behind him and swims along.
  calf: {
    beat: 4,
    isStill: false,
    frames: [
      ...[17, 18, 19, 20].map(calf),
      ...Array.from({ length: 20 }, (_, i) => calf(21, i)),
      ...[20, 19, 18, 17].map(calf),
    ],
  },
  // Asleep: a bubble grows and pops. Played over and over.
  nap: {
    beat: 6,
    isStill: true,
    frames: [
      {},
      ...above(4, BUBBLES[0] ?? []),
      ...above(3, BUBBLES[1] ?? []),
      ...above(2, ...times(2, [BUBBLES[2] ?? []]), BUBBLES[3] ?? []),
    ],
  },
} satisfies Record<string, Act>

export type ActName = keyof typeof ACTS

/** What he may do of his own accord. */
export const TRICKS = (Object.keys(ACTS) as ActName[]).filter(a => a !== 'nap')

/** The colour of each pixel, or undefined for none, as rows of WIDTH. */
export const paint = (
  frame: Frame,
  isTailUp: boolean,
  isAsleep: boolean,
  isFacingRight: boolean,
): (string | undefined)[][] => {
  const canvas: (string | undefined)[][] = Array.from(
    { length: (SKY + HEIGHT + WATER) * 2 },
    () => Array.from({ length: WIDTH }, () => undefined),
  )
  const stamp = (art: readonly string[], left: number, top: number) =>
    art.forEach((row, y) =>
      [...row].forEach((ink, x) => {
        const line = canvas[top + y]
        if (line && ink !== '.' && left + x < WIDTH) {
          line[left + x] = COLORS[isAsleep && ink === 'E' ? 'D' : ink]
        }
      }),
    )

  const lift = frame.lift ?? 0
  const art = frame.art ?? []
  stamp(art, frame.left ?? 0, (frame.bottom ?? BACK - lift) - art.length)

  const body = isTailUp ? TAIL_UP : TAIL_DOWN
  stamp(
    frame.isTurned ? body.map(r => [...r].reverse().join('')).reverse() : body,
    0,
    SKY * 2 - lift,
  )

  return isFacingRight ? canvas.map(row => [...row].reverse()) : canvas
}
