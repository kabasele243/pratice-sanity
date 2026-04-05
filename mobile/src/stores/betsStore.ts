import {create} from 'zustand'
import * as api from '../services/api'
import {useWalletStore} from './walletStore'
import {useBetSlipStore} from './betSlipStore'

interface BetsState {
  bets: api.Bet[]
  loading: boolean
  placing: boolean
  fetchBets: () => Promise<void>
  placeBet: (
    selections: {matchId: string; matchLabel: string; marketName: string; outcomeLabel: string; odds: number}[],
    stakePerBet: number,
  ) => Promise<void>
}

export const useBetsStore = create<BetsState>((set) => ({
  bets: [],
  loading: false,
  placing: false,

  fetchBets: async () => {
    set({loading: true})
    try {
      const bets = await api.getBets()
      set({bets})
    } finally {
      set({loading: false})
    }
  },

  placeBet: async (selections, stakePerBet) => {
    set({placing: true})
    try {
      const newBets: api.Bet[] = []
      for (const sel of selections) {
        const bet = await api.placeBet({...sel, stake: stakePerBet})
        newBets.push(bet)
      }
      set((s) => ({bets: [...newBets, ...s.bets]}))
      // Refresh wallet after placing
      await useWalletStore.getState().fetchWallet()
      useBetSlipStore.getState().clearSlip()
    } finally {
      set({placing: false})
    }
  },
}))
