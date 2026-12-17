import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { CHECKPOINT_NODES } from '../data/checkpointNodes'

const teamColors = ['cyan', 'amber', 'emerald', 'rose', 'violet']


const nodes = CHECKPOINT_NODES.map((node) => ({
  checkpoint: node.id,
  label: node.code,
  name: node.sublabel,
  stage: node.label,
}))

export function CheckpointMap({ teams, onSelectTeam }) {
  const [bannerTeam, setBannerTeam] = useState(null)
  const previous = useRef({})
  const timeoutRef = useRef(null)

  useEffect(() => {
    const advanced = teams.find((team) => {
      const old = previous.current[team.id]
      return old !== undefined && team.checkpoint > old
    })

    teams.forEach((team) => {
      previous.current[team.id] = team.checkpoint
    })

    if (advanced) {
      setBannerTeam(advanced)
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = window.setTimeout(() => setBannerTeam(null), 2200)
    }

    return () => window.clearTimeout(timeoutRef.current)
  }, [teams])

  return (
    <section className="panel checkpoint-panel vice-map">
      {bannerTeam && (
        <motion.div className="advance-banner vice-banner" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {bannerTeam.name} HAS ENTERED THE NEXT DISTRICT
        </motion.div>
      )}

      <div className="panel-heading vice-heading">
        <div>
          <p className="eyebrow">MISSION ROUTE // VP-06</p>
          <h2>VICE CHECKPOINT MAP</h2>
          <p className="candy-subtitle">The city is open. Reach the final safehouse.</p>
        </div>
        <div className="route-status vice-status"><span /> 11 DISTRICTS</div>
      </div>

      <div className="progress-route vice-route" aria-label="Vice-style checkpoint progression map">
        {nodes.map((node, index) => {
          const occupants = teams.filter((team) => team.checkpoint === node.checkpoint)
          const anySabotage = occupants.some((team) => team.sabotage)
          const anyShield = occupants.some((team) => team.shieldActive)
          return (
            <div
              className={`route-node-wrap vice-node pos-${index}`}
              style={{
                '--x': `${CHECKPOINT_NODES[index].x}%`,
                '--y': `${CHECKPOINT_NODES[index].y}%`,
              }}
              key={node.checkpoint}
            >
              <div
                className={[
                  'route-node',
                  'candy-level vice-node-core',
                  node.checkpoint === 10 ? 'final-node' : '',
                  node.checkpoint === 0 ? 'start-node' : '',
                  anySabotage ? 'is-sabotaged' : '',
                  anyShield ? 'is-shielded' : '',
                ].join(' ')}
              >
                {node.checkpoint === 10 && <div className="final-crown"><Crown size={9} /></div>}
                <div className="node-label">{node.checkpoint}</div>
                {anySabotage && <span className="candy-alert">!</span>}
                {anyShield && <span className="candy-shield">🛡️</span>}
              </div>

              <div className="team-badge-cluster map-team-badges">
                {occupants.map((team) => {
                  const colorIndex = teams.findIndex((item) => item.id === team.id) % teamColors.length
                  return (
                    <button
                      type="button"
                      className={`team-pin ${teamColors[colorIndex]} ${team.sabotage ? 'team-sabotaged' : ''}`}
                      title={`${team.name}${team.sabotage ? ` — ${team.sabotage}` : ''}${team.shieldActive ? ' — Shield active' : ''}`}
                      key={team.id}
                      onClick={() => onSelectTeam(team.id)}
                    >
                      <span className="team-avatar">{team.name.replace(/Team\s*/i, '').charAt(0).toUpperCase()}</span>
                      <span className="team-pin-name">{team.name.toUpperCase()}</span>
                      {team.sabotage && <span className="mini-status sabotage">!</span>}
                      {team.shieldActive && <span className="mini-status shield">S</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
