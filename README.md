# ArenaClash

An original esports tournament platform (fictional brand, fictional games —
Neon Strike, Rift Legends, Turbo Drift GP, Shadowfall Arena, Crownfall
Tactics, Goalstorm FC). Deep charcoal-navy arena theme with electric cyan +
hot orange accents, angular clipped-corner cards/buttons, bracket-tree
visuals and pulsing LIVE indicators. Static HTML/CSS/JS, GitHub Pages
compatible, no build step. Dark/light theme toggle, fully phone-responsive.

All state (accounts, registrations, check-ins, wallet ledger, notifications,
created tournaments, follows, reminders, score reports) persists in
localStorage. Passwords are kept only as a salted hash on the device and are
never sent anywhere. Prices in ৳; entry-fee and plan checkout accept
bKash / Nagad / card with promo codes (CLASH10 = 10% off, ARENA25 = 25% off).

## Pages (17)
- `index.html` — hero with arena photo + LIVE tag, animated stat counters,
  live matches strip (ticking scores/viewers), featured tournaments, how it
  works, top teams, leaderboard top 5, winners hall, reviews, organiser CTA.
- `tournaments.html` — 22 tournaments; search + game/genre, format, status
  (open/live/upcoming/completed) and free/paid filters; sort by prize pool,
  start date or slots left.
- `tournament.html?id=` — overview, prize-split table, schedule, rules,
  registered teams, visual bracket (quarterfinals → semifinals → final →
  champion) or league standings for round-robin events.
- `register.html?id=` — 5-step flow: existing/new team → 5-player roster with
  in-game names/roles → captain contact → entry-fee checkout (bKash/Nagad/
  card + promo) → confirmation with registration ID. Validation + toasts;
  slot counts update everywhere.
- `teams.html` — 16 teams, search/filter/sort (ELO, fans, trophies).
- `team.html?id=` — banner, KPI stats, follow button (persisted), starting
  roster, match history, trophy cabinet.
- `players.html` — 30 ranked players, ELO/K/D/win%, tier badges
  (Bronze → Pro), weekly/monthly/all-time tabs, search + game filter.
- `matches.html` — live (ticking), upcoming (reminder toggles), completed
  results with recaps; report-score form for your registered team with
  dispute note and report history.
- `studio.html` — organiser console: create tournament (name, game, format,
  prize, entry, dates, slots, region) that publishes into the public list
  and your dashboard; organiser stats.
- `pricing.html` — Community (free) / Organiser ৳1,499 / Pro League ৳4,999
  plans with checkout flow.
- `signup.html` / `login.html` / `forgot.html` — salted-hash local accounts,
  persistent session, guarded pages redirect to login with return path.
- `dashboard.html` — My HQ: registrations + check-in, my teams, followed
  teams, organised tournaments, prize/wallet ledger with bKash withdrawal,
  notifications, profile settings, logout.
- `about.html`, `contact.html` (validated form + toast), `faq.html`
  (accordion). Shared header/footer injected by `app.js`; every button and
  link works, no dead links.

## Images
20 real Pexels photographs in `images/` (copied from the sibling NexusPlay
folder, visually verified via contact sheet to show gaming/esports content),
documented with original Pexels photo pages in `images/SOURCES.md`.
No hotlinking.

## Local test results (2026-12-28)
- `node --check app.js` — pass.
- Internal link + image reference audit across all 17 pages and `app.js` —
  no missing targets.
- Banned visible text scan (demo/sample/placeholder/coming soon/lorem) —
  clean (input `placeholder=` attributes only).
- Headless DOM-stub harness executed every page renderer (home, tournaments,
  tournament live/league/completed variants, teams, team, players, matches,
  register, studio, pricing, auth pages, dashboard, contact, FAQ) — all
  rendered without errors; featured grid = 6 cards, live strip = 3 matches,
  bracket = 4 columns, prize split computed correctly (50% of ৳7,50,000 =
  ৳3,75,000); dashboard/register auth guards redirect to login with return
  path as expected.
- Counts verified: 22 tournaments, 16 teams, 30 players, 6 games, 20 images.

Not yet published; awaiting pipeline publish step (own repo + GitHub Pages +
portfolio update).
