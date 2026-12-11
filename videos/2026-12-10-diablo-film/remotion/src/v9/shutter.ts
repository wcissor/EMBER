// Written by scripts/motion_blur.py --film=v9; do not edit. Until the motion is measured, one instant a frame.
import {DURATION} from './config';
export const MB_SHUTTER = 0.5;
export const MB_SAMPLES: number[] = Array.from({length: DURATION}, () => 1);
