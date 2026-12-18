import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Pause, Play, RotateCcw, Zap, Music2 } from 'lucide-react'
import { CheckpointMap } from './components/CheckpointMap'
import { Leaderboard } from './components/Leaderboard'
import { SimControls } from './components/SimControls'
import { TeamDetailViewer } from './components/TeamDetailViewer'
import { useArenaData } from './hooks/useArenaData'
import './App.css'

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const CHECKPOINT_ANNOUNCEMENTS = [
  (team) => `Team ${team.name} punched their ticket to Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} locked in Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} conquered Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} broke through to Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} claimed Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} cleared Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} shipped past Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} hit green on Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} crossed the Checkpoint ${team.checkpoint} threshold.`,
  (team) => `Team ${team.name} leveled up to Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} is officially on the board at Checkpoint ${team.checkpoint}.`,
  (team) => `Checkpoint ${team.checkpoint} falls to Team ${team.name}.`,
  (team) => `Team ${team.name} surges into Checkpoint ${team.checkpoint}.`,
  (team) => `Team ${team.name} leaves Checkpoint ${team.checkpoint - 1} in the rearview—now at ${team.checkpoint}.`,
  (team) => `Team ${team.name} just made Checkpoint ${team.checkpoint} look easy.`,
]

let previousAnnouncementIndex = -1

function getCheckpointAnnouncement(team) {
  let index = Math.floor(Math.random() * CHECKPOINT_ANNOUNCEMENTS.length)
  if (index === previousAnnouncementIndex) {
    index = (index + 1 + Math.floor(Math.random() * (CHECKPOINT_ANNOUNCEMENTS.length - 1))) % CHECKPOINT_ANNOUNCEMENTS.length
  }
  previousAnnouncementIndex = index
  return CHECKPOINT_ANNOUNCEMENTS[index](team)
}

const ANNOUNCEMENT_STINGERS = [
  { notes: [220, 330, 440, 660], wave: 'sawtooth', interval: 0.09 },
  { notes: [261.63, 392, 523.25, 783.99], wave: 'square', interval: 0.075 },
  { notes: [196, 293.66, 392, 587.33], wave: 'triangle', interval: 0.105 },
  { notes: [329.63, 493.88, 659.25, 987.77], wave: 'sawtooth', interval: 0.07 },
  { notes: [246.94, 369.99, 493.88, 739.99], wave: 'square', interval: 0.08 },
]

let previousStingerIndex = -1

function playArcadeStinger() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  const context = new AudioContextClass()
  const now = context.currentTime
  let stingerIndex = Math.floor(Math.random() * ANNOUNCEMENT_STINGERS.length)
  if (stingerIndex === previousStingerIndex) {
    stingerIndex = (stingerIndex + 1 + Math.floor(Math.random() * (ANNOUNCEMENT_STINGERS.length - 1))) % ANNOUNCEMENT_STINGERS.length
  }
  previousStingerIndex = stingerIndex
  const stinger = ANNOUNCEMENT_STINGERS[stingerIndex]

  stinger.notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const start = now + (index * stinger.interval)
    oscillator.type = index === 0 ? stinger.wave : 'square'
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.23)
  })

  context.resume()
  window.setTimeout(() => context.close(), 950)
}

function getAnnouncerVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? []
  const englishVoices = voices.filter((voice) => voice.lang?.toLowerCase().startsWith('en'))

  return englishVoices.find((voice) => {
    const name = voice.name.toLowerCase()
    return name.includes('natural') || name.includes('neural')
  }) ?? englishVoices.find((voice) => {
    const name = voice.name.toLowerCase()
    return name.includes('google') || name.includes('microsoft')
  }) ?? englishVoices.find((voice) => {
    const name = voice.name.toLowerCase()
    return name.includes('male') || name.includes('daniel') || name.includes('david')
  }) ?? englishVoices[0]
}

