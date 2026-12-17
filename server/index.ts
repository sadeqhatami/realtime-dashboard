import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { WebSocketServer, WebSocket } from 'ws';
import { appendSample, type Sample } from '../shared/model.ts';

const root = resolve('dist');
const services = ['Gateway', 'Catalog', 'Notifications'];
const mime: Record<string,string> = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json'};
let sequence = 0;
let history: Sample[] = [];
const server = createServer((req,res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  if (path === '/api/health') { res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({status:'ok', source:'synthetic'})); return; }
  if (path === '/api/snapshot') { res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({type:'snapshot', samples:history})); return; }
  if (req.method !== 'GET') {res.writeHead(405);res.end();return;}
  const file = resolve(root, '.' + path);
  const safe = file.startsWith(root + sep) && existsSync(file) && statSync(file).isFile();
  const target = safe ? file : resolve(root,'index.html');
  if (!existsSync(target)) {res.writeHead(404);res.end('Build the frontend or start Vite.');return;}
  res.writeHead(200, {'Content-Type':mime[extname(target)] ?? 'application/octet-stream'});
  createReadStream(target).pipe(res);
});
const wss = new WebSocketServer({server,path:'/stream',maxPayload:1024});
const alive = new WeakSet<WebSocket>();
wss.on('connection', socket => {
  alive.add(socket);
  socket.on('pong', () => alive.add(socket));
  socket.on('error', () => socket.terminate());
  socket.send(JSON.stringify({type:'snapshot',samples:history}));
});
function tick() {
  for (const service of services) {
    const requests = Math.round(60+Math.random()*150);
    const sample: Sample = {sequence:++sequence,timestamp:new Date().toISOString(),service,requests,
      latencyMs:Math.round(25+Math.random()*105),errors:Math.min(requests, Math.floor(Math.random()*4))};
    history = appendSample(history,sample);
    const payload = JSON.stringify({type:'sample',sample});
    for (const socket of wss.clients) {
      if (socket.bufferedAmount > 256_000) {socket.terminate();continue;}
      if (socket.readyState === WebSocket.OPEN) socket.send(payload);
    }
  }
}
for(let i=0;i<20;i++) tick();
const timer = setInterval(tick,1500);
const heartbeat = setInterval(() => {
  for (const socket of wss.clients) {
    if (!alive.has(socket)) {socket.terminate();continue;}
    alive.delete(socket); socket.ping();
  }
},15000);
server.listen(Number(process.env.PORT ?? 8080), '0.0.0.0');
function shutdown(){clearInterval(timer);clearInterval(heartbeat);for(const socket of wss.clients)socket.terminate();wss.close();server.close();}
process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
