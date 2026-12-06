import { createServer } from 'node:http';
import { parse } from 'node:url';

import next from 'next';
import { WebSocket, WebSocketServer } from 'ws';


const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || 'localhost';
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const sessionsPath = '/ws/sessions';

app.prepare().then(() => {
  const upgradeHandler = app.getUpgradeHandler();
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url ?? '/', true);
    handle(req, res, parsedUrl);
  });

  const wss = new WebSocketServer({ noServer: true });
  let count = 0;

  const broadcast = () => {
    const payload = JSON.stringify({ count });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  };

  server.on('upgrade', (req, socket, head) => {
    const { pathname } = parse(req.url ?? '/', true);
    if (pathname === sessionsPath) {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
      return;
    }
    upgradeHandler(req, socket, head);
  });

  wss.on('connection', (ws) => {
    count += 1;
    broadcast();
    ws.on('close', () => {
      count = Math.max(0, count - 1);
      broadcast();
    });
  });

  server.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
