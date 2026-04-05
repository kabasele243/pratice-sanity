import {Router, Request, Response} from 'express'
import {walletStore} from '../lib/store'

const router = Router()

router.get('/', (_req, res) => {
  res.json(walletStore.get())
})

router.post('/deposit', (req: Request, res: Response) => {
  const {amount} = req.body
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({error: 'Amount must be a positive number'})
  }
  const wallet = walletStore.deposit(amount)
  res.json(wallet)
})

export default router
