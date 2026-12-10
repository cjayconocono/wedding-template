#!/usr/bin/env python3
"""Synthesises the ORIGINAL placeholder track at public/music/placeholder-theme.m4a.

It is a gentle harp-style arpeggio (about 55 s, loops) generated from maths, so there is nothing to license.
It exists only so the music player works from day one. Replace it with the couple's own licensed song
(see docs/WEDDING_CONTENT_GUIDE.md); this script is not part of the build.

Needs macOS `afconvert` for the AAC step:  python3 scripts/make-placeholder-music.py
"""
import math, random, struct, subprocess, tempfile, wave, pathlib

SR = 22050
BPM = 66
EIGHTH = 60 / BPM / 2
# D A Bm F#m G D G A (root MIDI note, minor?) the familiar wedding-processional chord cycle
CHORDS = [(62, 0), (57, 0), (59, 1), (54, 1), (55, 0), (62, 0), (55, 0), (57, 0)]
PATTERN = [0, 2, 4, 3, 4, 2, 4, 2]  # which chord tone each eighth note plays

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def tones(root, minor):
    third = 3 if minor else 4
    return [root, root + third, root + 7, root + 12, root + 12 + third, root + 19]

def add_note(buf, start, midi, length, amp):
    f, n0 = hz(midi), int(start * SR)
    for k, (mult, a, decay) in enumerate(((1, 1.0, 1.6), (2, .38, 2.4), (3, .16, 3.2), (4, .07, 4.4), (5.01, .03, 5.5))):
        w = 2 * math.pi * f * mult / SR
        for i in range(int(length * SR)):
            j = n0 + i
            if j >= len(buf): break
            t = i / SR
            env = min(1, t / .006) * math.exp(-t * decay)
            buf[j] += amp * a * env * math.sin(w * i)

def render():
    bars = len(CHORDS)
    passes = 2
    total = bars * passes * 8 * EIGHTH + 4
    buf = [0.0] * int(total * SR)
    random.seed(7)
    t = 0.0
    for _ in range(passes):
        for root, minor in CHORDS:
            notes = tones(root, minor)
            add_note(buf, t, root - 12, 4.2, .34)       # warm bass note
            add_note(buf, t, root, 4.2, .12)
            for step, idx in enumerate(PATTERN):
                jitter = random.uniform(-.006, .006)     # a human, hand-played feel
                add_note(buf, t + step * EIGHTH + jitter, notes[idx] + 12, 2.6, .20 + .04 * (step % 4 == 0))
            t += 8 * EIGHTH
    # soft room: three feedback combs
    wet = [0.0] * len(buf)
    for delay, fb in ((.037, .5), (.053, .45), (.071, .4)):
        d = int(delay * SR)
        comb = buf[:]
        for i in range(d, len(comb)): comb[i] += comb[i - d] * fb
        for i, v in enumerate(comb): wet[i] += v * .22
    out = [b * .7 + w for b, w in zip(buf, wet)]
    peak = max(abs(v) for v in out)
    fade_in, fade_out = int(1.2 * SR), int(3 * SR)
    for i in range(len(out)):
        g = .8 / peak
        if i < fade_in: g *= i / fade_in
        if i > len(out) - fade_out: g *= (len(out) - i) / fade_out
        out[i] *= g
    return out

def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    target = root / "public" / "music" / "placeholder-theme.m4a"
    target.parent.mkdir(parents=True, exist_ok=True)
    samples = render()
    with tempfile.TemporaryDirectory() as tmp:
        wav = pathlib.Path(tmp) / "theme.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples))
        subprocess.run(["afconvert", str(wav), str(target), "-f", "m4af", "-d", "aac", "-b", "56000"], check=True)
    print(f"wrote {target} ({target.stat().st_size // 1024} KB, {len(samples) / SR:.0f} s)")

if __name__ == "__main__":
    main()
