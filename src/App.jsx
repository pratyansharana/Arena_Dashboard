import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Pause, Play, RotateCcw, Zap } from 'lucide-react'
import { CheckpointMap } from './components/CheckpointMap'
import { Leaderboard } from './components/Leaderboard'
import { SimControls } from './components/SimControls'
import { useArenaData } from './hooks/useArenaData'
import './App.css'

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function App() {
  const arena = useArenaData()
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [simOpen, setSimOpen] = useState(false)
  const previousFeedId = useRef(arena.feed[0]?.id)

  useEffect(() => {
    if (!running) return undefined
    const interval = window.setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => window.clearInterval(interval)
  }, [running])

  useEffect(() => {
    if (!soundEnabled || !arena.feed.length) return
    const newest = arena.feed[0]
    if (previousFeedId.current !== newest.id && (newest.type === 'CHECKPOINT' || newest.type === 'SABOTAGE')) {
      const context = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.frequency.value = newest.type === 'SABOTAGE' ? 110 : 660
      oscillator.type = newest.type === 'SABOTAGE' ? 'sawtooth' : 'sine'
      gain.gain.setValueAtTime(0.05, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.28)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start()
      oscillator.stop(context.currentTime + 0.28)
    }
    previousFeedId.current = arena.feed[0]?.id
  }, [arena.feed, soundEnabled])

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
              <button type="button" onClick={() => setRunning(true)} aria-label="Start timer"><Play size={14} fill="currentColor" /></button>
              <button type="button" onClick={() => setRunning(false)} aria-label="Pause timer"><Pause size={14} fill="currentColor" /></button>
              <button type="button" onClick={() => { setRunning(false); setElapsed(0) }} aria-label="Reset timer"><RotateCcw size={14} /></button>
            </div>
          </div>
          <p><b>10 CHECKPOINTS</b><i />{arena.teams.length} TEAMS ACTIVE</p>
        </div>

        <div className="top-actions">
          <div className={`connection-pill ${arena.connectionStatus}`}><i /><strong>{arena.connectionStatus === 'live' ? 'RTDB LIVE SYNCED' : statusLabel.toUpperCase()}</strong></div>
          <label className="mock-pill">
            <input type="checkbox" checked={arena.simMode} onChange={(event) => arena.setSimMode(event.target.checked)} />
            <span />
            MOCK SIMULATION
          </label>
          <button className={`audio-pill ${soundEnabled ? 'on' : ''}`} type="button" onClick={() => setSoundEnabled((value) => !value)} aria-label="Toggle sound">
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{soundEnabled ? 'AUDIO' : 'MUTE'}</span>
          </button>
          <button className="open-sim-button" type="button" onClick={() => setSimOpen((value) => !value)}><Zap size={13} fill="currentColor" /> CONTROL</button>
        </div>
      </header>

      <div className="dashboard-grid">
        <CheckpointMap teams={arena.teams} />
        <div className="right-arena-column">
          <Leaderboard teams={arena.teams} />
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
    </main>
  )
}

export default App
