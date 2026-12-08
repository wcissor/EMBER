# What the film is made of, and under what terms

Every frame is drawn in code and every sound is synthesized in code. The film uses no stock footage, photos, music or sound effects. It contains no AI-generated images, video or audio, and no third-party logos.

## Fonts (in `remotion/public/fonts`, kept with the project so rendering needs no network)

| Font | Files | Source | Licence |
|---|---|---|---|
| Inter Display (Light, Regular, Medium) and Inter (Regular, Medium, SemiBold) | `InterDisplay-*.otf`, `Inter-*.otf` | Inter 4.0, The Inter Project Authors, as packaged by Debian (`fonts-inter` 4.0+ds-1) | SIL Open Font License 1.1, see `inter-copyright.txt` |
| Geist Mono (400, 500, Latin) | `geist-mono-latin-*-normal.woff2` | The Geist Project Authors, via `@fontsource/geist-mono` 5.3.1 | SIL Open Font License 1.1, see `geist-mono-OFL.txt` |

Both licences allow use in video and commercial work and redistribution of the font files with the licence text. Neither font is sold on its own here. The reference film's typeface is not used.

## Music and sound

**Score and interface sound** (all of it in `scripts/audio/make_audio.py`, written for this film):
- Pad, keys, bass, bells and every drum (kick, clap, hats, shaker, rim, snare rolls and cymbals) are synthesized from sine waves, soft saw waves and noise.
- The interface sounds are synthesized the same way: keys, glass knocks, paper, slabs, air and the three hits.
- The hall and room reverbs are synthetic impulse responses generated in the same script.

**What it does not use:**
- No samples, loops, presets, sample libraries or recordings.
- No music or sound logo from any other film.
- No trending or licensed track.

The no-music version (`out/diablo-intro-nomusic.mp4`) keeps the interface sound so other music can be laid under it, if that music is licensed for the use.

## Pictures

**Drawn in code:**
- The interface, the glass, the grid, the diagram, the glyphs and the grain are all drawn in code (`remotion/src/diablo`).
- Integrations appear as text labels with simple glyphs drawn for this film.
- No Apple interface assets or SF Pro.

**The Diablo mark:**
- It is the client's own.
- It was traced in code from the app icon the client supplied; the traced path is `MARK_PATH` in `remotion/src/diablo/Mark.tsx`.
- The supplied image is not in the repository.

**Fictional content:** the clinic, its WhatsApp conversation and every count shown on screen.

## Tools (used to make the film, not part of it)

- **Remotion 4.0.526** renders the picture. It has its own licence: free for individuals and for companies of up to three people; larger companies need a company licence. Check <https://www.remotion.dev/license> before re-rendering inside a larger company.
- **FFmpeg and x264** join, encode and measure the files.
- **NumPy and SciPy** synthesize and mix the sound.
- **OpenCV** measures how fast the picture moves (optical flow), which sets how much motion blur each frame gets.
