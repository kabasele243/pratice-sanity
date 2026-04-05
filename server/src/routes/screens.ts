import {Router, Request, Response} from 'express'
import {sanityClient} from '../lib/sanityClient'
import {liveStore} from '../lib/store'
import {MATCH_FIELDS} from '../lib/matchFields'

const router = Router()

// ── Internal types ────────────────────────────────────────────────────────────

interface StylesRaw {
  backgroundColor?: string
  borderRadius?: number
  padding?: number
  marginBottom?: number
}

interface BalanceBannerSlotRaw {
  _type: 'balanceBannerSlot'
  type: 'BALANCE_BANNER'
  styles?: StylesRaw
}

interface SectionHeaderSlotRaw {
  _type: 'sectionHeaderSlot'
  type: 'SECTION_HEADER'
  title: string
  styles?: StylesRaw
}

interface MatchCardSlotRaw {
  _type: 'matchCardSlot'
  type: 'MATCH_CARD'
  dataSource: {filter: 'live' | 'featured' | 'upcoming' | 'all'}
  actions: {onPressBehavior: 'navigate_to_match' | 'none'}
  styles?: StylesRaw
}

interface SportFilterSlotRaw {
  _type: 'sportFilterSlot'
  type: 'SPORT_FILTER'
  styles?: StylesRaw
}

type ComponentSlotRaw =
  | BalanceBannerSlotRaw
  | SectionHeaderSlotRaw
  | MatchCardSlotRaw
  | SportFilterSlotRaw

interface ScreenRaw {
  title: string
  route: string
  components: ComponentSlotRaw[]
}

export interface ComponentObject {
  type: string
  styles: Record<string, unknown>
  data: Record<string, unknown>
  actions: Record<string, unknown>
}

// ── GROQ query ────────────────────────────────────────────────────────────────

const SCREEN_QUERY = `
  *[_type == "screen" && route.current == $route][0] {
    title,
    "route": route.current,
    components[] {
      _type,
      "type": coalesce(type, _type),
      styles,
      title,
      dataSource,
      actions
    }
  }
`

// ── Hydration functions ───────────────────────────────────────────────────────

function hydrateBalanceBanner(slot: BalanceBannerSlotRaw): ComponentObject {
  return {
    type: 'BALANCE_BANNER',
    styles: (slot.styles ?? {}) as Record<string, unknown>,
    data: {},
    actions: {},
  }
}

function hydrateSectionHeader(slot: SectionHeaderSlotRaw): ComponentObject {
  return {
    type: 'SECTION_HEADER',
    styles: (slot.styles ?? {}) as Record<string, unknown>,
    data: {title: slot.title},
    actions: {},
  }
}

async function hydrateMatchCard(slot: MatchCardSlotRaw): Promise<ComponentObject> {
  const filter = slot.dataSource?.filter ?? 'all'

  let groqFilter = '*[_type == "match"'
  if (filter === 'live') groqFilter += ' && status == "live"'
  else if (filter === 'featured') groqFilter += ' && isFeatured == true'
  else if (filter === 'upcoming') groqFilter += ' && status == "upcoming"'
  groqFilter += '] | order(startTime asc)'

  const matches = await sanityClient.fetch(`${groqFilter} { ${MATCH_FIELDS} }`)

  // Apply live score overlays (same pattern as /api/matches)
  const enriched = matches.map((m: any) => {
    const overlay = liveStore.get(m._id)
    if (overlay) {
      return {...m, homeScore: overlay.homeScore, awayScore: overlay.awayScore, minute: overlay.minute}
    }
    return m
  })

  const actions: Record<string, unknown> = {}
  if (slot.actions?.onPressBehavior === 'navigate_to_match') {
    actions.onPress = {type: 'navigate', route: '/match/[id]'}
  }

  return {
    type: 'MATCH_CARD',
    styles: (slot.styles ?? {}) as Record<string, unknown>,
    data: {filter, matches: enriched},
    actions,
  }
}

function hydrateSportFilter(slot: SportFilterSlotRaw): ComponentObject {
  return {
    type: 'SPORT_FILTER',
    styles: (slot.styles ?? {}) as Record<string, unknown>,
    data: {},
    actions: {},
  }
}

// ── Route handler ─────────────────────────────────────────────────────────────

router.get('/:route', async (req: Request, res: Response) => {
  try {
    const routeSlug = req.params.route
    const screen: ScreenRaw | null = await sanityClient.fetch(SCREEN_QUERY, {route: routeSlug})

    if (!screen) {
      return res.status(404).json({error: `Screen "${routeSlug}" not found`})
    }

    const components: ComponentObject[] = []

    for (const slot of screen.components ?? []) {
      switch (slot._type) {
        case 'balanceBannerSlot':
          components.push(hydrateBalanceBanner(slot as BalanceBannerSlotRaw))
          break
        case 'sectionHeaderSlot':
          components.push(hydrateSectionHeader(slot as SectionHeaderSlotRaw))
          break
        case 'matchCardSlot':
          components.push(await hydrateMatchCard(slot as MatchCardSlotRaw))
          break
        case 'sportFilterSlot':
          components.push(hydrateSportFilter(slot as SportFilterSlotRaw))
          break
        // Unknown slot types are silently skipped (forward-compatible)
      }
    }

    res.json(components)
  } catch (err) {
    console.error('[screens]', err)
    res.status(500).json({error: 'Failed to fetch screen'})
  }
})

export default router
