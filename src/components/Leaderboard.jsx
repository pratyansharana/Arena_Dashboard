import { motion } from 'framer-motion'
import { Coins, Shield, TriangleAlert } from 'lucide-react'

export function Leaderboard({ teams, onSelectTeam }) {
  const ranked = [...teams].sort((a, b) =>
    b.checkpoint - a.checkpoint ||
    b.score - a.score ||
    (a.lastPush || 0) - (b.lastPush || 0),
  )

  return (
    <section className="panel leaderboard-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Current Standings</p>
          <h2>LIVE LEADERBOARD</h2>
        </div>
        <span className="live-pill">LIVE</span>
      </div>
      <div className="leaderboard">
        {ranked.map((team, index) => (
          <motion.button
            type="button"
            className={`leader-row ${index === 0 ? 'first-place' : ''}`}
            key={team.id}
            layout
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, delay: index * 0.05 }}
            onClick={() => onSelectTeam(team.id)}
          >
            <div className="rank"><span>RANK</span>#{index + 1}</div>
            <div className="leader-team">
              <div className="leader-avatar">{team.name.replace('Team ', '').charAt(0)}</div>
              <div>
                <strong>{team.name}</strong>
                <span>CP {team.checkpoint}/10</span>
                <div className="leader-progress" aria-label={`CP ${team.checkpoint} of 10`}>
                  <i style={{ width: `${Math.max(4, (team.checkpoint / 10) * 100)}%` }} />
                </div>
              </div>
            </div>
            <div className="leader-score">
              <strong>{Number(team.score || 0).toLocaleString()}</strong>
              <span>PTS</span>
            </div>
            <div className="coin-count">
              <span className="coin"><Coins size={11} /></span>
              <strong>{Number(team.coins || 0).toLocaleString()}</strong>
              <span>COINS</span>
            </div>
            <div className="status-badges">
              {team.sabotage && <span className="status-badge sabotage"><TriangleAlert size={9} />{team.sabotage}</span>}
              {team.shieldActive && <span className="status-badge shield"><Shield size={9} />SHIELD</span>}
              {!team.sabotage && !team.shieldActive && <span className="status-badge clear">READY</span>}
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  )
}
