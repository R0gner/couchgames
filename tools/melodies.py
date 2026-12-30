"""
Our own recordings for "Schlaumeier": plays melodies that belong to nobody any more, from the notes written down here.

    python3 tools/melodies.py              all of them into games/guess/sounds/tune-<name>.mp3
    python3 tools/melodies.py danube       only this one
    python3 tools/melodies.py --check      listens to them and compares every note with what is written here

Needs numpy and ffmpeg. What comes out is ours and free for everybody (CC0). Only for melodies whose composer, and whoever arranged
them, has been dead for more than 70 years: playing a protected one anew does not make it free.

How notes are written, each bar between two |:
    c4:4 e4:8.   name, octave and length: a quarter of the middle C, then an eighth with a dot. 1 is a whole note.
    f#5:8 bb3:2  sharp and flat
    r:4          a rest
    c4+e4+g4:4   together
    <g4>a4:8     a short note before it
    c4~e4~g4:4   one after the other, and all of them stay
"""
import json
import subprocess
import sys
import tempfile
import wave
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

RATE = 44100
SOUNDS = Path(__file__).resolve().parent.parent / 'games' / 'guess' / 'sounds'
STEPS = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}


@dataclass
class Tune:
    beats: float                       # quarters in a minute
    bar: float                         # quarters in a bar, to notice what was written down wrongly
    voices: dict[str, str]             # instrument (with a number if it is there twice) and its notes
    source: str                        # the score that the notes are from
    pickup: float = 0                  # quarters before the first whole bar
    slower: float = 0.0                # how much slower the last two bars get
    loud: dict[str, float] = field(default_factory=dict)
    room: float = 0.2                  # how much of the room is heard
    echo: float = 0.28                 # seconds until a third of the echo is left: 0.28 is a room, 0.6 a church
    transpose: int = 0                 # half tones, for all voices


