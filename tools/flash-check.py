# Photosensitive safety check. Usage: python3 tools/flash-check.py video.mp4 [start seconds]
# Counts large flashes: a quarter of the picture getting 10% lighter or darker together, then back. More than 3 in a second fails.
# It is a strict home-made screen, not a certified broadcast test.
import subprocess, sys
W = 576; lin = [(i / 255) ** 2.2 for i in range(256)]; f = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-an', '-vf', 'fps=30,scale=32:18:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
n = len(r) // W; up = [0] * n; dn = [0] * n
if not n: sys.exit('No picture found')
for c in range(W):
    lo = hi = lin[r[c]]; d = 0
    for i in range(n):
        x = lin[r[i * W + c]]
        if d <= 0 and x - lo >= .1 and lo < .8: up[i] += 1; d = 1; hi = x; continue
        if d >= 0 and hi - x >= .1 and x < .8: dn[i] += 1; d = -1; lo = x; continue
        hi = max(hi, x); lo = min(lo, x)
ev = []; last = since = 0
for i in range(n):
    for s, a in ((1, up), (-1, dn)):
        if s != last and sum(a[max(since, i - 4):i + 1]) >= W / 4: ev.append(i); last = s; since = i + 1; break
sec = [sum(1 for e in ev if s <= e < s + 30) / 2 for s in range(0, n, 5)]; bad = [round(t0 + k * 5 / 30, 1) for k, v in enumerate(sec) if v > 3]
print(f'Flash check: {n} frames, worst second has {max(sec)} large flashes'); print('PASS' if not bad else f'FAIL at seconds {bad[:60]}'); sys.exit(1 if bad else 0)
