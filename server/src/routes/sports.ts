import {Router} from 'express'
import {sanityClient} from '../lib/sanityClient'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    
    const sports = await sanityClient.fetch(`
      *[_type == "sport"] | order(name asc) {
        _id,
        name,
        "slug": slug.current,
        icon
      }
    `)

    console.log(sports)
    res.json(sports)
  } catch (err) {
    res.status(500).json({error: 'Failed to fetch sports'})
  }
})

export default router
