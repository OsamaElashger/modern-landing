import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, statfs } from 'node:fs/promises';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { listApps, manageApp } from './installed-apps.mjs';

const run = promisify(execFile);
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8765);
const applications = {
  notepad: 'notepad.exe',
  calculator: 'calc.exe',
  files: 'explorer.exe',
  paint: 'mspaint.exe'
};
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8'
};

let previous = os.cpus();
let cpuPercent = 0;
let lastSample = Date.now();
let processes = [];
let processRefresh = 0;
let pendingProcesses = false;


function sampleCpu() {
  if (Date.now() - lastSample < 700) return cpuPercent;
  const current = os.cpus();
  let total = 0;
  let idle = 0;
  current.forEach((cpu, index) => {
    const old = previous[index];
    if (!old) return;
    total += Object.values(cpu.times).reduce((a, b) => a + b, 0)
      - Object.values(old.times).reduce((a, b) => a + b, 0);
    idle += cpu.times.idle - old.times.idle;
  });
  if (total > 0) cpuPercent = Math.max(0, Math.min(100, Math.round((1 - idle / total) * 100)));
  previous = current;
  lastSample = Date.now();
  return cpuPercent;
}

async function refreshProcesses() {
  if (process.platform !== 'win32' || pendingProcesses || Date.now() - processRefresh < 15000) return;
  pendingProcesses = true;
  processRefresh = Date.now();
  try {
    const { stdout } = await run('tasklist.exe', ['/FO', 'CSV', '/NH'], { windowsHide: true, timeout: 10000, maxBuffer: 4000000 });
    processes = stdout.split(/\r?\n/).map(line => {
      const fields = [...line.matchAll(/"((?:[^"]|"")*)"/g)].map(match => match[1].replace(/""/g, '"'));
      if (fields.length < 5) return null;
      const digits = fields[4].replace(/[^0-9]/g, '');
      return { name: fields[0], pid: Number(fields[1]), memory: Number(digits) * 1024 };
    }).filter(Boolean).sort((a, b) => b.memory - a.memory).slice(0, 25);
  } catch {
    processes = [];
  } finally {
    pendingProcesses = false;
  }
}

async function metrics() {
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  let disk = null;
  try {
    const drive = path.parse(root).root;
    const info = await statfs(drive);
    disk = { total: info.blocks * info.bsize, free: info.bavail * info.bsize };
  } catch { /* Disk information is unavailable on some systems. */ }
  void refreshProcesses();
  return {
    cpu: sampleCpu(), memory: { total: totalMemory, free: freeMemory },
    disk, uptime: os.uptime(), platform: os.platform(), release: os.release(),
    architecture: os.arch(), cores: os.cpus().length,
    processor: os.cpus()[0]?.model.trim() || 'Unknown', processes,
    timestamp: new Date().toISOString()
  };
}

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  try {
    if (request.method === 'GET' && url.pathname === '/api/metrics') {
      return json(response, 200, await metrics());
    }
    if (request.method === 'GET' && url.pathname === '/api/apps') {
      return json(response, 200, await listApps());
    }
    if (request.method === 'POST' && url.pathname.startsWith('/api/apps/')) {
      const [, , , action, id = ''] = url.pathname.split('/');
      if (!['launch', 'uninstall', 'settings'].includes(action)) return json(response, 400, { error: 'Unknown action' });
      await manageApp(action, id);
      return json(response, 200, { ok: true });
    }
    if (request.method === 'POST' && url.pathname.startsWith('/api/launch/')) {
      const name = url.pathname.split('/').pop();
      if (process.platform !== 'win32' || !Object.hasOwn(applications, name)) {
        return json(response, 400, { error: 'Application unavailable' });
      }
      const child = spawn(applications[name], [], { detached: true, stdio: 'ignore', windowsHide: false });
      child.on('error', () => {});
      child.unref();
      return json(response, 200, { ok: true });
    }
    if (request.method !== 'GET') return json(response, 405, { error: 'Method unavailable' });
    const pathname = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.resolve(root, '.' + pathname);
    if (!file.startsWith(root + path.sep)) return json(response, 404, { error: 'Not found' });
    const type = types[path.extname(file)];
    if (!type) return json(response, 404, { error: 'Not found' });
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': type });
    response.end(body);
  } catch {
    json(response, 404, { error: 'Not found' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('Management is running at http://127.0.0.1:' + port);
});
