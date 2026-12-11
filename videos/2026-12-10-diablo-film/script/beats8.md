# v8 — beat sheet (41.3 s, 1080 × 1080, 30 fps)

Status: built. The film is `Diablo8-<lang>` (`remotion/src/v8/Film8.tsx`); its timeline is `TL` in
`remotion/src/v8/config.ts`, and the frames below are that timeline's. It opens on its name (scene O, the first bar),
and the apps on the computer are in browser windows as on a Mac. The owner is not recording screens, so the apps
are drawn for the film in code, in each app's real layout (see "How the apps are drawn"). The owner chose the apps:
Instagram for the shop, Wolt for the courier, WhatsApp for Mom and Birbank for the refund. Each app moment was built
first as a styleframe, and the film keeps their timings: `Diablo8Frame-<lang>` (Instagram), `Diablo8Bank-<lang>`
(Birbank), `Diablo8Wolt-<lang>` (Wolt) and `Diablo8Mom-<lang>` (WhatsApp).

v8 keeps the v7 story (`beats7.md`) but shows the work being done inside the apps. When the person says "run my
Instagram shop", a liquid-glass browser window opens out of the conversation on the shop's Instagram inbox, and Diablo's own
cursor works through it fast: it opens a message, the answer types, Send, and on to the next. The other jobs in the
film get the same treatment: the refund in the bank app, the pickup in the courier app, the reminder to Mom in the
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

## The opening

The owner asked for an opening like the launch films of AI companies. The film now says its name before the story
(`remotion/src/v8/intro8.tsx`, one bar): on the soft light the bull settles in under "Introducing" in small capitals
(Geist Mono, "Təqdim edirik" in Azerbaijani), the wordmark is drawn in beside it, and it holds for about a second. It
is the end card's lockup, so the film opens and closes on the same mark. Then it lifts away, softening as it goes,
while the conversation's bar comes up; the caret shows where the name was and the ask types from its first letter on
the story's first downbeat. Two bells, the end card's F and A, mark the bull and the wordmark over an open chord.

## Diablo's cursor