TUNES = {
    # Russian folk song with words by Nekrasov, 1861. As the song goes, with a plain bass of our own, not as the computer game arranged it.
    'korobeiniki': Tune(
        beats=152, bar=4, source='https://en.wikipedia.org/wiki/Korobeiniki', room=0.04, loud={'square': 1.0, 'square2': 0.22, 'triangle': 0.9},
        voices={
            'square': '''e4:4. g#4:8 b4:4 g#4:8 e4:8 | a4:4. c5:8 e5:4 d5:8 c5:8 | b4:4. c5:8 d5:4 e5:4 | c5:4 a4:4 a4:2 |
                f5:4. g5:8 a5:4 g5:8 f5:8 | e5:4. f5:8 e5:4 d5:8 c5:8 | b4:4. c5:8 d5:4 e5:4 | c5:4 a4:4 a4:2''',
            'square2': '''r:8 b3:8 r:8 b3:8 r:8 b3:8 r:8 b3:8 | r:8 e4:8 r:8 e4:8 r:8 a4:8 r:8 a4:8 | r:8 g#4:8 r:8 g#4:8 r:8 g#4:8 r:8 g#4:8 |
                r:8 e4:8 r:8 e4:8 r:8 c4:8 r:8 c4:8 | r:8 a4:8 r:8 a4:8 r:8 d5:8 r:8 a4:8 | r:8 g4:8 r:8 g4:8 r:8 e4:8 r:8 e4:8 |
                r:8 g#4:8 r:8 g#4:8 r:8 g#4:8 r:8 g#4:8 | r:8 e4:8 r:8 c4:8 e4:2''',
            'triangle': '''e2:4 b2:4 e2:4 b2:4 | a2:4 e3:4 a2:4 e3:4 | e2:4 b2:4 e2:4 b2:4 | a2:4 e3:4 a2:4 e3:4 |
                d3:4 a2:4 d3:4 a2:4 | c3:4 g2:4 c3:4 g2:4 | e2:4 b2:4 e2:4 b2:4 | a2:4 e3:4 a2:2''',
        }),
    # Mexican folk song. The chorus, in sixths.
    'cucaracha': Tune(
        beats=172, bar=3, pickup=1.5, source='https://en.wikipedia.org/wiki/La_Cucaracha', loud={'piano': 1.0, 'piano2': 0.5}, room=0.1,
        voices={
            'piano': '''e4+c5:8 e4+c5:8 e4+c5:8 | a4+f5:4 c5+a5:8 e4+c5:8 e4+c5:8 e4+c5:8 | a4+f5:4 c5+a5:2 |
                a4+f5:8 a4+f5:8 g4+e5:8 g4+e5:8 f4+d5:8 f4+d5:8 | e4+c5:4. e4+c5:8 e4+c5:8 e4+c5:8 |
                g4+e5:4 bb4+g5:8 e4+c5:8 e4+c5:8 e4+c5:8 | g4+e5:4 bb4+g5:2 | e5+c6:8 f5+d6:8 e5+c6:8 d5+bb5:8 c5+a5:8 bb4+g5:8 | a4+f5:2.''',
            'piano2': '''r:4. | f2:4 a3+c4:4 a3+c4:4 | c3:4 a3+c4:4 a3+c4:4 | f2:4 a3+c4:4 a3+c4:4 | c3:4 g3+bb3:4 g3+bb3:4 |
                c3:4 g3+bb3:4 g3+bb3:4 | g2:4 g3+bb3:4 g3+bb3:4 | c3:4 g3+bb3:4 g3+bb3:4 | f2:4 a3+c4:4 f2:4''',
        }),
    # Scottish folk tune, words by Robert Burns, 1788. The first two lines.
    'auld-lang-syne': Tune(
        beats=88, bar=4, pickup=1, slower=0.12, source='https://en.wikipedia.org/wiki/Auld_Lang_Syne', loud={'organ': 1.0, 'organ2': 0.4}, room=0.35,
        voices={
            'organ': 'c4:4 | f4:4. f4:8 f4:4 a4:4 | g4:4. f4:8 g4:4 a4:4 | f4:4. f4:8 a4:4 c5:4 | d5:2.',
            'organ2': 'r:4 | f2+c3+a3:2 f2+c3+a3:2 | c3+g3+bb3:2 c3+g3+bb3:2 | f2+c3+a3:2 f2+eb3+a3:2 | bb2+f3+bb3:2.',
        }),
    # Mildred and Patty Hill (died 1916 and 1946), "Good Morning to All", 1893
    'birthday': Tune(
        beats=112, bar=3, pickup=1, slower=0.25, source='https://en.wikipedia.org/wiki/Happy_Birthday_to_You', loud={'piano': 1.0, 'piano2': 0.5}, room=0.15,
        voices={
            'piano': '''d4:8. d4:16 | e4:4 d4:4 g4:4 | f#4:2 d4:8. d4:16 | e4:4 d4:4 a4:4 | g4:2 d4:8. d4:16 | d5:4 b4:4 g4:4 |
                f#4:4 e4:4 c5:8. c5:16 | b4:4 g4:4 a4:4 | g4:2''',
            'piano2': '''r:4 | g2:4 b3+d4:4 b3+d4:4 | d3:4 a3+c4:4 a3+c4:4 | d3:4 a3+c4:4 a3+c4:4 | g2:4 b3+d4:4 b3+d4:4 | g2:4 b3+d4:4 b3+d4:4 |
                c3:4 g3+c4:4 g3+c4:4 | d3:4 b3+d4:4 a3+c4:4 | g2+g3+b3+d4:2''',
        }),
    # Franz Xaver Gruber, 1818. As it is sung today, the first two lines.
    'silent-night': Tune(
        beats=72, bar=3, slower=0.15, source='https://en.wikipedia.org/wiki/Silent_Night', loud={'organ': 1.0, 'organ2': 0.45}, room=0.35,
        voices={
            'organ': '''f#4+a4:8. g4+b4:16 f#4+a4:8 d4+f#4:4 r:8 | f#4+a4:8. g4+b4:16 f#4+a4:8 d4+f#4:4 r:8 | g4+e5:8. f#4+d#5:16 g4+e5:8 e4+c#5:4 r:8 |
                f#4+d5:8. e4+c#5:16 f#4+d5:8 f#4+a4:4 r:8''',
            'organ2': 'd3+a3:4. d3+a3:4. | d3+a3:4. d3+a3:4. | a2+a3:4. a2+a3:4. | d3+a3:4. d3+a3:4.',
        }),
    # Johannes Brahms, op. 49 no. 4, 1868. The first two lines.
    'lullaby': Tune(
        beats=108, bar=3, pickup=1, slower=0.2, source='https://de.wikipedia.org/wiki/Guten_Abend,_gut%E2%80%99_Nacht', loud={'box': 1.0, 'box2': 0.35}, room=0.2, transpose=12,
        voices={
            'box': '''g4:8 g4:8 | bb4:4. g4:8 g4:4 | bb4:4 r:4 g4:8 bb4:8 | eb5:4 d5:4. c5:8 | c5:4 bb4:4 f4:8 g4:8 | ab4:4 f4:4 f4:8 g4:8 |
                ab4:4 r:4 f4:8 ab4:8 | d5:8 c5:8 bb4:4 d5:4 | eb5:2''',
            'box2': '''r:4 | eb3:4 g3:4 bb3:4 | eb3:4 g3:4 bb3:4 | eb3:4 bb3:4 g3:4 | eb3:4 g3:4 bb3:4 | bb2:4 f3:4 ab3:4 |
                bb2:4 f3:4 ab3:4 | bb2:4 ab3:4 f3:4 | eb3:4 g3:4''',
        }),
    # Jacques Offenbach, "Orpheus in the Underworld", 1858. Compared in two editions of the tune, those of J. Chambers and of T. Traub.
    'cancan': Tune(
        beats=248, bar=4, slower=0.0, source='https://abcnotation.com/tunePage?a=terrytraub.org/abc/CanCan/0000', loud={'piano': 1.0, 'piano2': 0.55}, room=0.1,
        voices={
            'piano': '''g4+b4+g5:2 a5:8 c6:8 b5:8 a5:8 | b4+d6:4 b4+d6:4 d6:8 e6:8 b5:8 c6:8 | f#5+a5:4 f#5+a5:4 a5:8 c6:8 b5:8 a5:8 | g5:8 g6:8 f#6:8 e6:8 d6:8 c6:8 b5:8 a5:8 |
                g4+b4+g5:2 a5:8 c6:8 b5:8 a5:8 | b4+d6:4 b4+d6:4 d6:8 e6:8 b5:8 c6:8 | f#5+a5:4 f#5+a5:4 a5:8 c6:8 b5:8 a5:8 | g5:8 d6:8 a5:8 b5:8 g4+b4+g5:2 |
                g4+b4+g5:2 a5:8 c6:8 b5:8 a5:8 | b4+d6:4 b4+d6:4 d6:8 e6:8 b5:8 c6:8 | f#5+a5:4 f#5+a5:4 a5:8 c6:8 b5:8 a5:8 | g5:8 d6:8 a5:8 b5:8 g4+b4+g5:2''',
            'piano2': '''g2+g3:4 b3+d4:4 d3:4 c4+d4:4 | g2:4 b3+d4:4 g2:4 b3+d4:4 | d3:4 c4+d4:4 d3:4 c4+d4:4 | g2:4 b3+d4:4 d3:4 c4+d4:4 |
                g2+g3:4 b3+d4:4 d3:4 c4+d4:4 | g2:4 b3+d4:4 g2:4 b3+d4:4 | d3:4 c4+d4:4 d3:4 c4+d4:4 | g2:4 c4+d4:4 g2+g3:2 |
                g2+g3:4 b3+d4:4 d3:4 c4+d4:4 | g2:4 b3+d4:4 g2:4 b3+d4:4 | d3:4 c4+d4:4 d3:4 c4+d4:4 | g2:4 c4+d4:4 g2+g3:2''',
        }),
    # Johann Strauss the son, op. 314, 1867. The first waltz, with an accompaniment of our own: bass note, chord, chord.
    'danube': Tune(
        beats=172, bar=3, pickup=1, slower=0.15, source='https://github.com/MutopiaProject/MutopiaProject/blob/master/ftp/StraussJJ/O314/blue_danube/blue_danube.ly',
        loud={'piano': 1.0, 'piano2': 0.45}, room=0.25, transpose=2,
        voices={
            'piano': '''c4:4 | c4:4 e4:4 g4:4 | g4:2 e5+g5:4 | e5+g5:2 c5+e5:4 | c5+e5:2 c4:4 | c4:4 e4:4 g4:4 | g4:2 f5+g5:4 | f5+g5:2 b4+f5:4 |
                b4+f5:2 b3:4 | b3:4 d4:4 a4:4 | a4:2 f5+a5:4 | f5+a5:2 b4+f5:4 | b4+f5:2''',
            'piano2': '''r:4 | c3:2. | c3:4 g3+c4:4 g3+c4:4 | g2:4 g3+c4:4 g3+c4:4 | c3:4 g3+c4:4 g3+c4:4 | g2:4 g3+c4:4 g3+c4:4 | g2:4 f3+b3:4 f3+b3:4 |
                d3:4 f3+b3:4 f3+b3:4 | g2:4 f3+b3:4 f3+b3:4 | d3:4 f3+b3:4 f3+b3:4 | g2:4 f3+b3:4 f3+b3:4 | d3:4 f3+b3:4 f3+b3:4 | g2:4 f3+b3:4''',
        }),
    # Johann Sebastian Bach, BWV 565. The first three bars after the edition of the Bach-Gesellschaft, 1867, the fermatas as long as they are played.
    'toccata': Tune(
        beats=65, bar=3.125, source='https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1780', loud={'pipes': 1.0, 'pedal': 0.9, 'pipes2': 0.5}, room=0.2, echo=0.6,
        voices={
            'pipes': '''a4+a5:32 g4+g5:32 a4+a5:4 r:32 g4+g5:32 f4+f5:32 e4+e5:32 d4+d5:32 c#4+c#5:16 d4+d5:16 r:8. |
                a3+a4:32 g3+g4:32 a3+a4:4 r:32 e3+e4:16 f3+f4:16 c#3+c#4:16 d3+d4:16 r:8. |
                a2+a3:32 g2+g3:32 a2+a3:4 r:32 g2+g3:32 f2+f3:32 e2+e3:32 d2+d3:32 c#2+c#3:16 d2+d3:16 r:8. |
                r:32 c#3~e3~g3~bb3~c#4~e4:2. | d3+a3+d4:2''',
            'pedal': 'r:2. r:32 | r:2. r:32 | r:2. r:32 | d2:2. r:32 | d2:2',
            'pipes2': 'r:2. r:32 | r:2. r:32 | r:2. r:32 | r:2. r:32 | g3:16 e3:16 f#3:4.',
        }),
    # The chimes of Westminster, written in 1793 for a church in Cambridge. The full hour, and one stroke of the big bell.
    'westminster': Tune(
        beats=108, bar=5, source='https://de.wikipedia.org/wiki/Westminsterschlag', room=0.4,
        voices={
            'bell': '''e4:4 g#4:4 f#4:4 b3:2 | e4:4 f#4:4 g#4:4 e4:2 | g#4:4 e4:4 f#4:4 b3:2 | b3:4 f#4:4 g#4:4 e4:2 | e3:1 r:4''',
        }),
}


