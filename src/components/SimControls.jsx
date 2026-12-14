import { useState } from 'react'

export function SimControls({ teams, advanceTeam, setSabotage, toggleShield, resetTeams, simMode, setSimMode, configured, open, setOpen }) {
  const [selected, setSelected] = useState(teams[0]?.id ?? '')
  const [debuff, setDebuff] = useState('DDOS_LAG')
  const selectedTeamId = teams.some((team) => team.id === selected) ? selected : (teams[0]?.id ?? '')

  return (
    <div className={`sim-drawer ${open ? 'open' : ''}`}>
      <button className="sim-toggle" type="button" onClick={() => setOpen((value) => !value)}>
        <span className="sim-icon">⚡</span>
        <span>{open ? 'Close simulator' : 'Simulation'}</span>
        <i />
      </button>
      {open && (
        <div className="sim-content">
          <div className="sim-header">
            <div>
              <p className="eyebrow">Control deck</p>
              <h3>Simulation Controls</h3>
            </div>
            <label className="mode-switch">
              <input type="checkbox" checked={simMode} onChange={(event) => setSimMode(event.target.checked)} />
              <span />
              Sim Mode
            </label>
          </div>
          {!configured && <p className="env-note">Firebase keys not detected - using local mock data</p>}
          <label className="control-label" htmlFor="team-select">Selected team</label>
          <select id="team-select" value={selectedTeamId} onChange={(event) => setSelected(event.target.value)}>
            {teams.map((team) => <option value={team.id} key={team.id}>{team.name} - CP {team.checkpoint}</option>)}
          </select>
          <button className="control-button advance" type="button" disabled={!selectedTeamId} onClick={() => advanceTeam(selectedTeamId)}>
            <span>+1 CP</span><small>+100 PTS / +50 Coins</small>
          </button>
          <div className="control-grid">
            <select aria-label="Sabotage type" value={debuff} onChange={(event) => setDebuff(event.target.value)}>
              <option>DDOS_LAG</option>
              <option>LOG_FLOOD</option>
              <option>SYNTAX_FOG</option>
            </select>
            <button type="button" disabled={!selectedTeamId} onClick={() => setSabotage(selectedTeamId, debuff)}>Trigger</button>
            <button type="button" disabled={!selectedTeamId} onClick={() => setSabotage(selectedTeamId, null)}>Clear</button>
          </div>
          <button className="control-button shield" type="button" disabled={!selectedTeamId} onClick={() => toggleShield(selectedTeamId)}>
            Toggle SHIELD
          </button>
          <button className="reset-button" type="button" onClick={resetTeams}>Reset all teams to CP 0</button>
        </div>
      )}
    </div>
  )
}
