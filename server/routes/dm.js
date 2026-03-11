// server/routes/dm.js
import express from 'express';
import { getDmBetween, addDmMessage } from '../dataStore.js';

const router = express.Router();

// история между двумя пользователями
router.get('/dm/:me/:other', async (req, res) => {
  const { me, other } = req.params;
  const msgs = await getDmBetween(me, other);
  res.json(msgs);
});

router.post('/dm', async (req, res) => {
  const { from, to, text, ts } = req.body || {};
  if (!from || !to || !text) {
    return res.status(400).json({ error: 'from, to, text required' });
  }
  if (String(from) === String(to)) {
    return res.status(400).json({ error: 'cannot send to self' });
  }

  const chatId = [String(from), String(to)].sort().join(':');
  const payload = {
    chatId,
    from,
    to,
    text: String(text).slice(0, 1000),
    ts: ts || new Date().toISOString()
  };

  const saved = await addDmMessage(payload);

  // если есть сокеты — отправим обоим
  const io = req.app.get('io');
  if (io) {
    io.to(`user:${from}`).to(`user:${to}`).emit('dm:msg', payload);
  }

  res.status(201).json(saved);
});

export default router;
