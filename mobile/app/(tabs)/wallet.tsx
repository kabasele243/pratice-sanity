import React, {useEffect, useState} from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'
import {useWalletStore} from '../../src/stores/walletStore'
import {Transaction} from '../../src/services/api'
import {Colors, FontSize, Radius, Spacing} from '../../src/theme'

export default function WalletScreen() {
  const {balance, transactions, loading, fetchWallet, deposit} = useWalletStore()
  const [amount, setAmount] = useState('')
  const [depositing, setDepositing] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchWallet()
  }, [])

  const handleDeposit = async () => {
    const num = parseFloat(amount)
    if (!num || num <= 0) return Alert.alert('Invalid amount', 'Enter a valid deposit amount')

    setDepositing(true)
    try {
      await deposit(num)
      setAmount('')
      Alert.alert('Success', `$${num} deposited to your wallet!`)
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setDepositing(false)
    }
  }

  if (loading && transactions.length === 0) {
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
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => { setRefreshing(true); await fetchWallet(); setRefreshing(false) }}
          tintColor={Colors.accent}
        />
      }
    >
      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
        <Text style={styles.balanceSub}>Available for betting</Text>
      </View>

      {/* Quick deposit amounts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Add Funds</Text>
        <View style={styles.quickAmounts}>
          {[10, 25, 50, 100].map((amt) => (
            <TouchableOpacity
              key={amt}
              style={styles.quickAmountBtn}
              onPress={() => setAmount(String(amt))}
            >
              <Text style={styles.quickAmountText}>${amt}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.depositRow}>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="Custom amount"
            placeholderTextColor={Colors.textMuted}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={[styles.depositBtn, depositing && styles.depositDisabled]}
            onPress={handleDeposit}
            disabled={depositing}
          >
            <Text style={styles.depositBtnText}>{depositing ? '...' : 'Deposit'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transaction History</Text>
        {transactions.length === 0 ? (
          <Text style={styles.empty}>No transactions yet</Text>
        ) : (
          transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
        )}
      </View>
    </ScrollView>
  )
}

function TransactionRow({tx}: {tx: Transaction}) {
  const isPositive = tx.amount > 0
  const icon = tx.type === 'deposit' ? '⬆️' : tx.type === 'win' ? '🏆' : '🎫'

  return (
    <View style={styles.txRow}>
      <Text style={styles.txIcon}>{icon}</Text>
      <View style={styles.txInfo}>
        <Text style={styles.txDesc}>{tx.description}</Text>
        <Text style={styles.txDate}>
          {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
        </Text>
      </View>
      <Text style={[styles.txAmount, {color: isPositive ? Colors.accent : Colors.live}]}>
        {isPositive ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  content: {padding: Spacing.md, paddingBottom: 100},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background},
  balanceCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  balanceLabel: {color: Colors.textSecondary, fontSize: FontSize.sm},
  balanceAmount: {
    color: Colors.accent,
    fontSize: 42,
    fontWeight: '800',
    marginVertical: Spacing.xs,
  },
  balanceSub: {color: Colors.textMuted, fontSize: FontSize.sm},
  section: {marginBottom: Spacing.lg},
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  quickAmountBtn: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickAmountText: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  depositRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    backgroundColor: Colors.card,
    color: Colors.textPrimary,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    fontSize: FontSize.md,
  },
  depositBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    justifyContent: 'center',
  },
  depositDisabled: {opacity: 0.5},
  depositBtnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: FontSize.md,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  txIcon: {fontSize: 20},
  txInfo: {flex: 1},
  txDesc: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  txDate: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  txAmount: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  empty: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
})
