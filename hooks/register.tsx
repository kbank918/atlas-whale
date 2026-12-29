import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const isHidden = atom({ plugin: 'atlas', key: 'isHidden' } as const, false)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'atlas',
      description: 'Hide or show Atlas the whale',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: 'atlas' }, async $ => {
    await update($, isHidden, hidden => !hidden)

    return {
      text: (await read($, isHidden))
        ? 'Atlas dived out of sight. /atlas brings him back.'
        : 'Atlas is back.',
    }
  })

  on('ui.render', { component: 'Underlay' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || (await read($, isHidden))) {
      return next(e)
    }

    const { Client } = $.ui.resolve(e)
    const { columns, rows, isWorking } = e.props

    return (
      <Client
        key="whale"
        module="./whale.tsx"
        props={{ isWorking }}
        width={columns}
        height={rows}
      />
    )
  })
}
