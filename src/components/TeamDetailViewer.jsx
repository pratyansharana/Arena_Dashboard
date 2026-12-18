import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Clock3,
  Coins,
  GitBranch,
  KeyRound,
  Layers3,
  Route,
  Shield,
  ShoppingBag,
  Sparkles,
  TriangleAlert,
  UsersRound,
  X,
} from 'lucide-react'

const VIEWER_STYLES = `
  .tdv-backdrop {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgba(2, 6, 23, 0.8);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    overflow-y: auto;
  }

  .tdv-modal {
    position: relative;
    width: min(960px, 100%);
    max-height: calc(100vh - 40px);
    overflow-y: auto;
    padding: 28px;
    border-radius: 20px;
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(7, 10, 22, 0.98) 100%);
    border: 1px solid rgba(148, 163, 184, 0.18);
    box-shadow:
      0 24px 80px rgba(0, 0, 0, 0.65),
      0 0 0 1px rgba(255, 255, 255, 0.04) inset;
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .tdv-top-glow {
    position: absolute;
    top: 0;
    left: 10%;
    right: 10%;
    height: 2px;
    background: linear-gradient(90deg, transparent, var(--team-accent, #22d3ee), transparent);
    box-shadow: 0 0 24px var(--team-accent, #22d3ee);
    pointer-events: none;
  }

  .tdv-hero {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .tdv-avatar {
    position: relative;
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: rgba(15, 23, 42, 0.9);
    border: 1.5px solid var(--team-accent, #22d3ee);
    display: grid;
    place-items: center;
    font-size: 28px;
    flex-shrink: 0;
    box-shadow: 0 0 26px color-mix(in srgb, var(--team-accent, #22d3ee) 32%, transparent);
  }

  .tdv-avatar-ring {
    position: absolute;
    inset: -4px;
    border-radius: 20px;
    border: 1px dashed color-mix(in srgb, var(--team-accent, #22d3ee) 45%, transparent);
    pointer-events: none;
  }

  .tdv-hero-info {
    flex: 1;
    min-width: 0;
  }

  .tdv-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--team-accent, #22d3ee);
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #22c55e;
    box-shadow: 0 0 10px #22c55e;
  }

  .tdv-title {
    margin: 0;
    font-size: clamp(22px, 3vw, 30px);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tdv-badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .tdv-tag-badge,
  .tdv-meta-pill {
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    letter-spacing: 0.06em;
  }

  .tdv-tag-badge {
    background: color-mix(in srgb, var(--team-accent, #22d3ee) 18%, transparent);
    border: 1px solid var(--team-accent, #22d3ee);
    color: #ffffff;
  }

  .tdv-meta-pill {
    background: rgba(148, 163, 184, 0.1);
    border: 1px solid rgba(148, 163, 184, 0.22);
    color: #cbd5e1;
  }

  .tdv-close {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: rgba(30, 41, 59, 0.7);
    color: #cbd5e1;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: all 0.15s ease;
    flex-shrink: 0;
  }

  .tdv-close:hover {
    background: rgba(255, 30, 138, 0.2);
    border-color: #ff1e8a;
    color: #ffffff;
  }

  .tdv-kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .tdv-kpi-card {
    padding: 16px;
    border-radius: 14px;
    background: rgba(2, 6, 23, 0.65);
    border: 1px solid rgba(148, 163, 184, 0.14);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .tdv-kpi-head {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: #94a3b8;
    font-weight: 500;
  }

  .tdv-kpi-value {
    font-size: 22px;
    font-weight: 800;
    color: #f8fafc;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-kpi-value small {
    font-size: 13px;
    font-weight: 500;
    color: #64748b;
  }

  .tdv-kpi-sub {
    font-size: 11px;
    color: #64748b;
  }

  .tdv-progress-track {
    margin-top: 4px;
    height: 6px;
    border-radius: 999px;
    background: rgba(148, 163, 184, 0.16);
    overflow: hidden;
  }

  .tdv-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--team-accent, #22d3ee), #ffe875);
    transition: width 0.35s ease;
  }

  .tdv-kpi-card.is-coins .tdv-kpi-head,
  .tdv-kpi-card.is-coins .tdv-kpi-value {
    color: #ffe875;
  }

  .tdv-kpi-card.is-shield-on {
    border-color: rgba(34, 197, 94, 0.45);
    background: rgba(34, 197, 94, 0.08);
  }

  .tdv-kpi-card.is-shield-on .tdv-kpi-head,
  .tdv-kpi-card.is-shield-on .tdv-kpi-value {
    color: #4ade80;
  }

  .tdv-kpi-card.is-danger {
    border-color: rgba(255, 30, 138, 0.55);
    background: rgba(255, 30, 138, 0.1);
  }

  .tdv-kpi-card.is-danger .tdv-kpi-head,
  .tdv-kpi-card.is-danger .tdv-kpi-value {
    color: #ff4da6;
  }

  .tdv-card {
    padding: 20px;
    border-radius: 16px;
    background: rgba(2, 6, 23, 0.55);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }

  .tdv-kicker {
    display: block;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--team-accent, #22d3ee);
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-kicker.inline {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .tdv-section-head h3,
  .tdv-spend-head h3 {
    margin: 4px 0 0;
    font-size: 17px;
    font-weight: 700;
    color: #ffffff;
  }

  .tdv-spend {
    background: linear-gradient(135deg, rgba(255, 232, 117, 0.06) 0%, rgba(15, 23, 42, 0.72) 100%);
    border-color: rgba(255, 232, 117, 0.28);
  }

  .tdv-spend-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 16px;
  }

  .tdv-spend-head p {
    margin: 4px 0 0;
    font-size: 13px;
    color: #94a3b8;
  }

  .tdv-balance-box {
    padding: 10px 14px;
    border-radius: 12px;
    background: rgba(2, 6, 23, 0.75);
    border: 1px solid rgba(255, 232, 117, 0.35);
    text-align: right;
    flex-shrink: 0;
  }

  .tdv-balance-box span {
    display: block;
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #94a3b8;
  }

  .tdv-balance-box strong {
    font-size: 20px;
    color: #ffe875;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-balance-box small {
    font-size: 11px;
    color: #fbbf24;
  }

  .tdv-spend-controls {
    display: flex;
    gap: 10px;
  }

  .tdv-coin-input {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 14px;
    height: 44px;
    border-radius: 10px;
    background: rgba(2, 6, 23, 0.85);
    border: 1px solid rgba(148, 163, 184, 0.26);
    color: #ffe875;
  }

  .tdv-coin-input:focus-within {
    border-color: #ffe875;
    box-shadow: 0 0 0 3px rgba(255, 232, 117, 0.15);
  }

  .tdv-coin-input input {
    width: 100%;
    background: transparent;
    border: 0;
    outline: none;
    color: #f8fafc;
    font-size: 14px;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-spend-btn {
    height: 44px;
    padding: 0 22px;
    border-radius: 10px;
    border: 1px solid #ffe875;
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: #020617;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    transition: transform 0.12s ease, filter 0.15s ease;
  }

  .tdv-spend-btn:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }

  .tdv-spend-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .tdv-presets {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    font-size: 12px;
    color: #94a3b8;
  }

  .tdv-preset-btn {
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(15, 23, 42, 0.8);
    color: #e2e8f0;
    font-size: 12px;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .tdv-preset-btn:hover:not(:disabled) {
    border-color: #ffe875;
    color: #ffe875;
  }

  .tdv-preset-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .tdv-spend-msg {
    margin: 10px 0 0;
    font-size: 12px;
    color: #94a3b8;
  }

  .tdv-spend-msg.is-error {
    color: #ff4da6;
  }

  .tdv-spend-msg.is-success {
    color: #4ade80;
  }

  .tdv-spent-banner {
    margin-top: 14px;
    padding: 10px 14px;
    border-radius: 10px;
    background: rgba(255, 30, 138, 0.12);
    border: 1px solid rgba(255, 30, 138, 0.35);
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: #fda4af;
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .tdv-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }

  .tdv-field-grid {
    display: grid;
    gap: 10px;
    margin-top: 14px;
  }

  .tdv-field-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 13px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(148, 163, 184, 0.12);
  }

  .tdv-field-icon {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: color-mix(in srgb, var(--team-accent, #22d3ee) 14%, transparent);
    color: var(--team-accent, #22d3ee);
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .tdv-field-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .tdv-field-label {
    font-size: 11px;
    color: #94a3b8;
  }

  .tdv-field-value {
    font-size: 13px;
    font-weight: 600;
    color: #f8fafc;
    word-break: break-word;
  }

  .tdv-extra-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 10px;
    margin-top: 14px;
  }

  .tdv-extra-item {
    padding: 12px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(148, 163, 184, 0.12);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .tdv-object-list {
    display: grid;
    gap: 4px;
  }

  .tdv-object-row {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    color: #cbd5e1;
  }

  .tdv-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 14px;
    border-top: 1px solid rgba(148, 163, 184, 0.14);
    font-size: 12px;
    color: #94a3b8;
  }

  .tdv-footer-left {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #4ade80;
  }

  .tdv-footer-id {
    padding: 3px 9px;
    border-radius: 6px;
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.2);
    color: #e2e8f0;
    font-size: 12px;
  }

  @media (max-width: 780px) {
    .tdv-modal {
      padding: 18px;
    }
    .tdv-kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .tdv-two-col {
      grid-template-columns: 1fr;
    }
    .tdv-spend-head,
    .tdv-spend-controls {
      flex-direction: column;
    }
    .tdv-balance-box {
      text-align: left;
    }
  }
`

