/**
 * Seed script — pushes fake data to Sanity and resets local JSON files.
 *
 * Run with:  npx ts-node src/seed.ts
 *
 * Requires a write-enabled SANITY_API_TOKEN in .env
 */

import {createClient} from '@sanity/client'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config()

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'your-project-id',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
})

const DATA_DIR = path.join(__dirname, '../data')

// ── helpers ──────────────────────────────────────────────────────────────────

function docId(prefix: string, slug: string) {
  return `${prefix}-${slug.replace(/\s+/g, '-').toLowerCase()}`
}

async function upsert(doc: Record<string, unknown>) {
  return client.createOrReplace(doc as any)
}

// ── seed definitions ─────────────────────────────────────────────────────────

const SPORTS = [
  {id: docId('sport', 'football'), name: 'Football', slug: 'football', icon: '⚽'},
  {id: docId('sport', 'basketball'), name: 'Basketball', slug: 'basketball', icon: '🏀'},
  {id: docId('sport', 'tennis'), name: 'Tennis', slug: 'tennis', icon: '🎾'},
]

const LEAGUES = [
  {id: docId('league', 'premier-league'), name: 'Premier League', sport: 'football', country: 'England'},
  {id: docId('league', 'la-liga'), name: 'La Liga', sport: 'football', country: 'Spain'},
  {id: docId('league', 'nba'), name: 'NBA', sport: 'basketball', country: 'USA'},
  {id: docId('league', 'atp-masters'), name: 'ATP Masters', sport: 'tennis', country: 'International'},
]

const TEAMS = [
  // Football – Premier League
  {id: docId('team', 'arsenal'), name: 'Arsenal', shortName: 'ARS', sport: 'football', league: 'premier-league'},
  {id: docId('team', 'chelsea'), name: 'Chelsea', shortName: 'CHE', sport: 'football', league: 'premier-league'},
  {id: docId('team', 'manchester-city'), name: 'Manchester City', shortName: 'MCI', sport: 'football', league: 'premier-league'},
  {id: docId('team', 'liverpool'), name: 'Liverpool', shortName: 'LIV', sport: 'football', league: 'premier-league'},
  // Football – La Liga
  {id: docId('team', 'real-madrid'), name: 'Real Madrid', shortName: 'RMA', sport: 'football', league: 'la-liga'},
  {id: docId('team', 'barcelona'), name: 'Barcelona', shortName: 'BAR', sport: 'football', league: 'la-liga'},
  // Basketball – NBA
  {id: docId('team', 'lakers'), name: 'LA Lakers', shortName: 'LAL', sport: 'basketball', league: 'nba'},
  {id: docId('team', 'bulls'), name: 'Chicago Bulls', shortName: 'CHI', sport: 'basketball', league: 'nba'},
  {id: docId('team', 'warriors'), name: 'Golden State Warriors', shortName: 'GSW', sport: 'basketball', league: 'nba'},
  {id: docId('team', 'celtics'), name: 'Boston Celtics', shortName: 'BOS', sport: 'basketball', league: 'nba'},
]

function sportRef(sportSlug: string) {
  return {_type: 'reference', _ref: docId('sport', sportSlug)}
}
function leagueRef(leagueSlug: string) {
  return {_type: 'reference', _ref: docId('league', leagueSlug)}
}
function teamRef(teamSlug: string) {
  return {_type: 'reference', _ref: docId('team', teamSlug)}
}

function market1X2(homeOdds: number, drawOdds: number, awayOdds: number) {
  return {
    _key: '1x2',
    name: '1X2',
    outcomes: [
      {_key: 'home', label: '1 (Home)', odds: homeOdds, isWinner: false},
      {_key: 'draw', label: 'X (Draw)', odds: drawOdds, isWinner: false},
      {_key: 'away', label: '2 (Away)', odds: awayOdds, isWinner: false},
    ],
  }
}