- Its own arrow, drawn for the film (not an operating system's pointer): maroon with a cream outline, and a small name
  tag with the bull and "Diablo", the way a collaborator's cursor is tagged.
- Fast: each move is an arc of 6 to 12 frames that lands on its target, with motion blur. A click is a small press and
  a ripple, on the beat (120 BPM).
- It gets faster as it goes: in the Instagram moment the first answer takes under a second from opening the chat to
  Send, the third half of that.

## Beats

| Frames | Scene | What happens | App drawn |
|---|---|---|---|
| 0–60 | O Opening | The film says its name, as a launch film does: on the soft light the bull settles in (2) under "Introducing" (5) and the wordmark is drawn in beside it (9); it holds, then lifts away as the bar comes up (46–59) and the ask's caret shows where it was (58) | none |
| 60–152 | A Ask | "While I sleep," types large in the middle from its first letter (60–90), drops into the bar (102), the rest types there (116–134) and is sent (150); the bubble rises to the top right | none |
| 152–288 | B Instagram | A glass browser window opens out of the bubble on the shop's inbox, at instagram.com (158). Diablo's cursor comes in with its tag and answers the evening's three new messages, faster each time: it opens the chat, the answer types, Send, and the row reads "You: …" (Leyla 198–224, Sam 236–256, Nora 266–279) | The inbox in the app's desktop layout: the icon rail, the conversations with search and tabs, the open chat with the customer's profile, the message field and its send button |
| 288–386 | C Night | The bubble goes and the light dims (288–290); a clock comes in (296) and runs from 00:00 to 07:30, an hour on each eighth note (316–369), while the cursor answers two older messages (Ivy 312–325, Omar 336–348). The sun rises (369) and the inbox steps back (372) | The same inbox |
| 386–480 | D Morning | Diablo messages first, as a glass card: "9 new orders. Maya wants a refund." [Later] [Refund $25]. The person taps Refund (444); the buttons give way to three steps and the card moves left to make room (458) | none |
| 480–758 | E Refund | Each step is done in its app, the app's phone window opening out of the step and the step turning to its check as the window goes. The bank (476–572): the transfer tile, 25 typed, "Refund" as the comment, Continue, the receipt; "Refunded $25". Instagram on the phone (580–644): the chat with Maya, the answer types and is sent; "Messaged Maya". Wolt (648–750): pick up from Maya, the size, Send package, the tracking with the minutes; "Pickup booked" | Birbank on the phone: home, transfer by number, the receipt. Instagram on the phone: the chat with Maya. Wolt on the phone: sending a package, its tracking |
| 758–850 | F Mom | The second ask, "Remind Mom about her pills.", types in the bar (758–774) and is sent (780); the morning card goes. Diablo's card for the job comes in (798): "Mom's pills", every evening at 20:00, texts Mom a reminder, Ready; it folds into a chip at the top (832–848) | none |
| 850–990 | G Evening | The evening light (836); at 20:00 a browser window opens out of the chip on WhatsApp Web's chat with Mom (852). The cursor types the reminder (888–912) and sends it (916); its ticks turn blue (932), Mom is typing (940–960) and she answers: "Took them. Love you." (962) | WhatsApp Web in the browser (web.whatsapp.com): the rail, the chats, the chat with Mom, the message bar |
| 990–1090 | H The day | The camera pulls back (990–1024) on every window the day used, around the one bar: the inbox, the receipt, the chat with Maya, the tracking, the morning card with its three checks, WhatsApp. "What's next?" comes back in the bar (1004) and the cursor waits by it (1012). Then the windows go (1064), the cursor presses the bar's button (1074) and it grows (1078) | none (the same windows, small) |
| 1090–1240 | I Mark | Cut to the bull (1090), the film's one whole-frame hit; the wordmark, "Your AI chief of staff.", Get Diablo, "Personal and business plans" | none |

The film has one whole-frame hit, the cut to the bull, within the brief's three. In H the windows are drawn at 0.31 to
0.62 of their size: a tableau of the day to recognise, not to read, so their text is under the brief's 24 px there.

## Sound

The score and the interface sound are made in code (`scripts/audio/make_audio8.py`), at 120 BPM in F major on the
film's frames (a beat is 15 frames, a bar 60), and mixed to −14 LUFS with a true peak at or under −1 dBTP; a second mix
leaves the music out. The music follows the day:

- the opening: an open chord (IV) under the name, a bell as the bull settles (2) and another as the wordmark is drawn
  in (9), a breath of air as it lifts away (47);
- the ask (60): the story starts on the home chord, with a pad and closed hats; a muffled kick and an arpeggio come in
  as Diablo answers the shop's messages (180);
- the night (300): the arpeggio quickens to sixteenths and the clock ticks each hour; a soft roll and a riser into
  the morning (360);
- the morning card (390): a chime as it lands, a soft shaker while it waits for the tap, a reversed cymbal and a beat
  of snare after the tap (450);
- the work in the apps: the groove drops in on the downbeat as the bank opens (480), with claps and open hats;
- the second ask: the claps rest while it is typed (750), one empty beat after the send, then the groove comes back
  under Diablo's card (795);
- the evening (840): the drums stop; the reminder goes over soft chords and Mom's answer lands on the home chord (960);
- the day pulled back (990): ticks, then a heartbeat while the bar waits (1005); a riser and a swell from 1065, a tenth
  of a second of silence, and the bull (1090).

The interface has its own sounds, quiet and dry: typing, sends, the cursor's clicks (two samples, alternated), the
windows opening and closing, the checks, the clock's hours, Mom's answer.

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
- The computer's windows are browser windows as on a Mac, in the film's light glass (`remotion/src/v8/glass.tsx`):
  the three window buttons, a capsule with the sidebar, back and forward, the address field with reload in the
  middle, and a capsule with share, new tab and the tabs. An app there is named only by its address in that field
  (instagram.com, web.whatsapp.com).
- Everyone in the apps is made up and has a drawn picture (`remotion/src/v8/apps/avatars.tsx`: a sunset, a candle, the
  sea, leaves, a flower, or the plain silhouette of an account with no picture); no photos and no faces. The shop's
  own picture is a fig. The Instagram customers' messages came in through the evening (21:58 to 23:58) and are
  answered before the clock starts at midnight.
- App text is set in Geist (`licenses/geist-sans-OFL.txt`); its one file per weight already covers the Azerbaijani
  letters. Geist has no manat sign, so the apps draw it (`remotion/src/v8/apps/money.tsx`).
- The phone apps sit in a phone-shaped glass window (`remotion/src/v8/phone.tsx`): a 430 × 932 screen with its status
  bar and home indicator, no hardware drawn around it. Nothing in the film is under 24 px, so they are drawn as a
  phone shows them with large text: the same layout and controls, bigger type, less on screen at once.
- The owner then sent screenshots of three of the apps (Birbank's home screen, a Wolt category screen and WhatsApp's
  desktop app for Windows), and the drawings were matched to them: their layout, colours (measured from the
  screenshots, with text greys darkened where needed for 4.5:1) and type weights. The screenshots are not in the repo
  and nothing in them is copied: the people, amounts and numbers are made up, and the pictures, icons and maps are
  drawn for the film. A fourth, of Instagram, was a design concept rather than the app, so Instagram keeps the
  layout of its real inbox.
- Birbank (`remotion/src/v8/apps/birbank.tsx`):
  - home, after the owner's screenshot: a light grey page under white pills and tiles; the profile picture, the eye
    that hides balances, a wide white search pill, the bell and messages in grey line; round stories in pink rims with
    a word under each (drawn objects, not the app's photos); two bonus balances in pills; three white tiles for
    transfers, payments and history with red line icons; "Cards and accounts" and "Mobile numbers" in large grey with
    a red plus, each with a small picture, a balance and a name; the tab bar with its first tab red, icons only (the
    app's labels there would be under 24 px). The app's red is darkened a little (#E10B2A) so white on it and it on
    the page both pass 4.5:1;
  - transfer by number, after tutorial videos of 2025–26: the red back arrow and info button, the person, the card to
    pay from, the amount and its currency, quick amounts, send as a gift, a comment, and Continue turning red once
    there is an amount;
  - the receipt: the date and transaction number, a round mark with a green tick, the amount large, the number it went
    to, Close in red. No logo is drawn: not the bank's (the round mark carries a transfer glyph), the card network's,
    the partners' by the bonus balances, or the mobile operator's (a SIM card stands in).
- Wolt (`remotion/src/v8/apps/wolt.tsx`): no public video shows the Packages form, so it is drawn in the look of the
  owner's screenshot (a round grey back button with the address and its chevron in the middle of the same row, a very
  heavy title at the left under it, outlined chips) with the checkout screen's parts (a map with the route and the
  minutes, rows with blue icons and grey second lines, the chosen chip in blue, the full-width blue button) and the
  service as Wolt describes it: small, medium or large, up to 8 kg, across the city within the hour, and a tracking
  link by SMS for the other person. The tracking follows the app's order screen: the map with the courier, the ring
  with the minutes, the status. The map is drawn for the film (`remotion/src/v8/apps/map.tsx`): no map tiles, no
  place names.
- WhatsApp (`remotion/src/v8/apps/whatsapp.tsx`), as WhatsApp Web in the browser (web.whatsapp.com), in the layout of
  the owner's screenshot of its desktop app, which the web version shares: the narrow grey rail (the menu, chats with its green mark and unread count, calls, updates; starred, archived, settings
  and the profile at the foot); the chats with the new-chat and filter buttons, the search field with its green
  underline, and rows whose time turns green with a count while unread, the open chat's row grey; the chat on its
  light background with the day written plainly, white and pale green bubbles without tails, the time and ticks in
  the corner; the white message bar across the foot with emoji, attach and the mic, which becomes send while there is
  text. Its background's doodles are drawn for the film.
- Diablo's morning message is a glass card (`remotion/src/v8/card8.tsx`); after the tap its steps show a spinner while
  they are done and a check once they are, and the app windows open out of the step being done.
- Screenshots of the real apps are not used in the film: they are third-party interfaces and often show real people's
  accounts, and the repo is public. The tutorial frames and the owner's screenshots were only looked at to learn the
  layout; none is in the repo.

## Open choices

- Public ads or pitches first. Meta's brand pages, as quoted in search results, say commercial use of Instagram's
  interface needs Meta's written approval (two to three weeks or more), and that Instagram must not be the most
  prominent element or look like a partner or endorser. Those pages could not be opened from this session to check
  the exact wording, or whether a close drawing of the layout counts as the interface.
- The shop's bubbles use the app's default blue-violet. The app's chat themes could make them maroon, to match
  Diablo.
- The Azerbaijani strings in the apps (`remotion/src/v8/copy8.ts`) want a native speaker's check.
- Wolt's button keeps the app's own blue, and its white label is 3.0:1 on it, under the brief's 4.5:1 for text. A
  deeper blue (#0076B3, 4.9:1) would pass but no longer be the app's colour.
- English amounts are in dollars, as in v7 ("Refund $25"), written the English way ($1,284.50). The bank is
  Azerbaijani, so its English screens could show manat instead (25 ₼, AZN), as the Azerbaijani version does.
- Meta's rules for Instagram (above) have counterparts for Wolt, WhatsApp and Birbank: the apps are recognisable by their
  layout and colours, Instagram and WhatsApp by their addresses and the bank by its card names. None of their logos is
  drawn.
- Still open from v7: the end card's plans line, the made-up counts and the Azerbaijani wording (see `beats7.md`).
