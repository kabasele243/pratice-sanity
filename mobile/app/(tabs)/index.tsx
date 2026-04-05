import React, {useEffect, useState, useCallback} from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import {getMatches, Match} from '../../src/services/api'
import {MatchCard} from '../../src/components/MatchCard'
import {useWalletStore} from '../../src/stores/walletStore'
import {Colors, FontSize, Spacing} from '../../src/theme'

export default function HomeScreen() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const balance = useWalletStore((s) => s.balance)

  const load = useCallback(async () => {
    try {
      const data = await getMatches()
      setMatches(data)
    } catch {
      // handle silently
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [load])

  const featured = matches.filter((m) => m.isFeatured)
  const live = matches.filter((m) => m.status === 'live')
  const upcoming = matches.filter((m) => m.status === 'upcoming' && !m.isFeatured)

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load() }} tintColor={Colors.accent} />}
    >
      {/* Balance Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerLabel}>Available Balance</Text>
        <Text style={styles.bannerBalance}>${balance.toFixed(2)}</Text>
      </View>

      {live.length > 0 && (
        <Section title="🔴 Live Now">
          {live.map((m) => <MatchCard key={m._id} match={m} />)}
        </Section>
      )}

      {featured.length > 0 && (
        <Section title="⭐ Featured">
          {featured.map((m) => <MatchCard key={m._id} match={m} />)}
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="🕐 Upcoming">
          {upcoming.map((m) => <MatchCard key={m._id} match={m} />)}
        </Section>
      )}

      {matches.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No matches available</Text>
          <Text style={styles.emptySubtext}>Add matches in Sanity Studio</Text>
        </View>
      )}
    </ScrollView>
  )
}

function Section({title, children}: {title: string; children: React.ReactNode}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  content: {padding: Spacing.md, paddingBottom: 120},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background},
  banner: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bannerLabel: {color: Colors.textSecondary, fontSize: FontSize.sm},
  bannerBalance: {
    color: Colors.accent,
    fontSize: FontSize.xxl,
    fontWeight: '800',
    marginTop: 4,
  },
  section: {marginBottom: Spacing.lg},
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  empty: {flex: 1, alignItems: 'center', marginTop: 80},
  emptyText: {color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: '600'},
  emptySubtext: {color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 8},
})
