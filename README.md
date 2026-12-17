# The Code Heist — Bug Bounty Checkpoint Race

Central live projector dashboard for **GDG on Campus LNCTS**.

This React + Vite application displays team progress, scores, coins, shields, sabotages, checkpoint advances, and live event activity in a seminar-hall-ready interface. It reads RTDB in real time and also includes a fully local Simulation/Organizer drawer for rehearsals.

## Contents

- [Architecture](#architecture)
- [Technology and source layout](#technology-and-source-layout)
- [Firebase Realtime Database setup](#firebase-realtime-database-setup)
- [RTDB data contract](#rtdb-data-contract)
- [Connecting team repositories](#connecting-team-repositories)
- [Copy-ready GitHub Actions workflow](#copy-ready-github-actions-workflow)
- [Idempotent grading and coin updates](#idempotent-grading-and-coin-updates)
- [Anti-tampering and Browser-Only AI enforcement](#anti-tampering-and-browser-only-ai-enforcement)
- [Running the arena](#running-the-arena)
- [Simulation mode](#simulation-mode)
- [Event-day checklist](#event-day-checklist)
- [Troubleshooting](#troubleshooting)

---

## Architecture

The system is a **hub-and-spoke** competition platform:

- **Central Arena Hub:** this repository. It is displayed on the projector and subscribes to `/teams`, `/events`, and `/config`.
- **Team Spokes:** 4–5 isolated private starter repositories. Each repository runs its own GitHub Actions grading workflow after a push.
- **Grading Authority:** private grading repository. It is cloned only inside the runner and is never copied into a team repository.
- **Realtime Broker:** Firebase Realtime Database. Browser clients read it; privileged GitHub Actions runners write it through the Firebase Admin SDK.

```text
Team Developer
     |
     | git push
     v
Team GitHub Repository
     |
     v
GitHub Actions Runner
     |
     +--> Protect/Wipe local tests/
     |
     +--> Clone private grader suite using GRADER_PAT
     |       (CP-01 ... CP-10 test payload)
     |
     +--> Run sequential hidden checkpoint tests
     |
     +--> Firebase Admin SDK
             |
             +--> /teams/{teamId}
             +--> /events/{eventId}
                        |
                        v
             Firebase Realtime Database
                        |
                        | onValue listeners
                        v
          Central React Arena Projector UI
          (The Code Heist / GDG on Campus LNCTS)
```

The Central Hub never trusts browser writes. The browser's Firebase SDK is read-only through RTDB security rules, while the GitHub runner authenticates with a Firebase service account and performs privileged writes.

---

## Technology and source layout

### Runtime stack

- React 19
- Vite 8
- Tailwind CSS 4
- Firebase JavaScript SDK 13
- Firebase Realtime Database
- Oxlint

### Important source files

```text
src/
  App.jsx                     Top bar, race timer, live/simulation status
  App.css                     Projector layout and visual theme
  hooks/
    useArenaData.js           onValue subscriptions and simulation actions
  components/
    CheckpointMap.jsx         Organic 0–10 checkpoint route
    Leaderboard.jsx           Ranked team standings
    EventFeed.jsx             Feed component
    SimControls.jsx           Organizer simulation drawer
  data/
    mockTeams.js              Built-in mock teams and feed events
.env.example                  Required VITE_FIREBASE_* names
package.json                  Scripts and dependencies
```

The configured detector in `src/hooks/useArenaData.js` requires at least:

```text
VITE_FIREBASE_API_KEY
VITE_FIREBASE_DATABASE_URL
VITE_FIREBASE_PROJECT_ID
```

If these are missing, or if Mock Simulation Mode is enabled, the app uses `src/data/mockTeams.js` instead of RTDB.

---

## Firebase Realtime Database setup

### 1. Create or select a Firebase project

Create a Web app in Firebase Console and enable **Realtime Database**.

Copy the Web app configuration and project database URL into the Central Hub.

### 2. Add `.env.local`

Create `.env.local` in the repository root:

```dotenv
VITE_FIREBASE_API_KEY=your-firebase-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.region.firebasedatabase.app
VITE_FIREBASE_TEAMS_PATH=/teams
VITE_FIREBASE_DETAILS_PATH=/teams
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-web-app-id
```

These names match `src/hooks/useArenaData.js` exactly:

| Variable | Firebase config property | Required by hub |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` | Yes |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` | Optional for RTDB, included for Web app parity |
| `VITE_FIREBASE_DATABASE_URL` | `databaseURL` | Yes |
| `VITE_FIREBASE_TEAMS_PATH` | RTDB teams path | Optional; defaults to `/teams` |
| `VITE_FIREBASE_DETAILS_PATH` | RTDB registration details path | Optional; defaults to `/teams` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` | Yes |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` | Optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` | Optional |
| `VITE_FIREBASE_APP_ID` | `appId` | Optional |

Do not place `FIREBASE_SERVICE_ACCOUNT` or Firebase Admin credentials in `.env.local` or any browser bundle. A service account belongs only in the GitHub runner secret.

Restart Vite after editing `.env.local`.

### 3. Create a service account for team workflows

In Google Cloud/Firebase:

1. Open **Project settings → Service accounts**.
2. Generate a new private key.
3. Keep the downloaded JSON secret.
4. Store its complete contents as `FIREBASE_SERVICE_ACCOUNT` in each team repository.
5. Restrict access to the minimum required service account role and rotate the key after the event.

---

## RTDB data contract

### `/teams/{teamId}`

Each team occupies one top-level team node.

```json
{
  "passId": "GDG-HEIST-6CNGKQ",
  "teamName": "PIP install",
  "teamTag": "PIP",
  "isSolo": false,
  "memberCount": 3,
  "avatar": {
    "icon": "🛰️",
    "colorName": "Cyber Cyan",
    "colorHex": "#38bdf8"
  },
  "preferredStack": "Any stack works — I'm here for the chaos!",
  "assignedRepo": "code-heist-team-04",
  "checkpoint": 7,
  "coins": 180,
  "shieldActive": true,
  "sabotageDebuff": null,
  "lastUpdatedAt": 1734435000000
}
```

The dashboard reads `teamName`, `checkpoint`, `coins`, `shieldActive`, `sabotageDebuff`, and `lastUpdatedAt`. The remaining fields are retained for the organizer and future features.

### `/config`

```json
{
  "totalCheckpoints": 10,
  "arenaStatus": "LIVE",
  "sabotageEnabled": true
}
```

### `/events/{eventId}`

```json
{
  "teamId": "team_04",
  "teamTag": "PIP",
  "type": "CHECKPOINT_CLEARED",
  "message": "[PIP] cleared Checkpoint 2 (+75 coins)",
  "createdAt": 1734436200000
}
```

`CHECKPOINT_CLEARED` events are shown as checkpoint activity. Timestamps must be epoch milliseconds.

### `/checkpoints/{teamId}/{checkpoint}`

```json
{
  "1": {
    "clearedAt": 1734435600000,
    "coinsAwarded": 50
  }
}
```

The dashboard currently reads `/teams`, `/events`, and `/config`. `/checkpoints` is stored for detailed checkpoint history.

### Initial database seed

Load the exact Firebase structure from your team sheet into the Realtime Database. The dashboard expects this top-level shape:

```json
{
  "config": {
    "totalCheckpoints": 10,
    "arenaStatus": "LIVE",
    "sabotageEnabled": true
  },
  "teams": {
    "team_04": {
      "passId": "GDG-HEIST-6CNGKQ",
      "teamName": "PIP install",
      "teamTag": "PIP",
      "isSolo": false,
      "memberCount": 3,
      "avatar": {
        "icon": "🛰️",
        "colorName": "Cyber Cyan",
        "colorHex": "#38bdf8"
      },
      "preferredStack": "Any stack works — I'm here for the chaos!",
      "assignedRepo": "code-heist-team-04",
      "checkpoint": 0,
      "coins": 100,
      "shieldActive": false,
      "sabotageDebuff": null,
      "lastUpdatedAt": 1734435000000
    }
  },
  "checkpoints": {
    "team_04": {
      "1": {
        "clearedAt": 1734435600000,
        "coinsAwarded": 50
      }
    }
  },
  "events": {
    "evt_001": {
      "teamId": "team_04",
      "teamTag": "PIP",
      "type": "CHECKPOINT_CLEARED",
      "message": "[PIP] cleared Checkpoint 2 (+75 coins)",
      "createdAt": 1734436200000
    }
  }
}
```

The old mock contract used `name`, `sabotage`, `lastPush`, and `/feed`; those remain available only as simulation fallback fields.

### Recommended RTDB Security Rules

The following rules allow the public projector browser to read `/teams`, `/events`, `/checkpoints`, and `/config`, prevent browser writes, and allow Firebase Admin SDK writes.

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "teams": {
      ".read": true,
      ".write": false
    },
    "events": {
      ".read": true,
      ".write": false
    },
    "checkpoints": {
      ".read": true,
      ".write": false
    },
    "config": {
      ".read": true,
      ".write": false
    }
  }
}
```

Important:

- Realtime Database security rules do not apply to privileged Firebase Admin SDK operations.
- GitHub Actions runners authenticate as an administrator using `FIREBASE_SERVICE_ACCOUNT`.
- Never enable `.write: true` for the public data paths for unauthenticated browser users.
- Publish the rules before inviting teams to push.

### Leaderboard tie-break contract

`src/components/Leaderboard.jsx` automatically ranks teams in this order:

1. Highest `checkpoint`, descending
2. Highest `score`, descending
3. Earliest `lastPush`, ascending

Example: `lastPush: 0` should not be used for an active team after a push because zero represents no completion and sorts as unusually early. Seed teams should use `lastPush: 0`, while grading pushes should replace it with `Date.now()`.

---

## Connecting team repositories

### 1. Create an isolated private repository

For each of the five teams:

1. Create a private repository from the organizer starter template.
2. Enable Actions.
3. Ensure team members cannot edit `.github/workflows/grade.yml`.
4. Treat `tests/`, grader URLs, service account JSON, and private grader credentials as team-inaccessible secrets or protected runner assets.
5. Add an approved-team allowlist mapping:

```js
const allowedRepositories = {
  'GDG-LNCTS/team-alpha': 'team_alpha',
  'GDG-LNCTS/team-beta': 'team_beta',
  'GDG-LNCTS/team-gamma': 'team_gamma',
  'GDG-LNCTS/team-delta': 'team_delta',
  'GDG-LNCTS/team-epsilon': 'team_epsilon',
}
```

Replace `GDG-LNCTS` with the actual GitHub organization or account.

### 2. Add team repository secrets

Add these secrets under **Settings → Secrets and variables → Actions → Repository secrets**:

| Secret | Purpose |
|---|---|
| `TEAM_ID` | Exact RTDB key: `team_alpha`, `team_beta`, `team_gamma`, `team_delta`, or `team_epsilon` |
| `TEAM_NAME` | Human-readable name: `Team Alpha`, `Team Beta`, and so on |
| `FIREBASE_SERVICE_ACCOUNT` | Complete JSON contents of the Firebase Admin service account |
| `FIREBASE_DATABASE_URL` | Same database URL used by the central dashboard |
| `GRADER_PAT` | Fine-grained PAT/token able to clone the private master grader repository |

Never put these values in repository files or workflow logs.

Recommended PAT scope:

- Read-only access to the private grading repository
- A short expiration date
- Do not grant access to team repositories
- Rotate immediately after the event

### 3. Protect the grader repository

The grader suite should be a separate private repository containing a checkpoint-specific test structure, for example:

```text
grader-private/
  tests/
    CP-01/
    CP-02/
    ...
    CP-10/
```

Teams must not be able to view or modify this repository. The workflow clones it only after the team repository is checked out, and deletes the team-provided `tests/` directory first.

### 4. Verify repository identity

The workflow must reject mismatched team IDs, because a team could otherwise overwrite another team node. The minimum guard is:

```js
const identity = {
  'GDG-LNCTS/team-alpha': ['team_alpha', 'Team Alpha'],
  'GDG-LNCTS/team-beta': ['team_beta', 'Team Beta'],
  'GDG-LNCTS/team-gamma': ['team_gamma', 'Team Gamma'],
  'GDG-LNCTS/team-delta': ['team_delta', 'Team Delta'],
  'GDG-LNCTS/team-epsilon': ['team_epsilon', 'Team Epsilon'],
}

const [allowedTeamId, allowedTeamName] = identity[process.env.GITHUB_REPOSITORY] ?? []
if (!allowedTeamId || allowedTeamId !== process.env.TEAM_ID) {
  throw new Error('TEAM_ID does not match this GitHub repository.')
}
if (allowedTeamName !== process.env.TEAM_NAME) {
  throw new Error('TEAM_NAME does not match this GitHub repository.')
}
```

---

## Copy-ready GitHub Actions workflow

Replace `GDG-LNCTS/code-heist-private-graders` below with the actual private grader repository.

Create `.github/workflows/grade.yml` in every team repository:

```yaml
name: The Code Heist Grading

on:
  push:
    branches:
      - "**"
  workflow_dispatch:

concurrency:
  group: code-heist-${{ github.repository }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  grade:
    runs-on: ubuntu-latest
    timeout-minutes: 15

    env:
      TEAM_ID: ${{ secrets.TEAM_ID }}
      TEAM_NAME: ${{ secrets.TEAM_NAME }}
      FIREBASE_DATABASE_URL: ${{ secrets.FIREBASE_DATABASE_URL }}
      FIREBASE_SERVICE_ACCOUNT: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}

    steps:
      - name: Checkout the team repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Validate repository and team identity
        env:
          GITHUB_REPOSITORY: ${{ github.repository }}
        run: |
          node <<'NODE'
          const fs = require('fs')
          const identity = {
            'GDG-LNCTS/team-alpha': ['team_alpha', 'Team Alpha'],
            'GDG-LNCTS/team-beta': ['team_beta', 'Team Beta'],
            'GDG-LNCTS/team-gamma': ['team_gamma', 'Team Gamma'],
            'GDG-LNCTS/team-delta': ['team_delta', 'Team Delta'],
            'GDG-LNCTS/team-epsilon': ['team_epsilon', 'Team Epsilon'],
          }

          const pair = identity[process.env.GITHUB_REPOSITORY]
          if (!pair) throw new Error(`Repository ${process.env.GITHUB_REPOSITORY} is not registered`)
          if (pair[0] !== process.env.TEAM_ID) throw new Error('TEAM_ID does not match this repository')
          if (pair[1] !== process.env.TEAM_NAME) throw new Error('TEAM_NAME does not match this repository')
          console.log(`Verified ${process.env.GITHUB_REPOSITORY} as ${pair[0]}`)
          NODE

      - name: Verify Browser-Only AI starter settings
        run: |
          node <<'NODE'
          const fs = require('fs')
          const path = '.vscode/settings.json'
          if (!fs.existsSync(path)) {
            throw new Error('.vscode/settings.json is missing')
          }

          const settings = JSON.parse(fs.readFileSync(path, 'utf8'))
          if (settings['chat.disableAIFeatures'] !== true) {
            throw new Error('chat.disableAIFeatures must be true')
          }
          if (settings['github.copilot.enable'] !== false) {
            throw new Error('github.copilot.enable must be false')
          }
          if (settings['github.copilot.inlineSuggest.enable'] !== false) {
            throw new Error('github.copilot.inlineSuggest.enable must be false')
          }
          console.log('Verified browser-only AI settings')
          NODE

      - name: Wipe team tests and clone private grader suite
        env:
          GRADER_PAT: ${{ secrets.GRADER_PAT }}
        run: |
          rm -rf tests
          mkdir -p tests
          git clone --depth 1 \
            "https://x-access-token:${GRADER_PAT}@github.com/GDG-LNCTS/code-heist-private-graders.git" \
            _private_grader
          cp -a _private_grader/tests/. tests/
          rm -rf _private_grader

      - name: Install grader dependencies
        run: |
          npm ci --ignore-scripts
          npm ci --prefix tests --ignore-scripts

      - name: Install Firebase Admin
        run: npm install --no-save firebase-admin@^13

      - name: Run checkpoint grading and update Firebase
        env:
          GITHUB_SHA: ${{ github.sha }}
        run: node scripts/run-code-heist-grader.js
```

The workflow's `scripts/run-code-heist-grader.js` runner should implement the following behavior.

---

## Idempotent grading and coin updates

Create this file in every team starter repository:

```js
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')
const admin = require('firebase-admin')

const teamId = process.env.TEAM_ID
const teamName = process.env.TEAM_NAME
const repository = process.env.GITHUB_REPOSITORY
const sha = process.env.GITHUB_SHA

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL,
})

const db = admin.database()
const teamRef = db.ref(`teams/${teamId}`)
const feedRef = db.ref('feed')

async function appendFeed(message, type) {
  await feedRef.push({
    teamName,
    message,
    type,
    timestamp: Date.now(),
  })
}

async function main() {
  const prior = (await teamRef.once('value')).val() ?? {
    name: teamName,
    checkpoint: 0,
    score: 0,
    coins: 0,
    sabotage: null,
    shieldActive: false,
    lastPush: 0,
  }

  let checkpoint = 0
  const passed = []

  for (let number = 1; number <= 10; number += 1) {
    const cp = `CP-${String(number).padStart(2, '0')}`
    const checkpointDir = path.join(process.cwd(), 'tests', cp)

    if (!fs.existsSync(checkpointDir)) {
      continue
    }

    try {
      execFileSync(
        'npx',
        ['jest', checkpointDir, '--runInBand', '--silent'],
        {
          cwd: process.cwd(),
          stdio: 'inherit',
          env: process.env,
        },
      )
      passed.push(cp)
      checkpoint = number
    } catch {
      break
    }
  }

  const baseCheckpoint = prior.checkpoint ?? 0
  const newCheckpoint = Math.max(baseCheckpoint, checkpoint)
  const advanced = newCheckpoint > baseCheckpoint
  const score = Math.max(prior.score ?? 0, newCheckpoint * 100)
  const coins = Math.max(prior.coins ?? 0, newCheckpoint * 50)
  const timestamp = Date.now()

  await teamRef.update({
    name: teamName,
    checkpoint: newCheckpoint,
    score,
    coins,
    sabotage: prior.sabotage ?? null,
    shieldActive: prior.shieldActive ?? false,
    lastPush: advanced ? timestamp : (prior.lastPush || timestamp),
  })

  if (advanced) {
    await appendFeed(
      `Cleared sequentially to CP-${String(newCheckpoint).padStart(2, '0')} (+${newCheckpoint * 100} PTS, +${newCheckpoint * 50} Coins)`,
      'CHECKPOINT',
    )
  } else {
    await appendFeed(
      `Commit ${sha.slice(0, 7)} was graded. Highest checkpoint remains CP-${String(newCheckpoint).padStart(2, '0')}.`,
      'SYSTEM',
    )
  }

  console.log(
    JSON.stringify({
      repository,
      teamId,
      passed,
      checkpoint: newCheckpoint,
      score,
      coins,
    }),
  )
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
```

Adapt the Jest command to the team starter's real test runner. The key invariant is:

- Never lower `checkpoint`
- Never lower `score`
- Never lower `coins`
- Update `lastPush` only when the team reaches a higher checkpoint
- Stop at the first failing sequential checkpoint
- Add one RTDB feed entry for a real advancement
- Use a push-specific idempotency key for an organizer-run de-duplication extension if the workflow is retried

A simple rerun key can be the Git SHA:

```text
feed/{teamId}-{sha}
```

However, replacing a feed entry with a fixed key is only valid if your feed listener/UI tolerates node keys beyond random push IDs.

---

## Anti-tampering and Browser-Only AI enforcement

### Starter repository `.vscode/settings.json`

Every team starter repository must include:

```json
{
  "chat.disableAIFeatures": true,
  "github.copilot.enable": false,
  "github.copilot.inlineSuggest.enable": false
}
```

Document in team instructions that browser-only AI means:

- Teams may use approved browser AI tools.
- VS Code/Copilot chat and inline completion are disabled.
- Teams may not restore Copilot settings, add local overrides, or modify the CI enforcement check.
- Every push must pass the settings check before grader tests run.

The CI check should parse the file and fail the job if any required setting is missing or false.

### Repository-to-team verification

The workflow must verify all three values together:

1. `github.repository`
2. `TEAM_ID`
3. `TEAM_NAME`

This prevents a team from copying a valid service account or secret value into another repository. GitHub runner secrets are repository-scoped, so team repositories should not receive another team's secret values.

### Test directory hardening

Before copying the private grader:

```bash
rm -rf tests
mkdir -p tests
```

This is intentionally performed after checkout and before the private grader is cloned. Team repositories must not contain the grader suite, answers, or expected output snapshots.

Additional defenses:

- Make team forks or branches protected when appropriate.
- Pin workflow actions to commit SHAs for high-assurance events.
- Use short-lived or scoped grader PAT credentials.
- Rotate the Firebase service account after the event.
- Keep `FIREBASE_SERVICE_ACCOUNT` in GitHub Secrets, never in source.
- Do not expose private grader URLs containing embedded credentials.
- Add a branch allowlist if the competition should grade only pushes to `main`.

---

## Running the arena

### Requirements

- Node.js 20 or newer
- npm
- Internet access for Firebase RTDB

### Install and run

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. For a projector, open it in full-screen mode and use a `16:9` display or browser zoom appropriate to the projector resolution.

### Production build

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

### Quality checks

```bash
npm run lint
npm run build
```

---

## Simulation mode

Mock Simulation Mode is the default when:

- No required Firebase environment variables are configured, or
- The organizer toggles Sim Mode off/on in the top header

The dashboard starts with mock entries from `src/data/mockTeams.js`.

### Organizer drawer

Open **Simulation** from the bottom-right drawer or the top-header button.

Available operations:

- Select a team
- Advance one checkpoint
- Award `+100 PTS`
- Award `+50 Coins`
- Trigger `DDOS_LAG`
- Trigger `LOG_FLOOD`
- Trigger `SYNTAX_FOG`
- Clear a sabotage
- Toggle `SHIELD`
- Reset all teams to `CP 0`

Simulation actions update React state only. They do not write to RTDB.

Use Simulation Mode for:

- Visual dry runs
- Multiple-team overlap testing
- Shield and sabotage states
- Level-advance banner and Web Audio checks
- Projector resolution checks

Switch back to live RTDB mode only after `.env.local` is populated and Firebase rules are published.

---

## Event-day checklist

### Pre-event Firebase setup

- [ ] Firebase project and Realtime Database created
- [ ] RTDB region and database URL copied to `.env.local`
- [ ] Service account key generated
- [ ] Browser read rules published
- [ ] Browser `.write` disabled for `/teams`, `/events`, `/checkpoints`, and `/config`
- [ ] Seed teams verified
- [ ] Feed seeded with a recent `SYSTEM` event
- [ ] Time server/date format confirmed

### Pre-event team setup

- [ ] All five private starter repositories created
- [ ] Each repository has the five required secrets
- [ ] `TEAM_ID` and `TEAM_NAME` match the allowlist
- [ ] Repository mapping matches `github.repository`
- [ ] Private grader PAT has read-only access
- [ ] Private grader URL is valid
- [ ] `.vscode/settings.json` enforcement passes
- [ ] Team `tests/` directory is wiped before grader cloning

### Pre-event test push

Push a harmless commit to each team repository and verify:

- [ ] Concurrent workflow starts
- [ ] No private grader files appear in team repository
- [ ] Browser-only AI settings pass
- [ ] Grader workflow completes
- [ ] Team node appears under the correct `teamId`
- [ ] `name`, `checkpoint`, `score`, `coins`, `sabotage`, `shieldActive`, and `lastPush` have valid types
- [ ] A real checkpoint increase appears in `/events`
- [ ] The projector sees the team on the correct checkpoint
- [ ] The team moves once, not multiple times
- [ ] `lastPush` uses epoch milliseconds
- [ ] Latest standings rank by checkpoint, score, then earliest push
- [ ] Rapid second push cancels the previous workflow run

### Display preparation

- [ ] Run `npm run dev` or `npm run preview`
- [ ] Verify `RTDB LIVE SYNCED` status
- [ ] Open in full-screen `16:9`
- [ ] Test at `1920×1080`
- [ ] Test at the actual projector/laptop resolution
- [ ] Verify every team name is visible
- [ ] Verify overlapping teams stack visibly
- [ ] Test shields and each sabotage type
- [ ] Test sound with projector/browser audio enabled
- [ ] Reset all mock data after dry run

### End-of-event reset

- [ ] Stop team pushes
- [ ] Seed or reset `/teams`
- [ ] Clear or archive `/events`
- [ ] Add an `Arena System` event announcing the reset
- [ ] Switch to Mock Mode only if RTDB is intentionally unavailable
- [ ] Rotate exposed service-account credentials after use

---

## Troubleshooting

### Dashboard stays in Mock/Simulation

Check:

- `.env.local` exists in the repository root
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_DATABASE_URL`, and `VITE_FIREBASE_PROJECT_ID` are all non-empty
- Vite was restarted after changing `.env.local`
- Mock Mode toggle is off

### Status says `Connection Error`

Check:

- Database URL is correct
- RTDB exists in the selected Firebase project
- `/teams`, `/events`, `/checkpoints`, and `/config` read rules are enabled
- Browser can access Firebase
- The browser console contains no API key/domain mismatch

### Team missing from leaderboard

Check:

- The team object exists under `/teams/{teamId}`
- `checkpoint`, `score`, `coins`, and `lastPush` are numbers
- `name` is a string
- `shieldActive` is a boolean
- `sabotage` is a string or `null`

### Workflow cancels unexpectedly

This is intended. `concurrency` is repository-scoped with `cancel-in-progress: true`, so the latest push supersedes an older run.

### Team wrote to the wrong team

Verify:

- `TEAM_ID`
- Repository allowlist
- `github.repository`
- Team name and ID secret values
- RTDB node path

### Copilot settings check fails

Verify `.vscode/settings.json` contains:

```json
{
  "chat.disableAIFeatures": true,
  "github.copilot.enable": false,
  "github.copilot.inlineSuggest.enable": false
}
```
