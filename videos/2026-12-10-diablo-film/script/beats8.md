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
| 90–240 | B Instagram (wow 1) | The bubble lifts and a glass window opens out of it on the shop's inbox. Diablo's cursor comes out of the bubble with its tag and works through the night's new messages: it opens one, the answer types, it clicks send, the answer lands as a bubble and the row reads "You: …"; then the next, faster each time, until the unread dots and the count on the rail are gone. Built as the styleframe | The inbox in the app's desktop layout: the icon rail, the conversations with search and tabs, the open chat with the customer's profile, the message field and its send button |
| 240–330 | C Night | The Instagram window steps back and two more glass windows join it (the orders and the courier). The cursor jumps between them while the clock runs 23:30 → 07:30 and the counts roll up | A courier app booking a pickup; the shop's order list |
| 330–420 | D Morning | Diablo messages first, as a glass card: "9 new orders. Maya wants a refund." [Later] [Refund $25]. The person taps Refund | none |
| 420–520 | E Refund (wow 2) | Diablo's cursor opens the payment app's window, finds Maya's payment and refunds $25; back in Instagram it messages Maya; the courier pickup is booked | A payment app: the payment, the refund, the confirmation. The inbox: the conversation with Maya |
| 520–640 | F Mom (wow 3) | "Remind Mom about her pills." The messaging app's window opens and the cursor writes the reminder to Mom and sets it for 20:00 every evening | A messaging app: a chat with Mom, the reminder written and scheduled |
| 640–760 | G Evening | 20:00: the reminder goes, and Mom answers in the same window: "Took them. Love you." | The same chat with Mom's reply |
| 760–880 | H The whole day (wow 4) | The camera pulls back: every window the day used floats around the one conversation, the cursor resting by the bar. "What's next?" | none (the same windows) |
| 880–1080 | I Mark | As v7: the bull, "Your AI chief of staff." Get Diablo · Personal and business plans | none |

Whole-frame hits stay within the brief's three: the window opening out of the bubble (a zoom through it) and the bull.

## How the apps are drawn

- Each app is drawn in code to match its real desktop layout, as recent public tutorial videos of it show it. For
  Instagram's inbox (frames of 2026 tutorials, studied on YouTube):
  - the icon rail on the left (home, reels, messages with the unread count, search, notifications, create, the
    profile, and the menu at the foot);
  - the conversations: the shop's name with the compose icon, search, the Primary / General / Requests tabs, and rows
    with a picture, the name, the last message and its age, bold with a dot while unread;
  - the open chat: the customer's name and "Active now" with the call, video and details icons; the customer's
    profile at the top of a new chat; the time; grey bubbles for the customer and blue-violet ones for the shop;
  - the message field: emoji at the left, voice, picture and sticker at the right, and a blue-violet send button in
    their place while there is text.
- The app's neutral greys and its accent are matched by eye. Its logo and artwork are not copied: the icons are drawn
  for the film (`remotion/src/v8/apps/icons.tsx`), and the rail leaves out the logo at its top.
- The app is named only by its address in the window's address pill (`instagram.com/direct/inbox`).
- Everyone in the apps is made up and has a drawn picture (`remotion/src/v8/apps/avatars.tsx`: a sunset, a candle, the
  sea, leaves, a flower, or the plain silhouette of an account with no picture); no photos and no faces. The shop's
  own picture is a fig. The Instagram customers' messages come in at night (23:58 to 02:14), because the owner is
  asleep.
- App text is set in Geist (`licenses/geist-sans-OFL.txt`); its one file per weight already covers the Azerbaijani
  letters.
- Screenshots of the real apps are not used: they are third-party interfaces and often show real people's accounts,
  and the repo is public. The tutorial frames were only looked at to learn the layout; none is in the repo.

## Open choices

- Which other apps to show (suggested: a messaging app for Mom, a courier app, the shop's payment app).
- Public ads or pitches first. Meta's brand pages, as quoted in search results, say commercial use of Instagram's
  interface needs Meta's written approval (two to three weeks or more), and that Instagram must not be the most
  prominent element or look like a partner or endorser. Those pages could not be opened from this session to check
  the exact wording, or whether a close drawing of the layout counts as the interface.
- The shop's bubbles use the app's default blue-violet. The app's chat themes could make them maroon, to match
  Diablo.
- The Azerbaijani strings in the apps (`remotion/src/v8/copy8.ts`) want a native speaker's check.
- Still open from v7: the end card's plans line, the made-up counts and the Azerbaijani wording (see `beats7.md`).
