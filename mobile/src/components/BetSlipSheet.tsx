import React, {useState} from 'react'
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import {useBetSlipStore} from '../stores/betSlipStore'
import {useBetsStore} from '../stores/betsStore'
import {useWalletStore} from '../stores/walletStore'
import {Colors, FontSize, Radius, Spacing} from '../theme'

export function BetSlipSheet() {
  const {selections, isOpen, removeSelection, closeSlip} = useBetSlipStore()
  const {placeBet, placing} = useBetsStore()
  const {balance} = useWalletStore()
  const [stake, setStake] = useState('10')

  const stakeNum = parseFloat(stake) || 0
  const totalOdds = selections.reduce((acc, s) => acc * s.odds, 1)
  const totalStake = stakeNum * selections.length
  const potentialWin = parseFloat((stakeNum * totalOdds).toFixed(2))

  const handleConfirm = async () => {
    if (stakeNum <= 0) return Alert.alert('Invalid stake', 'Enter a valid stake amount')
    if (totalStake > balance) return Alert.alert('Insufficient funds', 'Top up your wallet')

    try {
      await placeBet(selections, stakeNum)
      Alert.alert('Bet placed!', `Potential win: $${potentialWin}`)
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to place bet')
    }
  }

  return (
    <Modal visible={isOpen} animationType="slide" transparent onRequestClose={closeSlip}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Bet Slip ({selections.length})</Text>
            <TouchableOpacity onPress={closeSlip}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {selections.map((sel) => (
              <View key={`${sel.matchId}-${sel.marketName}`} style={styles.selectionItem}>
                <View style={styles.selectionInfo}>
                  <Text style={styles.selectionMatch}>{sel.matchLabel}</Text>
                  <Text style={styles.selectionOutcome}>
                    {sel.marketName} · {sel.outcomeLabel}
                  </Text>
                </View>
                <View style={styles.selectionRight}>
                  <Text style={styles.selectionOdds}>{sel.odds.toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => removeSelection(sel.matchId, sel.marketName)}>
                    <Text style={styles.remove}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.stakeRow}>
              <Text style={styles.stakeLabel}>Stake per bet ($)</Text>
              <TextInput
                style={styles.stakeInput}
                value={stake}
                onChangeText={setStake}
                keyboardType="numeric"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total stake</Text>
              <Text style={styles.summaryValue}>${totalStake.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Potential win</Text>
              <Text style={[styles.summaryValue, {color: Colors.accent}]}>${potentialWin}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Wallet balance</Text>
              <Text style={styles.summaryValue}>${balance.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.confirmBtn, placing && styles.confirmDisabled]}
              onPress={handleConfirm}
              disabled={placing || selections.length === 0}
            >
              <Text style={styles.confirmText}>
                {placing ? 'Placing...' : `Confirm Bet${selections.length > 1 ? 's' : ''}`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Colors.overlay,
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    maxHeight: '85%',
    paddingBottom: 34,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  close: {
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
  },
  list: {
    maxHeight: 280,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  selectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  selectionInfo: {flex: 1, marginRight: Spacing.sm},
  selectionMatch: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  selectionOutcome: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  selectionRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  selectionOdds: {
    color: Colors.accent,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  remove: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  footer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  stakeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stakeLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  stakeInput: {
    backgroundColor: Colors.cardElevated,
    color: Colors.textPrimary,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    fontSize: FontSize.md,
    width: 100,
    textAlign: 'right',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  summaryValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  confirmBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  confirmDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    color: '#000',
    fontSize: FontSize.md,
    fontWeight: '700',
  },
})
