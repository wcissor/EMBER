#!/usr/bin/env python3
"""Write remotion/src/diablo/shutter.ts, the motion-blur schedule: for each frame of the film, how many instants it
averages and how long the shutter stays open, from how fast things move on screen in that frame.

Speed (px per frame at 1920×1080) is the largest of three measurements:
  - optical flow (OpenCV DIS) between neighbouring frames of a render of the film (build/video/s1–s8.mp4; any render
    will do, blurred or not), at 960×540, on edges only (the grain is too faint to count as an edge), 99.5th
    percentile, and the frame's speed is the faster of its two neighbours. Flow is kept only where it is consistent
    both ways (a → b and back), so edges that appear, fade or leave the frame do not count as motion;
  - the film's own motion code (build/screen-speed.json, from remotion/scripts/screen-speed.mjs): the cameras plus
    the kinetic text, which flow cannot follow behind its masks;
  - the same code's corners of the two pieces that flip to show their code. Edge-on, where the face changes from
    front to back, they move fastest, and flow's both-ways check throws that motion away.
Rule: the shutter is open for half a frame (180°), and a frame's instants sit at most GAP px apart along the fastest
  motion, so edges smear instead of stepping: samples = ceil(speed × 0.5 / GAP), from 1 (no motion) to MAX.
Usage (from the project folder, after a render and `node scripts/screen-speed.mjs` in remotion/):
  python3 scripts/motion_blur.py [--reuse-flow]   (--reuse-flow: the flow measured last time, build/motion-speed.json)
"""
import json
import math
import os
import subprocess
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
# Frames that need more instants than the speeds give: the hook's exit (148–149) is masked kinetic text, which flow
# cannot follow and the text speed under-reads; at 11 and 21 instants its smear stepped into copies (review 3).
FLOOR = {148: 48, 149: 48}
PROJECT = os.path.dirname(HERE)
BUILD = os.path.join(PROJECT, 'build')
OUT = os.path.join(PROJECT, 'remotion', 'src', 'diablo', 'shutter.ts')
GAP = 2.0  # px between instants
MAX = 64   # instants a frame
SHUTTER = 0.5  # of a frame (180°)
W, H = 960, 540  # analysis size (half the film's)


def frames():
    """Every frame of the film, in order, as 960×540 grey."""
    for i in range(1, 9):
        path = os.path.join(BUILD, 'video', f's{i}.mp4')
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray',
                              '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
        while True:
            b = p.stdout.read(W * H)
            if len(b) < W * H:
                break
            yield np.frombuffer(b, np.uint8).reshape(H, W)
        if p.wait() != 0:
            sys.exit(f'ffmpeg could not read {path}')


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
    return float(np.percentile(mag, 99.5)) * (1920 / W)


def main():
    code = json.load(open(os.path.join(BUILD, 'screen-speed.json')))
    cam, text, flips = code['camera'], code['text'], code['flips']
    if '--reuse-flow' in sys.argv:
        flow = json.load(open(os.path.join(BUILD, 'motion-speed.json')))['flow']
    else:
        dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        pair = []  # pair[i]: speed between frames i and i + 1
        prev = None
        for fr in frames():
            if prev is not None:
                pair.append(flow_speed(prev, fr, dis))
            prev = fr
        flow = [max(pair[i - 1] if i > 0 else 0, pair[i] if i < len(pair) else 0) for i in range(len(pair) + 1)]
    n = len(flow)
    if n != len(cam):
        sys.exit(f'{n} frames rendered, {len(cam)} in screen-speed.json: render the film and the speeds again')
    speed = [max(f, c + t, k) for f, c, t, k in zip(flow, cam, text, flips)]
    samples = [max(1, min(MAX, math.ceil(v * SHUTTER / GAP))) for v in speed]
    samples = [max(s, FLOOR.get(i, 1)) for i, s in enumerate(samples)]
    total = sum(samples)
    with open(OUT, 'w') as fh:
        fh.write('// Written by scripts/motion_blur.py; do not edit. The motion-blur schedule: for each frame of the film,\n'
                 '// the instants it averages over its shutter (DiabloIntroMB renders them; scripts/render.mjs mixes them).\n'
                 f'// Instants sit at most {GAP:g} px apart along the fastest motion on screen; {total} in all.\n')
        fh.write(f'export const MB_SHUTTER = {SHUTTER}; // of a frame (180°)\n')
        fh.write(f'export const MB_SAMPLES: number[] = {json.dumps(samples, separators=(",", ":"))};\n')
    with open(os.path.join(BUILD, 'motion-speed.json'), 'w') as fh:
        json.dump({'flow': [round(x, 1) for x in flow], 'camera': cam, 'text': text, 'flips': flips, 'samples': samples}, fh)
    print(f'{OUT}: {total} instants for {n} frames (was {4 * n} at 4 a frame)')
    top = sorted(range(n), key=lambda i: -speed[i])[:12]
    print('fastest:', ', '.join(f'{i} ({speed[i]:.0f} px/frame: {samples[i]})' for i in top))


if __name__ == '__main__':
    main()
