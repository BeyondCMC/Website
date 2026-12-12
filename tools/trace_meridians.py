"""Trace the funnel's inward grid lines (meridians) in wormhole.jpg once, offline.

Output: JSON list of paths in image pixels (1280 x 720), each [side, x0, y0, x1, y1, ...],
running from the image edge in towards the throat. side: 0 bottom right, 1 bottom left,
2 top left, 3 top right (seen from the throat).
"""
import json, sys
import numpy as np, cv2

src, out_json, out_png = sys.argv[1], sys.argv[2], sys.argv[3]
img = cv2.imread(src)
G = img[:, :, 1].astype(np.float32)
H, W = G.shape
M = np.clip(G - cv2.GaussianBlur(G, (0, 0), 5) - 6, 0, None)
M = M / np.percentile(M[M > 0], 95)
M = np.clip(M, 0, 1)

gx = cv2.Sobel(G, cv2.CV_32F, 1, 0, ksize=3)
gy = cv2.Sobel(G, cv2.CV_32F, 0, 1, ksize=3)
sig = 1.6
Jxx = cv2.GaussianBlur(gx * gx, (0, 0), sig)
Jyy = cv2.GaussianBlur(gy * gy, (0, 0), sig)
Jxy = cv2.GaussianBlur(gx * gy, (0, 0), sig)
theta = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy)          # dominant gradient direction
coh = np.sqrt((Jxx - Jyy) ** 2 + 4 * Jxy ** 2) / (Jxx + Jyy + 1e-6)
# Line direction is perpendicular to the gradient.
LX, LY = -np.sin(theta), np.cos(theta)

# The throat is a slit; meridians head for the nearest point on it.
A = np.array([300.0, 495.0]); B = np.array([690.0, 330.0]); C = (A + B) / 2


def to_slit(p):
    ab = B - A
    t = np.clip(np.dot(p - A, ab) / np.dot(ab, ab), 0, 1)
    q = A + t * ab
    d = q - p
    n = np.hypot(*d) or 1
    return d / n, n


def samp(arr, x, y):
    xi, yi = int(round(x)), int(round(y))
    if xi < 0 or yi < 0 or xi >= W or yi >= H:
        return 0.0
    return float(arr[yi, xi])


def trace(x, y, sgn=1):
    d, _ = to_slit(np.array([x, y]))
    hx, hy = d * sgn
    pts = [(x, y)]
    gap = 0.0
    for i in range(3000):
        # follow the local line direction where it is clear, otherwise keep going
        c = samp(coh, x, y)
        lx, ly = samp(LX, x, y), samp(LY, x, y)
        if lx * hx + ly * hy < 0:
            lx, ly = -lx, -ly
        if c > 0.5 and samp(M, x, y) > 0.25 and lx * hx + ly * hy > 0.85:
            hx, hy = 0.8 * hx + 0.2 * lx, 0.8 * hy + 0.2 * ly
            n = np.hypot(hx, hy); hx /= n; hy /= n
        nx, ny = x + hx, y + hy
        best, bo, bv = -1e9, 0.0, 0.0
        for o in np.arange(-1.5, 1.51, 0.25):
            v = samp(M, nx - hy * o, ny + hx * o)
            s = v - 0.15 * abs(o)
            if s > best:
                best, bo, bv = s, o, v
        if bv > 0.25:
            x, y = nx - hy * bo * 0.4, ny + hx * bo * 0.4; gap = 0
        else:
            x, y = nx, ny; gap += 1
        if gap > 9:
            pts = pts[: max(1, len(pts) - 9)]
            break
        if x < 0 or y < 0 or x >= W or y >= H:
            break
        d, dist = to_slit(np.array([x, y]))
        if dist < 6:
            break
        if sgn * (hx * d[0] + hy * d[1]) < 0.3:   # turning along the rim
            break
        pts.append((x, y))
    # cut at the first sudden bend
    P = np.array(pts)
    end = len(P)
    for k in range(16, len(P) - 8, 4):
        a1 = np.arctan2(*(P[k] - P[k - 16])[::-1])
        a2 = np.arctan2(*(P[k + 8] - P[k])[::-1])
        dd = abs(a2 - a1)
        dd = min(dd, 2 * np.pi - dd)
        if dd > 0.25:
            end = k
            break
    return P[:end]


# Seeds: line pixels on a few rectangles; trace each both ways (in to the throat, out to the edge).
paths = []
cand = []
for inset in (3, 25, 50, 75, 100, 150, 200, 250):
    ring = [(x, inset) for x in range(inset, W - inset)] + [(x, H - 1 - inset) for x in range(inset, W - inset)] + \
           [(inset, y) for y in range(inset, H - inset)] + [(W - 1 - inset, y) for y in range(inset, H - inset)]
    for (x, y) in ring:
        if M[y, x] < 0.4 or coh[y, x] < 0.3:
            continue
        d, dist = to_slit(np.array([x, y], float))
        if dist < 60 or abs(LX[y, x] * d[0] + LY[y, x] * d[1]) < 0.8:
            continue
        cand.append((x, y))
print(len(cand), "seed pixels")
taken = np.zeros((H, W), np.uint8)
for x, y in cand:
    if taken[y, x]:
        continue
    P_in = trace(float(x), float(y), 1)
    P_out = trace(float(x), float(y), -1)
    P = np.vstack([P_out[::-1], P_in[1:]]) if len(P_in) > 1 else P_out[::-1]
    if len(P) < 80:
        continue
    # must reach (near) the image edge so the glow can enter from outside the card
    x0, y0 = P[0]
    if min(x0, y0, W - 1 - x0, H - 1 - y0) > 8:
        continue
    ip = np.round(P).astype(int)
    cv2.polylines(taken, [ip.reshape(-1, 1, 2)], False, 1, 5)
    ang = np.arctan2(P[0][1] - C[1], P[0][0] - C[0])
    side = int(((ang % (2 * np.pi)) // (np.pi / 2)))
    paths.append((side, P))

# drop near-duplicates (two seeds on one line)
keep = []
for s, P in paths:
    dup = False
    for s2, Q in keep:
        m = min(len(P), len(Q)) // 2
        if np.hypot(*(P[m] - Q[m])) < 3 and np.hypot(*(P[-1] - Q[-1])) < 4:
            dup = True; break
    if not dup:
        keep.append((s, P))


def rdp(P, eps):
    if len(P) < 3:
        return P
    a, b = P[0], P[-1]
    ab = b - a; n = np.hypot(*ab) or 1
    d = np.abs(ab[0] * (P[:, 1] - a[1]) - ab[1] * (P[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    if d[i] > eps:
        return np.vstack([rdp(P[: i + 1], eps)[:-1], rdp(P[i:], eps)])
    return np.vstack([a, b])


data = []
for s, P in keep:
    R = rdp(P, 0.35)
    data.append([s] + [round(float(v), 1) for v in R.flatten()])
json.dump(data, open(out_json, "w"), separators=(",", ":"))

vis = (img * 0.5).astype(np.uint8)
cols = [(0, 0, 255), (255, 128, 0), (0, 255, 255), (255, 0, 255)]
for s, P in keep:
    cv2.polylines(vis, [np.round(P * 4).astype(np.int32)], False, cols[s], 1, cv2.LINE_AA, shift=2)
cv2.imwrite(out_png, vis)
print(len(keep), "paths;", [sum(1 for s, _ in keep if s == k) for k in range(4)], "per side")
