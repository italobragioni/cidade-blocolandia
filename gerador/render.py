import cairo, math, random, sys, subprocess, os, json
import numpy as np

# ---------- per-video config (theme) ----------
CFG = {}
if os.environ.get('VIDEO_CFG'):
    CFG = json.load(open(os.environ['VIDEO_CFG']))
LABEL_O = CFG.get('perde', 'OBSESSÃO')
LABEL_D = CFG.get('vence', 'DISCIPLINA')
ACCENT = tuple(CFG.get('cor', [1.0, 0.22, 0.20]))
GRADE = tuple(CFG.get('grade', [1.0, 1.0, 1.0]))

W_OUT, H_OUT, FPS, DUR = 1080, 1920, 30, 18.0
NF = int(DUR * FPS)

# ---------- world ----------
D, H, WID = 85.0, 56.0, 520.0
U = (0.60, -0.22)      # ascent axis
V = (-0.85, -0.30)     # width axis (toward back/left)
NSTEPS = 20            # steps 0..19 numbered 1..20; block 19 is landing
LAND_LEN = 3.2         # landing depth in D units
LANE_O = 0.74 * WID    # obsession lane (back)
LANE_D = 0.24 * WID    # discipline lane (front)

def P(x, y, z):
    return (x * U[0] + y * V[0], x * U[1] + y * V[1] - z)

def block_x1(i):
    return (i + 1) * D if i < NSTEPS - 1 else (i + LAND_LEN) * D

def smooth(a, b, t):
    t = min(1, max(0, (t - a) / (b - a)))
    return t * t * (3 - 2 * t)

def lerp(a, b, t):
    return a + (b - a) * t

