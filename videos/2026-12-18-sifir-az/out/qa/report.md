# QA report

Measured by `scripts/qa.py`. Targets: H.264 High, 1080×1920, 30 fps, yuv420p, BT.709 limited range; AAC 48 kHz; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP for the film with the score (the no-music file keeps the same gains, so it is quieter). `-light` is the 5 Mbit/s copy for sending in a chat.

| file | frames | video | audio | length (picture / sound) | LUFS | true peak | faststart | size | specs |
|---|---|---|---|---|---|---|---|---|---|
| `sifir-az.mp4` | 534 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 261 kb/s | 17.800 s / 17.800 s | -25.6 | -7.7 dBTP | yes | 9.5 MB | pass |
| `sifir-az-nomusic.mp4` | 534 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 219 kb/s | 17.800 s / 17.800 s | -30.6 | -9.3 dBTP | yes | 9.4 MB | pass |
| `sifir-az-light.mp4` | 534 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 261 kb/s | 17.800 s / 17.800 s | -25.6 | -7.7 dBTP | yes | 9.3 MB | pass |

## Flashes (WCAG 2.3.1)

534 frames, 8 big luminance changes, worst flashes in any second: 1 (pass).

## Render repeatability

The frames the tile check below flags most, rendered again on their own and compared with the same frames of the film (8-bit luma; compression alone gives a worst 24×24 px tile of about 3–5). A stale paint, or anything else that depends on which render tab drew a frame, would show as a tile far off: pass.

| frame | mean difference | worst tile |
|---|---|---|
| 39 | 1.84 | 4.02 |
| 75 | 1.55 | 4.38 |
| 145 | 1.56 | 5.44 |
| 196 | 1.42 | 3.83 |
| 233 | 1.71 | 4.79 |
| 266 | 1.74 | 5.17 |
| 302 | 1.23 | 3.49 |
| 338 | 1.31 | 2.80 |

## One-frame changes (to look at)

262 frames have a tile (24×24 px) that differs from both neighbouring frames while they agree. In this film most come from motion: lip sync, blinks, the head nodding while talking, typed characters, the zero peeling and rolling. The same tile flagged 3 or more times within 15 frames, never two in a row (the signature of a stale paint in 2D films): 119 frames. The repeatability check above is the one that decides.

| frame | tiles | box (x0, y0, x1, y1) |
|---|---|---|
| 5 | 1 | (360, 816, 384, 840) |
| 11 | 2 | (264, 792, 360, 816) |
| 13 | 1 | (696, 792, 720, 816) |
| 14 | 1 | (384, 792, 408, 816) |
| 16 | 3 | (288, 744, 336, 888) |
| 20 | 3 | (264, 720, 768, 816) |
| 21 | 7 | (96, 504, 1008, 888) |
| 22 | 4 | (360, 624, 456, 648) |
| 23 | 5 | (288, 624, 816, 696) |
| 24 | 4 | (288, 768, 624, 1200) |
| 25 | 1 | (624, 1176, 648, 1200) |
| 28 | 2 | (792, 648, 840, 816) |
| 30 | 1 | (384, 768, 408, 792) |
| 33 | 1 | (360, 744, 384, 768) |
| 39 | 61 | (168, 480, 1080, 1848) |
| 40 | 9 | (192, 768, 960, 1152) |
| 41 | 9 | (216, 576, 984, 1104) |
| 42 | 3 | (408, 1032, 528, 1080) |
| 43 | 15 | (432, 672, 792, 1344) |
| 44 | 4 | (240, 744, 624, 1104) |
| 45 | 4 | (456, 576, 1080, 1104) |
| 46 | 14 | (192, 720, 552, 1128) |
| 47 | 1 | (456, 1080, 480, 1104) |
| 48 | 20 | (240, 480, 1032, 1296) |
| 49 | 6 | (408, 960, 528, 1128) |
| 50 | 7 | (360, 480, 576, 1056) |
| 51 | 8 | (216, 768, 336, 888) |
| 53 | 15 | (432, 984, 576, 1128) |
| 54 | 3 | (456, 1032, 504, 1104) |
| 55 | 2 | (456, 720, 600, 1104) |
| 56 | 17 | (408, 1008, 552, 1128) |
| 57 | 1 | (696, 720, 720, 744) |
| 58 | 6 | (408, 1032, 552, 1104) |
| 59 | 4 | (408, 1008, 528, 1128) |
| 63 | 2 | (384, 696, 936, 864) |
| 69 | 1 | (240, 1872, 264, 1896) |
| 70 | 16 | (0, 648, 984, 1824) |
| 71 | 14 | (552, 672, 1008, 1704) |
| 72 | 22 | (552, 744, 936, 1248) |
| 73 | 66 | (144, 816, 1008, 1752) |
| 74 | 72 | (264, 552, 1080, 1728) |
| 75 | 120 | (120, 120, 1080, 1824) |
| 76 | 86 | (120, 120, 1080, 1896) |
| 77 | 48 | (264, 624, 1080, 1752) |
| 78 | 25 | (96, 576, 1080, 1824) |
| 79 | 10 | (528, 552, 1032, 1728) |
| 80 | 15 | (240, 648, 984, 1848) |
| 81 | 25 | (168, 144, 960, 744) |
| 82 | 33 | (240, 120, 960, 1824) |
| 83 | 2 | (96, 1776, 336, 1872) |
| 84 | 5 | (144, 1728, 912, 1800) |
| 85 | 6 | (120, 624, 744, 1800) |
| 86 | 3 | (240, 1704, 768, 1800) |
| 87 | 23 | (312, 696, 792, 1848) |
| 88 | 7 | (456, 648, 768, 912) |
| 89 | 6 | (144, 144, 1032, 1920) |
| 90 | 16 | (624, 648, 1032, 984) |
| 91 | 2 | (696, 528, 936, 912) |
| 92 | 11 | (624, 840, 984, 1872) |
| 93 | 4 | (648, 888, 912, 1920) |
| … | 202 more | |

## End card QR code

Decoded from the last frame; it must open https://voluntrack.site.

Full size: https://voluntrack.site; quarter size: https://voluntrack.site (pass).

Contact sheet (one frame per second): `contact.jpg`. First and last frames: `first.jpg`, `last.jpg`. Spoken words against the script: `speech.md` (`scripts/qa_speech.py`). The independent review's findings and what changed for each: `review.md`.

## Not measured here

- How it sounds: the voices' acting and Azerbaijani pronunciation (a native speaker should listen), the mix balance, and that nothing clips or hisses on a phone speaker and on headphones.
- How it looks in motion: continuity between shots, where people look, and that every beat reads with the sound off.
- The verify page is a real capture of voluntrack.site; its own small print (under 28 px at this size) is shown as the page draws it, not as on-screen copy of the film.
- Whether the QR code scans from a real phone pointed at another screen.
