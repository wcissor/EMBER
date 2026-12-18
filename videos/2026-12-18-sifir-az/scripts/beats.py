"""The beats of build/cues-<hook>.json, one per line: file name, first frame, last frame, shot (for the shell scripts).
   python3 -I scripts/beats.py build/cues-A.json"""
import json
import sys

c = json.load(open(sys.argv[1]))
for i, b in enumerate(c['beats']):
    a, z = b['start'], b['start'] + b['dur'] - 1
    print(f"s{i:02d}-{b['shot']}-{a}-{z}", a, z, b['shot'])
