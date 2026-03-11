import chokidar from 'chokidar';
import path from 'path';
import logger from './logger.js';

export function attachWatchers(io) {
  const dir = process.env.ADMIN_DATA_DIR || path.resolve(process.cwd(), '../admin/data');
  const watcher = chokidar.watch(['users.json','news.json','friends.json'], { cwd: dir, ignoreInitial: true });
  watcher.on('change', (file) => {
    logger.info(`Changed by admin: ${file}`);
    if (file === 'users.json') io.emit('admin:user-status-changed');
    if (file === 'news.json') io.emit('news:changed');
    if (file === 'friends.json') io.emit('friends:changed');
  });
}
