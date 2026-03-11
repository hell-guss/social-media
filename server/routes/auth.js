// ~/Документы/sem5/veb/lab_4/server/routes/auth.js
import express from 'express';
import bcrypt from 'bcryptjs';
import {
  getUsers,
  upsertUser,
  updateUser,
  debugDataInfo,
} from '../dataStore.js';
import fs from 'fs/promises';
import path from 'path';

const router = express.Router();

// показать, что сервер реально видит в папке с данными
router.get('/auth/debug-fs', async (req, res) => {
  const info = {
    using: debugDataInfo.dataDir,
    candidatesTried: debugDataInfo.candidates,
    files: [],
  };
  try {
    const files = await fs.readdir(debugDataInfo.dataDir);
    info.files = files;
  } catch (e) {
    info.error = e.message;
  }
  res.json(info);
});

// то же, что и раньше — показать пользователей
router.get('/auth/debug-users', async (req, res) => {
  const users = await getUsers();
  res.json(
    users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      status: u.status,
      hasPasswordHash: !!u.passwordHash,
      password: u.password || null,
      pass: u.pass || null,
      pwd: u.pwd || null,
    })),
  );
});

router.post('/auth/register', async (req, res) => {
  try {
    const { fullName, email, password } = req.body || {};
    if (!fullName || !email || !password) {
      return res
        .status(400)
        .json({ error: 'fullName, email и password обязательны' });
    }

    const users = await getUsers();
    const exists = users.find(
      (u) =>
        String(u.email || '').toLowerCase() ===
        String(email).toLowerCase(),
    );
    if (exists) {
      return res
        .status(409)
        .json({ error: 'Пользователь с таким email уже существует' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await upsertUser({
      fullName,
      email,
      passwordHash,
      role: 'user',
      status: 'active',
    });

    const updated = await updateUser(created.id, {
      avatar: `/static/avatars/${created.id}.jpg`,
    });

    const { passwordHash: _ph, password: _p, pass: _ps, pwd: _pw, ...safe } =
      updated;
    res.status(201).json(safe);
  } catch (e) {
    console.error('[auth/register] error:', e);
    res.status(500).json({ error: 'Internal error' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: 'email и password обязательны' });
    }

    const users = await getUsers();
    const user = users.find(
      (u) =>
        String(u.email || '').toLowerCase() ===
        String(email).toLowerCase(),
    );

    if (!user) {
      return res
        .status(401)
        .json({ error: 'Неверный email или пароль' });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ error: 'Пользователь заблокирован' });
    }

    const plain = String(password);

    if (user.passwordHash) {
      const ok = await bcrypt.compare(plain, user.passwordHash);
      if (!ok) {
        return res
          .status(401)
          .json({ error: 'Неверный email или пароль' });
      }
      const { passwordHash: _ph, password: _p, pass: _ps, pwd: _pw, ...safe } =
        user;
      return res.json(safe);
    }

    if (user.password && String(user.password) === plain) {
      const { password: _p, pass: _ps, pwd: _pw, ...safe } = user;
      return res.json(safe);
    }
    if (user.pass && String(user.pass) === plain) {
      const { pass: _ps, pwd: _pw, ...safe } = user;
      return res.json(safe);
    }
    if (user.pwd && String(user.pwd) === plain) {
      const { pwd: _pw, ...safe } = user;
      return res.json(safe);
    }

    return res.status(401).json({ error: 'Неверный email или пароль' });
  } catch (e) {
    console.error('[auth/login] error:', e);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
