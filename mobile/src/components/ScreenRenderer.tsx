import React, {useCallback, useEffect, useState} from 'react'
import {View, ScrollView, ActivityIndicator, RefreshControl, Text, StyleSheet} from 'react-native'
import {getScreen, ScreenPayload} from '../services/api'
import {componentRegistry} from './registry'
import {Colors, Spacing} from '../theme'

interface ScreenRendererProps {
  route: string
}

export function ScreenRenderer({route}: ScreenRendererProps) {
  const [components, setComponents] = useState<ScreenPayload>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await getScreen(route)
      setComponents(data)
      setError(null)
    } catch {
      setError('Failed to load screen')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [route])

  useEffect(() => {
    load()
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [load])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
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
          onRefresh={() => {
            setRefreshing(true)
            load()
          }}
          tintColor={Colors.accent}
        />
      }
    >
      {components.map((component, index) => {
        const Renderer = componentRegistry[component.type]
        if (!Renderer) return null
        return <Renderer key={index} component={component} />
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: Colors.background},
  content: {padding: Spacing.md, paddingBottom: 120},
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {color: Colors.textSecondary, fontSize: 15},
})
