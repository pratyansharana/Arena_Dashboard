import { useEffect, useRef, useState } from 'react'

const teamColors = ['cyan', 'amber', 'emerald', 'rose', 'violet']

const stageNames = [
  'START', 'RECON', 'LOGIC', 'XSS', 'AUTH',
  'API', 'CRYPTO', 'INJECT', 'PRIVESC', 'EXPLOIT', 'ROOT',
]

const candyPositions = [
  { x: 10, y: 82 },
  { x: 27, y: 68 },
  { x: 42, y: 84 },
  { x: 58, y: 66 },
  { x: 74, y: 76 },
  { x: 90, y: 55 },
  { x: 78, y: 36 },
  { x: 58, y: 28 },
  { x: 38, y: 43 },
  { x: 18, y: 30 },
  { x: 10, y: 14 },
]

const nodes = [
  { checkpoint: 0, label: 'CP-00', name: 'Starting Dock', stage: 'START' },
  ...Array.from({ length: 10 }, (_, index) => ({
    checkpoint: index + 1,
    label: `CP-${String(index + 1).padStart(2, '0')}`,
    name: index === 9 ? 'Root Access' : `Sector ${index + 1}`,
    stage: stageNames[index + 1],
  })),
]

function buildOrganicPath(points) {
  const converted = points.map((point) => ({
    x: point.x * 10,
    y: point.y * 5,
  }))

  let path = `M ${converted[0].x} ${converted[0].y}`

  for (let index = 0; index < converted.length - 1; index += 1) {
    const previous = converted[index - 1] ?? converted[index]
    const start = converted[index]
    const end = converted[index + 1]
    const next = converted[index + 2] ?? end
    const controlOne = {
      x: start.x + (end.x - previous.x) / 6,
      y: start.y + (end.y - previous.y) / 6,
    }
    const controlTwo = {
      x: end.x - (next.x - start.x) / 6,
      y: end.y - (next.y - start.y) / 6,
    }
    path += ` C ${controlOne.x.toFixed(1)} ${controlOne.y.toFixed(1)}, ${controlTwo.x.toFixed(1)} ${controlTwo.y.toFixed(1)}, ${end.x} ${end.y}`
  }

  return path
}

export function CheckpointMap({ teams }) {
  const [bannerTeam, setBannerTeam] = useState(null)
  const previous = useRef({})
  const timeoutRef = useRef(null)
  const organicPath = buildOrganicPath(candyPositions)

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
    <section className="panel checkpoint-panel candy-world">
      <div className="candy-decor candy-decor-one">🍬</div>
      <div className="candy-decor candy-decor-two">🍭</div>
      <div className="candy-decor candy-decor-three">⭐</div>

      {bannerTeam && (
        <div className="advance-banner candy-banner">
          🎉 {bannerTeam.name} LEVEL UP! 🚀
        </div>
      )}

      <div className="panel-heading candy-heading">
        <div>
          <p className="eyebrow">🍭 THE ADVENTURE BEGINS</p>
          <h2>CANDY CHECKPOINTS</h2>
          <p className="candy-subtitle">Climb the candy trail and conquer every level!</p>
        </div>
        <div className="route-status candy-status"><span /> 11 LEVELS</div>
      </div>

      <div className="progress-route candy-route" aria-label="Candy-style checkpoint progression map">
        <svg className="candy-path" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="candyGradient" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff8c42" />
              <stop offset="35%" stopColor="#ff65bd" />
              <stop offset="65%" stopColor="#9c65ff" />
              <stop offset="100%" stopColor="#37d8f4" />
            </linearGradient>
          </defs>
          <path className="candy-track-shadow" d={organicPath} />
          <path className="candy-track" d={organicPath} />
          <path className="candy-track-highlight" d={organicPath} />
        </svg>

        {nodes.map((node, index) => {
          const occupants = teams.filter((team) => team.checkpoint === node.checkpoint)
          const anySabotage = occupants.some((team) => team.sabotage)
          const anyShield = occupants.some((team) => team.shieldActive)
          return (
            <div
              className={`route-node-wrap candy-node pos-${index}`}
              style={{
                '--x': `${candyPositions[index].x}%`,
                '--y': `${candyPositions[index].y}%`,
              }}
              key={node.checkpoint}
            >
              <div
                className={[
                  'route-node',
                  'candy-level',
                  node.checkpoint === 10 ? 'final-node' : '',
                  node.checkpoint === 0 ? 'start-node' : '',
                  anySabotage ? 'is-sabotaged' : '',
                  anyShield ? 'is-shielded' : '',
                ].join(' ')}
              >
                {node.checkpoint === 10 && <div className="final-crown">👑 FINAL</div>}
                <div className="node-label">{node.checkpoint}</div>
                {anySabotage && <span className="candy-alert">!</span>}
                {anyShield && <span className="candy-shield">🛡️</span>}
              </div>

              <div className="team-badge-cluster">
                {occupants.map((team) => {
                  const colorIndex = teams.findIndex((item) => item.id === team.id) % teamColors.length
                  return (
                    <div
                      className={`team-pin ${teamColors[colorIndex]} ${team.sabotage ? 'team-sabotaged' : ''}`}
                      title={`${team.name}${team.sabotage ? ` — ${team.sabotage}` : ''}${team.shieldActive ? ' — Shield active' : ''}`}
                      key={team.id}
                    >
                      <span className="team-avatar">{team.name.replace(/Team\s*/i, '').charAt(0).toUpperCase()}</span>
                      <span className="team-pin-name">{team.name.toUpperCase()}</span>
                      {team.sabotage && <span className="mini-status sabotage">!</span>}
                      {team.shieldActive && <span className="mini-status shield">S</span>}
                    </div>
                  )
                })}
              </div>
              <span className="node-name">{node.name}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