function marketOU(over: number, under: number) {
  return {
    _key: 'ou25',
    name: 'OU25',
    outcomes: [
      {_key: 'over', label: 'Over 2.5', odds: over, isWinner: false},
      {_key: 'under', label: 'Under 2.5', odds: under, isWinner: false},
    ],
  }
}

function marketWinner(team1Label: string, team1Odds: number, team2Label: string, team2Odds: number) {
  return {
    _key: 'winner',
    name: 'WINNER',
    outcomes: [
      {_key: 't1', label: team1Label, odds: team1Odds, isWinner: false},
      {_key: 't2', label: team2Label, odds: team2Odds, isWinner: false},
    ],
  }
}

function hoursFromNow(h: number) {
  return new Date(Date.now() + h * 3_600_000).toISOString()
}

const MATCHES = [
  {
    id: docId('match', 'arsenal-vs-chelsea'),
    homeTeam: 'arsenal', awayTeam: 'chelsea',
    league: 'premier-league', sport: 'football',
    startTime: hoursFromNow(2), status: 'upcoming', isFeatured: true,
    homeScore: 0, awayScore: 0,
    markets: [market1X2(2.1, 3.4, 3.8), marketOU(1.75, 2.1)],
  },
  {
    id: docId('match', 'mancity-vs-liverpool'),
    homeTeam: 'manchester-city', awayTeam: 'liverpool',
    league: 'premier-league', sport: 'football',
    startTime: hoursFromNow(5), status: 'upcoming', isFeatured: true,
    homeScore: 0, awayScore: 0,
    markets: [market1X2(1.9, 3.6, 4.2), marketOU(1.65, 2.3)],
  },
  {
    id: docId('match', 'realmadrid-vs-barcelona'),
    homeTeam: 'real-madrid', awayTeam: 'barcelona',
    league: 'la-liga', sport: 'football',
    startTime: hoursFromNow(24), status: 'upcoming', isFeatured: true,
    homeScore: 0, awayScore: 0,
    markets: [market1X2(2.4, 3.2, 3.0), marketOU(1.8, 2.0)],
  },
  {
    id: docId('match', 'arsenal-vs-mancity-live'),
    homeTeam: 'arsenal', awayTeam: 'manchester-city',
    league: 'premier-league', sport: 'football',
    startTime: hoursFromNow(-1), status: 'live', isFeatured: false,
    homeScore: 1, awayScore: 1,
    markets: [market1X2(2.5, 3.0, 2.8), marketOU(1.9, 1.9)],
  },
  {
    id: docId('match', 'lakers-vs-bulls'),
    homeTeam: 'lakers', awayTeam: 'bulls',
    league: 'nba', sport: 'basketball',
    startTime: hoursFromNow(3), status: 'upcoming', isFeatured: false,
    homeScore: 0, awayScore: 0,
    markets: [marketWinner('LA Lakers', 1.6, 'Chicago Bulls', 2.4)],
  },
  {
    id: docId('match', 'warriors-vs-celtics'),
    homeTeam: 'warriors', awayTeam: 'celtics',
    league: 'nba', sport: 'basketball',
    startTime: hoursFromNow(6), status: 'upcoming', isFeatured: true,
    homeScore: 0, awayScore: 0,
    markets: [marketWinner('Golden State Warriors', 1.8, 'Boston Celtics', 2.1)],
  },
]

// ── seed functions ────────────────────────────────────────────────────────────

async function seedSports() {
  console.log('Seeding sports...')
  for (const s of SPORTS) {
    await upsert({
      _id: s.id,
      _type: 'sport',
      name: s.name,
      slug: {_type: 'slug', current: s.slug},
      icon: s.icon,
    })
    console.log(`  ✓ ${s.name}`)
  }
}

async function seedLeagues() {
  console.log('Seeding leagues...')
  for (const l of LEAGUES) {
    await upsert({
      _id: l.id,
      _type: 'league',
      name: l.name,
      sport: sportRef(l.sport),
      country: l.country,
    })
    console.log(`  ✓ ${l.name}`)
  }
}

