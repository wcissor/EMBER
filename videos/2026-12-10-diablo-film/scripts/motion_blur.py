#!/usr/bin/env python3
"""Write remotion/src/film/shutter.ts, the motion-blur schedule: for each frame of the film, how many instants it
averages and how long the shutter stays open, from how fast things move on screen in that frame.

Speed (px per frame at 1080×1080) is measured with optical flow (OpenCV DIS) between neighbouring frames of a render
of the film without blur (build/video/A.mp4 … W.mp4, from `node scripts/render.mjs scenes --nomb` in remotion/), at
540×540, on edges only (the grain is too faint to count as an edge), 99.5th percentile; a frame's speed is the faster
of its two neighbours. Flow is kept only where it is consistent both ways (a → b and back), so edges that appear,
fade or leave the frame do not count as motion.
Flow cannot follow the fastest moves, where an edge travels further between two frames than its search reaches: the
end of the dive into the WhatsApp tile, the push into the folder's circle and the button growing into the bull. There the
film's own camera gives the speed (FLOOR, below, from the cameras in build.tsx, logs.tsx and end.tsx).
Rule: the shutter is open for half a frame (180°), and a frame's instants sit at most GAP px apart along the fastest
  motion, so edges smear instead of stepping: samples = ceil(speed × 0.5 / GAP), from 1 (no motion) to MAX.
Usage (from the project folder, after a render):
  python3 scripts/motion_blur.py [--reuse-flow]   (--reuse-flow: the flow measured last time, build/motion-speed.json)
  python3 scripts/motion_blur.py --film=v6         the v6 film: measured on its English render (build/video6/en, from
                                                   `node scripts/render.mjs --film=v6 --lang=en --nomb`), written to
                                                   remotion/src/v6/shutter.ts; both languages share the schedule
  python3 scripts/motion_blur.py --film=v7         the same for the v7 film (build/video7/en → remotion/src/v7/shutter.ts).
                                                   Its floors: the page opening out of "Book it" and the send button
                                                   growing into the bull, both from the film's own geometry (v7_floor)
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.dirname(HERE)
BUILD = os.path.join(PROJECT, 'build')
FILM = next((a.split('=')[1] for a in sys.argv if a.startswith('--film=')), 'v4')
if FILM not in ('v4', 'v6', 'v7'):
    sys.exit(f'--film={FILM}: v4, v6 or v7')
V6 = FILM != 'v4'  # the later films, one schedule for both languages
NUM = FILM[1:]
OUT = os.path.join(PROJECT, 'remotion', 'src', FILM if V6 else 'film', 'shutter.ts')
VIDEO = os.path.join(BUILD, f'video{NUM}', 'en') if V6 else os.path.join(BUILD, 'video')
CUES = os.path.join(BUILD, f'cues{NUM}.en.json' if V6 else 'cues.json')
SPEED = os.path.join(BUILD, f'motion-speed{NUM}.json' if V6 else 'motion-speed.json')
COMP = f'Diablo{NUM}MB' if V6 else 'DiabloFilmMB'
GAP = 2.0  # px between instants
MAX = 64   # instants a frame
SHUTTER = 0.5  # of a frame (180°)
FULL = 1080
W = H = 540  # analysis size (half the film's)
SCALE = FULL / W
# Frames whose motion flow cannot follow (see above): {frame: least instants}. Filled from the cameras' own speeds.
FLOOR = {}


def bezier(x1, y1, x2, y2):
    """A CSS cubic-bezier easing, as Remotion's Easing.bezier: progress (0-1) to eased value."""
    def f(u):
        if u <= 0:
            return 0.0
        if u >= 1:
            return 1.0
        lo, hi = 0.0, 1.0
        for _ in range(60):  # solve x(t) = u by bisection; x is monotonic for these curves
            t = (lo + hi) / 2
            x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3
            lo, hi = (t, hi) if x < u else (lo, t)
        t = (lo + hi) / 2
        return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3
    return f


def v7_floor(tl):
    """The v7 film's two moves flow cannot follow, from its own geometry (src/v7/ping.tsx and thread.tsx), as least
    instants a frame: the page opening out of "Book it" (EASE.enter over TL.page - TL.iris frames, from the pushed,
    pressed button to past the frame's edges) and the send button growing into the bull (EASE.camera over 11 frames,
    from the button at (950, 540), where the dive leaves the bar, 64 px wide, to the centre, 300 px). Speed is the
    fastest edge's travel in a frame."""
    enter, camera = bezier(0.16, 1, 0.3, 1), bezier(0.65, 0, 0.35, 1)
    out = {}

    def add(edges, start, n, fn):
        # edges(e): the moving edges' positions at progress e; a frame's speed is the faster of its two neighbours
        pos = [edges(fn((f - start) / n)) for f in range(start - 1, start + n + 2)]
        step = [max(abs(b - a) for a, b in zip(p, q)) for p, q in zip(pos, pos[1:])]
        for i in range(1, len(step)):
            v = max(step[i - 1], step[i])
            out[start - 1 + i] = max(out.get(start - 1 + i, 1), max(1, min(MAX, math.ceil(v * SHUTTER / GAP))))

    # The iris: "Book it" (EN; the Azerbaijani "Al" is shorter and sits about 30 px further right, which changes these
    # speeds by a few per cent) pushed 2.5 % with the card and pressed in, centre (883, 566), half-size (76, 31), to the
    # centre at half-size 600.
    x0, y0, hw0, hh0 = 883.0, 566.0, 76.0, 31.0
    lerp = lambda a, b, e: a + (b - a) * e
    add(lambda e: (lerp(x0 - hw0, -60, e), lerp(x0 + hw0, 1140, e), lerp(y0 - hh0, -60, e), lerp(y0 + hh0, 1140, e)),
        tl['iris'], tl['page'] - tl['iris'], enter)
    # The grow: centre (950, 540) to (540, 540), diameter 64 to 300 (the bar sits at the centre after the dive).
    add(lambda e: (lerp(950 - 32, 540 - 150, e), lerp(950 + 32, 540 + 150, e), lerp(540 - 32, 540 - 150, e), lerp(540 + 32, 540 + 150, e)),
        tl['grow'], 11, camera)
    return out