const DETAIL_FIELDS = [
  ['teamId', 'Team ID', KeyRound],
  ['passId', 'Pass ID', KeyRound],
  ['teamTag', 'Team tag', Sparkles],
  ['isSolo', 'Team format', UsersRound],
  ['memberCount', 'Members', UsersRound],
  ['preferredStack', 'Preferred stack', Layers3],
  ['assignedRepo', 'Assigned repository', GitBranch],
]

const PROGRESS_FIELDS = [
  ['checkpoint', 'Checkpoint', Route],
  ['coins', 'Coins', Coins],
  ['shieldActive', 'Shield', Shield],
  ['sabotageDebuff', 'Sabotage', TriangleAlert],
  ['lastUpdatedAt', 'Last update', Clock3],
]

function humanize(key) {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase())
}

function formatValue(key, value) {
  if (value === null || value === undefined || value === '') return 'Not provided'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (key === 'isSolo') return value ? 'Solo operative' : 'Squad unit'
  if (key === 'memberCount') return `${value} ${Number(value) === 1 ? 'member' : 'members'}`
  if (key === 'checkpoint') return `Checkpoint ${value}`
  if (key === 'coins') return Number(value).toLocaleString()
  if (key === 'lastUpdatedAt' || key === 'clearedAt') {
    const date = new Date(Number(value))
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
  }
  return String(value)
}

