# Reset Kit — Personal Mental Health App

## What this is

A minimalistic personal reset app built for Mariana. Inspired by mymind.com and Headspace. One button opens a private space with everything she needs when the weight gets heavy: a daily affirmation, a breathing exercise, an inspiring life story, quotes, family photos, and her mellow music playlist.

The app intentionally has no login, no accounts, no notifications, no social layer. It is private, local, and simple.

---

## Who it's for

**Mariana.** She has an awesome job and great people in her life — and still sometimes feels lost, sad, or like no one can really understand what she's carrying inside. This app is not a replacement for support. It is a soft landing pad: a place to breathe, remember who she is, and why it matters that she keeps going.

---

## Design philosophy

- **mymind.com** is the strongest UI inspiration: extreme whitespace, minimal chrome, content as the hero.
- **Headspace** and **Atomic Habits** inform the calm, warm, intentional feel.
- No emojis in the UI chrome. No gradients. No decorative flourishes.
- Typography: `DM Serif Display` (headings, quotes, affirmations) + `Inter` (everything else).
- Color palette: `#F7F6F3` background · `#FFFFFF` cards · `#1C1C1A` ink · `#A0A09A` muted · `#ECEAE5` soft borders.

---

## Structure

```
Mental Health/
├── index.html        # Full app: landing + kit
├── styles.css        # Extracted stylesheet
├── server.mjs        # Node.js static server + /api/youtube-search proxy
├── package.json      # Scripts: dev / start → node server.mjs
└── .claude/
    └── launch.json   # Dev server config (port 5173)
```

---

## Features

### Landing
- Shows the time-of-day greeting: *Good morning / Good afternoon / Good evening.*
- Shows the current date.
- One quiet "Open →" button. Nothing else.

### Inside the kit (in order)

| Section | Behavior |
|---|---|
| **Today's affirmation** | One honest, personal affirmation. Date-locked (cycles daily). |
| **Ground yourself** | Box breathing card: 4-4-4-4. Pulsing orb animation when active. |
| **Story of the day** | Full written life story of a famous person whose resilience caused a shift. Date-locked, one per day, never shuffled. Ends with *"What this means for you today."* Includes a YouTube search link for their documentary. |
| **Words that held people up** | Horizontal carousel of quotes. Auto-advances every 5.5 s, swipeable, dot indicator. |
| **Your people** | 6 photo slots with motivational labels. Photos stored in `localStorage`. Tap to reveal / hide. Tap an empty slot to upload. |
| **Your music** | Pre-loaded YouTube playlist embed. Auto-loads on open. |

### Photo slot labels
1. They need you — *You are someone's whole world*
2. Do it for them — *Your strength is their anchor*
3. They believe in you — *Even when you can't*
4. They love you — *Completely, as you are*
5. Their smile — *The one you never want to miss*
6. This is why — *Your reason to keep going*

### Stories in rotation (12 total, one per day)
Albert Einstein · Dolly Parton · Victor Hugo · J.K. Rowling · Frida Kahlo · Ludwig van Beethoven · Vincent van Gogh · Oprah Winfrey · Maya Angelou · Wilma Rudolph · Charlie Chaplin · Nikola Tesla

### Quotes (12 in carousel)
Martin Luther King Jr. · Victor Hugo · Elisabeth Kübler-Ross · Japanese Proverb · A.A. Milne · Frida Kahlo · J.K. Rowling · Vincent van Gogh · Dolly Parton · Maya Angelou · Albert Einstein · Wilma Rudolph

---

## Music

**Playlist:** `https://music.youtube.com/playlist?list=PL27xs-wsc17jKA6v0grV3BVEDfb3hussr`

Embedded via standard YouTube embed API:
```
https://www.youtube.com/embed/videoseries?list=PL27xs-wsc17jKA6v0grV3BVEDfb3hussr&autoplay=1
```

> YouTube Music playlists use standard YouTube playlist IDs — the embed works with the regular YouTube embed endpoint. Browser autoplay policy requires a user gesture before audio starts; clicking the kit button counts.

---

## Dev server

```bash
npm run dev   # → node server.mjs → http://localhost:5173
```

The server:
- Serves static files from the project directory
- Exposes `/api/youtube-search?q=...` — a lightweight proxy that fetches YouTube search results and extracts the first video ID + title (used to resolve music search queries without CORS issues)

---

## Data persistence

Photos are saved to `localStorage` under the key `rk_photos` as base64 data URLs. They persist between sessions. If localStorage fills up (unlikely for 6 photos but possible), the app logs a warning and skips saving — it won't crash.

---

## Things to build next (ideas)

- [ ] Sticky floating music player while scrolling
- [ ] Add more stories (athletes, artists, scientists, writers)
- [ ] Custom affirmation editor (let Mariana add her own)
- [ ] Daily streak / check-in (gentle, not gamified)
- [ ] Export photos from Google Photos directly (requires OAuth / Google Photos API)
- [ ] PWA / home screen install for phone access
- [ ] Shareable link so it works in the Claude app

---

## Emotional intent

This app is not about productivity. It is not about tracking or improving. It is about one thing: **remembering who you are when you forget.**

The people in the photos need her. The stories prove that pain does not disqualify greatness. The music softens the edges. The breathing slows the spiral.

It is enough to open it. That is the whole point.
