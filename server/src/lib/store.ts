import fs from 'fs'
import path from 'path'

const DATA_DIR = path.join(__dirname, '../../data')

// ── Wallet ──────────────────────────────────────────────────────────────────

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

const WALLET_FILE = path.join(DATA_DIR, 'wallet.json')

function readWallet(): Wallet {
  if (!fs.existsSync(WALLET_FILE)) {
    const initial: Wallet = {balance: 1000, transactions: []}
    fs.writeFileSync(WALLET_FILE, JSON.stringify(initial, null, 2))
    return initial
  }
  return JSON.parse(fs.readFileSync(WALLET_FILE, 'utf-8'))
}

function writeWallet(wallet: Wallet) {
  fs.writeFileSync(WALLET_FILE, JSON.stringify(wallet, null, 2))
}

export const walletStore = {
  get: readWallet,
  deposit(amount: number, description = 'Deposit'): Wallet {
    const wallet = readWallet()
    wallet.balance += amount
    wallet.transactions.unshift({
      id: crypto.randomUUID(),
      type: 'deposit',
      amount,
      description,
      createdAt: new Date().toISOString(),
    })
    writeWallet(wallet)
    return wallet
  },
  deduct(amount: number, description: string): Wallet {
    const wallet = readWallet()
    if (wallet.balance < amount) throw new Error('Insufficient balance')
    wallet.balance -= amount
    wallet.transactions.unshift({
      id: crypto.randomUUID(),
      type: 'bet',
      amount: -amount,
      description,
      createdAt: new Date().toISOString(),
    })
    writeWallet(wallet)
    return wallet
  },
  credit(amount: number, description: string): Wallet {
    const wallet = readWallet()
    wallet.balance += amount
    wallet.transactions.unshift({
      id: crypto.randomUUID(),
      type: 'win',
      amount,
      description,
      createdAt: new Date().toISOString(),
    })
    writeWallet(wallet)
    return wallet
  },
}

// ── Bets ─────────────────────────────────────────────────────────────────────

export type BetStatus = 'pending' | 'won' | 'lost'

export interface Bet {
  id: string
  matchId: string
  matchLabel: string
  marketName: string
  outcomeLabel: string
  odds: number
  stake: number
  potentialWin: number
  status: BetStatus
  placedAt: string
  settledAt?: string
}

const BETS_FILE = path.join(DATA_DIR, 'bets.json')

function readBets(): Bet[] {
  if (!fs.existsSync(BETS_FILE)) {
    fs.writeFileSync(BETS_FILE, JSON.stringify([], null, 2))
    return []
  }
  return JSON.parse(fs.readFileSync(BETS_FILE, 'utf-8'))
}

function writeBets(bets: Bet[]) {
  fs.writeFileSync(BETS_FILE, JSON.stringify(bets, null, 2))
}

export const betStore = {
  getAll: readBets,
  add(bet: Omit<Bet, 'id' | 'placedAt' | 'status'>): Bet {
    const bets = readBets()
    const newBet: Bet = {
      ...bet,
      id: crypto.randomUUID(),
      status: 'pending',
      placedAt: new Date().toISOString(),
    }
    bets.unshift(newBet)
    writeBets(bets)
    return newBet
  },
  settle(betId: string, status: 'won' | 'lost'): Bet | null {
    const bets = readBets()
    const idx = bets.findIndex((b) => b.id === betId)
    if (idx === -1) return null
    bets[idx].status = status
    bets[idx].settledAt = new Date().toISOString()
    writeBets(bets)
    return bets[idx]
  },
}

// ── Live score overlay (in-memory) ───────────────────────────────────────────

interface ScoreOverlay {
  homeScore: number
  awayScore: number
  minute: number
}

const liveScores = new Map<string, ScoreOverlay>()

export const liveStore = {
  get: (matchId: string) => liveScores.get(matchId),
  set: (matchId: string, overlay: ScoreOverlay) => liveScores.set(matchId, overlay),
  all: () => Object.fromEntries(liveScores),
}
