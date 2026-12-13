# Impulse Tato

Play the desert-temple arena roguelite. Sandstone idols, obsidian constructs, and a floor of hexagrams and eight-point stars. Terracotta, turquoise, obsidian, and molten orange.

**Play:** https://impulsebsd.github.io/impulse-tato/

Remastered from [krunked-fpv/krunked-tato](https://github.com/krunked-fpv/krunked-tato).

## What changed

- High-resolution sacred-geometry art, redrawn for the atlas and lit in the shader. Floors tile as star courts. Characters are carved temple idols. Attacks read as sun disks and rune bursts.
- Impulse dash (Shift / LB / DASH) and a meter-gated Impulse Surge (F / RB / SURGE).
- Volt, the Ion Repeater, and the Impulse Cell. Wins bank a small material stipend for the next run.
- How to play, career stats on the title, and continue via local save.
- Keyboard, gamepad, and touch. Phones get a movement stick, an aim stick, and Dash, Surge, Auto, Stats, and Pause buttons. Layouts fit portrait and landscape, including the iPhone safe area. Add it to your home screen for fullscreen play.

## Run

```bash
npm install
npm run play
```

Open http://127.0.0.1:5173

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run play` | Local play server |
| `npm run typecheck` | Typecheck |
| `npm run test` | Unit tests |
| `npm run verify` | Typecheck, tests, and simulation gates |
| `npm run build` | Production bundle in `dist/` |
