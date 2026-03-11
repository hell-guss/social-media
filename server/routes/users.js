import express from 'express';
import { getUsers, getFriends, updateUser, addFriend } from '../dataStore.js';

const router = express.Router();

const strip = (u) => {
  if (!u) return u;
  const { passwordHash, ...rest } = u;
  return rest;
};

router.get('/users', async (req, res) => {
  const { status } = req.query;
  const users = await getUsers();
  const filtered = status ? users.filter((u) => u.status === status) : users;
  res.json(filtered.map(strip));
});

router.get('/users/:id', async (req, res) => {
  const id = req.params.id;
  const users = await getUsers();
  const user = users.find((u) => String(u.id) === String(id));
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(strip(user));
});

router.get('/users/:id/friends', async (req, res) => {
  const id = req.params.id;
  const users = await getUsers();
  const friends = await getFriends();

  const list = friends
    .filter((f) => String(f.userId) === String(id))
    .map((f) => users.find((u) => String(u.id) === String(f.friendId)))
    .filter(Boolean)
    .map(strip);

  res.json(list);
});

router.patch('/users/:id', async (req, res) => {
  const id = req.params.id;
  const upd = await updateUser(id, req.body || {});
  if (!upd) return res.status(404).json({ error: 'Not found' });
  res.json(strip(upd));
});

router.post('/users/:id/friends', async (req, res) => {
  const userId = String(req.params.id);
  const friendId = String(req.body?.friendId || '');

  if (!userId) {
    return res.status(400).json({ error: 'userId required' });
  }
  if (!friendId) {
    return res.status(400).json({ error: 'friendId required' });
  }
  if (userId === friendId) {
    return res.status(400).json({ error: 'cannot add yourself' });
  }

  const users = await getUsers();
  const me = users.find((u) => String(u.id) === userId);
  const friend = users.find((u) => String(u.id) === friendId);
  if (!me || !friend) {
    return res.status(404).json({ error: 'user not found' });
  }

  const friends = await getFriends();
  const already = friends.some(
    (f) => String(f.userId) === userId && String(f.friendId) === friendId
  );
  if (already) {
    return res.json({ ok: true, already: true });
  }

  await addFriend(userId, friendId);
  return res.status(201).json({ ok: true });
});

export default router;
