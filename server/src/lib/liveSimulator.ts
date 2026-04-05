import {sanityClient} from './sanityClient'
import {liveStore} from './store'

// Every 30 seconds, increment scores for live matches
export function startLiveSimulator() {
  setInterval(async () => {
    try {
      const liveMatches = await sanityClient.fetch(`
        *[_type == "match" && status == "live"] { _id, homeScore, awayScore }
      `)

      for (const match of liveMatches) {
        const existing = liveStore.get(match._id) ?? {
          homeScore: match.homeScore ?? 0,
          awayScore: match.awayScore ?? 0,
          minute: 1,
        }

        // Randomly increment score (~15% chance per team per tick)
        const homeGoal = Math.random() < 0.15
        const awayGoal = Math.random() < 0.15

        liveStore.set(match._id, {
          homeScore: existing.homeScore + (homeGoal ? 1 : 0),
          awayScore: existing.awayScore + (awayGoal ? 1 : 0),
          minute: Math.min(existing.minute + 1, 90),
        })
      }
    } catch {
      // Silently skip if Sanity is unreachable
    }
  }, 30_000)
}
