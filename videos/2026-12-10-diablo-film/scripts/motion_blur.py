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
                                                   Its floors come from the speeds the cue export measures on the
                                                   film's own camera and layout code (v7_floor; run cues7.mjs first)
  python3 scripts/motion_blur.py --film=v8         the same for the v8 film (build/video8/en → remotion/src/v8/shutter.ts),
                                                   its floors from cues8.mjs (the windows opening and closing, the
                                                   cursor, the pull-back, the bar gathering into its button)
  python3 scripts/motion_blur.py --film=v9         the same for the v9 film, 1920×1080 (build/video9/en →
                                                   remotion/src/v9/shutter.ts), measured at 960×540; its floors from
                                                   cues9.mjs. It has no hard cuts
  --gap=1                                          instants at most 1 px apart instead of 2 (smoother when paused, about
                                                   twice the instants in fast frames)
  --keep=C,G,J                                     keep these scenes' instants as the current schedule has them (scenes
                                                   that are not rendered again keep the schedule they were rendered with)
"""
import re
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
if FILM not in ('v4', 'v6', 'v7', 'v8', 'v9'):
    sys.exit(f'--film={FILM}: v4, v6, v7, v8 or v9')
V6 = FILM != 'v4'  # the later films, one schedule for both languages
NUM = FILM[1:]
OUT = os.path.join(PROJECT, 'remotion', 'src', FILM if V6 else 'film', 'shutter.ts')
VIDEO = os.path.join(BUILD, f'video{NUM}', 'en') if V6 else os.path.join(BUILD, 'video')
CUES = os.path.join(BUILD, f'cues{NUM}.en.json' if V6 else 'cues.json')
SPEED = os.path.join(BUILD, f'motion-speed{NUM}.json' if V6 else 'motion-speed.json')
COMP = f'Diablo{NUM}MB' if V6 else 'DiabloFilmMB'
GAP = float(next((a.split('=')[1] for a in sys.argv if a.startswith('--gap=')), 2.0))  # px between instants
KEEP = [k for k in next((a.split('=')[1] for a in sys.argv if a.startswith('--keep=')), '').split(',') if k]
MAX = 64   # instants a frame
SHUTTER = 0.5  # of a frame (180°)
FULL = 1920 if FILM == 'v9' else 1080  # the film's width
W, H = (960, 540) if FILM == 'v9' else (540, 540)  # analysis size (half the film's)
SCALE = FULL / W
# Frames whose motion flow cannot follow (see above): {frame: least instants}. Filled from the cameras' own speeds.
FLOOR = {}


def v7_floor(cues):
    """The v7, v8 and v9 films' moves flow cannot follow, as least instants a frame: the speeds remotion/scripts/cues7.mjs measures
    on the film's own camera, scroll and layout code (cues `motion`: the furthest any point of a moving piece travels
    from each frame to the next: the drop into the bar, the words flying into the thread, the cards opening out of
    their pills, the page opening out of the refund button, the scrolls, the pull-back, the dock, the dive, the bar
    gathering into its button and the button growing to the centre). A frame's speed is the faster of its two
    neighbours, as with the flow."""
    sp = cues['motion']['speed']
    out = {}
    for i in range(len(sp)):
        v = max(sp[i - 1] if i > 0 else 0.0, sp[i])
        n = max(1, min(MAX, math.ceil(v * SHUTTER / GAP)))
        if n > 1:
            out[i] = n
    return out


def frames(scenes):
    """Every frame of the film, in order, at the analysis size (half the film's), grey."""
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
    if FILM in ('v7', 'v8', 'v9'):
        FLOOR.update(v7_floor(cues))
        # the frames after a hard cut start with no earlier frame to blur from: never across the cut
        cuts = ((cues['tl']['ping'], cues['tl']['bull']) if FILM == 'v7' else
                (cues['tl']['bull'],) if FILM == 'v8' else ())
        for cut in cuts:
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
    spacing = f'at most {GAP:g} px apart'
    if KEEP:
        old_text = open(OUT).read()
        old = json.loads(re.search(r'MB_SAMPLES: number\[\] = (\[.*?\]);', old_text).group(1))
        old_gap = re.search(r'at most ([\d.]+) px apart', old_text).group(1)
        if len(old) != len(samples):
            sys.exit(f'{OUT} has {len(old)} frames, the film {len(samples)}: --keep needs the same timeline')
        for sc in scenes:
            if sc['id'] in KEEP:
                samples[sc['from']:sc['to']] = old[sc['from']:sc['to']]
        spacing += f' ({old_gap} px in {", ".join(KEEP)}, kept as they were rendered)'
    total = sum(samples)
    with open(OUT, 'w') as fh:
        fh.write('// Written by scripts/motion_blur.py; do not edit. The motion-blur schedule: for each frame of the film,\n'
                 f'// the instants it averages over its shutter ({COMP} renders them; scripts/render.mjs mixes them).\n'
                 f'// Instants sit {spacing} along the fastest motion on screen; {total} in all.\n')
        fh.write(f'export const MB_SHUTTER = {SHUTTER}; // of a frame (180°)\n')
        fh.write(f'export const MB_SAMPLES: number[] = {json.dumps(samples, separators=(",", ":"))};\n')
    with open(SPEED, 'w') as fh:
        json.dump({'flow': [round(x, 3) for x in flow], 'floor': FLOOR, 'samples': samples}, fh)
    print(f'{OUT}: {total} instants for {n} frames (was {4 * n} at 4 a frame)')
    top = sorted(range(n), key=lambda i: -flow[i])[:12]
    print('fastest by flow:', ', '.join(f'{i} ({flow[i]:.0f} px/frame: {samples[i]})' for i in top))


if __name__ == '__main__':
    main()