SPREAD = 0.21


@dataclass
class Note:
    at: float                          # in quarters from the beginning
    length: float
    pitches: list[int]                 # as in MIDI, 69 is the A with 440 Hz
    before: int | None = None          # the short note before it
    spread: float = 0.0                # seconds from one of them to the next, for a chord that is built up


def pitch(name: str) -> int:
    """c4 is 60"""
    step, rest = STEPS[name[0]], name[1:]
    while rest[0] in '#b':
        step, rest = step + (1 if rest[0] == '#' else -1), rest[1:]
    return 12 * (int(rest) + 1) + step


def length(text: str) -> float:
    dots = len(text) - len(text.rstrip('.'))
    return 4 / int(text.rstrip('.')) * (2 - 0.5 ** dots)


def read(tune: Tune, voice: str) -> list[Note]:
    """The notes of a voice. Stops if a bar does not have as many quarters as it should."""
    notes, at = [], 0.0
    bars = [b.split() for b in tune.voices[voice].split('|')]
    for number, bar in enumerate(bars):
        begin = at
        for word in bar:
            what, value = word.rsplit(':', 1)
            before = None
            if what.startswith('<'):
                short, what = what[1:].split('>')
                before = pitch(short) + tune.transpose
            if what != 'r':
                notes.append(Note(at, length(value), [pitch(p) + tune.transpose for p in what.replace('~', '+').split('+')], before, SPREAD if '~' in what else 0.0))
            at += length(value)
        wanted = tune.pickup if number == 0 and tune.pickup else tune.bar
        if number == len(bars) - 1 and at - begin < wanted:
            continue                   # the last one may be shorter, often it gives back what the first one had too much
        if abs(at - begin - wanted) > 1e-6:
            raise SystemExit(f'{voice}, bar {number}: {at - begin} quarters instead of {wanted}: {" ".join(bar)}')
    return notes


