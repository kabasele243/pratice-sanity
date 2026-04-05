import React, {useEffect, useState} from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native'
import {useBetsStore} from '../../src/stores/betsStore'
import {Bet} from '../../src/services/api'
import {Colors, FontSize, Radius, Spacing} from '../../src/theme'

export default function MyBetsScreen() {
  const {bets, loading, fetchBets} = useBetsStore()
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<'all' | 'pending' | 'won' | 'lost'>('all')

  useEffect(() => {
    fetchBets()
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchBets()
    setRefreshing(false)
  }

  const filtered = filter === 'all' ? bets : bets.filter((b) => b.status === filter)

  if (loading && bets.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'pending', 'won', 'lost'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.accent} />
        }
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No bets yet</Text>
            <Text style={styles.emptySubtext}>Place a bet to see it here</Text>
          </View>
        ) : (
          filtered.map((bet) => <BetCard key={bet.id} bet={bet} />)
        )}
      </ScrollView>
    </View>
  )
}

function BetCard({bet}: {bet: Bet}) {
  const statusColor =
    bet.status === 'won' ? Colors.won : bet.status === 'lost' ? Colors.lost : Colors.pending

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardMatch}>{bet.matchLabel}</Text>
        <View style={[styles.statusBadge, {backgroundColor: statusColor + '22', borderColor: statusColor}]}>
          <Text style={[styles.statusText, {color: statusColor}]}>
            {bet.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={styles.cardOutcome}>
        {bet.marketName} · {bet.outcomeLabel}
      </Text>

      <View style={styles.cardFooter}>
        <Detail label="Odds" value={bet.odds.toFixed(2)} />
        <Detail label="Stake" value={`$${bet.stake}`} />
        <Detail
          label={bet.status === 'won' ? 'Won' : 'Potential'}
          value={`$${bet.potentialWin}`}
          highlight={bet.status === 'won'}
        />
      </View>

      <Text style={styles.cardDate}>
        {new Date(bet.placedAt).toLocaleDateString()} {new Date(bet.placedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
      </Text>
    </View>
  )
}

function Detail({label, value, highlight}: {label: string; value: string; highlight?: boolean}) {
  return (
    <View style={{alignItems: 'center'}}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, highlight && {color: Colors.won}]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background},
  filterRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  filterTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.accent,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  filterTextActive: {
    color: Colors.accent,
    fontWeight: '700',
  },
  content: {padding: Spacing.md, paddingBottom: 120},
  empty: {flex: 1, alignItems: 'center', marginTop: 80},
  emptyText: {color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: '600'},
  emptySubtext: {color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 8},
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  cardMatch: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
    flex: 1,
    marginRight: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardOutcome: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginBottom: Spacing.xs,
  },
  detailLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginBottom: 2,
  },
  detailValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  cardDate: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
})
