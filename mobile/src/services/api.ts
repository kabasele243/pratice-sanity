import axios from 'axios'

const BASE_URL = __DEV__ ? 'http://localhost:3001/api' : 'https://your-production-api.com/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
})

// ── Types ────────────────────────────────────────────────────────────────────

export interface Sport {
  _id: string
  name: string
  slug: string
  icon?: string
}

export interface Team {
  _id: string
  name: string
  shortName?: string
  logo?: string
}

export interface League {
  _id: string
  name: string
  country?: string
  logo?: string
}

export interface Outcome {
  _key: string
  label: string
  odds: number
  isWinner: boolean
}

export interface Market {
  _key: string
  name: string
  outcomes: Outcome[]
}

export interface MatchEvent {
  type: string
  minute: number
  team: 'home' | 'away'
  playerName?: string
  description?: string
}

export interface MatchStatistic {
  statType: string
  homeValue: number
  awayValue: number
}

export interface BookmakerOdds {
  bookmaker: string
  market: string
  homeOdds: number
  drawOdds?: number
  awayOdds: number
}

export interface Match {
  _id: string
  homeTeam: Team
  awayTeam: Team
  league: League
  sport: Sport
  startTime: string
  status: 'upcoming' | 'live' | 'finished'
  homeScore: number
  awayScore: number
  isFeatured: boolean
  minute?: number
  markets: Market[]
  events?: MatchEvent[]
  statistics?: MatchStatistic[]
  bookmakerOdds?: BookmakerOdds[]
}

export interface Bet {
  id: string
  matchId: string
  matchLabel: string
  marketName: string
  outcomeLabel: string
  odds: number
  stake: number
  potentialWin: number
  status: 'pending' | 'won' | 'lost'
  placedAt: string
  settledAt?: string
}

export interface Transaction {
  id: string
  type: 'deposit' | 'bet' | 'win'
  amount: number
  description: string
  createdAt: string
}

export interface Wallet {
  balance: number
  transactions: Transaction[]
}

// ── API calls ────────────────────────────────────────────────────────────────

export const getSports = () => api.get<Sport[]>('/sports').then((r) => r.data)

export const getMatches = (params?: {sport?: string; status?: string}) =>
  api.get<Match[]>('/matches', {params}).then((r) => r.data)

export const getMatch = (id: string) => api.get<Match>(`/matches/${id}`).then((r) => r.data)

export const getWallet = () => api.get<Wallet>('/wallet').then((r) => r.data)

export const deposit = (amount: number) =>
  api.post<Wallet>('/wallet/deposit', {amount}).then((r) => r.data)

export const getBets = () => api.get<Bet[]>('/bets').then((r) => r.data)

export const placeBet = (payload: {
  matchId: string
  matchLabel: string
  marketName: string
  outcomeLabel: string
  odds: number
  stake: number
}) => api.post<Bet>('/bets', payload).then((r) => r.data)

// ── SDUI Types ───────────────────────────────────────────────────────────────

export type SDUIComponentType = 'BALANCE_BANNER' | 'SECTION_HEADER' | 'MATCH_CARD' | 'SPORT_FILTER'

export interface ComponentStyles {
  backgroundColor?: string
  borderRadius?: number
  padding?: number
  marginBottom?: number
}

export interface ComponentObject<TData = Record<string, unknown>> {
  type: SDUIComponentType
  styles: ComponentStyles
  data: TData
  actions: {
    onPress?: {
      type: 'navigate'
      route: string
    }
  }
}

export type ScreenPayload = ComponentObject[]

// ── SDUI API calls ───────────────────────────────────────────────────────────

export const getScreen = (route: string) =>
  api.get<ScreenPayload>(`/screens/${route}`).then((r) => r.data)
