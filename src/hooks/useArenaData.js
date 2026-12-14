import { useEffect, useMemo, useState } from 'react'
import { getApps, initializeApp } from 'firebase/app'
import { getDatabase, onValue, ref } from 'firebase/database'
import { mockFeed, mockTeams } from '../data/mockTeams'

export function useArenaData() {
  const configured = [
    import.meta.env.VITE_FIREBASE_API_KEY,
    import.meta.env.VITE_FIREBASE_DATABASE_URL,
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
  ].every(Boolean)
  const [simMode, setSimMode] = useState(!configured)
  const [teams, setTeams] = useState(mockTeams)
  const [feed, setFeed] = useState(mockFeed)
  const [connectionStatus, setConnectionStatus] = useState(configured ? 'connecting' : 'simulation')

  useEffect(() => {
    if (simMode || !configured) {
      return undefined
    }

    const app = getApps()[0] ?? initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    })
    const database = getDatabase(app)
    const unsubTeams = onValue(ref(database, '/teams'), (snapshot) => {
      setTeams(snapshot.val() ?? {})
      setConnectionStatus('live')
    }, () => setConnectionStatus('error'))
    const unsubFeed = onValue(ref(database, '/feed'), (snapshot) => {
      setFeed(snapshot.val() ?? {})
    }, () => setConnectionStatus('error'))

    return () => {
      unsubTeams()
      unsubFeed()
    }
  }, [configured, simMode])

  const teamEntries = useMemo(() => Object.entries(teams).map(([id, team]) => ({ id, ...team })), [teams])
  const feedEntries = useMemo(
    () => Object.entries(feed).map(([id, event]) => ({ id, ...event })).sort((a, b) => b.timestamp - a.timestamp),
    [feed],
  )

  const updateTeam = (teamId, updater) => {
    setTeams((current) => ({ ...current, [teamId]: updater(current[teamId]) }))
  }

  const appendFeed = (event) => {
    setFeed((current) => ({ ...current, [`sim-${Date.now()}-${Math.random().toString(16).slice(2)}`]: event }))
  }

  const advanceTeam = (teamId) => {
    const team = teams[teamId]
    if (!team || team.checkpoint >= 10) return
    const nextCheckpoint = team.checkpoint + 1
    const timestamp = Date.now()
    updateTeam(teamId, (current) => ({
      ...current,
      checkpoint: nextCheckpoint,
      score: current.score + 100,
      coins: current.coins + 50,
      lastPush: timestamp,
    }))
    appendFeed({ teamName: team.name, message: `Cleared CP-${String(nextCheckpoint).padStart(2, '0')} (+100 PTS, +50 Coins)`, type: 'CHECKPOINT', timestamp })
  }

  const setSabotage = (teamId, sabotage) => {
    const team = teams[teamId]
    if (!team) return
    updateTeam(teamId, (current) => ({ ...current, sabotage }))
    appendFeed({ teamName: team.name, message: sabotage ? `Received ${sabotage} debuff` : 'Sabotage debuff cleared', type: 'SABOTAGE', timestamp: Date.now() })
  }

  const toggleShield = (teamId) => {
    const team = teams[teamId]
    if (!team) return
    const active = !team.shieldActive
    updateTeam(teamId, (current) => ({ ...current, shieldActive: active }))
    appendFeed({ teamName: team.name, message: active ? 'Shield activated - damage blocked' : 'Shield deactivated', type: 'SHIELD', timestamp: Date.now() })
  }

  const resetTeams = () => {
    setTeams((current) => Object.fromEntries(Object.entries(current).map(([id, team]) => [
      id,
      { ...team, checkpoint: 0, score: 0, coins: 0, sabotage: null, shieldActive: false, lastPush: 0 },
    ])))
    appendFeed({ teamName: 'Arena System', message: 'All teams reset to the Starting Dock', type: 'SYSTEM', timestamp: Date.now() })
  }

  return {
    teams: teamEntries,
    feed: feedEntries,
    simMode,
    setSimMode,
    configured,
    connectionStatus: simMode ? 'simulation' : connectionStatus,
    advanceTeam,
    setSabotage,
    toggleShield,
    resetTeams,
  }
}
