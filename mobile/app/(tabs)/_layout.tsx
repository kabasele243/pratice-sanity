import {Tabs} from 'expo-router'
import {TouchableOpacity, View, Text, StyleSheet} from 'react-native'
import {useBetSlipStore} from '../../src/stores/betSlipStore'
import {BetSlipSheet} from '../../src/components/BetSlipSheet'
import {Colors, FontSize, Spacing} from '../../src/theme'

function BetSlipTab() {
  const {selections, openSlip} = useBetSlipStore()
  return (
    <TouchableOpacity style={styles.betSlipTab} onPress={openSlip}>
      <Text style={styles.betSlipIcon}>🎫</Text>
      <Text style={styles.betSlipLabel}>Bet Slip</Text>
      {selections.length > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{selections.length}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

export default function TabLayout() {
  return (
    <>
      <Tabs
        screenOptions={{
          tabBarStyle: {
            backgroundColor: Colors.tabBar,
            borderTopColor: Colors.tabBarBorder,
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: Colors.accent,
          tabBarInactiveTintColor: Colors.textSecondary,
          headerStyle: {backgroundColor: Colors.background},
          headerTintColor: Colors.textPrimary,
          headerShadowVisible: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>🏠</Text>,
          }}
        />
        <Tabs.Screen
          name="sports"
          options={{
            title: 'Sports',
            tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>⚽</Text>,
          }}
        />
        <Tabs.Screen
          name="my-bets"
          options={{
            title: 'My Bets',
            tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>📋</Text>,
          }}
        />
        <Tabs.Screen
          name="wallet"
          options={{
            title: 'Wallet',
            tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>💰</Text>,
          }}
        />
      </Tabs>

      {/* Bet slip floats above all tabs */}
      <BetSlipSheet />

      {/* Floating bet slip button when selections exist */}
      <BetSlipFloatingButton />
    </>
  )
}

function BetSlipFloatingButton() {
  const {selections, openSlip} = useBetSlipStore()
  if (selections.length === 0) return null

  return (
    <TouchableOpacity style={styles.fab} onPress={openSlip}>
      <Text style={styles.fabText}>🎫 Bet Slip ({selections.length})</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  betSlipTab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  betSlipIcon: {fontSize: 20},
  betSlipLabel: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 24,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    shadowColor: Colors.accent,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: '#000',
    fontWeight: '700',
    fontSize: FontSize.sm,
  },
})
