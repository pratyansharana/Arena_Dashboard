export function EventFeed({ feed, teams = [] }) {
  const colors = {
    CHECKPOINT: 'cyan',
    SABOTAGE: 'rose',
    SHIELD: 'emerald',
    SYSTEM: 'amber',
    COMMIT: 'blue',
  }

  return (
    <section className="panel feed-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Team Activity</p>
          <h2>TEAM TASKS // LIVE WIRE</h2>
        </div>
        <div className="signal-bars"><i /><i /><i /><i /></div>
      </div>
      <div className="event-list team-task-list">
        {teams.map((team) => {
          const teamEvents = feed.filter((event) => event.teamName === team.name).slice(0, 2)
          const latest = teamEvents[0]
          return (
            <div className={`team-task-row ${latest ? (colors[latest.type] ?? 'amber') : 'clear'}`} key={team.id}>
              <div className="task-team-avatar">{team.name.replace(/Team\s*/i, '').charAt(0).toUpperCase()}</div>
              <div className="task-copy">
                <div><strong>{team.name}</strong><span>CP {team.checkpoint}/10</span></div>
                {latest ? (
                  <p><b>[{latest.type}]</b> {latest.message}</p>
                ) : (
                  <p><b>[READY]</b> Waiting for the next task</p>
                )}
              </div>
              {latest && <time>{new Date(latest.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>}
            </div>
          )
        })}
      </div>
    </section>
  )
}
