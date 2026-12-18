# QA report

Measured by `scripts/qa.py`. Targets: H.264 High, 1080×1920, 30 fps, yuv420p, BT.709 limited range; AAC 48 kHz; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP for the film with the score (the no-music file keeps the same gains, so it lands near the target, not on it). `-light` is the 2.5 Mbit/s copy for sending in a chat.

| file | frames | video | audio | length (picture / sound) | LUFS | true peak | faststart | size | specs |
|---|---|---|---|---|---|---|---|---|---|
| `sifir-az.mp4` | 707 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 300 kb/s | 23.567 s / 23.566 s | -14.0 | -1.8 dBTP | yes | 12.4 MB | pass |
| `sifir-az-nomusic.mp4` | 707 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 296 kb/s | 23.567 s / 23.566 s | -13.7 | -1.8 dBTP | yes | 12.4 MB | pass |
| `sifir-az-light.mp4` | 707 | h264 High, 1080×1920, 30/1 fps, yuv420p, tv range, bt709/bt709/bt709 | aac LC, 48000 Hz, 2 ch, 300 kb/s | 23.567 s / 23.566 s | -14.0 | -1.8 dBTP | yes | 7.1 MB | pass |

## Flashes (WCAG 2.3.1)

707 frames, 9 big luminance changes, worst flashes in any second: 1 (pass).

## Render repeatability

The frames the tile check below flags most, rendered again on their own and compared with the same frames of the film (8-bit luma; compression alone gives a worst 24×24 px tile of about 3–5). A stale paint, or anything else that depends on which render tab drew a frame, would show as a tile far off: pass.

| frame | mean difference | worst tile |
|---|---|---|
| 53 | 1.76 | 4.06 |
| 109 | 1.55 | 4.38 |
| 220 | 1.45 | 3.15 |
| 257 | 1.59 | 6.53 |
| 308 | 1.43 | 4.24 |
| 352 | 1.70 | 4.51 |
| 460 | 1.23 | 3.48 |
| 496 | 1.32 | 2.74 |

## One-frame changes (to look at)

318 frames have a tile (24×24 px) that differs from both neighbouring frames while they agree. In this film most come from motion: lip sync, blinks, the head nodding while talking, typed characters, the zero peeling and rolling. The same tile flagged 3 or more times within 15 frames, never two in a row (the signature of a stale paint in 2D films): 48 frames. The repeatability check above is the one that decides.

| frame | tiles | box (x0, y0, x1, y1) |
|---|---|---|
| 2 | 4 | (48, 1896, 168, 1920) |
| 3 | 1 | (216, 1872, 240, 1896) |
| 5 | 4 | (360, 504, 816, 840) |
| 6 | 17 | (0, 672, 408, 1920) |
| 11 | 2 | (432, 480, 504, 816) |
| 12 | 4 | (312, 480, 792, 888) |
| 13 | 2 | (72, 768, 480, 792) |
| 20 | 5 | (648, 504, 888, 864) |
| 21 | 4 | (384, 696, 672, 816) |
| 22 | 1 | (672, 744, 696, 768) |
| 25 | 3 | (384, 1152, 624, 1200) |
| 26 | 1 | (624, 1176, 648, 1200) |
| 28 | 1 | (720, 720, 744, 744) |
| 35 | 1 | (768, 888, 792, 912) |
| 42 | 5 | (576, 600, 984, 888) |
| 45 | 1 | (960, 744, 984, 768) |
| 47 | 1 | (696, 720, 720, 744) |
| 48 | 1 | (720, 744, 744, 768) |
| 49 | 7 | (336, 768, 744, 792) |
| 52 | 14 | (336, 720, 744, 1224) |
| 53 | 32 | (264, 456, 960, 1416) |
| 54 | 5 | (360, 648, 912, 912) |
| 56 | 1 | (288, 552, 312, 576) |
| 57 | 5 | (936, 720, 960, 840) |
| 58 | 2 | (312, 648, 936, 720) |
| 62 | 2 | (480, 672, 576, 984) |
| 63 | 4 | (456, 648, 960, 960) |
| 64 | 2 | (336, 672, 408, 792) |
| 78 | 2 | (336, 696, 384, 720) |
| 79 | 3 | (456, 888, 552, 1200) |
| 88 | 1 | (504, 864, 528, 888) |
| 90 | 1 | (336, 696, 360, 720) |
| 96 | 2 | (480, 912, 528, 936) |
| 104 | 25 | (168, 576, 1032, 1896) |
| 105 | 24 | (576, 624, 912, 1104) |
| 106 | 26 | (408, 648, 984, 1200) |
| 107 | 61 | (240, 816, 1008, 1392) |
| 108 | 59 | (288, 480, 1080, 1560) |
| 109 | 111 | (48, 336, 1080, 1584) |
| 110 | 78 | (168, 360, 1080, 1704) |
| 111 | 44 | (120, 504, 1080, 1680) |
| 112 | 11 | (624, 672, 1080, 1800) |
| 113 | 21 | (216, 168, 960, 888) |
| 114 | 2 | (768, 672, 840, 888) |
| 115 | 3 | (480, 552, 960, 720) |
| 116 | 3 | (120, 144, 840, 1800) |
| 117 | 3 | (672, 648, 1032, 936) |
| 118 | 2 | (312, 648, 1056, 696) |
| 119 | 14 | (192, 120, 1080, 912) |
| 120 | 2 | (672, 888, 720, 912) |
| 123 | 1 | (744, 840, 768, 864) |
| 124 | 6 | (600, 528, 960, 888) |
| 127 | 4 | (336, 552, 720, 960) |
| 128 | 3 | (624, 360, 960, 816) |
| 129 | 4 | (408, 696, 984, 816) |
| 130 | 10 | (432, 672, 1080, 888) |
| 131 | 2 | (864, 648, 984, 696) |
| 132 | 5 | (696, 600, 1056, 840) |
| 133 | 1 | (816, 720, 840, 744) |
| 135 | 1 | (576, 552, 600, 576) |
| … | 258 more | |

## End card QR code

Decoded from the last frame; it must open https://voluntrack.site.

Full size: https://voluntrack.site; quarter size: https://voluntrack.site (pass).

Contact sheet (one frame per second): `contact.jpg`. First and last frames: `first.jpg`, `last.jpg`. Spoken words against the script: `speech.md` (`scripts/qa_speech.py`). The independent review's findings and what changed for each: `review.md`.

## Not measured here

- How it sounds: the voices' acting and Azerbaijani pronunciation (a native speaker should listen), the mix balance, and that nothing clips or hisses on a phone speaker and on headphones.
- How it looks in motion: continuity between shots, where people look, and that every beat reads with the sound off.
- The verify page is a real capture of voluntrack.site; its own small print (under 28 px at this size) is shown as the page draws it, not as on-screen copy of the film.
- Whether the QR code scans from a real phone pointed at another screen.
