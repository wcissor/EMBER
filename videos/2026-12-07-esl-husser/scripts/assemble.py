#!/usr/bin/env python3
"""Join each hook segment to the shared body and add the mastered sound (brief, section 9).

  build/video/hook-{A|B|C}.mp4 + build/video/body.mp4  →  concat demuxer, -c copy (BT.709 written into the H.264 VUI)
  + build/audio/master-{orig|trend}.wav                 →  -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart
  + out/cover-{A|B|C}.jpg as cover art                  →  it-reelsmaker poster.py attach (nothing re-encoded)
  →  out/voluntrack-huss-az-{A|B|C}-{orig|trend}.mp4

With --lang en, the English version from the files named with -en (hook-en-A.mp4, body-en.mp4, master-en-orig.wav,
cover-en-A.jpg) → out/voluntrack-huss-en-{A|B|C}-{orig|trend}.mp4.
Every step writes under a temporary name that still ends in .mp4 and renames it only after the tool exits with 0.
Usage: python3 scripts/assemble.py [--lang en]   (from the video folder)
"""
import argparse, json, os, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'build' / 'video'
AUD = ROOT / 'build' / 'audio'
OUT = ROOT / 'out'


def kit_scripts():
    """it-reelsmaker's scripts folder: $REELS_KIT, else the installed plugin under ~/.claude/plugins."""
    if os.environ.get('REELS_KIT'):
        return Path(os.environ['REELS_KIT'])
    for p in sorted(Path.home().glob('.claude/plugins/**/skills/it-reelsmaker/scripts/poster.py')):
        return p.parent
    sys.exit('it-reelsmaker not found: set REELS_KIT to its scripts folder')


BT709 = 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0'


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f'failed ({r.returncode}): {" ".join(map(str, args))}\n{r.stderr[-2000:]}')
    return r


def safe(final, make):
    """make(tmp) writes tmp; tmp is renamed to final only when make returned (every tool exited with 0)."""
    tmp = final.with_name(final.stem + '.part.mp4')
    if tmp.exists():
        tmp.unlink()
    make(tmp)
    os.replace(tmp, final)
    return final


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lang', choices=('az', 'en'), default='az')
    lang = ap.parse_args().lang
    sfx = '' if lang == 'az' else f'-{lang}'  # the Azerbaijani files keep their names
    OUT.mkdir(exist_ok=True)
    made = []
    for h in 'ABC':
        joined = V / f'joined{sfx}-{h}.mp4'
        with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as lst:
            lst.write(f"file '{V / f'hook{sfx}-{h}.mp4'}'\nfile '{V / f'body{sfx}.mp4'}'\n")
        safe(joined, lambda tmp: run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0',
                                      '-i', lst.name, '-c', 'copy', '-bsf:v', BT709, '-movflags', '+faststart', str(tmp)]))
        os.unlink(lst.name)
        for mix in ('orig', 'trend'):
            final = OUT / f'voluntrack-huss-{lang}-{h}-{mix}.mp4'
            muxed = V / f'muxed{sfx}-{h}-{mix}.mp4'
            safe(muxed, lambda tmp: run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(joined),
                                         '-i', str(AUD / f'master{sfx}-{mix}.wav'), '-map', '0:v:0', '-map', '1:a:0',
                                         '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000',
                                         '-movflags', '+faststart', str(tmp)]))
            safe(final, lambda tmp: run([sys.executable, str(kit_scripts() / 'poster.py'), 'attach', str(muxed),
                                         '--cover', str(OUT / f'cover{sfx}-{h}.jpg'), '-o', str(tmp)]))
            made.append(final)
            print(final.relative_to(ROOT))
    return made


if __name__ == '__main__':
    main()
