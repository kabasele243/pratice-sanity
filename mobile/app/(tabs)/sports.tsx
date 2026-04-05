import React, {useEffect, useState, useCallback} from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import {getSports, getMatches, Sport, Match} from '../../src/services/api'
import {MatchCard} from '../../src/components/MatchCard'
import {Colors, FontSize, Radius, Spacing} from '../../src/theme'

export default function SportsScreen() {
  const [sports, setSports] = useState<Sport[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [selectedSport, setSelectedSport] = useState<string | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      const [sportsData, matchesData] = await Promise.all([
        getSports(),
        getMatches(selectedSport ? {sport: selectedSport} : undefined),
      ])
      setSports(sportsData)
      setMatches(matchesData)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [selectedSport])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load])

  const filtered =
    selectedStatus === 'all' ? matches : matches.filter((m) => m.status === selectedStatus)

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Sport filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        <Chip
          label="All Sports"
          active={selectedSport === null}
          onPress={() => setSelectedSport(null)}
        />
        {sports.map((s) => (
          <Chip
            key={s._id}
            label={`${s.icon ?? ''} ${s.name}`}
            active={selectedSport === s.slug}
            onPress={() => setSelectedSport(s.slug)}
          />
        ))}
      </ScrollView>

      {/* Status filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        {['all', 'live', 'upcoming', 'finished'].map((status) => (
          <Chip
            key={status}
            label={status.charAt(0).toUpperCase() + status.slice(1)}
            active={selectedStatus === status}
            onPress={() => setSelectedStatus(status)}
            accent={status === 'live'}
          />
        ))}
      </ScrollView>

      {/* Matches */}
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {setRefreshing(true); load()}}
            tintColor={Colors.accent}
          />
        }
      >
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No matches found</Text>
          </View>
        ) : (
          filtered.map((m) => <MatchCard key={m._id} match={m} />)
        )}
      </ScrollView>
    </View>
  )
}

function Chip({
  label,
  active,
  onPress,
  accent,
}: {
  label: string
  active: boolean
  onPress: () => void
  accent?: boolean
}) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && (accent ? styles.chipAccentActive : styles.chipActive)]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background},
  filterRow: {maxHeight: 48},
  filterContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.xs,
  },
  chipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipAccentActive: {
    backgroundColor: Colors.live,
    borderColor: Colors.live,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#000',
    fontWeight: '700',
  },
  content: {padding: Spacing.md, paddingBottom: 120},
  empty: {flex: 1, alignItems: 'center', marginTop: 80},
  emptyText: {color: Colors.textSecondary, fontSize: FontSize.md},
})
