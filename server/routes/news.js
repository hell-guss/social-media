import express from 'express';
import {
  getUsers,
  getNews,
  addNews,
  toggleNews,
  getFriends,
} from '../dataStore.js';

const router = express.Router();

function normalizeNewsItem(n) {
  const createdAt =
    n.createdAt ||
    n.ts ||
    n.date ||
    null;

  return {
    ...n,
    createdAt,
  };
}

router.get('/news', async (req, res) => {
  const { visibleOnly = '1', userId, feedFor } = req.query;

  const [users, news] = await Promise.all([getUsers(), getNews()]);
  const usersById = new Map(users.map((u) => [String(u.id), u]));

  let items = news
    .map(normalizeNewsItem)
    .sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tb - ta;
    });

  if (String(visibleOnly) === '1' || String(visibleOnly) === 'true') {
    items = items.filter((n) => n.active !== false);
  }

  if (userId) {
    const uid = String(userId);
    items = items.filter((n) => String(n.authorId) === uid);
  }


  if (feedFor) {
    const me = String(feedFor);
    const friends = await getFriends(); 
    const myFriends = friends
      .filter((f) => String(f.userId) === me)
      .map((f) => String(f.friendId));
    const allowed = new Set([me, ...myFriends]);
    items = items.filter((n) => allowed.has(String(n.authorId)));
  }

  const enriched = items
    .map((n) => ({
      ...n,
      author: usersById.get(String(n.authorId)) || null,
    }))
    .filter((n) => !n.author || n.author.status !== 'blocked');

  res.json(enriched);
});

router.post('/news', async (req, res) => {
  const { authorId, text, images = [] } = req.body || {};
  if (!authorId || !text) {
    return res.status(400).json({ error: 'authorId & text required' });
  }

  const created = await addNews({
    authorId: String(authorId),
    text,
    images,
  });

  const io = req.app.get('io');
  if (io) {
    io.emit('news:new', created);
  }

  res.status(201).json(created);
});

router.patch('/news/:id/toggle', async (req, res) => {
  const { active } = req.body || {};
  const upd = await toggleNews(req.params.id, active);
  if (!upd) return res.status(404).json({ error: 'Not found' });

  const io = req.app.get('io');
  if (io) {
    io.emit('news:changed');
  }

  res.json(upd);
});

export default router;