# ---------- textures ----------
rng = np.random.default_rng(7)
def make_noise(n=512):
    acc = np.zeros((n, n))
    for octave, amp in [(8, 1.0), (32, 0.6), (128, 0.35), (512, 0.25)]:
        g = rng.standard_normal((octave, octave))
        rep = n // octave
        g = np.kron(g, np.ones((rep, rep)))
        # simple box blur for smoothness
        k = max(1, rep // 2)
        if k > 1:
            c = np.cumsum(np.cumsum(np.pad(g, ((k, k), (k, k)), mode='wrap'), 0), 1)
            g = (c[2*k:, 2*k:] - c[:-2*k, 2*k:] - c[2*k:, :-2*k] + c[:-2*k, :-2*k])[:n, :n] / (4*k*k)
        acc += amp * g / (g.std() + 1e-6)
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    v = (acc * 255).astype(np.uint8)
    arr = np.zeros((n, n, 4), np.uint8)
    arr[..., 0] = v; arr[..., 1] = v; arr[..., 2] = v; arr[..., 3] = 255
    surf = cairo.ImageSurface.create_for_data(bytearray(arr.tobytes()), cairo.FORMAT_ARGB32, n, n)
    return surf
NOISE = make_noise()

def plane_matrix(ax, bx, origin):
    # maps (a,b) -> origin + a*ax + b*bx
    return cairo.Matrix(ax[0], ax[1], bx[0], bx[1], origin[0], origin[1])

def textured(ctx, poly, mat, alpha=0.35, scale=1.0):
    ctx.save()
    ctx.new_path()
    ctx.move_to(*poly[0])
    for p in poly[1:]:
        ctx.line_to(*p)
    ctx.close_path()
    ctx.clip()
    pat = cairo.SurfacePattern(NOISE)
    pat.set_extend(cairo.EXTEND_REPEAT)
    m = cairo.Matrix(*mat)
    m.scale(scale, scale)
    m.invert()
    pat.set_matrix(m)
    ctx.set_operator(cairo.OPERATOR_OVERLAY)
    ctx.set_source(pat)
    ctx.paint_with_alpha(alpha)
    ctx.restore()

def poly_path(ctx, pts):
    ctx.new_path(); ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()

# ---------- motion ----------
T_START = 0.35
D_RATE = 19.0 / 13.3          # discipline steps/sec
T_D_TOP = T_START + 19.0 / D_RATE   # reaches landing
T_FALL = float(CFG.get('t_queda', 8.0))
O_FALL_S = 11.35

def disc_s(t):
    if t < T_START: return 0.0
    s = (t - T_START) * D_RATE
    if s < 19.0: return s
    # walk onto landing then stop
    extra = (t - T_D_TOP)
    return 19.0 + min(1.25, extra * D_RATE * (1 - min(1, extra / 1.8) * 0.5))

def obs_s_raw(t):
    # starts one step ahead, accelerates frantically
    if t < T_START: return 1.0
    tt = t - T_START
    return 1.0 + tt * 1.25 + 0.05 * max(0, tt - 1.0) ** 2

O_S_AT_FALL = obs_s_raw(T_FALL)

def obs_s(t):
    return min(obs_s_raw(t), O_S_AT_FALL)

def damage(t):
    return smooth(1.6, T_FALL, t)

# ---------- character ----------
WHITE = (0.95, 0.95, 0.94)
GREY = (0.62, 0.62, 0.63)
INK = (0.08, 0.08, 0.09)
RED = (0.78, 0.07, 0.09)
DRED = (0.45, 0.02, 0.04)

THIGH, SHIN = 64.0, 62.0
HIP_H = 120.0

def foot_world(s, j, lane):
    """foot j (parity) position for progress s. returns (x,z) world"""
    sw = 0.72
    # last step k with parity j such that foot planted: planted on k for s in [k-2+1+sw.., ]
    # foot j planted on step k (k%2==j) during s in [k-1+sw, k+1]; swings k->k+2 during [k+1, k+1+sw]
    k = int(math.floor(s))
    if k % 2 != j:
        k -= 1
    # now k%2==j, k<=s
    # s in [k, k+2)
    if s < k + 1:
        # planted on k? planted on k during [k-1+sw, k+1]
        if s >= k - 1 + sw or True:
            fx, fz = (k + 0.5) * D, (k + 1) * H
            return fx, fz, False, 0.0
    q = (s - (k + 1)) / sw
    if q >= 1:
        k2 = k + 2
        return (k2 + 0.5) * D, (k2 + 1) * H, False, 0.0
    q = max(0.0, q)
    e = q * q * (3 - 2 * q)
    a_x, a_z = (k + 0.5) * D, (k + 1) * H
    b_x, b_z = (k + 2.5) * D, (k + 3) * H
    x = lerp(a_x, b_x, e)
    z = lerp(a_z, b_z, e) + math.sin(math.pi * q) * H * 1.05
    return x, z, True, q

def clamp_steps(x, z, sfinal):
    # landing: feet stay on landing height
    top = NSTEPS * H
    return x, min(z, top)

def ik(hip, foot, L1, L2, bend=1):
    hx, hy = hip; fx, fy = foot
    dx, dy = fx - hx, fy - hy
    d = math.hypot(dx, dy)
    maxd = (L1 + L2) * 0.999
    if d > maxd:
        fx, fy = hx + dx / d * maxd, hy + dy / d * maxd
        dx, dy, d = fx - hx, fy - hy, maxd
    d = max(d, 1e-3)
    a = math.acos(max(-1, min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
    base = math.atan2(dy, dx)
    ang = base - bend * a
    kx, ky = hx + L1 * math.cos(ang), hy + L1 * math.sin(ang)
    return (kx, ky), (fx, fy)

def limb(ctx, pts, col, width=21):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.new_path(); ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.set_source_rgb(*INK); ctx.set_line_width(width + 7); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(width); ctx.stroke()

def mix(c1, c2, t):
    return tuple(lerp(a, b, t) for a, b in zip(c1, c2))

def slash(ctx, p, ang, size, alpha=1.0):
    ctx.save(); ctx.translate(*p); ctx.rotate(ang)
    ctx.new_path(); ctx.move_to(-size, -size*0.25); ctx.line_to(size, size*0.25)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_source_rgba(*DRED, alpha); ctx.set_line_width(size * 0.75); ctx.stroke_preserve()
    ctx.set_source_rgba(*RED, alpha); ctx.set_line_width(size * 0.45); ctx.stroke()
    # little cross stitches
    for k in (-0.5, 0.0, 0.5):
        ctx.new_path(); ctx.move_to(size*k, -size*0.45 + size*0.25*k); ctx.line_to(size*k, size*0.45 + size*0.25*k)
        ctx.set_source_rgba(*DRED, alpha); ctx.set_line_width(2.2); ctx.stroke()
    ctx.restore()

def pt_on(a, b, t):
    return (lerp(a[0], b[0], t), lerp(a[1], b[1], t))

random.seed(11)
WOUNDS = []  # (part, t along, offset ang, threshold)
parts = ['torso', 'torso', 'thighF', 'shinF', 'thighB', 'shinB', 'armF', 'armB', 'head']
for i in range(17):
    WOUNDS.append((random.choice(parts), random.uniform(0.2, 0.85), random.uniform(-0.9, 0.9), i / 17 * 0.95 + 0.03,
                   random.uniform(-12, 12)))

def walk_joints(t, who):
    if who == 'D':
        s = disc_s(t); lane = LANE_D; lean = 0.10
        moving = T_START < t < T_D_TOP + 1.8
    else:
        s = obs_s(min(t, T_FALL)); lane = LANE_O
        lean = 0.10 + 0.22 * smooth(1.4, 3.0, t)
        moving = T_START < t
    walk_s = s
    hx_w = (walk_s + 0.45) * D
    hz_w = (min(walk_s, 19.0) + 1) * H + HIP_H
    phase = walk_s % 1.0
    bob = -6 * abs(math.sin(math.pi * phase)) if moving else 0
    if not moving and who == 'D':
        bob = 2.0 * math.sin(t * 2.2)
    hip = P(hx_w, lane, hz_w + bob)
    feet = []
    for j in (0, 1):
        fx, fz, sw, q = foot_world(s, j, lane)
        if who == 'D' and s > 18.0:
            fz = min(fz, NSTEPS * H)
            if not moving:
                fx = (19.0 + 1.25 + (0.25 if j == 0 else 0.75)) * D
                fz = NSTEPS * H
        feet.append(P(fx, lane + (10 if j == 0 else -10), fz))
    torso_ang = lean + (0.0 if who == 'D' else 0.05 * math.sin(t * 13))
    up = (math.sin(torso_ang), -math.cos(torso_ang))
    shoulder = (hip[0] + up[0] * 78, hip[1] + up[1] * 78)
    head_c = (hip[0] + up[0] * 132 + 4, hip[1] + up[1] * 132)
    sw_amp = 0.55 if who == 'D' else 1.0
    arm_ph = math.sin(math.pi * 2 * (walk_s / 2.0)) if moving else 0.0
    def arm(sign):
        a = torso_ang + sign * sw_amp * arm_ph * 0.9
        el = (shoulder[0] + math.sin(a) * 50, shoulder[1] + math.cos(a) * 50)
        a2 = a - 0.5 - (0.5 if who == 'O' else 0.2)
        hand = (el[0] + math.sin(a2) * 46, el[1] + math.cos(a2) * 46)
        return [shoulder, el, hand]
    legs = []
    for j in (0, 1):
        k, f2 = ik(hip, feet[j], THIGH, SHIN, bend=-1)
        legs.append([hip, k, f2])
    return dict(hip=hip, shoulder=shoulder, head=head_c, armF=arm(1), armB=arm(-1),
                legN=legs[0], legF=legs[1])

# ---- prone pose: lying face-down along the stair, resting on the step noses ----
def nose_z(x):
    # top surface along the nose line of the staircase (bodies bridge from nose to nose)
    k = math.floor(x / D)
    frac = x / D - k
    top = (k + 1) * H
    # treads are flat; a long body rests on the noses -> blend toward the line through noses
    line = H + x * H / D
    return max(top, line - 2)

def PW(x, y, r):
    return P(x, y, nose_z(x) + r)

def prone_joints(t):
    s_f = O_S_AT_FALL
    xh = (s_f + 0.45) * D + 62          # head lands a bit further up the stairs
    yL = LANE_O + 25
    yN, yF = yL - 34, yL + 34          # near / far side of the body
    breathe = 2.2 * math.sin((t - T_FALL) * 2.0) * smooth(T_FALL + 1.2, T_FALL + 2.0, t)
    head = PW(xh, yL - 8, 36)
    shoulder = PW(xh - 52, yL, 30 + breathe)
    hip = PW(xh - 128, yL, 27 + breathe * 0.5)
    # near arm reaches up the stairs, hand flat on a higher step
    twitch = 0.0
    if t > T_FALL + 2.5:
        u = (t - T_FALL - 2.5) % 3.2
        twitch = 6 * math.exp(-u * 6) * math.sin(u * 40)
    armF = [PW(xh - 52, yN, 26), PW(xh - 5, yN - 22, 13), PW(xh + 38 + twitch, yN - 40, 11)]
    # far arm bent, hand near the head
    armB = [PW(xh - 52, yF, 28), PW(xh - 30, yF + 30, 12), PW(xh + 8, yF + 22, 11)]
    # legs trail down the steps
    legN = [PW(xh - 128, yN + 6, 22), PW(xh - 190, yN - 4, 13), PW(xh - 250, yN - 10, 11)]
    legF = [PW(xh - 128, yF - 6, 22), PW(xh - 186, yF + 12, 13), PW(xh - 236, yF + 30, 30)]
    return dict(hip=hip, shoulder=shoulder, head=head, armF=armF, armB=armB, legN=legN, legF=legF)

def blend_joints(a, b, e):
    out = {}
    for k in a:
        if isinstance(a[k], list):
            out[k] = [pt_on(p, q, e) for p, q in zip(a[k], b[k])]
        else:
            out[k] = pt_on(a[k], b[k], e)
    return out

def fall_progress(t):
    """0..1 with stumble, gravity drop and small bounce. returns (e, bounce_px, tilt)"""
    u = t - T_FALL
    if u <= 0: return 0.0, 0.0
    if u < 0.22:           # stumble: knees give, body pitches a little
        e = 0.12 * smooth(0, 0.22, u)
    elif u < 0.62:         # gravity drop
        v = (u - 0.22) / 0.40
        e = 0.12 + 0.88 * v * v
    else:
        e = 1.0
    bounce = 0.0
    if u >= 0.62:
        w = u - 0.62
        bounce = -16 * math.exp(-w * 7) * abs(math.sin(w * 11))
    return e, bounce

def draw_character(ctx, t, who):
    dmg = damage(t) if who == 'O' else 0.0
    ko = False
    if who == 'O' and t > T_FALL:
        a = walk_joints(T_FALL, 'O')
        b = prone_joints(t)
        e, bounce = fall_progress(t)
        J = blend_joints(a, b, e)
        # bounce lifts the upper body only
        for key in ('shoulder', 'head'):
            J[key] = (J[key][0], J[key][1] + bounce)
        J['armF'] = [(p[0], p[1] + bounce * 0.7) for p in J['armF']]
        J['armB'] = [(p[0], p[1] + bounce * 0.7) for p in J['armB']]
        J['legN'][0] = J['hip']; J['legF'][0] = J['hip']
        J['armF'][0] = J['shoulder']; J['armB'][0] = J['shoulder']
        ko = e > 0.55
        # contact shadow under the body
        if e > 0.3:
            sh = smooth(0.3, 1.0, e)
            for p, r in ((J['hip'], 70), (J['shoulder'], 70), (J['head'], 50)):
                ctx.save(); ctx.translate(p[0] - 4, p[1] + 26); ctx.scale(1, 0.38)
                g = cairo.RadialGradient(0, 0, 4, 0, 0, r)
                g.add_color_stop_rgba(0, 0, 0, 0, 0.45 * sh); g.add_color_stop_rgba(1, 0, 0, 0, 0)
                ctx.set_source(g); ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    else:
        J = walk_joints(t, who)

    hip, shoulder, head_c = J['hip'], J['shoulder'], J['head']
    armF, armB, nearleg, farleg = J['armF'], J['armB'], J['legN'], J['legF']
    body_ang = math.atan2(shoulder[0] - hip[0], -(shoulder[1] - hip[1]))
    body_len = math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1])

    red_legs = dmg * 0.85
    shin_far = mix(GREY, (0.55, 0.12, 0.13), red_legs)
    shin_near = mix(WHITE, (0.80, 0.16, 0.17), red_legs)

    limb(ctx, armB, GREY, 19)
    limb(ctx, farleg[:2], GREY); limb(ctx, farleg[1:], shin_far)
    # torso
    ctx.save()
    ctx.translate(*pt_on(hip, shoulder, 0.42)); ctx.rotate(body_ang)
    ctx.new_path()
    ctx.save(); ctx.scale(1.0, 1.55 * max(0.85, body_len / 78)); ctx.arc(0, 0, 36, 0, 2 * math.pi); ctx.restore()
    ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke_preserve()
    g = cairo.LinearGradient(-36, 0, 36, 0)
    if ko:
        # lying face-down: we see the back, shaded underside toward the steps
        g = cairo.LinearGradient(-36, 0, 36, 0)
        g.add_color_stop_rgb(0, *WHITE); g.add_color_stop_rgb(0.55, *WHITE); g.add_color_stop_rgb(1, 0.66, 0.66, 0.67)
    else:
        g.add_color_stop_rgb(0, 0.72, 0.72, 0.73); g.add_color_stop_rgb(0.45, *WHITE); g.add_color_stop_rgb(1, *WHITE)
    ctx.set_source(g); ctx.fill()
    if ko:
        # spine crease to read as a back
        ctx.new_path(); ctx.move_to(-4, 30); ctx.curve_to(-8, 10, -8, -10, -4, -32)
        ctx.set_source_rgba(0.5, 0.5, 0.52, 0.7); ctx.set_line_width(3); ctx.stroke()
    ctx.restore()
    limb(ctx, nearleg[:2], WHITE); limb(ctx, nearleg[1:], shin_near)

    # head
    ctx.new_path(); ctx.arc(head_c[0], head_c[1], 40, 0, 2 * math.pi)
    ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke_preserve()
    g = cairo.RadialGradient(head_c[0] + 10, head_c[1] - 10, 5, head_c[0], head_c[1], 42)
    g.add_color_stop_rgb(0, 1, 1, 1); g.add_color_stop_rgb(1, 0.82, 0.82, 0.83)
    ctx.set_source(g); ctx.fill()

    if ko:
        # face pressed against the step, turned toward the camera (lower-right side of the head)
        d = (math.sin(body_ang), -math.cos(body_ang))          # along body, toward head top
        n = (-d[1], d[0])                                       # perpendicular, toward the step/camera
        def at(a_, b_):
            return (head_c[0] + d[0] * a_ + n[0] * b_, head_c[1] + d[1] * a_ + n[1] * b_)
        ctx.save()
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgb(*INK)
        # closed eye (tired arc) + squeezed brow
        e1 = at(4, 18)
        ctx.save(); ctx.translate(*e1); ctx.rotate(body_ang)
        ctx.new_path(); ctx.arc(0, 0, 7, 0.15 * math.pi, 0.85 * math.pi)
        ctx.set_line_width(3.5); ctx.stroke()
        ctx.new_path(); ctx.move_to(-9, -9); ctx.line_to(8, -6); ctx.set_line_width(3.5); ctx.stroke()
        # open mouth, panting
        ctx.new_path(); ctx.save(); ctx.translate(9, 18); ctx.scale(1, 0.7); ctx.arc(0, 0, 5, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(0.25, 0.05, 0.06); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
        ctx.restore()
        # cheek squashed flat on the step: a little contact line
        c0, c1 = at(-22, 34), at(22, 34)
        ctx.new_path(); ctx.move_to(*c0); ctx.line_to(*c1)
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(4); ctx.stroke()
        # slow sweat drop sliding off
        ph = ((t - T_FALL) * 0.7) % 1
        sp = at(16 - 30 * ph, 30)
        ctx.new_path(); ctx.arc(sp[0], sp[1], 4, 0, 2 * math.pi)
        ctx.set_source_rgba(0.6, 0.8, 1.0, 0.8 * (1 - ph)); ctx.fill()
        ctx.restore()
    else:
        ctx.save(); ctx.translate(*head_c); ctx.rotate(body_ang * 0.6)
        ex, ey = 17, -4
        blink = 0.15 if (who == 'D' and int(t * 10) % 37 == 0) else 1.0
        stress = who == 'O' and t > T_FALL  # stumbling, eyes wide
        ctx.new_path(); ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.25 * blink); ctx.arc(0, 0, 9 if stress else 7.5, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        ctx.new_path(); ctx.arc(ex + 2.5, ey + 1, 2.6 if stress else 3.6, 0, 2 * math.pi); ctx.set_source_rgb(*INK); ctx.fill()
        ctx.new_path(); ctx.move_to(ex - 11, ey - (16 if stress else 12)); ctx.line_to(ex + 10, ey - (9 if who == 'D' else 15))
        ctx.set_line_width(4); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
        ctx.new_path(); ctx.move_to(ex - 4, ey + 20); ctx.line_to(ex + 8, ey + (19 if who == 'D' else 23))
        ctx.set_line_width(3); ctx.stroke()
        if who == 'O' and dmg > 0.2:
            ph = (t * 2.3) % 1
            ctx.new_path(); ctx.arc(-24, -14 + ph * 30, 4, 0, 2 * math.pi)
            ctx.set_source_rgba(0.6, 0.8, 1.0, 1 - ph); ctx.fill()
        ctx.restore()

    limb(ctx, armF, WHITE, 19)

    if dmg > 0:
        partpts = {'torso': (pt_on(hip, shoulder, 0.05), pt_on(hip, shoulder, 0.95)),
                   'thighF': (nearleg[0], nearleg[1]), 'shinF': (nearleg[1], nearleg[2]),
                   'thighB': (farleg[0], farleg[1]), 'shinB': (farleg[1], farleg[2]),
                   'armF': (armF[0], armF[2]), 'armB': (armB[0], armB[2]),
                   'head': ((head_c[0] - 30, head_c[1] - 14), (head_c[0] + 6, head_c[1] - 30))}
        for part in ['armB', 'thighB', 'shinB', 'torso', 'thighF', 'shinF', 'head', 'armF']:
            for (pp, tt, ao, thr, off) in WOUNDS:
                if pp != part or dmg < thr: continue
                a, b = partpts[pp]
                c = pt_on(a, b, tt)
                nx, ny = -(b[1] - a[1]), (b[0] - a[0]); nl = math.hypot(nx, ny) + 1e-6
                f = 0.6 if pp != 'torso' else 1.6
                c = (c[0] + nx / nl * off * f, c[1] + ny / nl * off * f)
                grow = smooth(thr, thr + 0.05, dmg)
                slash(ctx, c, math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2 + ao * 0.5, 8 * grow + 0.1)

    return (head_c[0], head_c[1] - 72)

# ---------- blood spots on treads ----------
def obs_plants():
    """times and positions where obsession plants feet (after damage starts)"""
    out = []
    random.seed(5)
    prev = None
    for f in range(NF):
        t = f / FPS
        s = obs_s(t)
        k = int(math.floor(s))
        if prev is not None and k != prev and t > 2.2 and t < T_FALL:
            for _ in range(1 + int(damage(t) * 3)):
                out.append((t, k + random.uniform(0.15, 0.85), LANE_O + random.uniform(-70, 70), random.uniform(5, 11) * (0.6 + damage(t))))
        prev = k
    # pool after fall
    for i in range(9):
        out.append((T_FALL + 0.7 + i * 0.3, O_S_AT_FALL - 1.5 + i * 0.3 + random.uniform(-0.15, 0.15),
                    LANE_O + 25 + random.uniform(-45, 45), random.uniform(9, 17)))
    return out
SPOTS = obs_plants()

# ---------- scene ----------
def draw_curtain(ctx, camx, camy):
    g = cairo.LinearGradient(0, 0, 0, H_OUT)
    g.add_color_stop_rgb(0, 0.035, 0.035, 0.04); g.add_color_stop_rgb(1, 0.07, 0.068, 0.07)
    ctx.set_source(g); ctx.paint()
    off = camx * 0.25
    xs = np.arange(0, W_OUT + 8, 8)
    for x in xs:
        u = (x + off)
        v = 0.5 + 0.5 * math.sin(u / 47.0) * 0.7 + 0.3 * math.sin(u / 19.0 + 1.3)
        c = 0.03 + 0.07 * v
        ctx.rectangle(x, 0, 8, H_OUT)
        ctx.set_source_rgba(c, c * 0.98, c * 1.02, 0.85)
        ctx.fill()

def draw_stairs(ctx, t):
    # floor
    fl = [P(-1500, -600, 0), P(4000, -600, 0), P(4000, 1600, 0), P(-1500, 1600, 0)]
    poly_path(ctx, fl)
    c0 = P(0, WID / 2, 0)
    g = cairo.RadialGradient(c0[0], c0[1], 30, c0[0], c0[1], 900)
    g.add_color_stop_rgb(0, 0.20, 0.19, 0.18); g.add_color_stop_rgb(1, 0.03, 0.03, 0.03)
    ctx.set_source(g); ctx.fill()

    for i in range(NSTEPS - 1, -1, -1):
        x0, x1 = i * D, block_x1(i)
        ztop = (i + 1) * H
        # near side face (y=0)
        side = [P(x0, 0, 0), P(x1, 0, 0), P(x1, 0, ztop), P(x0, 0, ztop)]
        poly_path(ctx, side)
        a, b = side[3], side[0]
        g = cairo.LinearGradient(a[0], a[1], b[0], b[1])
        g.add_color_stop_rgb(0, 0.24, 0.23, 0.22); g.add_color_stop_rgb(1, 0.09, 0.085, 0.08)
        ctx.set_source(g); ctx.fill()
        textured(ctx, side, plane_matrix((U[0], U[1]), (0, 1), P(0, 0, 0)), 0.45)
        # dark line separating blocks
        ctx.new_path(); ctx.move_to(*side[0]); ctx.line_to(*side[3])
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(2); ctx.stroke()
        # riser
        riser = [P(x0, 0, i * H), P(x0, WID, i * H), P(x0, WID, ztop), P(x0, 0, ztop)]
        poly_path(ctx, riser)
        a, b = riser[3], riser[0]
        g = cairo.LinearGradient(a[0], a[1], b[0], b[1])
        g.add_color_stop_rgb(0, 0.62, 0.55, 0.45); g.add_color_stop_rgb(0.3, 0.30, 0.285, 0.26); g.add_color_stop_rgb(1, 0.19, 0.18, 0.17)
        ctx.set_source(g); ctx.fill()
        textured(ctx, riser, plane_matrix(V, (0, 1), P(x0, 0, 0)), 0.4)
        # top
        top = [P(x0, 0, ztop), P(x1, 0, ztop), P(x1, WID, ztop), P(x0, WID, ztop)]
        poly_path(ctx, top)
        a = P(x0, 0, ztop); b = P(x1, 0, ztop)
        g = cairo.LinearGradient(a[0], a[1], b[0], b[1])
        g.add_color_stop_rgb(0, 0.56, 0.53, 0.49); g.add_color_stop_rgb(1, 0.36, 0.34, 0.32)
        ctx.set_source(g); ctx.fill()
        textured(ctx, top, plane_matrix(U, V, P(0, 0, 0)), 0.5)
        # back edge shadow of next riser
        # glowing nose edge
        e0, e1 = P(x0, 0, ztop), P(x0, WID, ztop)
        for w_, a_ in ((26, 0.05), (14, 0.10), (7, 0.25), (3, 0.9)):
            ctx.new_path(); ctx.move_to(*e0); ctx.line_to(*e1)
            ctx.set_source_rgba(1.0, 0.90, 0.72, a_); ctx.set_line_width(w_); ctx.stroke()
        # number on riser near right end
        ctx.save()
        o = P(x0, 0.07 * WID, ztop - 0.5 * H)
        ctx.transform(cairo.Matrix(-V[0] / 0.9, -V[1] / 0.9, 0, 1, o[0], o[1]))
        ctx.select_font_face("Montserrat", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
        ctx.set_font_size(26)
        txt = str(i + 1)
        ext = ctx.text_extents(txt)
        ctx.move_to(-ext.width / 2, ext.height / 2)
        ctx.set_source_rgba(0.95, 0.85, 0.62, 0.75)
        ctx.show_text(txt)
        ctx.restore()

    # blood spots on treads
    for (ts, sx, sy, r) in SPOTS:
        if t < ts: continue
        k = int(math.floor(sx))
        k = min(k, NSTEPS - 1)
        grow = smooth(ts, ts + 0.35, t)
        z = (k + 1) * H
        ctx.save()
        o = P(sx * D, sy, z)
        ctx.transform(cairo.Matrix(U[0], U[1], V[0], V[1], o[0], o[1]))
        ctx.new_path(); ctx.arc(0, 0, r * grow * 1.0, 0, 2 * math.pi)
        ctx.set_source_rgba(0.62, 0.05, 0.06, 0.85); ctx.fill()
        ctx.new_path(); ctx.arc(r * 0.6, -r * 0.3, r * 0.35 * grow, 0, 2 * math.pi); ctx.fill()
        ctx.restore()

def draw_label(ctx, pos, text, col, glow):
    ctx.select_font_face("Montserrat", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(34 if len(text) <= 11 else max(24, 34 - (len(text) - 11) * 2.2))
    spacing = 5
    widths = [ctx.text_extents(ch).x_advance for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = pos[0] - total / 2; y = pos[1]
    # shadow
    for pass_ in range(2):
        xx = x
        for ch, w in zip(text, widths):
            if pass_ == 0:
                for dx, dy in ((0, 3), (2, 3), (-2, 3)):
                    ctx.move_to(xx + dx, y + dy); ctx.set_source_rgba(0, 0, 0, 0.7); ctx.show_text(ch)
                if glow > 0:
                    ctx.move_to(xx, y); ctx.text_path(ch)
                    ctx.set_source_rgba(col[0], col[1], col[2], 0.35 * glow); ctx.set_line_width(8); ctx.stroke()
            else:
                ctx.move_to(xx, y); ctx.set_source_rgb(*col); ctx.show_text(ch)
            xx += w + spacing

def spotlight(ctx, t):
    a = smooth(13.4, 14.6, t)
    if a <= 0: return
    flick = 1.0 if t > 14.6 else (0.6 + 0.4 * (math.sin(t * 60) > -0.3))
    a *= flick
    land_c = P((19 + 1.6) * D, LANE_D + 40, NSTEPS * H)
    lamp = (land_c[0] + 360, land_c[1] - 1150)
    # floor pool
    ctx.save()
    ctx.translate(*land_c); ctx.scale(1.0, 0.42)
    g = cairo.RadialGradient(0, 0, 10, 0, 0, 230)
    g.add_color_stop_rgba(0, 1, 0.97, 0.88, 0.45 * a); g.add_color_stop_rgba(1, 1, 0.97, 0.88, 0)
    ctx.set_source(g); ctx.arc(0, 0, 230, 0, 2 * math.pi); ctx.fill()
    ctx.restore()
    # beam
    ctx.save()
    ctx.set_operator(cairo.OPERATOR_ADD)
    for i, (wid, al) in enumerate(((210, 0.05), (160, 0.06), (110, 0.07))):
        ctx.new_path()
        ctx.move_to(lamp[0] - 16, lamp[1]); ctx.line_to(lamp[0] + 16, lamp[1])
        ctx.line_to(land_c[0] + wid, land_c[1]); ctx.line_to(land_c[0] - wid, land_c[1]); ctx.close_path()
        g = cairo.LinearGradient(lamp[0], lamp[1], land_c[0], land_c[1])
        g.add_color_stop_rgba(0, 1, 0.98, 0.9, al * 2.2 * a); g.add_color_stop_rgba(1, 1, 0.98, 0.9, al * 0.6 * a)
        ctx.set_source(g); ctx.fill()
    ctx.restore()
    # lamp head
    ctx.new_path(); ctx.arc(lamp[0], lamp[1], 14, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 0.95, a); ctx.fill()
    ctx.new_path(); ctx.move_to(lamp[0], lamp[1]); ctx.line_to(lamp[0] + 30, lamp[1] - 400)
    ctx.set_source_rgba(0.15, 0.15, 0.15, 1); ctx.set_line_width(10); ctx.stroke()

# ---------- camera ----------
def cam_target(t):
    sd = disc_s(t); so = obs_s(t)
    pd = P((sd + 0.5) * D, LANE_D, (min(sd, 19) + 1) * H + 140)
    po = P((so + 0.5) * D, LANE_O, (so + 1) * H + 140)
    w = 0.38 - 0.08 * smooth(9, 12, t) + 0.12 * smooth(12.0, 15.0, t)
    cx = lerp(pd[0], po[0], w) + 40 - 70 * smooth(12, 15, t)
    cy = lerp(pd[1], po[1], w) - 10
    z = 1.55 + 0.08 * smooth(0, 4, t) * 0 - 0.10 * smooth(1, 5, t) - 0.27 * smooth(9.5, 14, t) + 0.04 * smooth(15, 18, t)
    return cx, cy, z

CAM = []
cx, cy, z = cam_target(0)
for f in range(NF):
    t = f / FPS
    tx, ty, tz = cam_target(t)
    k = 0.09
    cx += (tx - cx) * k; cy += (ty - cy) * k; z += (tz - z) * k
    CAM.append((cx, cy, z))

def render(f):
    t = f / FPS
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W_OUT, H_OUT)
    ctx = cairo.Context(surf)
    cx, cy, z = CAM[f]
    draw_curtain(ctx, cx, cy)
    ctx.save()
    ctx.translate(W_OUT * 0.5, H_OUT * 0.46)
    ctx.scale(z, z)
    ctx.translate(-cx, -cy)
    draw_stairs(ctx, t)
    spotlight(ctx, t)
    lo = draw_character(ctx, t, 'O')
    ld = draw_character(ctx, t, 'D')
    m = ctx.get_matrix()
    ctx.restore()
    # labels in screen space
    lo_s = m.transform_point(*lo); ld_s = m.transform_point(*ld)
    # keep labels from colliding
    if abs(lo_s[0] - ld_s[0]) < 300 and abs(lo_s[1] - ld_s[1]) < 60:
        push = 60 - abs(lo_s[1] - ld_s[1])
        if lo_s[1] <= ld_s[1]:
            lo_s = (lo_s[0] - 30, lo_s[1] - push)
        else:
            lo_s = (lo_s[0] - 30, lo_s[1] + push)
    red = smooth(1.2, 1.7, t)
    col_o = mix((1, 1, 1), ACCENT, red)
    draw_label(ctx, lo_s, LABEL_O, col_o, red)
    draw_label(ctx, ld_s, LABEL_D, (1, 1, 1), 0)
    # vignette
    g = cairo.RadialGradient(W_OUT / 2, H_OUT * 0.45, H_OUT * 0.18, W_OUT / 2, H_OUT * 0.5, H_OUT * 0.72)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.72)
    ctx.set_source(g); ctx.paint()
    # fade in/out
    fade = min(smooth(0, 0.4, t), 1 - smooth(DUR - 0.5, DUR, t))
    if fade < 1:
        ctx.set_source_rgba(0, 0, 0, 1 - fade); ctx.paint()
    if GRADE != (1.0, 1.0, 1.0):
        surf.flush()
        a = np.ndarray((H_OUT, W_OUT, 4), np.uint8, surf.get_data())
        g = np.array([GRADE[2], GRADE[1], GRADE[0]], np.float32)  # BGRA order
        a[..., :3] = np.clip(a[..., :3].astype(np.float32) * g, 0, 255).astype(np.uint8)
        surf.mark_dirty()
    return surf

if __name__ == '__main__':
    if sys.argv[1] == 'frames':
        for ts in sys.argv[2:]:
            f = int(float(ts) * FPS)
            render(f).write_to_png(f'preview/p_{ts}.png')
    else:
        out = sys.argv[2]
        p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W_OUT}x{H_OUT}',
                              '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                              '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
        for f in range(NF):
            s = render(f)
            s.flush()
            p.stdin.write(bytes(s.get_data()))
        p.stdin.close(); sys.exit(p.wait())
