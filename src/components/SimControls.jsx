import { useState } from 'react'

export function SimControls({ teams, advanceTeam, setSabotage, toggleShield, resetTeams, simMode, setSimMode, configured, open, setOpen }) {
  const [selected, setSelected] = useState(teams[0]?.id ?? '')
  const [debuff, setDebuff] = useState('DDOS_LAG')
  const [controlStatus, setControlStatus] = useState({ type: 'info', text: '' })
  const [controlling, setControlling] = useState(false)
  const selectedTeamId = teams.some((team) => team.id === selected) ? selected : (teams[0]?.id ?? '')

  const runControl = async (action, successText) => {
    setControlling(true)
    try {
      await action()
      setControlStatus({ type: 'success', text: successText })
    } catch (error) {
      setControlStatus({
        type: 'error',
        text: error instanceof Error ? error.message : 'The manual update failed.',
      })
    } finally {
      setControlling(false)
    }
  }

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
          <button className="control-button advance" type="button" disabled={!selectedTeamId || controlling} onClick={() => runControl(
            () => advanceTeam(selectedTeamId),
            'Checkpoint, score, and coins updated.',
          )}>
            <span>+1 CP</span><small>+100 PTS / +50 Coins</small>
          </button>
          <div className="control-grid">
            <select aria-label="Sabotage type" value={debuff} onChange={(event) => setDebuff(event.target.value)}>
              <option>DDOS_LAG</option>
              <option>LOG_FLOOD</option>
              <option>SYNTAX_FOG</option>
            </select>
            <button type="button" disabled={!selectedTeamId || controlling} onClick={() => runControl(
              () => setSabotage(selectedTeamId, debuff),
              'Sabotage debuff applied.',
            )}>Trigger</button>
            <button type="button" disabled={!selectedTeamId || controlling} onClick={() => runControl(
              () => setSabotage(selectedTeamId, null),
              'Sabotage debuff cleared.',
            )}>Clear</button>
          </div>
          <button className="control-button shield" type="button" disabled={!selectedTeamId || controlling} onClick={() => runControl(
            () => toggleShield(selectedTeamId),
            'Shield state updated.',
          )}>
            Toggle SHIELD
          </button>
          <button className="reset-button" type="button" disabled={controlling} onClick={() => runControl(
            resetTeams,
            'All teams reset.',
          )}>Reset all teams to CP 0</button>
          {controlStatus.text && (
            <p className={`control-status ${controlStatus.type}`} aria-live="polite">{controlStatus.text}</p>
          )}
        </div>
      )}
    </div>
  )
}
