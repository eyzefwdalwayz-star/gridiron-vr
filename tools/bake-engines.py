"""Builds the vehicle sounds: engines fired cylinder by cylinder through a modelled exhaust, plus starter, horn, crash, tyres and pops, and the blasters.
Everything is worked out on a circle (FFT), so every loop joins up with itself. Each loop is written with some of itself on both ends,
so the little delay an mp3 adds does not matter. Run: python3 tools/bake-engines.py   (needs numpy and ffmpeg)"""
import json, os, subprocess, sys, wave
import numpy as np
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio')
R = np.random.default_rng(7)
PAD = 0.12
def eq(f, bands):
    g = np.ones_like(f)
    for c, w, db in bands: g *= 10 ** (db / 20 * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / c) / w) ** 2))
    return g
def lp(f, c, n=2): return 1 / np.sqrt(1 + (f / c) ** (2 * n))
def hp(f, c, n=2): return 1 / np.sqrt(1 + (c / np.maximum(f, 0.1)) ** (2 * n))
def filt(x, fn):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F * fn(f), len(x))
def norm(x, rms=0.17): x = x - x.mean(); return x * rms / (np.sqrt((x ** 2).mean()) + 1e-9)
# angle of each fire over two turns of the crank, which bank it goes to
def even(n, banks=2): return [(720 * i / n, i % banks) for i in range(n)]
V8X = [(90 * i, b) for i, b in enumerate([0, 1, 1, 0, 1, 0, 0, 1])]
ENG = {
 'razor':   dict(fire=even(10), rpm=[1050, 3600, 7400], pipe=[0.62, 0.66], refl=0.55, damp=3600, lope=0.10, rasp=0.55, mech=0.30, whine=0.10, drive=2.6, bands=[(180, .7, 2), (620, .55, 6), (1500, .6, 7), (3200, .6, 4)], lo=[16, 40, 30, 12, 2], hi=[1, 13, 54, 26, 6], top=9500, low=45, horn=[415, 523], hr=0.8),
 'regent':  dict(fire=even(6, 1), rpm=[760, 2500, 5400], pipe=[1.25, 1.25], refl=0.5, damp=1900, lope=0.06, rasp=0.32, mech=0.16, whine=0.05, drive=1.9, bands=[(110, .7, 5), (330, .5, 5), (900, .6, 3), (2400, .7, -2)], top=6000, low=38, horn=[392, 494], hr=0.6, turbo=0.10),
 'boulder': dict(fire=V8X, rpm=[640, 1800, 3900], pipe=[1.9, 2.05], refl=0.58, damp=1300, lope=0.10, rasp=0.26, mech=0.12, whine=0.02, drive=2.0, bands=[(75, .7, 7), (190, .6, 5), (520, .6, 2), (2000, .9, -4)], lo=[34, 46, 16, 3.5, .5], hi=[10, 44, 35, 10, 1], top=4200, low=30, horn=[311, 392], hr=0.9),
 'breeze':  dict(fire=V8X, rpm=[600, 2000, 4500], pipe=[1.45, 1.62], refl=0.62, damp=2100, lope=0.24, rasp=0.42, mech=0.2, whine=0.0, drive=2.7, bands=[(90, .6, 6), (240, .5, 6), (700, .6, 4), (1700, .7, 2)], top=5600, low=34, horn=[262, 330], hr=1.2),
 'cart':    dict(fire=[(0, 0), (270, 0)], rpm=[1150, 2500, 4300], pipe=[0.8, 0.8], refl=0.4, damp=2400, lope=0.10, rasp=0.4, mech=0.42, whine=0.05, drive=1.8, bands=[(140, .6, 5), (420, .5, 5), (1100, .6, 3), (3000, .7, 0)], top=6500, low=50, horn=[466, 466], hr=1.0)}
