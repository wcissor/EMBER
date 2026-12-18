# Speech check

Measured by `scripts/qa_speech.py` (speech recognition on `sifir-az-nomusic.mp4`).

| line | script | heard | starts (script / heard) | match |
|---|---|---|---|---|
| b1 | 300 saat könüllülük? | Üç yüz saat könüllülük? | 0.07 s / 0.00 s | 1.00 |
| s1 | Bəli. 300. | Vəli. Üç yüz. | 1.87 s / 2.06 s | 0.67 (listen) |
| b2 | Sertifikatın ID-si? | Sertifikatın ID -si? | 3.67 s / 3.76 s | 1.00 |
| s2 | Mütləqdir? | Mütləqdir. | 5.70 s / 6.14 s | 1.00 |
| b3 | Yoxlama pulsuzdur. | Yoxlama pulsuzdur. | 7.40 s / 7.52 s | 1.00 |
| b4 | 30. | Otuz. | 10.43 s / 10.50 s | 1.00 |
| s3 | Sıfır… yəqin yolda düşüb. | Sıfır. Yəgin yolda düşüb. | 11.83 s / 12.18 s | 0.75 (listen) |
| b5 | Tapanda zəng edərsən. | Tapanda zəng edərsən. | 17.67 s / 17.72 s | 1.00 |
| n1 | VolunTrack. Saatlar yoxlanılır. | VolunTrack. Saatlar yoxlanılır. | 19.73 s / 19.92 s | 1.00 |

## Caption timing

Each caption chunk's first frame against the voice's onset measured in the same file (frames at 30 fps; "late by" is positive when the caption comes after the voice). Within 2 frames passes.

| line | caption | caption from | voice from | late by | ok |
|---|---|---|---|---|---|
| b1 | 300 saat | 2 | 3 | -1 | yes |
| b1 | könüllülük? | 25 | runs on | – | – |
| s1 | Bəli. | 56 | 57 | -1 | yes |
| s1 | 300. | 79 | 79 | +0 | yes |
| b2 | Sertifikatın | 110 | 112 | -2 | yes |
| b2 | ID-si? | 137 | 138 | -1 | yes |
| s2 | Mütləqdir? | 171 | 173 | -2 | yes |
| b3 | Yoxlama pulsuzdur. | 222 | 224 | -2 | yes |
| s3 | Sıfır… | 368 | 368 | +0 | yes |
| s3 | yəqin yolda düşüb. | 399 | 398 | +1 | yes |
| b5 | Tapanda | 530 | 532 | -2 | yes |
| b5 | zəng edərsən. | 545 | runs on | – | – |
