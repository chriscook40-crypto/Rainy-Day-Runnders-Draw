// Renders an episode, or one slice of it.
//   node tools/render.mjs --episode ID [--height 1080] [--fps 30] [--from 0 --to 10] [--shard 1/8] [--out out]
//   node tools/render.mjs --episode ID --short NAME          an upright YouTube Short from episodes/ID/shorts.json
//   node tools/render.mjs --episode ID --stills 2,8.5,12     saves pictures only (quick look)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { once } from 'node:events';
import { chromium } from 'playwright';
import { mixAudio } from './mix.mjs';
const a = {}; process.argv.slice(2).forEach((v, i, l) => { if (v.startsWith('--')) a[v.slice(2)] = l[i + 1]; });
const id = a.episode ?? '000-night-match-pilot', short = a.short && JSON.parse(fs.readFileSync(`episodes/${id}/shorts.json`)).find(s => s.name === a.short), H = +(a.height ?? (short ? 1920 : 1080)), fps = +(a.fps ?? 30), out = a.out ?? 'out', root = path.resolve('.');
if (!/^[\w-]+$/.test(id)) throw Error('Bad episode name');
if (a.short && !short) throw Error('No short with that name'); if (short) { a.from ??= short.from; a.to ??= short.to; }
fs.mkdirSync(out, { recursive: true });
const RATE = H > 1080 ? '20M' : '10M'; // keeps a 10-minute 4K file under GitHub's 2 GB limit
const type = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root)) return r.writeHead(403).end(); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1'); await once(srv, 'listening');
const br = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await br.newPage({ viewport: short ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: H / (short ? 1920 : 1080) });
p.on('pageerror', e => { console.error(String(e)); process.exit(1); });
await p.goto(`http://127.0.0.1:${srv.address().port}/engine/index.html?episode=${id}${short ? '&short=' + short.name : ''}`); await p.waitForFunction('window.ready', null, { timeout: 120000 });
const total = await p.evaluate('duration'), shot = async (t, o = {}) => { await p.evaluate(t => draw(t), t); return p.screenshot({ type: 'jpeg', quality: 94, ...o }); };
const t0 = Date.now();
if (a.stills) for (const t of a.stills.split(',')) await shot(+t, { path: `${out}/still-${t}.jpg` });
else {
  let from = Math.round((a.from ?? 0) * fps), to = Math.min(Math.round((a.to ?? total) * fps), Math.round(total * fps)); const range = [from / fps, to / fps];
  let name = 'video'; if (a.shard) { const [k, n] = a.shard.split('/').map(Number), len = to - from, s = from; from = s + Math.floor(len * (k - 1) / n); to = s + Math.floor(len * k / n); name = `part-${String(k).padStart(3, '0')}`; }
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-vf', `scale=-2:${H}:out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-c:v', 'libx264', '-crf', '24', '-maxrate', RATE, '-bufsize', RATE, '-preset', 'medium', '-g', fps, '-video_track_timescale', '90000', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${out}/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = from; f < to; f++) { if (!ff.stdin.write(await shot(f / fps))) await once(ff.stdin, 'drain'); if ((f - from) % 60 === 0) console.log(`frame ${f - from}/${to - from}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) process.exit(code);
  if (!a.shard) { await mixAudio(id, `${out}/audio.wav`); const m = spawn('ffmpeg', ['-v', 'error', '-y', '-i', `${out}/video.mp4`, '-ss', range[0], '-t', range[1] - range[0], '-i', `${out}/audio.wav`, '-c:v', 'copy', ...(short ? ['-af', `afade=t=out:st=${range[1] - range[0] - 0.6 - (short.quiet ?? 0)}:d=0.6`] : []), '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${out}/${id}${short ? '-short-' + short.name : ''}.mp4`], { stdio: 'inherit' }); await once(m, 'close'); }
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s`); await br.close(); srv.close();
