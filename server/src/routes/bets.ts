import {Router, Request, Response} from 'express'
import {betStore, walletStore} from '../lib/store'

const router = Router()

router.get('/', (_req, res) => {
  res.json(betStore.getAll())
})

router.post('/', (req: Request, res: Response) => {
  const {matchId, matchLabel, marketName, outcomeLabel, odds, stake} = req.body

  if (!matchId || !matchLabel || !marketName || !outcomeLabel || !odds || !stake) {
    return res.status(400).json({error: 'Missing required bet fields'})
  }
  if (typeof stake !== 'number' || stake <= 0) {
    return res.status(400).json({error: 'Stake must be a positive number'})
  }
  if (typeof odds !== 'number' || odds <= 1) {
    return res.status(400).json({error: 'Invalid odds'})
  }

  try {
    const potentialWin = parseFloat((stake * odds).toFixed(2))
    walletStore.deduct(stake, `Bet: ${matchLabel} — ${outcomeLabel}`)
    const bet = betStore.add({matchId, matchLabel, marketName, outcomeLabel, odds, stake, potentialWin})
    res.status(201).json(bet)
  } catch (err: any) {
    res.status(400).json({error: err.message})
  }
})

router.patch('/:id/settle', (req: Request, res: Response) => {
  const {status} = req.body
  if (status !== 'won' && status !== 'lost') {
    return res.status(400).json({error: 'Status must be "won" or "lost"'})
  }

  const bet = betStore.settle(req.params.id, status)
  if (!bet) return res.status(404).json({error: 'Bet not found'})

  if (status === 'won') {
    walletStore.credit(bet.potentialWin, `Win: ${bet.matchLabel} — ${bet.outcomeLabel}`)
  }

  res.json(bet)
})

export default router
