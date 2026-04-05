import React, {useEffect, useState, useCallback} from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import {useLocalSearchParams, useNavigation} from 'expo-router'
import {getMatch, Match, Market} from '../../src/services/api'
import {OddsButton} from '../../src/components/OddsButton'
import {LiveBadge} from '../../src/components/LiveBadge'
import {useBetSlipStore} from '../../src/stores/betSlipStore'
import {Colors, FontSize, Radius, Spacing} from '../../src/theme'

export default function MatchDetailScreen() {
  const {id} = useLocalSearchParams<{id: string}>()
  const navigation = useNavigation()
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const {addSelection, hasSelection} = useBetSlipStore()

  const load = useCallback(async () => {
    try {
      const data = await getMatch(id)
      setMatch(data)
      navigation.setOptions({
        title: `${data.homeTeam.name} vs ${data.awayTeam.name}`,
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [id])

  useEffect(() => {
    load()
    if (match?.status === 'live') {
      const interval = setInterval(load, 30_000)
      return () => clearInterval(interval)
    }
  }, [load])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    )
  }
  if (!match) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Match not found</Text>
      </View>
    )
  }

  const handleOddsPress = (market: Market, outcomeLabel: string, odds: number) => {
    if (match.status !== 'upcoming') return
    addSelection({
      matchId: match._id,
      matchLabel: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      marketName: market.name,
      outcomeLabel,
      odds,
    })
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load() }} tintColor={Colors.accent} />
      }
    >
      {/* Score Board */}
      <View style={styles.scoreBoard}>
        <View style={styles.statusRow}>
          <Text style={styles.leagueName}>{match.league.name} · {match.sport.icon} {match.sport.name}</Text>
          {match.status === 'live' && <LiveBadge minute={match.minute} />}
          {match.status === 'finished' && <Text style={styles.ftBadge}>FT</Text>}
        </View>

        <View style={styles.teamsRow}>
          <View style={styles.team}>
            <Text style={styles.teamName}>{match.homeTeam.name}</Text>
            <Text style={styles.teamShort}>{match.homeTeam.shortName}</Text>
          </View>

          <View style={styles.scoreCenter}>
            {match.status === 'upcoming' ? (
              <Text style={styles.kickoff}>
                {new Date(match.startTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
              </Text>
            ) : (
              <Text style={styles.scoreText}>
                {match.homeScore} — {match.awayScore}
              </Text>
            )}
          </View>

          <View style={[styles.team, {alignItems: 'flex-end'}]}>
            <Text style={styles.teamName}>{match.awayTeam.name}</Text>
            <Text style={styles.teamShort}>{match.awayTeam.shortName}</Text>
          </View>
        </View>
      </View>

      {/* Markets */}
      {match.status === 'upcoming' ? (
        <View style={styles.marketsSection}>
          <Text style={styles.marketsTitle}>Betting Markets</Text>
          {match.markets?.map((market) => (
            <View key={market._key} style={styles.marketCard}>
              <Text style={styles.marketName}>{market.name}</Text>
              <View style={styles.outcomesRow}>
                {market.outcomes.map((outcome) => (
                  <OddsButton
                    key={outcome._key}
                    label={outcome.label}
                    odds={outcome.odds}
                    selected={hasSelection(match._id, market.name, outcome.label)}
                    onPress={() => handleOddsPress(market, outcome.label, outcome.odds)}
                  />
                ))}
              </View>
            </View>
          ))}
          {(!match.markets || match.markets.length === 0) && (
            <Text style={styles.noMarkets}>No markets available yet</Text>
          )}
        </View>
      ) : (
        <View style={styles.center}>
          <Text style={styles.noMarkets}>
            {match.status === 'live'
              ? 'In-play betting coming soon'
              : 'Match finished — betting closed'}
          </Text>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  content: {padding: Spacing.md, paddingBottom: 120},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl},
  errorText: {color: Colors.textSecondary, fontSize: FontSize.md},
  scoreBoard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  leagueName: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    flex: 1,
  },
  ftBadge: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  team: {flex: 1},
  teamName: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  teamShort: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  scoreCenter: {alignItems: 'center'},
  scoreText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: '800',
  },
  kickoff: {
    color: Colors.accent,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  marketsSection: {},
  marketsTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  marketCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  marketName: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  outcomesRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  noMarkets: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
})
