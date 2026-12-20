import { defineConfig } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './public/data-validation.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const scheduleFile = path.join(root, 'data/schedule.json');

function sendJson(res, status, value) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(value));
}

function attachScheduleMiddleware(server) {
  server.middlewares.use(async (req, res, next) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);

      if (pathname === '/api/schedule' && req.method === 'POST') {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 10_000_000) {
            sendJson(res, 413, { error: '数据过大' });
            return;
          }
        }
        let data;
        try {
          data = validate(JSON.parse(body));
        } catch (err) {
          sendJson(res, 400, { error: err instanceof Error ? err.message : '数据无效' });
          return;
        }
        const previous = await fs.readFile(scheduleFile);
        await fs.mkdir(path.join(root, 'backups'), { recursive: true });
        await fs.writeFile(
          path.join(root, 'backups', `schedule-${Date.now()}.json`),
          previous,
        );
        const temp = `${scheduleFile}.tmp`;
        await fs.writeFile(temp, `${JSON.stringify(data, null, 2)}\n`);
        await fs.rename(temp, scheduleFile);
        sendJson(res, 200, { saved: true });
        return;
      }

      if (pathname === '/schedule.json' && (req.method === 'GET' || req.method === 'HEAD')) {
        const content = await fs.readFile(scheduleFile);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(req.method === 'HEAD' ? undefined : content);
        return;
      }
    } catch {
      sendJson(res, 500, { error: '文件不存在或服务暂时无法读取' });
      return;
    }
    next();
  });
}

const schedulePlugin = {
  name: 'guam-shuttle-schedule-api',
  configureServer: attachScheduleMiddleware,
  configurePreviewServer: attachScheduleMiddleware,
};

export default defineConfig({
  plugins: [schedulePlugin],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
