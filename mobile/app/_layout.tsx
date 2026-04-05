import {Stack} from 'expo-router'
import {StatusBar} from 'expo-status-bar'
import {useEffect} from 'react'
import {useWalletStore} from '../src/stores/walletStore'
import {Colors} from '../src/theme'

export default function RootLayout() {
  const fetchWallet = useWalletStore((s) => s.fetchWallet)

  useEffect(() => {
    fetchWallet()
  }, [])

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {backgroundColor: Colors.background},
          headerTintColor: Colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: {backgroundColor: Colors.background},
        }}
      >
        <Stack.Screen name="(tabs)" options={{headerShown: false}} />
        <Stack.Screen
          name="match/[id]"
          options={{title: 'Match Details', headerBackTitle: 'Back'}}
        />
      </Stack>
    </>
  )
}
