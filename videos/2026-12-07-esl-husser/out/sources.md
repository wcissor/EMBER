# «Əsl husser» — sources

All checks on 7 Dec 2026. The «huss» sound changed on 8 Dec 2026 (Voices).

## Fiction

The skit's numbers are fiction and read as fiction. None of them sits on top of product data.

| on screen or heard | what it is |
|---|---|
| the «huss: N» counter: 12 → 18 in rows 1–5, then the roll to 350 and 777 (lands on frame 431) | fiction: the skit's joke counter. It never sits on product content: in rows 1–5 it's above the laptop, in rows 10 and 12 above the room, and in row 11's close-up on the laptop's top bezel, above the filter sheet |
| «3 yerdə» in mum's line «Qonşunun oğluna bax, 3 yerdə könüllüdü.» | fiction |
| «Sizinki 3, bizimki 7.» (the message from «Qonşu») | fiction |
| the student, his mother, the neighbour | fiction: drawn silhouettes, no real person. Mum's voice is synthetic; the «huss» are cut from the reference ad's sound (Voices) |
| the four organisations and their roles on the laptop | fiction: invented for the skit, each searched on the web (below) |

## Invented organisations

Each name was searched as an exact phrase on 7 Dec 2026 at 18:39 UTC. None matched a real organisation.

| organisation | role on the laptop (category) | what the search found |
|---|---|---|
| Sətir Gənclər Klubu | Məktəblilər üçün oxu saatı könüllüsü (Təhsil) | no page with this name. Unrelated youth clubs only: the "Baku Youth Club" Public Union, European Youth Portal listings, Turkish youth-club pages |
| Mavi Ləpə Təşəbbüsü | Sahil təmizliyi könüllüsü (Ekologiya) | no page with this name. Unrelated sea initiatives only: UNOPS's "Blueing the Caspian Sea", BlueMed, Blue Ventures |
| Səkkizinci Addım İdman Birliyi | Gənclər qaçışında su məntəqəsi (İdman və Sağlamlıq) | no page with this name. Unrelated sports pages only: Neftçi's news archive, an edu.gov.az page, a chess club called "team 8" |
| Kəhrəba Fənər Mədəniyyət Mərkəzi | Kitab sərgisində qeydiyyat masası (Tədbirlər və Logistika) | no page with this name. Unrelated cultural centres only: Azerbaijanis' Cultural Center, The Museum Centre (Baku), iticket.az venue pages |

## VolunTrack's interface (the laptop)

The laptop is drawn in code from voluntrack.site's Azerbaijani catalog and role pages, read on 7 Dec 2026
(`remotion/src/huss/config.ts`, `CATS` and `UI`). That covers the 7 categories, their colours (the site's CSS) and
these strings: «Müraciət et», «Linki paylaş», «Filtrlər», «Nəticələri göstər», «Sıfırla», «Son müraciət:»,
«Yerlər bitənədək», «Onlayn / Distant», «Açıq elanlar» and the rest of the role page and the filter sheet. There's no
capture of the live site, no production data and no count: «N elan» and the filter badges are left out, and the
account reads «Demo». The site's code was not changed.

## Claims in the caption

| claim | source |
|---|---|
| «Bakıda və onlayn könüllülük imkanları. Hamısı pulsuzdur və moderator tərəfindən yoxlanılıb.» | voluntrack.site hero text (AZ), read 7 Dec 2026. VolunTrack's own claim |
| "Free volunteer roles in Baku and online, each checked by a moderator" | the brief's English, from the site's EN hero ("Volunteer roles in Baku and online. All free, all checked by a moderator.") |
| voluntrack.site | the live site |

## Trend context

From the brief (Know Your Meme): the «Huss, huss, huss / In this town» Roblox clip by @larpniverse, posted 13 Nov 2026,
36M+ views in six days. It goes in the posting kit only and was not checked again here. No frame, line or number from
that clip or from the reference ad is in any file; since 8 Dec 2026, every «huss» is cut from the reference ad's sound
(Voices).

## Voices

ElevenLabs, model Eleven v3, Azerbaijani: 2 generations of 2 takes each, 740 credits.

| character | voice | what they say |
|---|---|---|
| Ana (mum) | "Ana (Qonşunun qızı)" (`bDw1r0j3ONDv091JeHMt`), made with Voice Design in this account for «Qonşunun qızı»; no real person | «Çay gətirmişəm.», «Yatmırsan, bala?», «Qonşunun oğluna bax, üç yerdə könüllüdü.» (take `ana-1`) |
| the student | since 8 Dec 2026, the reference ad's own «huss» (supplied that day, not in the repo), cut by `scripts/voice/huss_clip.py` | every «huss»: the calm run, his reply, the frenzy, and the last one, which he and mum say together. His ElevenLabs takes (Abbas, `IVMbfLv3KqUc4qDj6Yif`: `son-1`, `son-2`) stay in `voices/takes/`, unused |

The takes are in `voices/takes/`. `scripts/voice/place.py` places mum's lines and writes `remotion/src/huss/cues.json`;
`scripts/voice/huss_clip.py` puts the ad's «huss» on the grid (its sound runs at the video's 70 BPM).

## Sound

The foley (clicks, chair, door, steps, glass, phone taps) and the room tone are synthesized in code
(`scripts/audio/sound.py`), with no samples. The only music is the reference ad's, under the calm run and the
frenzy in the `orig` files (Voices).

## Pictures

Everything is drawn in code (Remotion and SVG). There's no footage, no stock and no AI-generated image or video. The
VolunTrack logo is the team's own 2026 logo, traced to vectors for part 1 (`remotion/src/huss/logoData.ts`).
