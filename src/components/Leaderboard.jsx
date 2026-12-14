export function Leaderboard({ teams }) {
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
          <div className={`leader-row ${index === 0 ? 'first-place' : ''}`} key={team.id}>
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
              <span className="coin">¢</span>
              <strong>{Number(team.coins || 0).toLocaleString()}</strong>
              <span>COINS</span>
            </div>
            <div className="status-badges">
              {team.sabotage && <span className="status-badge sabotage">{team.sabotage}</span>}
              {team.shieldActive && <span className="status-badge shield">SHIELD</span>}
              {!team.sabotage && !team.shieldActive && <span className="status-badge clear">READY</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