function FieldCard({ field, value, fieldKey, icon: Icon }) {
  return (
    <div className="tdv-field-card">
      <div className="tdv-field-icon">
        <Icon size={15} />
      </div>
      <div className="tdv-field-copy">
        <span className="tdv-field-label">{field}</span>
        <strong className="tdv-field-value">{formatValue(fieldKey, value)}</strong>
      </div>
    </div>
  )
}

function ObjectData({ data }) {
  return (
    <div className="tdv-object-list">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="tdv-object-row">
          <span>{humanize(key)}</span>
          <strong>{formatValue(key, value)}</strong>
        </div>
      ))}
    </div>
  )
}

function ExtraFields({ data, excluded }) {
  const entries = Object.entries(data).filter(([key]) => !excluded.includes(key))
  if (!entries.length) return null

  return (
    <section className="tdv-card tdv-extra-section">
      <div className="tdv-section-head">
        <span className="tdv-kicker">Additional RTDB data</span>
        <h3>Other stored fields</h3>
      </div>
      <div className="tdv-extra-grid">
        {entries.map(([key, value]) => (
          <div className="tdv-extra-item" key={key}>
            <span className="tdv-field-label">{humanize(key)}</span>
            {value && typeof value === 'object' ? (
              <ObjectData data={value} />
            ) : (
              <strong className="tdv-field-value">{formatValue(key, value)}</strong>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export function TeamDetailViewer({ team, onClose, spendCoins, simMode }) {
  const [spendAmount, setSpendAmount] = useState('')
  const [sessionSpent, setSessionSpent] = useState(0)
  const [spendStatus, setSpendStatus] = useState({ type: 'info', text: '' })
  const [spending, setSpending] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const details = team.rawDetails ?? {}
  const progress = team.rawProgress ?? {}
  const avatar = details.avatar ?? {}
  const teamColor = avatar.colorHex || '#22d3ee'
  const totalCheckpoints = team.totalCheckpoints ?? 10
  const currentCheckpoint = Number(progress.checkpoint ?? team.checkpoint ?? 0)
  const progressPercent = Math.min(100, (currentCheckpoint / totalCheckpoints) * 100)

  const availableCoins = Number(progress.coins ?? team.coins ?? 0)
  const remainingCoins = Math.max(0, availableCoins)
  const knownDetails = DETAIL_FIELDS.map(([key, label, icon]) => ({
    key,
    label,
    icon,
    value: details[key],
  })).filter(({ key, value }) => key !== 'teamId' || value)

  const handleSpend = async (event) => {
    event.preventDefault()
    const amount = Number(spendAmount)

    if (!Number.isInteger(amount) || amount <= 0) {
      setSpendStatus({ type: 'error', text: 'Enter a whole coin amount greater than zero.' })
      return
    }
    if (amount > remainingCoins) {
      setSpendStatus({ type: 'error', text: `Only ${remainingCoins.toLocaleString()} coins are available.` })
      return
    }

    setSpending(true)
    try {
      const source = Object.hasOwn(progress, 'coins') ? 'progress' : 'details'
      await spendCoins(team.id, amount, source)
      setSessionSpent((current) => current + amount)
      setSpendAmount('')
      setSpendStatus({
        type: 'success',
        text: simMode
          ? `${amount.toLocaleString()} coins spent in this dashboard session.`
          : `${amount.toLocaleString()} coins spent and synced to Firebase.`,
      })
    } catch (error) {
      setSpendStatus({
        type: 'error',
        text: error instanceof Error ? error.message : 'Unable to spend coins. Please try again.',
      })
    } finally {
      setSpending(false)
    }
  }

  return (
    <motion.section
      className="tdv-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tdv-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <style>{VIEWER_STYLES}</style>

      <motion.div
        className="tdv-modal"
        style={{ '--team-accent': teamColor }}
        initial={{ y: 24, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 18, opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="tdv-top-glow" aria-hidden="true" />

        <header className="tdv-hero">
          <div className="tdv-avatar">
            <span>{avatar.icon || team.name.charAt(0)}</span>
            <i className="tdv-avatar-ring" />
          </div>

          <div className="tdv-hero-info">
            <p className="tdv-live-pill">
              <span className="tdv-live-dot" /> LIVE TEAM DOSSIER
            </p>
            <h2 id="tdv-title" className="tdv-title">{team.name}</h2>
            <div className="tdv-badge-row">
              <span className="tdv-tag-badge">{team.teamTag || team.id}</span>
              <span className="tdv-meta-pill">
                {details.isSolo ? 'SOLO OPERATIVE' : 'TEAM UNIT'}
              </span>
              <span className="tdv-meta-pill">
                {details.memberCount ?? 1} {Number(details.memberCount ?? 1) === 1 ? 'MEMBER' : 'MEMBERS'}
              </span>
            </div>
          </div>

          <button type="button" className="tdv-close" onClick={onClose} aria-label="Close team details">
            <X size={18} />
          </button>
        </header>

        <div className="tdv-kpi-grid">
          <div className="tdv-kpi-card is-checkpoint">
            <div className="tdv-kpi-head">
              <Route size={16} />
              <span>Checkpoint</span>
            </div>
            <strong className="tdv-kpi-value">
              {currentCheckpoint}
              <small> / {totalCheckpoints}</small>
            </strong>
            <div className="tdv-progress-track">
              <div className="tdv-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className="tdv-kpi-card is-coins">
            <div className="tdv-kpi-head">
              <Coins size={16} />
              <span>Coins available</span>
            </div>
            <strong className="tdv-kpi-value">{remainingCoins.toLocaleString()}</strong>
            <span className="tdv-kpi-sub">Ready for sabotage & boosts</span>
          </div>

          <div className={`tdv-kpi-card ${progress.shieldActive ? 'is-shield-on' : ''}`}>
            <div className="tdv-kpi-head">
              <Shield size={16} />
              <span>Shield state</span>
            </div>
            <strong className="tdv-kpi-value">
              {progress.shieldActive ? 'ACTIVE' : 'INACTIVE'}
            </strong>
            <span className="tdv-kpi-sub">
              {progress.shieldActive ? 'Protected from debuffs' : 'Exposed to sabotage'}
            </span>
          </div>

          <div className={`tdv-kpi-card ${progress.sabotageDebuff ? 'is-danger' : 'is-clear'}`}>
            <div className="tdv-kpi-head">
              <TriangleAlert size={16} />
              <span>Sabotage</span>
            </div>
            <strong className="tdv-kpi-value">
              {progress.sabotageDebuff || 'CLEAR'}
            </strong>
            <span className="tdv-kpi-sub">
              {progress.sabotageDebuff ? 'Active penalty applied' : 'No active penalties'}
            </span>
          </div>
        </div>

        <section className="tdv-card tdv-spend">
          <div className="tdv-spend-head">
            <div>
              <span className="tdv-kicker inline">
                <ShoppingBag size={13} /> Coin exchange
              </span>
              <h3>Spend team coins</h3>
              <p>Deduct coins for a reward, boost, or arena purchase.</p>
            </div>
            <div className="tdv-balance-box">
              <span>Available balance</span>
              <strong>
                {remainingCoins.toLocaleString()} <small>COINS</small>
              </strong>
            </div>
          </div>

          <form className="tdv-spend-form" onSubmit={handleSpend}>
            <div className="tdv-spend-controls">
              <div className="tdv-coin-input">
                <Coins size={16} />
                <input
                  id="team-spend-amount"
                  type="number"
                  min="1"
                  max={remainingCoins}
                  step="1"
                  inputMode="numeric"
                  value={spendAmount}
                  onChange={(event) => {
                    setSpendAmount(event.target.value)
                    setSpendStatus({ type: 'info', text: '' })
                  }}
                  placeholder="Enter coin amount"
                  aria-label="Coin amount"
                />
              </div>
              <button type="submit" className="tdv-spend-btn" disabled={remainingCoins <= 0 || spending}>
                {spending ? 'Spending...' : 'Spend coins'}
              </button>
            </div>

            <div className="tdv-presets">
              <span>Quick amount:</span>
              {[10, 25, 50, 100].map((amount) => (
                <button
                  type="button"
                  key={amount}
                  className="tdv-preset-btn"
                  disabled={amount > remainingCoins}
                  onClick={() => {
                    setSpendAmount(String(amount))
                    setSpendStatus({ type: 'info', text: '' })
                  }}
                >
                  +{amount}
                </button>
              ))}
            </div>

            <p className={`tdv-spend-msg is-${spendStatus.type}`} aria-live="polite">
              {spendStatus.text || (simMode
                ? 'Simulation mode: the team balance is updated in this dashboard session.'
                : 'Coins are deducted from the live Firebase RTDB balance.')}
            </p>
          </form>

          {sessionSpent > 0 && (
            <div className="tdv-spent-banner">
              <span>Spent this session</span>
              <strong>-{sessionSpent.toLocaleString()} COINS</strong>
            </div>
          )}
        </section>

        <div className="tdv-two-col">
          <section className="tdv-card">
            <div className="tdv-section-head">
              <span className="tdv-kicker">Registration profile</span>
              <h3>Team identity</h3>
            </div>
            <div className="tdv-field-grid">
              {knownDetails.map(({ key, label, icon, value }) => (
                <FieldCard key={key} field={label} fieldKey={key} value={value} icon={icon} />
              ))}
            </div>
          </section>

          <section className="tdv-card">
            <div className="tdv-section-head">
              <span className="tdv-kicker">Realtime progress</span>
              <h3>Live telemetry</h3>
            </div>
            <div className="tdv-field-grid">
              {PROGRESS_FIELDS.map(([key, label, icon]) => (
                <FieldCard key={key} field={label} fieldKey={key} value={progress[key]} icon={icon} />
              ))}
            </div>
          </section>
        </div>

        <ExtraFields
          data={details}
          excluded={[...DETAIL_FIELDS.map(([key]) => key), 'avatar']}
        />
        <ExtraFields
          data={progress}
          excluded={PROGRESS_FIELDS.map(([key]) => key)}
        />

        <footer className="tdv-footer">
          <div className="tdv-footer-left">
            <CheckCircle2 size={15} />
            <span>Data synced directly from Firebase Realtime Database</span>
          </div>
          <code className="tdv-footer-id">{team.id}</code>
        </footer>
      </motion.div>
    </motion.section>
  )
}