import { useEffect, useMemo, useState } from 'react'
import { getApps, initializeApp } from 'firebase/app'
import { getDatabase, onValue, ref } from 'firebase/database'
import { mockFeed, mockTeams } from '../data/mockTeams'

const DEFAULT_CONFIG = {
  totalCheckpoints: 10,
  arenaStatus: 'LIVE',
  sabotageEnabled: true,
}

function isFirebaseDatabaseUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:'
      && (url.hostname.endsWith('.firebaseio.com')
        || url.hostname.endsWith('.firebasedatabase.app'))
  } catch {
    return false
  }
}

function normalizeTeam(team, id) {
  return {
    ...team,
    name: team.teamName ?? team.name ?? id,
    score: Number(team.score ?? 0),
    sabotage: Object.hasOwn(team, 'sabotageDebuff')
      ? team.sabotageDebuff
      : (team.sabotage ?? null),
    lastPush: team.lastUpdatedAt ?? team.lastPush ?? 0,
  }
}

function normalizeEvent(event) {
  const eventTypes = {
    CHECKPOINT_CLEARED: 'CHECKPOINT',
    SABOTAGE_APPLIED: 'SABOTAGE',
    SABOTAGE_CLEARED: 'SABOTAGE',
    SHIELD_ACTIVATED: 'SHIELD',
    SHIELD_DEACTIVATED: 'SHIELD',
  }

  return {
    ...event,
    teamName: event.teamName ?? event.teamTag,
    type: eventTypes[event.type] ?? event.type,
    timestamp: event.createdAt ?? event.timestamp,
  }
}

export function useArenaData() {
  const databaseUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim()
  const teamsPath = import.meta.env.VITE_FIREBASE_TEAMS_PATH?.trim() || '/teams'
  const detailsPath = import.meta.env.VITE_FIREBASE_DETAILS_PATH?.trim() || '/teams'
  const configured = [
    import.meta.env.VITE_FIREBASE_API_KEY,
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
  ].every(Boolean) && isFirebaseDatabaseUrl(databaseUrl)
  const [simMode, setSimMode] = useState(!configured)
  const [teams, setTeams] = useState(mockTeams)
  const [teamDetails, setTeamDetails] = useState({})
  const [feed, setFeed] = useState(mockFeed)
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [connectionStatus, setConnectionStatus] = useState(configured ? 'connecting' : 'simulation')

  useEffect(() => {
    if (simMode || !configured) {
      return undefined
    }

    const app = getApps()[0] ?? initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      databaseURL: databaseUrl,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    })
    const database = getDatabase(app)
    const unsubTeams = onValue(ref(database, teamsPath), (snapshot) => {
      setTeams(snapshot.val() ?? {})
      setConnectionStatus('live')
    }, () => setConnectionStatus('error'))
    const unsubDetails = onValue(ref(database, detailsPath), (snapshot) => {
      setTeamDetails(snapshot.val() ?? {})
    }, () => setConnectionStatus('error'))
    const unsubEvents = onValue(ref(database, '/events'), (snapshot) => {
      setFeed(snapshot.val() ?? {})
    }, () => setConnectionStatus('error'))
    const unsubConfig = onValue(ref(database, '/config'), (snapshot) => {
      setConfig({ ...DEFAULT_CONFIG, ...(snapshot.val() ?? {}) })
    }, () => setConnectionStatus('error'))

    return () => {
      unsubTeams()
      unsubDetails()
      unsubEvents()
      unsubConfig()
    }
  }, [configured, databaseUrl, detailsPath, simMode, teamsPath])

  const teamEntries = useMemo(
    () => Object.entries(teams).map(([id, progress]) => {
      const details = teamDetails[id] ?? {}
      const merged = { ...details, ...progress }
      return {
        id,
        ...normalizeTeam(merged, id),
        rawDetails: details,
        rawProgress: progress,
      }
    }),
    [teamDetails, teams],
  )
  const feedEntries = useMemo(
    () => Object.entries(feed)
      .map(([id, event]) => ({ id, ...normalizeEvent(event) }))
      .sort((a, b) => (b.timestamp ?? 0) - (a.timestamp ?? 0)),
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
    config,
    totalCheckpoints: Number(config.totalCheckpoints ?? DEFAULT_CONFIG.totalCheckpoints),
    connectionStatus: simMode ? 'simulation' : connectionStatus,
    advanceTeam,
    setSabotage,
    toggleShield,
    resetTeams,
  }
}
