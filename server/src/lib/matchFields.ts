export const MATCH_FIELDS = `
  _id,
  "homeTeam": homeTeam->{_id, name, shortName, "logo": logo.asset->url},
  "awayTeam": awayTeam->{_id, name, shortName, "logo": logo.asset->url},
  "league": league->{_id, name, country, "logo": logo.asset->url},
  "sport": sport->{_id, name, "slug": slug.current, icon},
  startTime,
  status,
  homeScore,
  awayScore,
  isFeatured,
  markets,
  events[]{type, minute, team, playerName, description},
  statistics[]{statType, homeValue, awayValue},
  bookmakerOdds[]{bookmaker, market, homeOdds, drawOdds, awayOdds}
`
