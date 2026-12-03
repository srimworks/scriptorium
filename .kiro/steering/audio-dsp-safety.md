---
inclusion: fileMatch
fileMatchPattern: "src/audio/**/*.ts"
---
# Audio Director & Web Audio DSP Safety Standards

- **User-Gesture Unlock**: Initialize and resume `AudioContext` and dual-deck HTML5 audio (`crypt-vigil.mp3`, `exorcism-raid.mp3`) strictly inside user-gesture handlers (`unlockAndStart()`).
- **Smooth Crossfading**: Crossfade between `vigil` and `raid` tracks cleanly without clicks or abrupt gain jumps, clamping all volumes to `[0, 1]`.
- **Safe SFX Synthesis**: Keep procedural Web Audio combat SFX (`playBellGong`, `playWardShot`, `playSpellSfx`) bounded with exponential gain envelopes (`0.0001` floor) and cap simultaneous events per tick (`<= 4`).
