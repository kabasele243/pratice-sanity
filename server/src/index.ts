import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import sportsRouter from './routes/sports'
import matchesRouter from './routes/matches'
import betsRouter from './routes/bets'
import walletRouter from './routes/wallet'
import screensRouter from './routes/screens'
import {startLiveSimulator} from './lib/liveSimulator'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/sports', sportsRouter)
app.use('/api/matches', matchesRouter)
app.use('/api/bets', betsRouter)
app.use('/api/wallet', walletRouter)
app.use('/api/screens', screensRouter)

app.get('/api/health', (_req, res) => {
  res.json({status: 'ok', timestamp: new Date().toISOString()})
})

app.listen(PORT, () => {
  console.log(`Sport Bet API running on http://localhost:${PORT}`)
  startLiveSimulator()
})
