# Atlas

A small pixel whale that swims around your Claude Code terminal, behind the text, so he never covers what you are reading.

He says nothing. Every so often he does a trick: a heart made of water, a rainbow, a rubber duck on his fountain, fireworks, a big leap, a somersault, a visit from his calf, or a plain spout. He leaps when Claude starts working and makes a water heart when it finishes. After 30 idle seconds he sinks to just above the prompt and naps for a while.

## Install

At the prompt of a terminal session:

```
/plugin install atlas --marketplace kbank918/atlas-whale
```

Answer `y` to add the marketplace, then choose a scope.

From a shell:

```
claude plugin install atlas --marketplace kbank918/atlas-whale
```

## Use

`/atlas` hides him, and `/atlas` again brings him back. This lasts for the current session.

## What he needs

- Claude Code in a terminal, with the fullscreen layout. He is not drawn anywhere else.
- A window at least 21 rows tall and 14 columns wide.
- He is not shown when reduced motion or a screen reader is on.

Built and tested on Claude Code 2.1.358, on Windows.

## Change him

His pictures and tricks are pixel art in `hooks/acts.ts`, one letter to a pixel. After a change, run `claude plugin test .` in this folder.
