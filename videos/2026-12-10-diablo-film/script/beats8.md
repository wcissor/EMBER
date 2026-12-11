# v8 — beat sheet draft (about 36 s, 1080 × 1080, 30 fps)

Status: draft. The owner is not recording screens, so the apps are drawn for the film in code, in each app's real
layout (see "How the apps are drawn"). The Instagram moment is built as a styleframe (`Diablo8Frame-<lang>`); the other
apps follow the same way. Timings settle as the scenes are built.

v8 keeps the v7 story (`beats7.md`) but shows the work being done inside the apps. When the person says "run my
Instagram shop", a liquid-glass window opens out of the conversation on the shop's Instagram inbox, and Diablo's own
cursor works through it fast: it opens a message, the answer types, Send, and on to the next. The other jobs in the
film get the same treatment: the refund in the payment app, the pickup in the courier app, the reminder to Mom in the
messaging app. The conversation stays the one place the person talks to; the windows are where Diablo works.

## The look: softer than v7

The owner found v7 "too bold and raw". v8 reads that as the big maroon moment and the bare cream page feeling heavy and
unfinished:

- The page gets soft light: the same cream, with a warm glow from the top left, so the glass has something to bend.
- Maroon becomes an accent only: Diablo's cursor and its name tag, the send button, the checks. The full maroon field
  goes; Diablo's morning message arrives as a glass card.
- The conversation's bar, its bubbles and the app windows are liquid glass: frost, a light rim, a soft warm shadow
  (adapted from the first version's glass, `2026-12-08-diablo-intro/remotion/src/diablo/Glass.tsx`).
- The type is lighter: Newsreader 400 in the conversation, Geist inside the apps, nothing under 24 px.
- Depth: windows sit at different distances and the camera glides between them.

It keeps Newsreader and Geist Mono, the grain, the bull and the end card. No captions, no voice, no charts or graphs.

## Diablo's cursor

- Its own arrow, drawn for the film (not an operating system's pointer): maroon with a cream outline, and a small name
  tag with the bull and "Diablo", the way a collaborator's cursor is tagged.
- Fast: each move is an arc of 6 to 12 frames that lands on its target, with motion blur. A click is a small press and
  a ripple, on the beat (120 BPM).
- It gets faster as it goes: in the Instagram moment the first answer takes about a second, the third about a third
  of that.

## Beats

| Frames | Scene | What happens | App drawn |
|---|---|---|---|
| 0–90 | A Ask | As v7: "While I sleep, run my Instagram shop." types and is sent | none |
| 90–240 | B Instagram (wow 1) | The bubble lifts and a glass window opens out of it on the shop's inbox. Diablo's cursor comes out of the bubble with its tag and works through the night's new messages: it opens one, the answer types, Send, the answer lands as a bubble and the row reads "You: …"; then the next, faster each time, until the unread dots are gone. Built as the styleframe | The inbox: conversations on the left, the open one on the right, the reply field |
| 240–330 | C Night | The Instagram window steps back and two more glass windows join it (the orders and the courier). The cursor jumps between them while the clock runs 23:30 → 07:30 and the counts roll up | A courier app booking a pickup; the shop's order list |
| 330–420 | D Morning | Diablo messages first, as a glass card: "9 new orders. Maya wants a refund." [Later] [Refund $25]. The person taps Refund | none |
| 420–520 | E Refund (wow 2) | Diablo's cursor opens the payment app's window, finds Maya's payment and refunds $25; back in Instagram it messages Maya; the courier pickup is booked | A payment app: the payment, the refund, the confirmation. The inbox: the conversation with Maya |
| 520–640 | F Mom (wow 3) | "Remind Mom about her pills." The messaging app's window opens and the cursor writes the reminder to Mom and sets it for 20:00 every evening | A messaging app: a chat with Mom, the reminder written and scheduled |
| 640–760 | G Evening | 20:00: the reminder goes, and Mom answers in the same window: "Took them. Love you." | The same chat with Mom's reply |
| 760–880 | H The whole day (wow 4) | The camera pulls back: every window the day used floats around the one conversation, the cursor resting by the bar. "What's next?" | none (the same windows) |
| 880–1080 | I Mark | As v7: the bull, "Your AI chief of staff." Get Diablo · Personal and business plans | none |

Whole-frame hits stay within the brief's three: the window opening out of the bubble (a zoom through it) and the bull.

## How the apps are drawn

- Each app is drawn in code in its general, real layout, as public references show it (for Instagram: the inbox's
  conversation list, the open conversation and the reply field), in the film's own colours and type. Its logo,
  icons, colours and artwork are not copied.
- The app is named only by its address in the window's address pill (`instagram.com/direct/inbox`).
- Everyone in the apps is made up and wears initials, not photos. The Instagram customers' messages come in at night
  (23:58 to 02:14), because the owner is asleep.
- App text is set in Geist (`licenses/geist-sans-OFL.txt`); its one file per weight already covers the Azerbaijani
  letters.
- Screenshots of the real apps are not used: they are third-party interfaces and often show real people's accounts,
  and the repo is public.

## Open choices

- Which other apps to show (suggested: a messaging app for Mom, a courier app, the shop's payment app).
- The owner's reference for the cursor ("Ted bot in Foundable"): a link is needed to match how its cursor moves.
- Public ads or pitches first. Meta's brand pages, as quoted in search results, say commercial use of Instagram's
  interface needs Meta's written approval (two to three weeks or more), and that Instagram must not be the most
  prominent element or look like a partner or endorser. Those pages could not be opened from this session to check
  the exact wording, or whether a drawn layout counts as the interface.
- The Azerbaijani strings in the apps (`remotion/src/v8/copy8.ts`) want a native speaker's check.
- Still open from v7: the end card's plans line, the made-up counts and the Azerbaijani wording (see `beats7.md`).
