import numpy as np, wave, math, sys, os
OUT_WAV = sys.argv[1] if len(sys.argv) > 1 else 'music.wav'
sys.argv = ['x', 'audio']
import importlib.util
spec = importlib.util.spec_from_file_location('r', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render.py'))
R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)

SR = 44100
N = int(R.DUR * SR)
t = np.arange(N) / SR
out = np.zeros((N, 2))
rng = np.random.default_rng(int(R.CFG.get('seed', 3)))

def env(a, d, n):
    e = np.ones(n)
    na = int(a * SR); e[:na] = np.linspace(0, 1, na)
    e[na:] *= np.exp(-np.arange(n - na) / (d * SR))
    return e

def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N: return
    n = min(len(sig), N - i)
    out[i:i+n, 0] += sig[:n] * gain * (1 - pan) / 1.0
    out[i:i+n, 1] += sig[:n] * gain * (1 + pan) / 1.0

def lowpass(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

# dark drone (A minor) that rises in tension until the fall
tens = np.clip((t - 1.5) / (R.T_FALL - 1.5), 0, 1) * (t < R.T_FALL)
drone = 0.22 * np.sin(2*np.pi*55*t) + 0.12 * np.sin(2*np.pi*82.4*t + 0.3) + 0.06*np.sin(2*np.pi*110.3*t)
drone *= (0.6 + 0.4*np.sin(2*np.pi*0.25*t)) * np.clip(t/1.0, 0, 1)
drone *= np.where(t < R.T_FALL, 1.0, np.exp(-(t - R.T_FALL) * 0.5) * 0.7 + 0.3)
# tension tone gliding up
f = 220 + 220 * tens
ph = 2*np.pi*np.cumsum(f)/SR
tone = 0.07 * tens * (np.sin(ph) + 0.5*np.sin(2*ph*1.005))
out[:, 0] += drone + tone; out[:, 1] += drone + tone*0.9

# kick-like heartbeat for obsession footsteps; soft tick for discipline footsteps
def kick():
    n = int(0.25*SR); tt = np.arange(n)/SR
    fr = 45 + 90*np.exp(-tt*30)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.exp(-tt*14)
def tick():
    n = int(0.08*SR); tt = np.arange(n)/SR
    nz = rng.standard_normal(n)
    return (np.sin(2*np.pi*900*tt)*0.5 + nz*0.25) * np.exp(-tt*60)
K, TK = kick(), tick()

prev_o = prev_d = None
for fi in range(R.NF):
    tt = fi / R.FPS
    so = int(math.floor(R.obs_s(tt))); sd = int(math.floor(R.disc_s(tt)))
    if prev_o is not None and so != prev_o and tt < R.T_FALL:
        add(K, tt, -0.2, 0.55 + 0.35 * R.damage(tt))
    if prev_d is not None and sd != prev_d:
        add(TK, tt, 0.25, 0.35)
    prev_o, prev_d = so, sd

# fall impact: low boom + noise thud
n = int(1.6*SR); tt = np.arange(n)/SR
boom = np.sin(2*np.pi*np.cumsum(38 + 60*np.exp(-tt*8))/SR) * np.exp(-tt*2.5)
thud = lowpass(rng.standard_normal(n), 0.05) * np.exp(-tt*9) * 3
add(boom*0.9 + thud, R.T_FALL + 0.6, 0, 0.9)

# reverse swell before spotlight, then warm major chord + chime
n = int(1.2*SR); tt = np.arange(n)/SR
sw = lowpass(rng.standard_normal(n), 0.08) * (tt/1.2)**2 * 0.8
add(sw, 12.3)
start = 13.5
n = N - int(start*SR); tt = np.arange(n)/SR
pad = sum(np.sin(2*np.pi*fq*tt + i) for i, fq in enumerate([220, 277.2, 329.6, 440, 554.4]))
pad *= 0.06 * np.clip(tt/1.2, 0, 1)
add(pad, start)
for i, fq in enumerate([880, 1108.7, 1318.5, 1760]):
    n = int(2.5*SR); tt = np.arange(n)/SR
    add(np.sin(2*np.pi*fq*tt) * np.exp(-tt*2.2) * 0.12, 13.7 + i*0.18, (-0.3 + i*0.2))

# simple reverb (feedback delays)
for d, g in ((0.043, 0.35), (0.071, 0.3), (0.113, 0.25), (0.167, 0.2)):
    k = int(d*SR)
    tmp = out.copy()
    for rep in range(3):
        out[k*(rep+1):] += tmp[:-k*(rep+1)] * (g ** (rep+1)) * 0.5

# fades and normalize
fade = np.clip(t/0.4, 0, 1) * np.clip((R.DUR - t)/0.8, 0, 1)
out *= fade[:, None]
out /= np.max(np.abs(out)) + 1e-9
out *= 0.89
pcm = (out * 32767).astype(np.int16)
with wave.open(OUT_WAV, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')
