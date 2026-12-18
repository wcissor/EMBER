# Speech check

Measured by `scripts/qa_speech.py` (faster-whisper medium on `voluntrack-add-a-zero-en-nomusic.mp4`; voice onsets from `build/audio/stem-voice.wav`). Lowest match 0.92. Largest start offset 1.6 frames (pass, target 2).

| line | script | heard | first word (timeline) | voice starts (measured) | offset | match |
|---|---|---|---|---|---|---|
| L1 | Anyone can write “volunteer” on a CV. | Anyone can write volunteer on a CV and | 0.100 s | 0.150 s | +1.5 frames | 0.93 |
| L2 | And add a zero. | and add a zero. | 3.000 s | 3.048 s | +1.4 frames | 1.00 |
| L3 | On VolunTrack, you don’t write your hours. | On VolunTrack, you don't write your hours. | 5.233 s | 5.284 s | +1.5 frames | 1.00 |
| L4 | You pick a role, apply and show up. | You pick a role, apply, and show up. | 8.133 s | 8.185 s | +1.6 frames | 1.00 |
| L5 | The organisation confirms you came, and the hours go on your certificate. | The organization confirms you came, and the hours go on your certificate. | 11.167 s | 11.213 s | +1.4 frames | 0.92 |
| L6 | Every certificate has its own ID. | Every certificate has its own ID. | 16.567 s | 16.611 s | +1.3 frames | 1.00 |
| L7 | Any school can check it on voluntrack.site. Free. | Any school can check it on voluntrack .site, free. | 19.633 s | 19.684 s | +1.5 frames | 1.00 |
| L8 | So go on. Add a zero now. | So go on, add a zero now. | 23.767 s | 23.814 s | +1.4 frames | 1.00 |
| L9 | VolunTrack. Hours that check out. | VolunTrack. Hours that check out. | 27.133 s | 27.184 s | +1.5 frames | 1.00 |