def hertz(p: float) -> float:
    return 440 * 2 ** ((p - 69) / 12)


def ramp(n: int, attack: float, release: float) -> np.ndarray:
    """No clicks at the beginning and at the end"""
    out = np.ones(n)
    a, r = min(n, int(attack * RATE)), min(n, int(release * RATE))
    if a:
        out[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if r:
        out[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return out


def partials(f: float, t: np.ndarray, parts, random) -> np.ndarray:
    """Sine waves: (how many times as high, how loud, how many seconds until a third is left, 0: does not fade)"""
    out = np.zeros_like(t)
    for times, loud, fade in parts:
        if f * times < RATE * 0.45:
            out += loud * np.sin(2 * np.pi * f * times * t + random.uniform(0, 2 * np.pi)) * (np.exp(-t / fade) if fade else 1)
    return out


def box(f, seconds, random):
    """A music box: a steel tongue that rings on, with a little tick when it is plucked"""
    t = np.arange(int((seconds + 1.6) * RATE)) / RATE
    fade = 1.1 * (880 / f) ** 0.5
    out = partials(f, t, [(1, 1, fade), (2.0, 0.22, fade * 0.6), (3.01, 0.1, fade * 0.35), (6.27, 0.12, 0.09), (11.2, 0.05, 0.03)], random)
    tick = random.normal(0, 1, len(t)) * np.exp(-t / 0.003) * 0.05
    return (out + tick) * ramp(len(t), 0.001, 0.4)


def piano(f, seconds, random):
    """Like a piano: strings that are a bit stiff, two for each note, high partials fade first, the hammer is heard"""
    t = np.arange(int((seconds + 0.35) * RATE)) / RATE
    out, fade = np.zeros_like(t), 1.7 * (262 / f) ** 0.45
    for detune in (-0.0004, 0.0005):
        parts = []
        for k in range(1, 15):
            loud = np.exp(-0.42 * (k - 1) * (f / 330) ** 0.35) * (0.35 if k == 7 else 1) / k ** 0.35
            parts.append((k * np.sqrt(1 + 0.0003 * k * k), loud, fade / (1 + 0.35 * (k - 1))))
        out += partials(f * (1 + detune), t, parts, random)
    hammer = np.convolve(random.normal(0, 1, len(t)) * np.exp(-t / 0.008), np.ones(24) / 24, 'same') * 0.35
    let_go = np.where(t > seconds, np.exp(-(t - seconds) / 0.07), 1)
    return (out * 0.5 + hammer) * let_go * ramp(len(t), 0.002, 0.03)


def organ(f, seconds, random):
    """A small organ, soft: flutes of eight, four and two feet"""
    t = np.arange(int((seconds + 0.12) * RATE)) / RATE
    out = np.zeros_like(t)
    for pipe, loud in ((1, 1), (2, 0.4), (4, 0.16)):
        for k, part in ((1, 1), (2, 0.16), (3, 0.2), (5, 0.05)):
            if f * pipe * k < 9000:
                out += loud * part * np.sin(2 * np.pi * f * pipe * k * (1 + random.uniform(-4e-4, 4e-4)) * t + random.uniform(0, 6.28))
    return out * 0.7 * ramp(len(t), 0.035, 0.12)


def pipes(f, seconds, random):
    """A big organ in a church: principals of eight, four and two feet, and the high ones that make it bright. Each pipe speaks with a little breath."""
    t = np.arange(int((seconds + 0.12) * RATE)) / RATE
    out = np.zeros_like(t)
    for pipe, loud in ((1, 1), (2, 0.6), (3, 0.28), (4, 0.36), (6, 0.16), (8, 0.14)):
        for k, part in ((1, 1), (2, 0.45), (3, 0.24), (4, 0.13), (5, 0.08), (6, 0.04)):
            if f * pipe * k < 10000:
                out += loud * part * np.sin(2 * np.pi * f * pipe * k * (1 + random.uniform(-6e-4, 6e-4)) * t + random.uniform(0, 6.28))
    breath = np.convolve(random.normal(0, 1, len(t)) * np.exp(-t / 0.02), np.ones(10) / 10, 'same') * 0.25
    return (out * 0.55 + breath) * ramp(len(t), 0.018, 0.1)


def pedal(f, seconds, random):
    """The same organ, played with the feet: sixteen feet, an octave below what is written, and enough above it for a small loudspeaker"""
    t = np.arange(int((seconds + 0.15) * RATE)) / RATE
    out = np.zeros_like(t)
    for times, loud in ((0.5, 0.8), (1, 1), (1.5, 0.3), (2, 0.6), (3, 0.35), (4, 0.3), (5, 0.12), (6, 0.12), (8, 0.06)):
        out += loud * np.sin(2 * np.pi * f * times * (1 + random.uniform(-4e-4, 4e-4)) * t + random.uniform(0, 6.28))
    return out * 0.7 * ramp(len(t), 0.05, 0.14)


def bell(f, seconds, random):
    """A bell in a tower: the partials of real bells, the deepest one an octave below the note"""
    t = np.arange(int((seconds + 3.5) * RATE)) / RATE
    parts = [(0.5, 0.45, 3.2), (1, 1, 2.2), (1.2, 0.34, 1.6), (1.5, 0.2, 1.3), (2, 0.55, 1.2), (2.5, 0.16, 0.6), (3.01, 0.2, 0.5), (4.1, 0.14, 0.3), (5.4, 0.08, 0.2)]
    clapper = np.convolve(random.normal(0, 1, len(t)) * np.exp(-t / 0.01), np.ones(12) / 12, 'same') * 0.3
    return (partials(f, t, parts, random) + clapper) * ramp(len(t), 0.002, 1.2)


def odd(f, t, slope, highest=9000):
    """The odd partials only, up to where it would start to whistle"""
    out = np.zeros_like(t)
    for k in range(1, 60, 2):
        if f * k > highest:
            break
        out += np.sin(2 * np.pi * f * k * t) / k ** slope * (1 if slope < 2 or k % 4 == 1 else -1)
    return out


def square(f, seconds, random):
    """The voice of a computer game of the 1980s, with a little vibrato on long notes"""
    n = int(seconds * 0.92 * RATE)
    t = np.arange(n) / RATE
    wobble = 0.004 / 5.5 / 6.28 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.18) / 0.15, 0, 1)
    return odd(f, t + wobble, 1) * 0.75 * (0.55 + 0.45 * np.exp(-t / 0.16)) * ramp(n, 0.002, 0.012)