function announceCheckpoint(team, timeoutRef) {
  playArcadeStinger()

  if (!window.speechSynthesis) return
  const utterance = new SpeechSynthesisUtterance(getCheckpointAnnouncement(team))
  const voice = getAnnouncerVoice()
  if (voice) utterance.voice = voice
  utterance.rate = 0.88
  utterance.pitch = 0.2
  utterance.volume = 1
  window.speechSynthesis.resume()
  window.speechSynthesis.cancel()
  timeoutRef.current = window.setTimeout(() => window.speechSynthesis.speak(utterance), 430)
}

function warmAnnouncerVoice() {
  if (!window.speechSynthesis) return
  window.speechSynthesis.getVoices()
}

function App() {
  const arena = useArenaData()
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [bgmPlaying, setBgmPlaying] = useState(false)
  const [bgmError, setBgmError] = useState('')
  const [simOpen, setSimOpen] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState(null)
  const previousFeedId = useRef(arena.feed[0]?.id)
  const previousCheckpoints = useRef({})
  const announcedCheckpoints = useRef(new Set())
  const announcementTimeout = useRef(null)
  const bgmAudio = useRef(null)
  const selectedTeam = useMemo(
    () => arena.teams.find((team) => team.id === selectedTeamId),
    [arena.teams, selectedTeamId],
  )

  useEffect(() => {
    if (!running) return undefined
    const interval = window.setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => window.clearInterval(interval)
  }, [running])

  useEffect(() => {
    if (!soundEnabled || !arena.feed.length) return
    const newest = arena.feed[0]
    if (previousFeedId.current !== newest.id && newest.type === 'SABOTAGE') {
      const context = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.frequency.value = 110
      oscillator.type = 'sawtooth'
      gain.gain.setValueAtTime(0.05, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.28)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.28)
    }
    previousFeedId.current = arena.feed[0]?.id
  }, [arena.feed, soundEnabled])

  useEffect(() => {
    if (!soundEnabled) {
      previousCheckpoints.current = Object.fromEntries(
        arena.teams.map((team) => [team.id, team.checkpoint]),
      )
      return
    }

    const advancedTeams = arena.teams.filter((team) => {
      const previous = previousCheckpoints.current[team.id]
      if (previous === undefined) return false
      if (team.checkpoint < previous) {
        announcedCheckpoints.current.clear()
        return false
      }
      const announcementKey = `${team.id}:${team.checkpoint}`
      if (team.checkpoint <= previous || announcedCheckpoints.current.has(announcementKey)) {
        return false
      }
      announcedCheckpoints.current.add(announcementKey)
      return true
    })

    previousCheckpoints.current = Object.fromEntries(
      arena.teams.map((team) => [team.id, team.checkpoint]),
    )
    advancedTeams.forEach((team) => announceCheckpoint(team, announcementTimeout))
  }, [arena.teams, soundEnabled])

  useEffect(() => {
    const timeoutRef = announcementTimeout
    warmAnnouncerVoice()
    window.speechSynthesis?.addEventListener('voiceschanged', warmAnnouncerVoice)
    return () => {
      window.speechSynthesis?.cancel()
      window.speechSynthesis?.removeEventListener('voiceschanged', warmAnnouncerVoice)
      window.clearTimeout(timeoutRef.current)
    }
  }, [])

  useEffect(() => () => {
    bgmAudio.current?.pause()
    bgmAudio.current = null
  }, [])

  const toggleBgm = async () => {
    setBgmError('')
    if (!bgmAudio.current) {
      bgmAudio.current = new Audio('/vidssave.com%20GTA%206%20-%20Official%20Main%20Theme%20Music%20(Full%20Version)%2048KBPS.mp3')
      bgmAudio.current.loop = true
      bgmAudio.current.volume = 0.35
    }

    try {
      if (bgmPlaying) {
        bgmAudio.current.pause()
        setBgmPlaying(false)
      } else {
        await bgmAudio.current.play()
        setBgmPlaying(true)
      }
    } catch {
      setBgmPlaying(false)
      setBgmError('BGM could not be played.')
    }
  }

  const statusLabel = arena.connectionStatus === 'live'
    ? 'Firebase Live'
    : arena.connectionStatus === 'simulation'
      ? 'Mock Simulation'
      : arena.connectionStatus === 'error'
        ? 'Connection Error'
        : 'Connecting'

  return (
    <main className="arena-shell">
      <header className="topbar">
        <motion.div className="brand-block" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="gdg-mark" aria-label="GDG"><span>&lt;/&gt;</span></div>
          <div className="brand-copy">
            <p><span className="live-label">LIVE ARENA</span> GDG ON CAMPUS</p>
            <strong>LNCTS</strong>
            <div className="event-subtitle">THE CODE HEIST // BOUNTY RUN</div>
          </div>
        </motion.div>

        <div className="race-clock">
          <span className="clock-caption">RACE CLOCK</span>
          <div className="timer">
            <strong>{formatTime(elapsed)}</strong>
            <div className="timer-actions">
              <button
                type="button"
                className={running ? 'is-running' : ''}
                onClick={() => setRunning((value) => !value)}
                aria-label={running ? 'Pause timer' : 'Start timer'}
                aria-pressed={running}
                title={running ? 'Pause timer' : 'Start timer'}
              >
                {running ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false)
                  setElapsed(0)
                }}
                disabled={elapsed === 0}
                aria-label="Reset timer"
                title="Reset timer"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
          <p><b>{arena.totalCheckpoints} CHECKPOINTS</b><i />{arena.teams.length} TEAMS ACTIVE</p>
        </div>

        <div className="top-actions">
          <div className={`connection-pill ${arena.connectionStatus}`}><i /><strong>{arena.connectionStatus === 'live' ? 'RTDB LIVE SYNCED' : statusLabel.toUpperCase()}</strong></div>
          <button
            className={`bgm-pill ${bgmPlaying ? 'on' : ''}`}
            type="button"
            onClick={toggleBgm}
            aria-label={bgmPlaying ? 'Pause background music' : 'Play background music'}
            title={bgmError || 'Play background music'}
          >
            <Music2 size={14} />
            <span>{bgmPlaying ? 'BGM ON' : 'PLAY BGM'}</span>
          </button>
          <button className={`audio-pill ${soundEnabled ? 'on' : ''}`} type="button" onClick={() => setSoundEnabled((value) => !value)} aria-label="Toggle sound">
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundEnabled ? 'AUDIO' : 'MUTE'}</span>
          </button>
          <button className="open-sim-button" type="button" onClick={() => setSimOpen((value) => !value)}><Zap size={13} fill="currentColor" /> CONTROL</button>
        </div>
      </header>

      <div className="dashboard-grid">
        <CheckpointMap teams={arena.teams} onSelectTeam={setSelectedTeamId} />
        <div className="right-arena-column">
          <Leaderboard teams={arena.teams} onSelectTeam={setSelectedTeamId} />
        </div>
      </div>

      <SimControls
        teams={arena.teams}
        advanceTeam={arena.advanceTeam}
        setSabotage={arena.setSabotage}
        toggleShield={arena.toggleShield}
        resetTeams={arena.resetTeams}
        simMode={arena.simMode}
        setSimMode={arena.setSimMode}
        configured={arena.configured}
        open={simOpen}
        setOpen={setSimOpen}
      />
      {selectedTeam && (
        <TeamDetailViewer
          key={selectedTeam.id}
          team={{ ...selectedTeam, totalCheckpoints: arena.totalCheckpoints }}
          onClose={() => setSelectedTeamId(null)}
          spendCoins={arena.spendCoins}
          simMode={arena.simMode}
        />
      )}
    </main>
  )
}

export default App
