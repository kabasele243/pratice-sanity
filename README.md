# Sport Bet App

A sports betting app built with React Native (Expo) + Sanity CMS + Express.js.

## Project Structure

```
/studio   → Sanity Studio (content management)
/server   → Express.js API
/mobile   → React Native (Expo) app
```

---

## 1. Sanity Studio Setup

### a) Create a Sanity project
Go to https://sanity.io and create a free account + new project. Copy your **Project ID**.

### b) Install & run
```bash
cd studio
cp .env.example .env
# Edit .env and set SANITY_PROJECT_ID=your-project-id
npm install
npm run dev
```

Studio runs at http://localhost:3333

### c) Seed data
In the Studio, create:
- 3 Sports: Football ⚽, Basketball 🏀, Tennis 🎾
- 2+ Leagues per sport
- 2+ Teams per league
- 4+ Matches (mix of upcoming/live) with markets & odds

---

## 2. Express Server Setup

```bash
cd server
cp .env.example .env
# Edit .env with your Sanity Project ID and a read API token
# Get token at: https://sanity.io/manage → your project → API → Tokens
npm install
npm run dev
```

Server runs at http://localhost:3001

### Test the API
```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/matches
curl http://localhost:3001/api/wallet
```

---

## 3. React Native App Setup

```bash
cd mobile
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan QR with Expo Go.

> Make sure the Express server is running first.
> On physical device, update `BASE_URL` in `src/services/api.ts` to your machine's local IP.

---

## End-to-End Test

1. Open Studio → add a match with markets and odds, set status to "upcoming"
2. Open app → see match on Home screen
3. Tap match → select an outcome → bet slip opens
4. Set stake → confirm bet → wallet deducted
5. Go to My Bets → see pending bet
6. (Optional) Call `PATCH /api/bets/:id/settle` with `{"status": "won"}` to settle