def triangle(f, seconds, random):
    """Its bass"""
    n = int(seconds * 0.85 * RATE)
    return odd(f, np.arange(n) / RATE, 2) * 1.3 * ramp(n, 0.002, 0.012)


INSTRUMENTS = {'box': box, 'piano': piano, 'organ': organ, 'pipes': pipes, 'pedal': pedal, 'bell': bell, 'square': square, 'triangle': triangle}
MACHINES = ('square', 'triangle')      # those keep time to the millisecond, as they did
EVEN = ('pipes', 'pedal')              # an organ is as loud as its stops, however hard somebody hits the keys


def instrument(voice: str):
    return INSTRUMENTS[voice.rstrip('0123456789')]


def clock(tune: Tune, end: float):
    """When which quarter is played. The last two bars may get slower."""
    grid = np.linspace(0, end, 4001)
    last = 2 * tune.bar
    pace = 1 + tune.slower * np.clip((grid - (end - last)) / last, 0, 1) ** 2
    times = np.concatenate([[0], np.cumsum((pace[1:] + pace[:-1]) / 2 * np.diff(grid))]) * 60 / tune.beats
    return lambda at: float(np.interp(at, grid, times))


def play(name: str) -> np.ndarray:
    tune, random = TUNES[name], np.random.default_rng(sum(map(ord, name)))
    voices = {v: read(tune, v) for v in tune.voices}
    end = max(n.at + n.length for notes in voices.values() for n in notes)
    when = clock(tune, end)
    out = np.zeros(int((when(end) + 6) * RATE))

    def add(sound: np.ndarray, at: float) -> None:
        i = max(0, int(at * RATE))
        out[i:i + len(sound)] += sound[:len(out) - i]

    for voice, notes in voices.items():
        human, make = voice.rstrip('0123456789') not in MACHINES, instrument(voice)
        for note in notes:
            begin, stop = when(note.at), when(note.at + note.length)
            # The first note of a bar is a bit louder, everybody is a few milliseconds early or late, chords are never quite together
            beat = (note.at - tune.pickup) % tune.bar
            loud = tune.loud.get(voice, 1.0) * (1.0 if beat < 1e-6 else 0.86 if beat % 1 < 1e-6 else 0.78)
            if human:
                begin += random.normal(0, 0.006)
                loud *= random.uniform(0.9, 1.08)
            if voice.rstrip('0123456789') in EVEN:
                loud = tune.loud.get(voice, 1.0)
            if note.before is not None:
                add(make(hertz(note.before), 0.07, random) * loud * 0.7, 0.05 + begin - 0.07)
            for i, p in enumerate(note.pitches):
                # The highest one is the melody
                part = loud * (1 if p == max(note.pitches) else 0.6)
                add(make(hertz(p), stop - begin - i * note.spread, random) * part, 0.05 + begin + (i * (note.spread or 0.008) if human else 0))
    if tune.room:
        # A room is noise that fades, and in it the high tones fade first
        n = int(1.1 * tune.echo / 0.28 * RATE)
        t = np.arange(n) / RATE
        noise = np.convolve(random.normal(0, 1, n), np.ones(8) / 8, 'same') * np.exp(-t / tune.echo)
        noise[:int(0.012 * RATE)] = 0
        size = 1 << (len(out) + n).bit_length()
        wet = np.fft.irfft(np.fft.rfft(out, size) * np.fft.rfft(noise / np.sqrt((noise ** 2).sum()), size), size)[:len(out)]
        out += wet * tune.room * 2
    out = out[:min(len(out), int((when(end) + 1.4) * RATE))]
    out *= ramp(len(out), 0.0, 1.2)
    return out / np.abs(out).max() * 0.8


