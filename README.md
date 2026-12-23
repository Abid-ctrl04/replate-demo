# RePlate: progress demo (CSE 346, Team Quiet Storm)

Frontend-only demo built with React + Vite and plain CSS. It has no backend and no database.
All data is sample data saved in the browser's localStorage.

## Run it
1. Install **Node.js 18 or newer** (https://nodejs.org).
2. Open a terminal in this folder and run:
   ```bash
   npm install
   npm run dev
   ```
   The browser opens at http://localhost:5173.
   - Windows: you can double-click `start-demo.bat` instead.
   - macOS/Linux: `bash start-demo.sh`
3. Run `npm install` **the night before**, because the lab may not have internet.

> Before presenting, press **↺ Reset demo** (top bar). This restores the sample data and restarts all countdowns.

## Suggested 5-minute demo script
1. **Home**: tagline, how it works, and the proposal's matching example (Charities A/B/C).
2. **Login → Provider (Dhaka Grill House)**: open *My listings* → *Show smart match* on the biryani listing.
   Then *Add food* → **⚡ Fill sample** → Publish. The new listing opens with its charity ranking.
3. **Requests tab**: approve a request. The food becomes *Claimed* and other pending requests close automatically.
4. **Switch role → Charity**: browse food (most urgent first, live countdown).
   Expired and claimed food show a disabled button. Request an available item.
5. **Switch account → Notun Asha Trust** (not verified): requesting is blocked.
6. **Switch role → Admin**: stats, then **Verify** Notun Asha Trust. It now appears in matching.
7. Back as Charity → *My requests* → **Mark as collected**. The Admin's *Completed* count goes up.

Tip: open two browser tabs (Provider in one, Charity in the other). They stay in sync.

## Matching score
`Score = 0.40 × Distance + 0.35 × Time + 0.25 × Capacity`. Each part is scaled from 0 to 1, and closer is better.

| Part | Formula used in the demo |
|---|---|
| Distance | `1 − km / 10` (10 km or more → 0) |
| Time | `1 − pickup ETA / minutes left`, where ETA = charity prep time + 4 min per km |
| Capacity | `min(capacity, quantity) / max(capacity, quantity)` (1 = exact fit) |

Only verified charities are ranked. Distances are straight-line (haversine) from sample coordinates.
The final system plans to use the Google Maps API instead.

## Project structure
```text
src/
  data.js          sample data, localStorage, listing status, stats
  matching.js      scoring + ranking
  App.jsx          state, actions, role switch
  pages/           Home, Login, ProviderDashboard, CharityDashboard, AdminDashboard
  components/      Header, ListingCard, MatchRanking, Countdown, StatusBadge, Toast
  styles.css       plain CSS, mobile-first breakpoints
```

## Not in this demo (planned)
Real authentication, Node/Express REST API, MySQL, Google Maps, image upload, notifications.
