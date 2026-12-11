# v8 — beat sheet draft (about 36 s, 1080 × 1080, 30 fps)

Status: draft. The real app screens come from the owner (recordings from a demo account). Until they arrive, the
film's code shows plain placeholders where they go. Timings settle once the screens are in.

v8 keeps the v7 story (`beats7.md`) but shows the work being done inside the real apps. When the person says "run my
Instagram shop", a liquid-glass window opens out of the conversation on the real Instagram inbox, and Diablo's own
cursor works through it fast: it opens a message, types a reply, sends it and moves to the next. The other jobs in the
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
- The type is lighter: Newsreader 400 in the conversation, nothing under 24 px.
- Depth: windows sit at different distances and the camera glides between them.

It keeps Newsreader and Geist Mono, the grain, the bull and the end card. No captions, no voice, no charts or graphs.

## Diablo's cursor

- Its own arrow, drawn for the film (not an operating system's pointer): maroon with a cream outline, and a small name
  tag with the bull and "Diablo", the way a collaborator's cursor is tagged.
- Fast: each move is an arc of 6 to 9 frames that lands on its target, with motion blur. A click is a small press and
  a ripple, on the beat (120 BPM).
- It replaces the person's own pointer in the recordings, which are sped up 2 to 4 times.

## Beats

| Frames | Scene | What happens | Real screens needed |
|---|---|---|---|
| 0–90 | A Ask | As v7: "While I sleep, run my Instagram shop." types and is sent | none |
| 90–240 | B Instagram (wow 1) | The bubble lifts and a glass window opens out of it on the Instagram inbox. Diablo's cursor comes out of the bubble with its tag, opens the first message, the reply types and sends; then the next message; an order is confirmed; the shop profile passes. About six actions in four seconds, the screen changing on each click | Instagram on a computer: the inbox; a customer's message before and after the reply; an order message and its confirmation; the shop profile |
| 240–330 | C Night | The Instagram window steps back and two more glass windows join it (the orders and the courier). The cursor jumps between them while the clock runs 23:30 → 07:30 and the counts roll up | The courier app: a pickup being booked. Wherever the shop keeps its orders (a sheet or the shop's admin) |
| 330–420 | D Morning | Diablo messages first, as a glass card: "9 new orders. Maya wants a refund." [Later] [Refund $25]. The person taps Refund | none |
| 420–520 | E Refund (wow 2) | Diablo's cursor opens the payment app's window, finds Maya's payment and refunds $25; back in Instagram it messages Maya; the courier pickup is booked | The payment or bank app: the payment, the refund, the confirmation. Instagram: the conversation with Maya |
| 520–640 | F Mom (wow 3) | "Remind Mom about her pills." The messaging app's window opens and the cursor writes the reminder to Mom and sets it for 20:00 every evening | WhatsApp or Messages on a computer: a chat with a demo contact called Mom, the reminder written and scheduled |
| 640–760 | G Evening | 20:00: the reminder goes, and Mom answers in the same window: "Took them. Love you." | The same chat with Mom's reply |
| 760–880 | H The whole day (wow 4) | The camera pulls back: every window the day used floats around the one conversation, the cursor resting by the bar. "What's next?" | none (the same screens) |
| 880–1080 | I Mark | As v7: the bull, "Your AI chief of staff." Get Diablo · Personal and business plans | none |

Whole-frame hits stay within the brief's three: the window opening out of the bubble (a zoom through it) and the bull.

## What the owner needs to capture

Recordings (best) or screenshots of each app on a computer, from demo accounts:

- Made-up customers and products only: no real people's names, photos or messages.
- The highest resolution available (1440p or a Retina screen), the browser window as large as the screen.
- The mouse pointer hidden if possible (in OBS, turn off "Capture cursor"); Diablo's cursor replaces it.
- Each action recorded on its own, with a couple of seconds before and after.
- For the Azerbaijani version: the apps set to Azerbaijani where they offer it, with Aysel as the customer and local
  apps for the courier and the payment.

The screens are third-party interfaces and may hold account details, so they stay out of git (the repo is public),
like footage in earlier projects.

## Open choices

- Which other apps to show (suggested: WhatsApp for Mom, a courier app, the shop's payment or bank app).
- The owner's reference for the cursor ("Ted bot in Foundable"): a link is needed to match how its cursor moves.
- Public ads or pitches first. Meta's brand pages, as quoted in search results, say commercial use of Instagram's
  interface needs Meta's written approval (two to three weeks or more), and that Instagram must not be the most
  prominent element or look like a partner or endorser. WhatsApp is also Meta's; other apps' owners have their own
  rules. The pages could not be opened from this session to check the exact wording.
- Still open from v7: the end card's plans line, the made-up counts and the Azerbaijani wording (see `beats7.md`).
