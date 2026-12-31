"""The four pictures Shift zooms out through after Earth: python3 shift.py <planet maps folder>

Each is a square with a see through background. Where each one holds the picture before it is set
in constants/shiftZoom.ts (CHILD_OFFSETS), and the numbers here must agree with it.
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skylib import *
from deepfield import galaxy
MAPS = sys.argv[1]; OUT = '../../assets/images/shift/'; N = 1080

def save_rgba(rgb, alpha, name):
    a = np.dstack([np.clip(rgb, 0, 1), np.clip(alpha, 0, 1)])
    Image.fromarray((a * 255 + .5).astype(np.uint8), 'RGBA').save(OUT + name, optimize=True); print(name)
def glow_to_rgba(img, name, fade=None):
    """Light on black becomes light on nothing: how bright a point is becomes how solid it is."""
    a = np.clip(img.max(2), 0, 1); rgb = img / np.maximum(a, 1e-4)[..., None]
    save_rgba(rgb, a if fade is None else a * fade, name)

# ── The Solar System ─────────────────────────────────────────────────────────
def tex(n): return np.asarray(Image.open(f'{MAPS}/{n}.webp').convert('RGB')).astype(float) / 255
def solar():
    S = 2; M = N * S; u = M / 100; c = M / 2
    rgb = np.zeros((M, M, 3)); al = np.zeros((M, M))
    yy, xx = np.mgrid[0:M, 0:M].astype(float); r = np.hypot(xx - c, yy - c) / u
    def over(col, a):
        nonlocal rgb, al
        o = a + al * (1 - a); rgb = np.where(o[..., None] > 1e-6, (np.asarray(col) * a[..., None] + rgb * (al * (1 - a))[..., None]) / np.maximum(o, 1e-6)[..., None], 0); al = o
    for R in (7, 10, 17, 25, 32, 39, 45): over((.62, .7, .8), np.clip(1 - np.abs(r - R) / .075, 0, 1) * .34)
    over((.55, .92, 1), np.clip(1 - np.abs(r - 13.5) / .11, 0, 1) * .7)
    rng = np.random.default_rng(5); m = 900; th = rng.uniform(0, 2 * np.pi, m); R = rng.normal(20.8, .75, m)
    belt = np.zeros((M, M, 3)); splat(belt, c + R * u * np.cos(th), c + R * u * np.sin(th), rng.pareto(2.5, m) * 3 + 1.6, np.tile([.82, .76, .68], (m, 1)), sigma=1.5)
    b = np.clip(belt.max(2), 0, .75); over((.82, .76, .68), b)
    # The Sun: a bright disc with its light falling away around it.
    over((1, .80, .48), np.clip(.95 * np.exp(-((r - 2.6).clip(0) / 1.5) ** .85) * np.clip((13 - r) / 6, 0, 1), 0, 1))
    s = tex('sun'); d = r / 2.9; mu = np.sqrt(np.clip(1 - d * d, 0, 1)); hh, ww, _ = s.shape
    la = np.arcsin(np.clip((yy - c) / u / 2.9, -1, 1)); lo = np.arctan2((xx - c) / u / 2.9, mu)
    sx = ((lo / (2 * np.pi) + .5) * (ww - 1)); sy = ((la / np.pi + .5) * (hh - 1))
    st = np.stack([ndi.map_coordinates(s[..., k], [sy, sx], order=1) for k in range(3)], -1)
    st = 1 - (1 - np.clip(st, 0, 1)) * .42 ; st *= (.78 + .22 * mu)[..., None]; over(st, np.clip((1 - d) * 2.9 * u / 1.5, 0, 1))
    P = [('mercury', 7, 40, .85, 0), ('venus', 10, 150, 1.25, 10), ('mars', 17, 250, 1.05, 25), ('jupiter', 25, 200, 2.9, 3), ('saturn', 32, 320, 2.35, 24), ('uranus', 39, 110, 1.65, 80), ('neptune', 45, 20, 1.6, 28)]
    for n, R, deg, pr, tilt in P:
        a = np.radians(deg); px = c + R * u * np.cos(a); py = c + R * u * np.sin(a); pu = pr * u
        X = (xx - px) / pu; Y = (yy - py) / pu; q = X * X + Y * Y; Z = np.sqrt(np.clip(1 - q, 0, 1))
        t = np.radians(tilt); Xr = X * np.cos(t) + Y * np.sin(t); Yr = -X * np.sin(t) + Y * np.cos(t)
        # Lit from the Sun, which is in the middle of the picture, and a little from our side.
        L = np.array([-np.cos(a), -np.sin(a), .75]); L /= np.linalg.norm(L); lam = np.clip(X * L[0] + Y * L[1] + Z * L[2], 0, 1)
        ring = None
        if n == 'saturn':
            k = .42; rr = np.hypot(Xr, Yr / k); im = Image.open(f'{MAPS}/saturn-ring.webp').convert('RGBA'); ra = np.asarray(im).astype(float) / 255
            strip = ra[ra.shape[0] // 2] if ra.shape[1] > ra.shape[0] else ra[:, ra.shape[1] // 2]
            f = (rr - 1.24) / (2.27 - 1.24); ix = np.clip(f, 0, 1) * (len(strip) - 1); inside = (f > 0) & (f < 1)
            if ra.shape[0] == ra.shape[1]:
                h = ra.shape[0] // 2; strip = ra[h, h:]; ix = np.clip(rr / 2.27, 0, 1) * (len(strip) - 1)
            col = np.stack([np.interp(ix, np.arange(len(strip)), strip[:, j]) for j in range(4)], -1); ring = (np.clip(col[..., :3] * 1.05, 0, 1), col[..., 3] * inside * .95)
            back = Yr < 0; over(ring[0] * .9, ring[1] * back)
        T = tex(n); hh, ww, _ = T.shape; la = np.arcsin(np.clip(Yr, -1, 1)); lo = np.arctan2(Xr, np.maximum(Z, 1e-6))
        c3 = np.stack([ndi.map_coordinates(T[..., j], [(la / np.pi + .5) * (hh - 1), ((lo / (2 * np.pi) + .5) % 1) * (ww - 1)], order=1) for j in range(3)], -1)
        over(np.clip(c3 * (.10 + 1.08 * lam ** .8)[..., None], 0, 1), np.clip((1 - np.sqrt(q)) * pu / 1.5, 0, 1))
        if ring: over(ring[0], ring[1] * (~back) * 1.0)
    pre = np.dstack([rgb * al[..., None], al]).reshape(N, S, N, S, 4).mean((1, 3)); save_rgba(pre[..., :3] / np.maximum(pre[..., 3:], 1e-6), pre[..., 3], 'solar-system.png')

# ── The Milky Way: NASA/JPL-Caltech/R. Hurt, turned so the Sun is at the lower left ──
MW_CROP = 1130; SUN_DIR = (-.8192, .5736)
def milky():
    im = Image.open('../../assets/images/milky-way.jpg').convert('RGB'); W = im.width
    # In the picture the Sun is straight above the middle; turn it to SUN_DIR.
    deg = np.degrees(np.arctan2(-1, 0) - np.arctan2(SUN_DIR[1], SUN_DIR[0])); im = im.rotate(deg, Image.BICUBIC)
    o = (W - MW_CROP) // 2; im = im.crop((o, o, o + MW_CROP, o + MW_CROP)).resize((N, N), Image.LANCZOS); a = np.asarray(im).astype(float) / 255
    a = np.clip((a - np.array([5, 7, 12]) / 255) * 1.04, 0, 1); a = a ** 1.32 * 1.12; yy, xx = np.mgrid[0:N, 0:N]; r = np.hypot(xx - N / 2, yy - N / 2) / N
    a = np.clip(a, 0, 1); s = np.clip(a.max(2) * 1.7, 0, 1); fade = np.clip((.497 - r) / .10, 0, 1); fade = fade * fade * (3 - 2 * fade); save_rgba(np.clip(a / np.maximum(s, 1e-3)[..., None], 0, 1), s * fade, 'milky-way.png')
    print('Sun at', [round(v * .1984 * W / MW_CROP, 4) for v in SUN_DIR])

# ── The Local Group ──────────────────────────────────────────────────────────
def local():
    rng = np.random.default_rng(31); img = np.zeros((N, N, 3)); u = N / 100
    im = Image.open('../../assets/images/explore/andromeda.jpg').convert('RGB'); w = int(20 * u); im = im.resize((w, w * 1350 // 1080), Image.LANCZOS); g = np.asarray(im).astype(float) / 255
    h = g.shape[0]; yy, xx = np.mgrid[0:h, 0:w]; dx = xx - w / 2; dy = yy - h / 2; p = np.deg2rad(-52); U = dx * np.cos(p) + dy * np.sin(p); V = -dx * np.sin(p) + dy * np.cos(p)
    m = np.clip(1.25 - np.hypot(U / (w * .56), V / (w * .23)), 0, .5) * 2; g = np.clip(g - .02, 0, 1) ** .82 * 1.35 * m[..., None]
    y0 = int(38 * u - h / 2); x0 = int(70 * u - w / 2); img[y0:y0 + h, x0:x0 + w] += g
    galaxy(img, 79 * u, 54 * u, 1.75 * u, 'sp', .4, .72, [.74, .84, 1.0], 60, rng)
    mw = (50 - 16, 50 + 9)
    for x, y, s, f in ((mw[0] - 3.4, mw[1] + 3.1, .42, 2.2), (mw[0] - 2.1, mw[1] + 4.3, .28, 1.0)): galaxy(img, x * u, y * u, s * u, 'ell', .5, .6, [.86, .9, 1.0], f, rng)
    placed = 0
    # Most of the small ones keep close to one of the two big ones, as they really do.
    while placed < 64:
        k = rng.random(); cx, cy, sp = (mw[0], mw[1], 8) if k < .42 else (70, 38, 9) if k < .82 else (50, 50, 22)
        x = rng.normal(cx, sp); y = rng.normal(cy, sp)
        if not 4 < x < 96 or not 4 < y < 96 or np.hypot(x - 50, y - 50) > 45 or np.hypot(x - mw[0], y - mw[1]) < 3.4: continue
        s = rng.uniform(.22, .55) * u; galaxy(img, x * u, y * u, s, 'sp', rng.uniform(0, 3.1), rng.uniform(.4, 1), rng.choice([[.8, .87, 1.], [1., .9, .78]]), s * rng.uniform(.12, .3), rng); placed += 1
    glow_to_rgba(np.clip(img, 0, 1), 'local-group.png')

# ── Everything we can see ────────────────────────────────────────────────────
def universe():
    S = 1; M = N; rng = np.random.default_rng(77); img = np.zeros((M, M, 3)); c = M / 2; R = M * .47
    # Galaxies gather along threads with emptier places between them.
    web = np.zeros((M, M))
    for cell, a in ((150, 1.), (80, .7)): web += a * np.exp(-(np.abs(fbm(M, M, cell, 3, rng)) / .10) ** 1.1)
    web = web / web.max(); n = 0
    while n < 5200:
        x, y = rng.uniform(0, M, 2); d = np.hypot(x - c, y - c) / R
        if d > .985 or rng.random() > .10 + .9 * web[int(y), int(x)]: continue
        big = rng.random() < .035; size = (rng.pareto(2.8) + 1) * (1.5 if big else .55); size = min(size, 11); kind = 'ell' if rng.random() < .42 else 'sp'
        near = np.array([[.76, .85, 1.], [1., .9, .74], [.92, .94, 1.]][rng.integers(3)]); far = np.array([1., .56, .36]); t = np.clip((d - .35) / .65, 0, 1) ** 1.3
        col = near * (1 - t) + far * t; galaxy(img, x, y, size, kind, rng.uniform(0, 3.1), rng.uniform(.3, 1), col, size ** 1.5 * rng.uniform(.06, .16), rng); n += 1
    out = tonemap(img, exposure=2.0, sat=1.2); out = np.asarray(out).astype(float); out = out / 255 if out.max() > 2 else out
    yy, xx = np.mgrid[0:M, 0:M]; r = np.hypot(xx - c, yy - c) / R
    out = np.clip(out - .015, 0, 1) * np.clip((1 - r) / .02, 0, 1)[..., None]
    # The oldest light, all the way round.
    edge = np.exp(-((r - .995) / .012) ** 2) * .30 + np.exp(-np.clip(1 - r, 0, 9) / .10) * (r < 1) * .17 + np.exp(-np.clip(r - 1, 0, 9) / .016) * (r >= 1) * .17
    e = fbm(M, M, 26, 4, rng); edge *= np.clip(1 + e * .35, .6, 1.4); out = 1 - (1 - out) * (1 - np.clip(edge, 0, 1)[..., None] * np.array([1., .74, .44]))
    glow_to_rgba(out, 'universe.png')

for f in (solar, milky, local, universe):
    if len(sys.argv) < 3 or f.__name__ in sys.argv[2:]: f()
