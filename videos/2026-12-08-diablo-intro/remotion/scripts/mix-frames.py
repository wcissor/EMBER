#!/usr/bin/env python3
"""Average a motion-blur render back to 30 fps, for scripts/render.mjs.

Reads the instants s000000.jpeg, s000001.jpeg … from a folder and counts.json (how many instants each output frame
averages, in order), and writes every output frame, the rounded mean of its instants, to stdout as raw RGB24 for
ffmpeg. Usage: python3 scripts/mix-frames.py <folder> | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1920x1080 …
"""
import json
import os
import sys

import numpy as np
from PIL import Image


def load(path):
    with Image.open(path) as im:
        return np.asarray(im.convert('RGB'))


def main():
    folder = sys.argv[1]
    counts = json.load(open(os.path.join(folder, 'counts.json')))
    out = sys.stdout.buffer
    j = 0
    for k in counts:
        if k == 1:
            frame = load(os.path.join(folder, f's{j:06d}.jpeg'))
        else:
            acc = np.zeros(load(os.path.join(folder, f's{j:06d}.jpeg')).shape, np.uint32)
            for i in range(k):
                acc += load(os.path.join(folder, f's{j + i:06d}.jpeg'))
            frame = ((acc + k // 2) // k).astype(np.uint8)
        out.write(np.ascontiguousarray(frame).tobytes())
        j += k
    out.flush()


if __name__ == '__main__':
    main()
