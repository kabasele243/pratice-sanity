import {create} from 'zustand'

export interface BetSelection {
  matchId: string
  matchLabel: string
  marketName: string
  outcomeLabel: string
  odds: number
}

interface BetSlipState {
  selections: BetSelection[]
  isOpen: boolean
  addSelection: (selection: BetSelection) => void
  removeSelection: (matchId: string, marketName: string) => void
  hasSelection: (matchId: string, marketName: string, outcomeLabel: string) => boolean
  clearSlip: () => void
  openSlip: () => void
  closeSlip: () => void
}

export const useBetSlipStore = create<BetSlipState>((set, get) => ({
  selections: [],
  isOpen: false,

  addSelection: (selection) => {
    set((s) => {
      // Replace selection for same match+market (only one outcome per market)
      const filtered = s.selections.filter(
        (sel) => !(sel.matchId === selection.matchId && sel.marketName === selection.marketName),
      )
      return {selections: [...filtered, selection], isOpen: true}
    })
  },

  removeSelection: (matchId, marketName) => {
    set((s) => ({
      selections: s.selections.filter(
        (sel) => !(sel.matchId === matchId && sel.marketName === marketName),
      ),
    }))
  },

  hasSelection: (matchId, marketName, outcomeLabel) => {
    return get().selections.some(
      (s) => s.matchId === matchId && s.marketName === marketName && s.outcomeLabel === outcomeLabel,
    )
  },

  clearSlip: () => set({selections: [], isOpen: false}),
  openSlip: () => set({isOpen: true}),
  closeSlip: () => set({isOpen: false}),
}))
