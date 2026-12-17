import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- CONFIG ---
const FILE_PATH = path.join(__dirname, 'THE CODE HEIST - Registrations - CodeHeist_Registrations.csv');
const RTDB_BASE_URL = 'https://codeheist-14b1f-default-rtdb.asia-southeast1.firebasedatabase.app';
const RTDB_AUTH = ''; // Leave '' if RTDB rules allow write, or paste your Database Secret
const INITIAL_COINS = 0; // Change to 100 if you want the starting bonus

// Repairs UTF-8 strings that were accidentally decoded as Windows-1252 / Latin-1
function fixMojibake(str) {
  const s = String(str || '').trim();
  if (!/[ðŸâÃ]/.test(s)) return s;
  try {
    const repaired = Buffer.from(s, 'latin1').toString('utf8');
    return repaired.includes('\uFFFD') ? s : repaired;
  } catch {
    return s;
  }
}

// Handles both "🛰️ Cyber Cyan (#38bdf8)" and "Cyber Cyan|#38bdf8|🛰️"
function parseAvatar(raw) {
  const str = fixMojibake(raw);
  if (!str) {
    return { icon: '⚡', colorName: 'Neon Magenta', colorHex: '#ff1e8a' };
  }

  if (str.includes('|')) {
    const [colorName = 'Neon Magenta', colorHex = '#ff1e8a', icon = '⚡'] = str
      .split('|')
      .map((s) => fixMojibake(s));
    return { icon, colorName, colorHex: colorHex.toLowerCase() };
  }

  const hexMatch = str.match(/#[0-9a-fA-F]{6}/);
  const colorHex = hexMatch ? hexMatch[0].toLowerCase() : '#ff1e8a';
  const cleaned = str.replace(/\(#?[0-9a-fA-F]{6}\)/, '').trim();
  const parts = cleaned.split(/\s+/);
  const icon = parts.length > 1 ? parts[0] : '⚡';
  const colorName = parts.length > 1 ? parts.slice(1).join(' ') : cleaned;

  return { icon, colorName, colorHex };
}

async function putNode(nodePath, data) {
  const url = `${RTDB_BASE_URL}/${nodePath}.json${RTDB_AUTH ? `?auth=${encodeURIComponent(RTDB_AUTH)}` : ''}`;
  const res = await fetch(url, {
    method: 'PUT', // Change to 'PATCH' if you want to merge without wiping existing entries
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Upload to /${nodePath} failed (${res.status}): ${text}`);
  }
}

async function uploadAll() {
  if (!fs.existsSync(FILE_PATH)) {
    console.error(`File not found: ${FILE_PATH}`);
    process.exit(1);
  }

  // Force UTF-8 decoding when reading CSV files
  const workbook = XLSX.readFile(FILE_PATH, { codepage: 65001 });
  const firstSheetName = workbook.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: '' });

  if (!rows.length) {
    console.error('Sheet is empty.');
    process.exit(1);
  }

  const now = Date.now();
  const teamsPayload = {};
  const progressPayload = {};
  let count = 0;

  for (const row of rows) {
    const teamId = String(row.teamId || row.team_id || '').trim();
    if (!teamId) continue;

    const teamName = fixMojibake(row['Team Name']);
    const teamTag = fixMojibake(row['Team Tag']).toUpperCase();
    const hasMember2 = Boolean(String(row['Member 2 Name'] || '').trim());
    const hasMember3 = Boolean(String(row['Member 3 Name'] || '').trim());
    const memberCount = 1 + (hasMember2 ? 1 : 0) + (hasMember3 ? 1 : 0);

    teamsPayload[teamId] = {
      teamId,
      passId: String(row['Pass ID'] || '').trim(),
      teamName,
      teamTag,
      isSolo: memberCount === 1 || teamName.toLowerCase().startsWith('solo'),
      memberCount,
      avatar: parseAvatar(row['Avatar Color']),
      preferredStack: fixMojibake(row['Preferred Stack']),
      assignedRepo: String(row.assignedRepo || '').trim()
    };

    progressPayload[teamId] = {
      checkpoint: 0,
      coins: INITIAL_COINS,
      shieldActive: false,
      sabotageDebuff: null,
      lastUpdatedAt: now
    };

    count++;
  }

  if (count === 0) {
    console.error('No rows with a "teamId" column found.');
    console.log('Detected columns:', Object.keys(rows[0]));
    process.exit(1);
  }

  console.log(`Uploading ${count} teams to /teams and /progress ...`);
  await putNode('teams', teamsPayload);
  await putNode('progress', progressPayload);

  console.log(`Done! Seeded ${count} teams into /teams and /progress.`);
}

uploadAll().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});