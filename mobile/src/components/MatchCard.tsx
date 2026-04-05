import React from 'react'
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native'
import {useRouter} from 'expo-router'
import {Match, MatchEvent} from '../services/api'
import {LiveBadge} from './LiveBadge'
import {Colors, FontSize, Radius, Spacing} from '../theme'

const EVENT_EMOJI: Record<string, string> = {
  goal: '⚽',
  own_goal: '⚽',
  yellow_card: '🟨',
  red_card: '🟥',
  substitution: '🔄',
  penalty_scored: '⚽',
  penalty_missed: '❌',
  var: '📺',
}

function EventChip({event}: {event: MatchEvent}) {
  const emoji = EVENT_EMOJI[event.type] ?? '•'
  const label = event.type === 'own_goal' ? `${emoji} ${event.minute}' OG` : `${emoji} ${event.minute}'`
  return (
    <View style={styles.eventChip}>
      <Text style={styles.eventChipText}>{label}</Text>
    </View>
  )
}

function PossessionBar({homeValue, awayValue}: {homeValue: number; awayValue: number}) {
  const total = homeValue + awayValue
  if (total === 0) return null
  const homePct = Math.round((homeValue / total) * 100)
  const awayPct = 100 - homePct
  return (
    <View style={styles.possessionRow}>
      <Text style={styles.possessionLabel}>{homePct}%</Text>
      <View style={styles.possessionBarContainer}>
        <View style={[styles.possessionHome, {flex: homePct}]} />
        <View style={[styles.possessionAway, {flex: awayPct}]} />
      </View>
      <Text style={styles.possessionLabel}>{awayPct}%</Text>
    </View>
  )
}

export function MatchCard({match}: {match: Match}) {
  const router = useRouter()

  const formattedTime = new Date(match.startTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/match/${match._id}`)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.league}>{match.league.name}</Text>
        {match.status === 'live' ? (
          <LiveBadge minute={match.minute} />
        ) : (
          <Text style={styles.time}>{match.status === 'finished' ? 'FT' : formattedTime}</Text>
        )}
      </View>

      <View style={styles.teams}>
        <View style={styles.teamRow}>
          <Text style={styles.teamName}>{match.homeTeam.name}</Text>
          {match.status !== 'upcoming' && (
            <Text style={styles.score}>{match.homeScore}</Text>
          )}
        </View>
        <View style={styles.teamRow}>
          <Text style={styles.teamName}>{match.awayTeam.name}</Text>
          {match.status !== 'upcoming' && (
            <Text style={styles.score}>{match.awayScore}</Text>
          )}
        </View>
      </View>

      {match.events && match.events.length > 0 && match.status === 'live' && (
        <View style={styles.eventsRow}>
          {match.events.slice(-3).map((event, i) => (
            <EventChip key={i} event={event} />
          ))}
        </View>
      )}

      {(() => {
        const possession = match.statistics?.find((s) => s.statType === 'possession')
        return possession ? (
          <PossessionBar homeValue={possession.homeValue} awayValue={possession.awayValue} />
        ) : null
      })()}

      {match.markets && match.markets.length > 0 && match.status === 'upcoming' && (
        <View style={styles.quickOdds}>
          {match.markets[0].outcomes.slice(0, 3).map((outcome) => (
            <View key={outcome._key} style={styles.oddChip}>
              <Text style={styles.oddLabel}>{outcome.label}</Text>
              <Text style={styles.oddValue}>{outcome.odds != null ? outcome.odds.toFixed(2) : '-'}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  league: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  time: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  teams: {
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  teamName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  score: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  quickOdds: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  oddChip: {
    flex: 1,
    backgroundColor: Colors.cardElevated,
    borderRadius: Radius.sm,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  oddLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
  },
  oddValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  eventsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  eventChip: {
    backgroundColor: Colors.cardElevated,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  eventChipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
  },
  possessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  possessionLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    width: 28,
    textAlign: 'center',
  },
  possessionBarContainer: {
    flex: 1,
    flexDirection: 'row',
    height: 4,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  possessionHome: {
    backgroundColor: Colors.accent,
  },
  possessionAway: {
    backgroundColor: Colors.border,
  },
})
