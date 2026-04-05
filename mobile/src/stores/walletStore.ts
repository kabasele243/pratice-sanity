import {create} from 'zustand'
import * as api from '../services/api'

interface WalletState {
  balance: number
  transactions: api.Transaction[]
  loading: boolean
  fetchWallet: () => Promise<void>
  deposit: (amount: number) => Promise<void>
  deductLocally: (amount: number) => void
  creditLocally: (amount: number) => void
}

export const useWalletStore = create<WalletState>((set) => ({
  balance: 0,
  transactions: [],
  loading: false,

  fetchWallet: async () => {
    set({loading: true})
    try {
      const wallet = await api.getWallet()
      set({balance: wallet.balance, transactions: wallet.transactions})
    } finally {
      set({loading: false})
    }
  },

  deposit: async (amount) => {
    const wallet = await api.deposit(amount)
    set({balance: wallet.balance, transactions: wallet.transactions})
  },

  deductLocally: (amount) =>
    set((s) => ({balance: parseFloat((s.balance - amount).toFixed(2))})),

  creditLocally: (amount) =>
    set((s) => ({balance: parseFloat((s.balance + amount).toFixed(2))})),
}))
