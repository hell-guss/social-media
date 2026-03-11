import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger, { logError } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CANDIDATE_DIRS = [
  process.env.ADMIN_DATA_DIR,
  '/home/hell-guss/Документы/sem5/veb/LABA_3/data',
  '/home/hell-guss/Документы/sem5/veb/LABA_3/src/server/data',
  path.resolve(__dirname, '../../LABA_3/data'),
  path.resolve(__dirname, '../../LABA_3/src/server/data'),
  path.resolve(__dirname, '../admin/data'),
  path.resolve(process.cwd(), 'data'),
].filter(Boolean);

let DATA_DIR = null;
for (const dir of CANDIDATE_DIRS) {
  try {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      DATA_DIR = dir;
      break;
    }
  } catch (_) {}
}

if (!DATA_DIR) {
  DATA_DIR = path.resolve(process.cwd(), 'data');
  console.warn('[dataStore] no data dir found, using local', DATA_DIR);
} else {
  console.log('[dataStore] USING DATA DIR =', DATA_DIR);
}

const filePath = (name) => path.join(DATA_DIR, name);

async function readJson(name) {
  try {
    const raw = await fsp.readFile(filePath(name), 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    logError(`cannot read ${name} in ${DATA_DIR}: ${e.message}`);
    return [];
  }
}

async function writeJson(name, data) {
  try {
    await fsp.writeFile(filePath(name), JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    logError(e);
  }
}

function nextUserId(users) {
  if (!users || users.length === 0) return 'u1';
  const ids = users.map((u) => String(u.id));
  if (ids.every((id) => id.startsWith('u'))) {
    const nums = ids.map((id) => parseInt(id.slice(1), 10) || 0);
    const next = Math.max(...nums, 0) + 1;
    return `u${next}`;
  }
  const nums = ids.map((id) => Number(id) || 0);
  return Math.max(...nums, 0) + 1;
}

export async function getUsers() {
  return readJson('users.json');
}

export async function upsertUser(newUser) {
  const users = await getUsers();
  const id = newUser.id ?? nextUserId(users);
  const user = { id, role: 'user', status: 'active', ...newUser };
  users.push(user);
  await writeJson('users.json', users);
  return user;
}

export async function updateUser(id, patch) {
  const users = await getUsers();
  const idx = users.findIndex((u) => String(u.id) === String(id));
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...patch };
  await writeJson('users.json', users);
  return users[idx];
}

export async function getFriends() {
  return readJson('friends.json');
}

export async function addFriend(userId, friendId) {
  const friends = await getFriends();
  const uid = String(userId);
  const fid = String(friendId);

  const add = (a, b) => {
    if (!friends.find((f) => String(f.userId) === a && String(f.friendId) === b)) {
      friends.push({ userId: a, friendId: b });
    }
  };

  add(uid, fid);
  add(fid, uid);

  await writeJson('friends.json', friends);
  return { ok: true };
}

export async function getNews() {
  return readJson('news.json');
}

export async function addNews(post) {
  const all = await getNews();
  const newId = all.reduce((m, n) => Math.max(m, Number(n.id) || 0), 0) + 1;
  const createdAt = new Date().toISOString();
  const rec = { id: newId, active: true, ...post, createdAt };
  all.push(rec);
  await writeJson('news.json', all);
  return rec;
}

export async function toggleNews(id, active) {
  const all = await getNews();
  const found = all.find((n) => String(n.id) === String(id));
  if (!found) return null;
  found.active = active ?? !found.active;
  await writeJson('news.json', all);
  return found;
}

export async function getDmAll() {
  return readJson('dm.json');
}

export async function addDmMessage(msg) {
  const all = await getDmAll();
  all.push(msg);
  await writeJson('dm.json', all);
  return msg;
}

export async function getDmBetween(a, b) {
  const all = await getDmAll();
  const chatId = [String(a), String(b)].sort().join(':');
  return all.filter((m) => m.chatId === chatId);
}

export const debugDataInfo = {
  dataDir: DATA_DIR,
  candidates: CANDIDATE_DIRS,
};