async function seedTeams() {
  console.log('Seeding teams...')
  for (const t of TEAMS) {
    await upsert({
      _id: t.id,
      _type: 'team',
      name: t.name,
      shortName: t.shortName,
      sport: sportRef(t.sport),
      league: leagueRef(t.league),
    })
    console.log(`  ✓ ${t.name}`)
  }
}

async function seedMatches() {
  console.log('Seeding matches...')
  for (const m of MATCHES) {
    await upsert({
      _id: m.id,
      _type: 'match',
      homeTeam: teamRef(m.homeTeam),
      awayTeam: teamRef(m.awayTeam),
      league: leagueRef(m.league),
      sport: sportRef(m.sport),
      startTime: m.startTime,
      status: m.status,
      isFeatured: m.isFeatured,
      homeScore: m.homeScore,
      awayScore: m.awayScore,
      markets: m.markets,
    })
    console.log(`  ✓ ${m.homeTeam} vs ${m.awayTeam}`)
  }
}

function seedLocalFiles() {
  console.log('Seeding local JSON files...')

  const wallet = {
    balance: 5000,
    transactions: [
      {
        id: crypto.randomUUID(),
        type: 'deposit',
        amount: 5000,
        description: 'Welcome bonus',
        createdAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
      },
      {
        id: crypto.randomUUID(),
        type: 'bet',
        amount: -150,
        description: 'Arsenal vs Chelsea — 1 (Home)',
        createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
      },
      {
        id: crypto.randomUUID(),
        type: 'win',
        amount: 315,
        description: 'Real Madrid vs Barcelona — winnings',
        createdAt: new Date(Date.now() - 86_400_000).toISOString(),
      },
    ],
  }

  const bets = [
    {
      id: crypto.randomUUID(),
      matchId: docId('match', 'realmadrid-vs-barcelona'),
      matchLabel: 'Real Madrid vs Barcelona',
      marketName: '1X2',
      outcomeLabel: '1 (Home)',
      odds: 2.4,
      stake: 200,
      potentialWin: 480,
      status: 'won',
      placedAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
      settledAt: new Date(Date.now() - 86_400_000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      matchId: docId('match', 'arsenal-vs-chelsea'),
      matchLabel: 'Arsenal vs Chelsea',
      marketName: '1X2',
      outcomeLabel: '1 (Home)',
      odds: 2.1,
      stake: 150,
      potentialWin: 315,
      status: 'pending',
      placedAt: new Date(Date.now() - 3_600_000).toISOString(),
    },
    {
      id: crypto.randomUUID(),
      matchId: docId('match', 'lakers-vs-bulls'),
      matchLabel: 'LA Lakers vs Chicago Bulls',
      marketName: 'WINNER',
      outcomeLabel: 'LA Lakers',
      odds: 1.6,
      stake: 100,
      potentialWin: 160,
      status: 'pending',
      placedAt: new Date(Date.now() - 1_800_000).toISOString(),
    },
  ]

  fs.mkdirSync(DATA_DIR, {recursive: true})
  fs.writeFileSync(path.join(DATA_DIR, 'wallet.json'), JSON.stringify(wallet, null, 2))
  fs.writeFileSync(path.join(DATA_DIR, 'bets.json'), JSON.stringify(bets, null, 2))
  console.log('  ✓ wallet.json')
  console.log('  ✓ bets.json')
}

// ── main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n=== Sport Bet Seed Script ===\n')

  seedLocalFiles()

  try {
    await seedSports()
    await seedLeagues()
    await seedTeams()
    await seedMatches()
    console.log('\nDone! All fake data seeded successfully.\n')
  } catch (err: any) {
    if (err?.statusCode === 401 || err?.message?.includes('token')) {
      console.error('\n[ERROR] Sanity auth failed.')
      console.error('Add a write-enabled token to server/.env: SANITY_API_TOKEN=sk...\n')
      console.error('Get one at: https://sanity.io → your project → API → Tokens\n')
    } else {
      console.error('\n[ERROR]', err?.message ?? err)
    }
    process.exit(1)
  }
}

main()
