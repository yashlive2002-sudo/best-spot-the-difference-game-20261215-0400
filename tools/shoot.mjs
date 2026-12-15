// Takes the entry's screenshots: serves game/, opens each shots.json scene in a headless
// Chromium browser (Edge or Chrome) over the DevTools protocol at 1280x800, waits for the page to
// mark itself ready, and saves a JPEG. Page errors are printed.
// usage: node tools/shoot.mjs <browser.exe> <out-dir> [quality]
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [browser, outDir, qualityArg] = process.argv.slice(2);
const quality = Number(qualityArg || 84);
const root = fileURLToPath(new URL('..', import.meta.url));
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', '8093'], { stdio: 'ignore' });
const port = 9341;
const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fp-shoot-'))}`, '--window-size=1280,800', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i += 1) {
  try {
    wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
  } catch {
    // not up yet
  }
  await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR:', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('CONSOLE ERROR:', m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((res) => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
for (const shot of shots) {
  await send('Page.navigate', { url: `http://127.0.0.1:8093/index.html${shot.query}` });
  for (let i = 0; i < 100; i += 1) {
    const r = await send('Runtime.evaluate', { expression: 'document.body && document.body.dataset.ready === "1"', returnByValue: true });
    if (r.result?.result?.value === true) break;
    await sleep(100);
  }
  await sleep(150);
  const shotResult = await send('Page.captureScreenshot', { format: 'jpeg', quality });
  const file = join(outDir, shot.name);
  writeFileSync(file, Buffer.from(shotResult.result.data, 'base64'));
  console.log(`${shot.name}: ${statSync(file).size} bytes`);
}
// A short live play: open the gallery, press Enter, click twice, hold BLINK, and save the frame.
await send('Page.navigate', { url: 'http://127.0.0.1:8093/index.html' });
await sleep(800);
const key = async (k, code, type = 'both') => {
  if (type !== 'up') await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code });
  if (type !== 'down') await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
};
const click = async (x, y) => {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
};
await key('Enter', 'Enter');
await sleep(1500);
await click(300, 300);
await click(900, 420);
await key('1', 'Digit1');
await key('3', 'Digit3', 'down');
await sleep(2500);
const live = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
await key('3', 'Digit3', 'up');
writeFileSync(join(outDir, 'live-play.jpg'), Buffer.from(live.result.data, 'base64'));
console.log('live-play.jpg saved');
ws.close();
proc.kill();
server.kill();
process.exit(0);
