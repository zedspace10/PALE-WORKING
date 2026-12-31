"""Music for the black hole journey: the same warm pad as Shift, made from scratch, so it belongs to
Stellara. It sinks, almost stops in the dark, then opens out as the light arrives.

Timed to assets/video/black-hole.mp4 (see constants/blackHole.ts): dark from about 14 s, light from
about 16 s, the film ends at about 38 s, silent by 60 s.

    python3 black_hole.py black-hole.wav
    ffmpeg -i black-hole.wav -af loudnorm=I=-23:TP=-3:LRA=11 -c:a aac -b:a 128k black-hole.m4a
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt
import shift_pad as sp
from shift_pad import SR, bell, hz, pad_voice, place, reverb, write

LENGTH = 62.0; N = int(SR * LENGTH); sp.N = N
# start, end, how full, the notes: falling step by step, one bare note, then rising and widening.
PARTS = [
    (0.0, 5.2, .62, ['B2', 'F#3', 'D4', 'A4']),
    (5.2, 10.0, .70, ['A2', 'E3', 'C#4', 'G4']),
    (10.0, 14.2, .62, ['G2', 'D3', 'B3', 'E4']),
    (14.0, 16.2, .16, ['D3']),
    (16.2, 22.0, .62, ['D3', 'A3', 'D4', 'F#4', 'E5']),
    (22.0, 29.0, .90, ['G2', 'D3', 'B3', 'F#4', 'A4', 'D5']),
    (29.0, 36.0, 1.0, ['F#3', 'D4', 'A4', 'E5', 'F#5']),
    (36.0, 54.0, .72, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']),
]
buf = np.zeros((N, 2))
for a, b, level, chord in PARTS:
    for j, note in enumerate(chord):
        f = hz(note); pan = -.5 + j / max(1, len(chord) - 1)
        place(buf, pad_voice(f, b - a + .8, attack=2.6 if a else 3.5, release=2.4 if 9 < a < 14 else 5.0) * .18 * level / (1 + .5 * (f < 120)), max(0, a - .5), pan * .7)
for k, (at, n) in enumerate(((17.2, 'A5'), (19.4, 'D5'), (23.4, 'F#5'), (26.6, 'E5'), (30.8, 'A5'), (34.6, 'D5'))):
    place(buf, bell(hz(n) * 2, .35) * .07, at, -.4 + .16 * k)
buf = reverb(buf, 5.0, wet=.5)
sos = butter(4, 90, 'high', fs=SR, output='sos'); buf = np.stack([sosfilt(sos, buf[:, c]) for c in range(2)], 1)
t = np.arange(N) / SR; buf *= (np.clip((60 - t) / 9, 0, 1) ** 1.5 * np.clip(t / .5, 0, 1))[:, None]
write(buf * .89 / np.abs(buf).max(), sys.argv[1])