def save(sound: np.ndarray, to: Path) -> None:
    """MP3 without anything about it inside, as loud as the others: -16 LUFS, in two passes"""
    with tempfile.TemporaryDirectory() as folder:
        raw = Path(folder) / 'raw.wav'
        with wave.open(str(raw), 'wb') as f:
            f.setnchannels(1), f.setsampwidth(2), f.setframerate(RATE)
            f.writeframes((sound * 32767).astype('<i2').tobytes())
        level = 'loudnorm=I=-16:TP=-1.5:LRA=11'
        said = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(raw), '-af', f'{level}:print_format=json', '-f', 'null', '-'], capture_output=True, text=True, check=True).stderr
        m = json.loads(said[said.rindex('{'):said.rindex('}') + 1])
        second = f"{level}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
        subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', '-i', str(raw), '-af', second, '-ar', str(RATE), '-ac', '1', '-b:a', '96k',
                        '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '0', str(to)], check=True)


def check(name: str) -> None:
    """Decodes what was saved. When a note of the melody begins, nothing around it that is not written there may get louder than it does."""
    tune = TUNES[name]
    data = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SOUNDS / f'tune-{name}.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    sound = np.concatenate([np.zeros(RATE), np.frombuffer(data, '<f4')])
    voices = {v: read(tune, v) for v in tune.voices}
    every = [n for notes in voices.values() for n in notes]
    when = clock(tune, max(n.at + n.length for n in every))

    def heard(begin: float, seconds: float, p: int) -> float:
        part = sound[int((1 + begin) * RATE):int((1 + begin + seconds) * RATE)]
        t = np.arange(len(part)) / RATE
        return sum(abs((part * np.hanning(len(part)) * np.exp(-2j * np.pi * hertz(p) * k * t)).sum()) for k in (1, 2)) / len(part)

    wrong, notes = 0, voices[next(iter(voices))]
    for note in notes:
        # An MP3 begins about 50 ms late, and so does play()
        begin, p = when(note.at) + 0.08 + note.spread * (len(note.pitches) - 1), max(note.pitches)
        seconds = min(0.4, max(0.1, when(note.at + note.length) - when(note.at)))
        ring = tune.beats / 60 * max(1, 3 * tune.echo)   # whatever began or ended less than a second ago is still in the air, in a church two
        others = {q for n in every if n.at < note.at + note.length and note.at < n.at + n.length + ring for q in n.pitches} - {p}
        # A note that is played again does not get much louder: then it only has to be the loudest
        again = any(n is not note and n.at < note.at < n.at + n.length + ring and p in n.pitches for n in every)
        louder = {q: heard(begin, seconds, q) - (0 if again else 0.8) * heard(begin - seconds, seconds, q) for q in range(p - 3, p + 4) if q not in others}
        best = max(louder, key=louder.__getitem__)
        if best != p:
            wrong += 1
            print(f'  {name}: at {begin:.2f} s, note {p}, heard {best}')
    print(f'{name}: {len(notes) - wrong} of {len(notes)} notes are what they should be, {len(sound) / RATE - 1:.1f} seconds')


def main(args: list[str]) -> None:
    if '--check' in args:
        for name in [a for a in args if not a.startswith('-')] or list(TUNES):
            check(name)
        return
    for name in [a for a in args if not a.startswith('-')] or list(TUNES):
        sound = play(name)
        save(sound, SOUNDS / f'tune-{name}.mp3')
        print(f'tune-{name}.mp3: {len(sound) / RATE:.1f} seconds')


if __name__ == '__main__':
    main(sys.argv[1:])