BANDS = [(0, 100), (100, 300), (300, 1000), (1000, 3000), (3000, 20000)]
def balance(x, want, lim=20):
    # headset speakers have no real bass, so the growl has to sit in the middle: pull the five bands to these shares
    for _ in range(4):
        F = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); s = [F[(f >= a) & (f < b)].sum() / F.sum() + 1e-6 for a, b in BANDS]
        g = [np.clip(10 * np.log10(w / 100 / q), -lim, lim) * 0.8 for w, q in zip(want, s)]
        x = filt(x, lambda f: 10 ** (np.interp(np.log2(np.maximum(f, 20)), np.log2([55, 175, 550, 1750, 5500]), g) / 20))
    return x
def loop(E, rpm, k, secs):
    cyc = 120.0 / rpm; nc = max(6, round(secs / cyc)); n = int(round(nc * cyc * SR)); f = np.fft.rfftfreq(n, 1 / SR); dt = 1 / SR
    load = [0.25, 0.7, 1.0][k]; tr = np.zeros((2, n)); mech = np.zeros(n)
    # every cylinder is a little different, and at idle every fire is too
    cylg = 1 + R.normal(0, 0.09, len(E['fire'])); wob = E['lope'] * [1.0, 0.35, 0.15][k]; j = [0.012, 0.005, 0.0025][k]
    slow = np.fft.irfft(np.r_[0, R.normal(size=5) + 1j * R.normal(size=5), np.zeros(max(0, nc // 2 + 1 - 6))][:nc // 2 + 1], nc) if nc > 12 else np.zeros(nc); slow = slow / (np.abs(slow).max() + 1e-9)
    for c in range(nc):
        for i, (a, b) in enumerate(E['fire']):
            t = ((c + a / 720 + R.normal(0, j)) * cyc / dt) % n; g = cylg[i] * (1 + R.normal(0, wob) + slow[c] * wob * 0.8); q = int(t); fr = t - q
            tr[b, q % n] += g * (1 - fr); tr[b, (q + 1) % n] += g * fr
        for i in range(len(E['fire']) * 2):
            mech[int((c + i / (len(E['fire']) * 2) + R.normal(0, 0.002)) * cyc / dt) % n] += 0.5 + 0.5 * R.random()
    tm = np.arange(n) * dt; w = np.clip(0.055 * cyc, 0.00045, 0.0032)
    pul = (tm / w) * np.exp(1 - tm / w) - 0.32 * (tm / (w * 3.2)) * np.exp(1 - tm / (w * 3.2)); P = np.fft.rfft(pul)
    env = np.fft.rfft(np.exp(-tm / (w * 1.6))); out = np.zeros(n)
    for b in (0, 1):
        if not tr[b].any(): continue
        T = np.fft.rfft(tr[b]); D = 2 * E['pipe'][b] / 400.0; ref = -E['refl'] * lp(f, E['damp'], 1) * np.exp(-2j * np.pi * f * D); D2 = D * 0.37; ref2 = -0.35 * E['refl'] * lp(f, E['damp'] * 1.6, 1) * np.exp(-2j * np.pi * f * D2)
        H = 1 / (1 - ref - ref2); x = np.fft.irfft(T * P * H, n); x /= np.abs(x).max() + 1e-9
        e = np.maximum(0, np.fft.irfft(T * env, n)); e /= e.max() + 1e-9; nz = np.fft.irfft(np.fft.rfft(R.normal(size=n)) * hp(f, 500) * lp(f, 5200, 1) * H, n); nz /= nz.std() * 3
        x = x + E['rasp'] * load ** 0.6 * nz * e ** 1.3 * 0.9; out += x * (1.0 if b == 0 else 0.86)
    m = np.fft.irfft(np.fft.rfft(mech) * np.fft.rfft(np.exp(-tm / 0.0011) * np.sin(2 * np.pi * 3100 * tm) + 0.6 * np.exp(-tm / 0.002) * np.sin(2 * np.pi * 1750 * tm)), n); m /= np.abs(m).max() + 1e-9
    out = out / (np.abs(out).max() + 1e-9) + E['mech'] * m * [0.5, 0.3, 0.2][k]
    base = nc / (n * dt)                                  # turns of the cam a second: whole number of them in the loop
    for h, g in ((23, 1), (46, 0.4)): out += E['whine'] * load * 0.5 * g * np.sin(2 * np.pi * base * h * 2 * tm + 0.4 * np.sin(2 * np.pi * base * tm))
    if E.get('turbo') and k: 
        c = round(5200 * n * dt) / (n * dt); out += E['turbo'] * load * 0.2 * np.sin(2 * np.pi * c * tm) + E['turbo'] * filt(R.normal(size=n), lambda f: hp(f, 4200) * lp(f, 7500)) * load
    out = np.tanh(out / (np.abs(out).max() + 1e-9) * E['drive']) ; out = filt(out, lambda f: eq(f, E['bands']) * hp(f, E['low'], 2) * lp(f, E['top'] * [0.55, 0.8, 1.0][k], 2))
    out = balance(out, [w * (1 - q) + v * q for w, v, q in zip(E.get('lo', [24, 46, 22, 7, 1]), E.get('hi', [5, 34, 42, 16, 3]), [[0, .55, 1][k]] * 5)]); return norm(np.tanh(out / (np.abs(out).max() + 1e-9) * 1.6))
def fade(x, a=0.003, b=0.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb) ** 2; return x
def horn(E):
    n = int(0.75 * SR); t = np.arange(n) / SR; x = np.zeros(n); g = np.minimum(1, t / 0.018) * np.minimum(1, (0.75 - t) / 0.07)
    for f0 in E['horn']:
        fr = f0 * (1 - 0.03 * np.exp(-t / 0.03)); ph = 2 * np.pi * np.cumsum(fr) / SR
        for h in range(1, 22): x += np.sin(h * ph + h * h * 0.31) / h ** E['hr']
        f0 *= 1.0
    x = np.tanh(x / np.abs(x).max() * 2.2); return norm(filt(x * g, lambda f: hp(f, 220) * lp(f, 5200) * eq(f, [(900, .5, 5), (2100, .5, 7)])), 0.2)
def starter(E, sup):
    n = int(0.62 * SR); t = np.arange(n) / SR; x = np.zeros(n); beat = 11.5 if sup else 9
    f = 300 + 40 * np.sin(2 * np.pi * beat * t) + 90 * np.minimum(1, t / 0.1); ph = 2 * np.pi * np.cumsum(f) / SR
    for h, g in ((1, .5), (2, .6), (3.01, .5), (5.02, .35), (7.9, .2)): x += g * np.sin(h * ph + 0.3 * np.sin(2 * np.pi * beat * t))
    am = 0.55 + 0.45 * np.maximum(0, np.sin(2 * np.pi * beat * t)) ** 0.7; x = x * am + 0.5 * R.normal(size=n) * am; x = filt(x, lambda f: hp(f, 160) * lp(f, 4200) * eq(f, [(1300, .7, 5)]))
    c = int(0.012 * SR); x[:c] += R.normal(size=c) * np.linspace(3, 0, c); return fade(norm(x, 0.12), 0.002, 0.09)
def modes(n, fs, ds, gs):
    t = np.arange(n) / SR; return sum(g * np.exp(-t / d) * np.sin(2 * np.pi * f * t + p) for f, d, g, p in zip(fs, ds, gs, R.random(len(fs)) * 6.28))
def crash():
    n = int(1.5 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    x += 1.5 * np.exp(-t / 0.075) * np.sin(2 * np.pi * (52 + 70 * np.exp(-t / 0.03)) * t); x += 1.1 * np.exp(-t / 0.05) * filt(R.normal(size=n), lambda f: lp(f, 1500))
    fs = R.uniform(180, 3400, 46); x += 0.16 * modes(n, fs, 0.03 + 0.13 * R.random(46) * (900 / (fs + 500)), R.uniform(.3, 1, 46))
    for _ in range(26):                                 # sheet metal folding, a lot of small cracks
        s = int(R.exponential(0.11) * SR); 
        if s > n - 4000: continue
        m = int(R.uniform(900, 3600)); f = R.uniform(400, 4200); q = np.arange(m) / SR; x[s:s + m] += R.uniform(.1, .5) * np.exp(-q / R.uniform(.004, .02)) * (np.sin(2 * np.pi * f * q) + 0.8 * R.normal(size=m))
    for _ in range(60):                                 # bits of trim and glass
        s = int((0.06 + R.exponential(0.24)) * SR)
        if s > n - 5000: continue
        f = R.uniform(3500, 9500); q = np.arange(4000) / SR; x[s:s + 4000] += R.uniform(.02, .11) * np.exp(-q / R.uniform(.006, .03)) * np.sin(2 * np.pi * f * q)
    x = balance(x, [22, 24, 26, 20, 8]); return fade(np.tanh(x / np.abs(x).max() * 2.2) * 0.9, 0.0005, 0.25)
def door():
    n = int(0.36 * SR); t = np.arange(n) / SR; x = 1.0 * np.exp(-t / 0.04) * np.sin(2 * np.pi * (72 + 50 * np.exp(-t / 0.012)) * t) + 0.5 * np.exp(-t / 0.018) * filt(R.normal(size=n), lambda f: lp(f, 900)) + 0.1 * modes(n, [240, 410, 660, 1150], [.05, .03, .025, .012], [1, .8, .5, .5])
    s = int(0.022 * SR); x[s:] += 0.16 * np.exp(-t[:n - s] / 0.004) * np.sin(2 * np.pi * 2300 * t[:n - s]); return fade(x * 0.75, 0.0008, 0.08)
def pop():
    n = int(0.3 * SR); t = np.arange(n) / SR; x = np.exp(-t / 0.022) * filt(R.normal(size=n), lambda f: lp(f, 2400) * hp(f, 90)) * 4 + np.exp(-t / 0.035) * np.sin(2 * np.pi * (95 + 90 * np.exp(-t / 0.01)) * t); return fade(np.tanh(x * 1.6) * 0.7, 0.0004, 0.12)
def shift():
    n = int(0.16 * SR); t = np.arange(n) / SR; return fade(0.6 * np.exp(-t / 0.012) * filt(R.normal(size=n), lambda f: hp(f, 300) * lp(f, 3000)) * 2 + 0.4 * np.exp(-t / 0.03) * np.sin(2 * np.pi * 130 * t), 0.0005, 0.05)
def roll(n, bands, am):
    x = filt(R.normal(size=n), bands); e = filt(R.normal(size=n), lambda f: lp(f, 9)); e = e / e.std(); return norm(x * np.clip(1 + am * e, 0.15, 3))
def shot(n, crack, body, bdec, thump, tdec, tail, tdur, echoes, drive, low=60):
    n = int(n * SR); t = np.arange(n) / SR; N = lambda: R.normal(size=n)
    x = crack * np.exp(-t / 0.0011) * filt(N(), lambda f: hp(f, 1800, 1)) + crack * 0.55 * np.exp(-t / 0.006) * filt(N(), lambda f: hp(f, 900, 1) * lp(f, 9000, 1))
    for f, d, g in body: x += g * np.exp(-t / (bdec * d)) * filt(N(), lambda q, f=f: lp(q, f, 1) * hp(q, 90, 1))
    ph = 2 * np.pi * np.cumsum(thump[1] + (thump[0] - thump[1]) * np.exp(-t / 0.014)) / SR; x += thump[2] * np.exp(-t / tdec) * np.sin(ph + 0.6)
    x = np.tanh(x * drive) * np.minimum(1, t / 0.0002)          # the loud part flattens out, the way a microphone hears it
    dry = x.copy(); w = filt(N(), lambda f: hp(f, 110, 1) * lp(f, 1500, 1)); w /= w.std(); y = tail * w * np.exp(-t / tdur) * np.minimum(1, t / 0.02) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.1 * t + 1))
    for d, g, c in echoes:
        s = int(d * SR); e = filt(np.r_[dry[: int(0.12 * SR)] * np.linspace(1, 0, int(0.12 * SR)), np.zeros(n - int(0.12 * SR))], lambda f, c=c: lp(f, c, 1) * hp(f, 120, 1)); y[s:] += g * e[: n - s]
    x = filt(x + y, lambda f: hp(f, low, 1) * eq(f, [(320, .6, 3), (2600, .7, 3)])); x = balance(x, [14, 30, 29, 18, 9], 11); x = np.tanh(x / np.abs(x).max() * 1.5); return fade(x / np.abs(x).max() * 0.92, 0.00005, 0.12)
def clack(parts, dur, seed=0):
    """metal on metal: each part is (when, how hard, main pitch, ring time)"""
    n = int(dur * SR); x = np.zeros(n); q = np.arange(n) / SR
    for at, g, f, d in parts:
        s = int(at * SR); t = q[: n - s]; k = np.array([1, 1.47, 2.09, 2.76, 3.9]) * f * R.uniform(.97, 1.03, 5)
        y = sum(a * np.exp(-t / (d * b)) * np.sin(2 * np.pi * h * t + c) for a, b, h, c in zip([1, .7, .5, .4, .25], [1, .8, .6, .45, .3], k, R.random(5) * 6)); y += 1.5 * np.exp(-t / 0.0022) * R.normal(size=n - s) + 0.7 * np.exp(-t / 0.012) * np.sin(2 * np.pi * f * 0.16 * t); x[s:] += g * y
    x = filt(x, lambda f: hp(f, 180, 1) * lp(f, 8500, 1)); return fade(x / np.abs(x).max() * 0.8, 0.0002, 0.03)
def slide_noise(x, a, b, g):
    i, j = int(a * SR), int(b * SR); w = filt(R.normal(size=j - i), lambda f: hp(f, 900, 1) * lp(f, 5200, 1)); x[i:j] += g * w / w.std() * np.sin(np.linspace(0, np.pi, j - i)) * 0.12; return x
def guns():
    pis = lambda: shot(0.95, 2.6, [(3400, 1, 1.5), (900, 1.7, 1.3)], 0.022, (210, 74, 1.4), 0.05, 0.075, 0.17, [(0.085, .16, 1900), (0.19, .1, 1200), (0.33, .05, 800)], 1.5)
    aut = lambda: shot(0.6, 2.2, [(4200, 1, 1.5), (1300, 1.5, 1.1)], 0.015, (240, 92, 1.1), 0.032, 0.055, 0.11, [(0.07, .12, 2100), (0.16, .07, 1300)], 1.5, 80)
    pmp = shot(1.6, 2.2, [(2600, 1, 1.7), (650, 2, 2.1)], 0.045, (170, 48, 2.0), 0.11, 0.11, 0.33, [(0.1, .22, 1500), (0.24, .15, 950), (0.45, .08, 650)], 1.7, 42)
    n = int(1.1 * SR); t = np.arange(n) / SR                    # the tube: a deep cough of air, then the rush of the ball leaving
    a = 1.8 * np.exp(-t / 0.09) * np.sin(2 * np.pi * np.cumsum(62 + 120 * np.exp(-t / 0.02)) / SR) + 1.6 * np.exp(-t / 0.05) * filt(R.normal(size=n), lambda f: lp(f, 900, 1)) * 2 + 0.5 * np.minimum(1, t / 0.05) * np.exp(-t / 0.22) * filt(R.normal(size=n), lambda f: hp(f, 350, 1) * lp(f, 1900, 1)) * 2 + 0.5 * np.exp(-t / 0.12) * np.sin(2 * np.pi * 172 * t)
    a = np.tanh(a * 1.3) * np.minimum(1, t / 0.0006)
    return [('p0', pis(), False), ('p1', pis(), False), ('a0', aut(), False), ('a1', aut(), False), ('a2', aut(), False), ('s0', pmp, False), ('f0', fade(a * 0.85, 0.0001, 0.2), False),
        ('rack', slide_noise(slide_noise(clack([(0.0, .5, 1500, .012), (0.105, 1, 1050, .02), (0.255, .35, 1700, .01), (0.33, 1.1, 900, .024), (0.345, .5, 2300, .012)], 0.55), 0.01, 0.11, 1.0), 0.24, 0.335, 1.1), False),
        ('out', slide_noise(clack([(0, .8, 2300, .008), (0.05, .45, 900, .014)], 0.26), 0.02, 0.17, 1.0), False), ('in', slide_noise(clack([(0.0, .3, 1300, .01), (0.075, 1, 820, .02), (0.088, .7, 2100, .01)], 0.28), 0.005, 0.08, 1.0), False),
        ('slide', slide_noise(clack([(0, .5, 1900, .01), (0.07, 1, 1250, .02), (0.082, .6, 2700, .012)], 0.3), 0.005, 0.07, 1.0), False), ('dry', clack([(0, 1, 2700, .006), (0.012, .35, 1500, .008)], 0.12), False),
        ('shell', slide_noise(clack([(0, .5, 1500, .008), (0.055, 1, 1150, .012)], 0.2), 0.005, 0.06, .8), False), ('case', clack([(0, 1, 4300, .05), (0.085, .4, 4700, .04), (0.14, .2, 4500, .03)], 0.32), False), ('grab', clack([(0, .7, 700, .01), (0.02, .4, 1600, .008)], 0.16), False)]
def write(name, segs):
    buf = []; meta = {}; pos = 0.0
    for k, x, lo in segs:
        p = int(PAD * SR)
        y = np.r_[x[-p:], x, x[:p]] if lo else np.r_[np.zeros(p), x, np.zeros(p)]; meta[k] = [round(pos + PAD, 5), round(len(x) / SR, 5)]; buf.append(y); pos += len(y) / SR
    y = np.concatenate(buf); y = np.clip(y, -1, 1); tmp = os.path.join(OUT, name + '.wav')
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32000).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '112k', os.path.join(OUT, name + '.mp3')], check=True); os.remove(tmp); return meta
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); M = {}
    for name, E in ENG.items():
        S = [('l%d' % k, loop(E, r, k, [2.4, 1.5, 1.2][k]), True) for k, r in enumerate(E['rpm'])]
        S += [('horn', horn(E), False), ('start', starter(E, name != 'cart'), False)]; M[name] = dict(rpm=E['rpm'], seg=write('car-' + name, S))
    n = 2 * SR; M['fx'] = dict(seg=write('car-fx', [('crash', crash(), False), ('door', door(), False), ('pop', pop(), False), ('shift', shift(), False),
        ('tyre', roll(n, lambda f: hp(f, 45) * lp(f, 420, 1) * eq(f, [(110, .6, 5)]), 0.22), True), ('skid', roll(n, lambda f: hp(f, 380) * lp(f, 2600, 1) * eq(f, [(820, .4, 8), (1500, .4, 4)]), 0.4), True), ('wind', roll(n, lambda f: hp(f, 120) * lp(f, 900, 1), 0.3), True)]))
    M['guns'] = dict(seg=write('car-guns', guns()))
    M = {k: dict(v, url='assets/audio/car-%s.mp3' % k) for k, v in M.items()}
    print(json.dumps(M, separators=(',', ':')))