def frames(scenes):
    """Every frame of the film, in order, as 540×540 grey."""
    for s in scenes:
        path = os.path.join(VIDEO, f"{s['id']}.mp4")
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray',
                              '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
        n = 0
        while True:
            b = p.stdout.read(W * H)
            if len(b) < W * H:
                break
            n += 1
            yield np.frombuffer(b, np.uint8).reshape(H, W)
        if p.wait() != 0:
            sys.exit(f'ffmpeg could not read {path}')
        if n != s['to'] - s['from']:
            sys.exit(f"{path}: {n} frames, scene {s['id']} has {s['to'] - s['from']}")


def flow_speed(a, b, dis):
    """Speed of the edges of a on their way to b, in px per frame at full size."""
    a = cv2.GaussianBlur(a, (0, 0), 1.5)
    b = cv2.GaussianBlur(b, (0, 0), 1.5)
    flow = dis.calc(a, b, None)
    back = dis.calc(b, a, None)
    gx = cv2.Sobel(a, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(a, cv2.CV_32F, 0, 1, ksize=3)
    edge = np.hypot(gx, gy) > 24  # text and shape edges; the blurred grain stays far under this
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    mx, my = xs + flow[..., 0], ys + flow[..., 1]
    warped = cv2.remap(b, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    there = cv2.remap(back, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    inside = (mx >= 0) & (mx <= W - 1) & (my >= 0) & (my <= H - 1)
    consistent = np.hypot(flow[..., 0] + there[..., 0], flow[..., 1] + there[..., 1]) < 1.5
    good = edge & inside & consistent & (np.abs(warped.astype(np.int16) - a.astype(np.int16)) < 16)
    if good.sum() < 50:
        return 0.0
    mag = np.hypot(flow[..., 0], flow[..., 1])[good]
    return float(np.percentile(mag, 99.5)) * SCALE


def main():
    cues = json.load(open(CUES))
    scenes, total_frames = cues['scenes'], cues['duration']
    if FILM == 'v7':
        FLOOR.update(v7_floor(cues['tl']))
        # the frames after a hard cut start with no earlier frame to blur from: never across the cut
        for cut in (cues['tl']['ping'], cues['tl']['bull']):
            FLOOR.pop(cut, None)
    if '--reuse-flow' in sys.argv:
        flow = json.load(open(SPEED))['flow']
    else:
        dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        pair = []  # pair[i]: speed between frames i and i + 1
        prev = None
        for fr in frames(scenes):
            if prev is not None:
                pair.append(flow_speed(prev, fr, dis))
            prev = fr
        flow = [max(pair[i - 1] if i > 0 else 0, pair[i] if i < len(pair) else 0) for i in range(len(pair) + 1)]
    n = len(flow)
    if n != total_frames:
        sys.exit(f'{n} frames rendered, the film has {total_frames}: render it again')
    samples = [max(1, min(MAX, math.ceil(v * SHUTTER / GAP))) for v in flow]
    samples = [max(s, FLOOR.get(i, 1)) for i, s in enumerate(samples)]
    total = sum(samples)
    with open(OUT, 'w') as fh:
        fh.write('// Written by scripts/motion_blur.py; do not edit. The motion-blur schedule: for each frame of the film,\n'
                 f'// the instants it averages over its shutter ({COMP} renders them; scripts/render.mjs mixes them).\n'
                 f'// Instants sit at most {GAP:g} px apart along the fastest motion on screen; {total} in all.\n')
        fh.write(f'export const MB_SHUTTER = {SHUTTER}; // of a frame (180°)\n')
        fh.write(f'export const MB_SAMPLES: number[] = {json.dumps(samples, separators=(",", ":"))};\n')
    with open(SPEED, 'w') as fh:
        json.dump({'flow': [round(x, 1) for x in flow], 'floor': FLOOR, 'samples': samples}, fh)
    print(f'{OUT}: {total} instants for {n} frames (was {4 * n} at 4 a frame)')
    top = sorted(range(n), key=lambda i: -flow[i])[:12]
    print('fastest by flow:', ', '.join(f'{i} ({flow[i]:.0f} px/frame: {samples[i]})' for i in top))


if __name__ == '__main__':
    main()
