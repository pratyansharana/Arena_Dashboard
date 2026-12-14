export const mockTeams = {
  alpha: { name: 'Team Alpha', checkpoint: 7, score: 720, coins: 180, sabotage: null, shieldActive: true, lastPush: 1765728000000 },
  beta: { name: 'Team Beta', checkpoint: 6, score: 640, coins: 145, sabotage: 'DDOS_LAG', shieldActive: false, lastPush: 1765728050000 },
  gamma: { name: 'Team Gamma', checkpoint: 5, score: 510, coins: 120, sabotage: null, shieldActive: false, lastPush: 1765728100000 },
  delta: { name: 'Team Delta', checkpoint: 4, score: 440, coins: 95, sabotage: 'LOG_FLOOD', shieldActive: false, lastPush: 1765728150000 },
  epsilon: { name: 'Team Epsilon', checkpoint: 3, score: 330, coins: 70, sabotage: null, shieldActive: false, lastPush: 1765728200000 },
}

export const mockFeed = {
  one: { teamName: 'Team Alpha', message: 'Cleared CP-07 and secured the payload', type: 'CHECKPOINT', timestamp: 1765728205000 },
  two: { teamName: 'Team Beta', message: 'Received DDOS_LAG debuff', type: 'SABOTAGE', timestamp: 1765728195000 },
  three: { teamName: 'Team Alpha', message: 'Shield activated - damage blocked', type: 'SHIELD', timestamp: 1765728180000 },
  four: { teamName: 'Team Gamma', message: 'Earned 50 Hacker Coins', type: 'SYSTEM', timestamp: 1765728165000 },
  five: { teamName: 'Arena System', message: 'All sectors are live', type: 'SYSTEM', timestamp: 1765728120000 },
}
