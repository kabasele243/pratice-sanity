import React, {useEffect, useState} from 'react'
import {View, Text, ScrollView, TouchableOpacity, StyleSheet} from 'react-native'
import {useRouter} from 'expo-router'
import {MatchCard} from './MatchCard'
import {useWalletStore} from '../stores/walletStore'
import {getSports, Match, Sport, SDUIComponentType, ComponentObject} from '../services/api'
import {Colors, FontSize, Radius, Spacing} from '../theme'

// ── Renderer adapter prop type ────────────────────────────────────────────────

export interface RendererProps {
  component: ComponentObject
}

// ── BalanceBannerRenderer ─────────────────────────────────────────────────────

function BalanceBannerRenderer({component}: RendererProps) {
  const balance = useWalletStore((s) => s.balance)
  const {styles: tokenStyles} = component

  return (
    <View
      style={[
        bannerStyles.banner,
        tokenStyles.backgroundColor ? {backgroundColor: tokenStyles.backgroundColor} : undefined,
        tokenStyles.borderRadius ? {borderRadius: tokenStyles.borderRadius} : undefined,
        tokenStyles.marginBottom ? {marginBottom: tokenStyles.marginBottom} : undefined,
      ]}
    >
      <Text style={bannerStyles.label}>Available Balance</Text>
      <Text style={bannerStyles.balance}>${balance.toFixed(2)}</Text>
    </View>
  )
}

const bannerStyles = StyleSheet.create({
  banner: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {color: Colors.textSecondary, fontSize: FontSize.sm},
  balance: {color: Colors.accent, fontSize: FontSize.xxl, fontWeight: '800', marginTop: 4},
})

// ── SectionHeaderRenderer ─────────────────────────────────────────────────────

function SectionHeaderRenderer({component}: RendererProps) {
  const title = (component.data as {title?: string}).title ?? ''
  const {styles: tokenStyles} = component

  return (
    <View style={tokenStyles.marginBottom ? {marginBottom: tokenStyles.marginBottom} : undefined}>
      <Text
        style={[
          sectionStyles.title,
          tokenStyles.backgroundColor ? {color: tokenStyles.backgroundColor} : undefined,
        ]}
      >
        {title}
      </Text>
    </View>
  )
}

const sectionStyles = StyleSheet.create({
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
})

// ── MatchCardRenderer ─────────────────────────────────────────────────────────

function MatchCardRenderer({component}: RendererProps) {
  const data = component.data as {filter?: string; matches?: Match[]}
  const matches = data.matches ?? []

  if (matches.length === 0) return null

  return (
    <View style={matchCardStyles.container}>
      {matches.map((m) => (
        <MatchCard key={m._id} match={m} />
      ))}
    </View>
  )
}

const matchCardStyles = StyleSheet.create({
  container: {marginBottom: Spacing.sm},
})

// ── SportFilterRenderer ───────────────────────────────────────────────────────

function SportFilterRenderer({component}: RendererProps) {
  const router = useRouter()
  const [sports, setSports] = useState<Sport[]>([])
  const [selectedSport, setSelectedSport] = useState<string | null>(null)

  useEffect(() => {
    getSports()
      .then(setSports)
      .catch(() => {})
  }, [])

  if (sports.length === 0) return null

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={filterStyles.row}
      contentContainerStyle={filterStyles.content}
    >
      <FilterChip label="All" active={selectedSport === null} onPress={() => setSelectedSport(null)} />
      {sports.map((s) => (
        <FilterChip
          key={s._id}
          label={`${s.icon ?? ''} ${s.name}`}
          active={selectedSport === s.slug}
          onPress={() => setSelectedSport(s.slug)}
        />
      ))}
    </ScrollView>
  )
}

function FilterChip({label, active, onPress}: {label: string; active: boolean; onPress: () => void}) {
  return (
    <TouchableOpacity
      style={[filterStyles.chip, active && filterStyles.chipActive]}
      onPress={onPress}
    >
      <Text style={[filterStyles.chipText, active && filterStyles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

const filterStyles = StyleSheet.create({
  row: {maxHeight: 48, marginBottom: Spacing.md},
  content: {paddingVertical: Spacing.xs, gap: Spacing.xs},
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.xs,
  },
  chipActive: {backgroundColor: Colors.accent, borderColor: Colors.accent},
  chipText: {color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: '500'},
  chipTextActive: {color: '#000', fontWeight: '700'},
})

// ── Registry ──────────────────────────────────────────────────────────────────

export const componentRegistry: Record<SDUIComponentType, React.ComponentType<RendererProps>> = {
  BALANCE_BANNER: BalanceBannerRenderer,
  SECTION_HEADER: SectionHeaderRenderer,
  MATCH_CARD: MatchCardRenderer,
  SPORT_FILTER: SportFilterRenderer,
}
