import {Router, Request, Response} from 'express'
import {sanityClient} from '../lib/sanityClient'
import {liveStore} from '../lib/store'
import {MATCH_FIELDS} from '../lib/matchFields'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  try {
    const {sport, status} = req.query
    let filter = '*[_type == "match"'
    if (sport) filter += ` && sport->slug.current == "${sport}"`
    if (status) filter += ` && status == "${status}"`
    filter += '] | order(startTime asc)'

    const matches = await sanityClient.fetch(`${filter} { ${MATCH_FIELDS} }`)

    // Overlay live scores
    const enriched = matches.map((m: any) => {
      const overlay = liveStore.get(m._id)
      if (overlay) {
        return {...m, homeScore: overlay.homeScore, awayScore: overlay.awayScore, minute: overlay.minute}
      }
      return m
    })

    res.json(enriched)
  } catch (err) {
    console.log(err)
    res.status(500).json({error: 'Failed to fetch matches'})
  }
})

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const match = await sanityClient.fetch(
      `*[_type == "match" && _id == $id][0] { ${MATCH_FIELDS} }`,
      {id: req.params.id},
    )
    if (!match) return res.status(404).json({error: 'Match not found'})

    const overlay = liveStore.get(match._id)
    if (overlay) {
      match.homeScore = overlay.homeScore
      match.awayScore = overlay.awayScore
      match.minute = overlay.minute
    }

    res.json(match)
  } catch (err) {
    res.status(500).json({error: 'Failed to fetch match'})
  }
})

export default router
