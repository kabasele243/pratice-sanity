import React from 'react'
import {TouchableOpacity, Text, StyleSheet} from 'react-native'
import {Colors, FontSize, Radius, Spacing} from '../theme'

interface OddsButtonProps {
  label: string
  odds: number
  selected?: boolean
  onPress: () => void
  disabled?: boolean
}

export function OddsButton({label, odds, selected, onPress, disabled}: OddsButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.btn, selected && styles.selected, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.label, selected && styles.selectedText]}>{label}</Text>
      <Text style={[styles.odds, selected && styles.selectedText]}>{odds != null ? odds.toFixed(2) : '—'}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    backgroundColor: Colors.cardElevated,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 70,
  },
  selected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginBottom: 2,
  },
  odds: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  selectedText: {
    color: '#000',
  },
})
