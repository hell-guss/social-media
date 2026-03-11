import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';
import logger, { logError } from './logger.js';
import users from './routes/users.js';
import news from './routes/news.js';
import auth from './routes/auth.js';
import dm from './routes/dm.js';
import { addDmMessage } from './dataStore.js';

const DEFAULT_ADMIN_DATA_DIR = path.resolve(process.cwd(), '../../LABA_3/data');
const DEFAULT_ADMIN_PUBLIC_DIR = path.resolve(process.cwd(), '../../LABA_3/public');

if (!process.env.ADMIN_DATA_DIR) {
  process.env.ADMIN_DATA_DIR = DEFAULT_ADMIN_DATA_DIR;
}
if (!process.env.ADMIN_PUBLIC_DIR) {
  process.env.ADMIN_PUBLIC_DIR = DEFAULT_ADMIN_PUBLIC_DIR;
}

const DATA_DIR = process.env.ADMIN_DATA_DIR;
const PUBLIC_DIR = process.env.ADMIN_PUBLIC_DIR;

console.log('SERVER START.');
console.log('→ ADMIN_DATA_DIR =', DATA_DIR);
console.log('→ ADMIN_PUBLIC_DIR =', PUBLIC_DIR);

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/static', express.static(PUBLIC_DIR));

app.use(
  '/static/img/placeholder-avatar.jpg',
  express.static(path.join(PUBLIC_DIR, 'img', 'placeholder-avatar.jpg'))
);

app.use((req, _res, next) => {
  req.dataDir = DATA_DIR;
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', users);
app.use('/api', news);
app.use('/api', auth);
app.use('/api', dm);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true, credentials: true } });
app.set('io', io);

io.on('connection', (socket) => {
  socket.emit('hello', 'Message from server');

  socket.on('chat:send', (msg) => {
    const time = new Date().toLocaleTimeString();
    io.emit('chat:msg', {
      message: `${time} ${msg?.from || 'anon'}: ${msg?.text || ''}`,
    });
  });

  socket.on('auth:login', (p) => {
    const uid = Number(p?.userId) || String(p?.userId);
    if (uid) {
      socket.data.userId = uid;
      socket.join(`user:${uid}`);
    }
  });

  socket.on('dm:send', async (p) => {
    const from = socket.data.userId || p?.from;
    const to = p?.to;
    const text = (p?.text || '').toString().slice(0, 1000);
    if (!from || !to || !text) return;
    const chatId = [String(from), String(to)].sort().join(':');
    const ts = new Date().toISOString();

    const payload = { chatId, from, to, text, ts };

    io.to(`user:${from}`).to(`user:${to}`).emit('dm:msg', payload);

    await addDmMessage(payload);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`User module server on http://localhost:${PORT}`);
});

process.on('unhandledRejection', logError);
process.on('uncaughtException', logError);
