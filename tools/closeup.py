#!/usr/bin/env python3
"""Cuts the three pictures of something seen from very near ("close" and "zoom" in "Schätz mal") out of one photo, and says what to
write into `crops` of its question.

    python3 tools/closeup.py photo.jpg avocado --near .24,.30,.12 --wider .11,.17,.39 [--whole 0,.05,1] [--ratio 3:2]

near, wider: left edge, upper edge and width in the whole picture, from 0 to 1. whole: which part of the photo that is.
Needs Pillow. The photo should be so large that the nearest part still has 500 pixels.
"""
import argparse
import os

from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'games', 'guess', 'closeups')
LARGEST = 190_000


def box(text):
    left, top, width = (float(n) for n in text.split(','))
    return left, top, width


def save(image, path, width):
    """As good as it can be with this size, in steps"""
    ratio = image.height / image.width
    for wide in (width, 1080, 1000):
        small = image.resize((wide, round(wide * ratio)), Image.LANCZOS)
        for quality in (86, 80, 74, 68, 60):
            small.save(path, 'WEBP', quality=quality, method=6)
            if os.path.getsize(path) <= LARGEST:
                return f'{wide} x {small.height}, {os.path.getsize(path) // 1000} KB'
    return f'still {os.path.getsize(path) // 1000} KB: too large'


def main():
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('photo')
    args.add_argument('name')
    args.add_argument('--near', type=box, required=True)
    args.add_argument('--wider', type=box, required=True)
    args.add_argument('--whole', type=box, default=None)
    args.add_argument('--ratio', default='3:2')
    args.add_argument('--out', default=OUT)
    a = args.parse_args()
    photo = Image.open(a.photo).convert('RGB')
    w, h = (int(n) for n in a.ratio.split(':'))
    # Without anything said about it: as much of the photo as there can be, from its middle
    wide = min(photo.width, photo.height * w / h)
    left, top, width = (a.whole[0] * photo.width, a.whole[1] * photo.height, a.whole[2] * photo.width) if a.whole else ((photo.width - wide) / 2, (photo.height - wide * h / w) / 2, wide)
    height = width * h / w
    if left + width > photo.width + 1 or top + height > photo.height + 1:
        raise SystemExit('The whole picture is larger than the photo')
    if any(a.near[i] < a.wider[i] or a.near[i] + a.near[2] > a.wider[i] + a.wider[2] for i in (0, 1)):
        raise SystemExit('The nearest part has to be inside of the wider one')
    for n, (x, y, size) in enumerate((a.near, a.wider, (0, 0, 1)), 1):
        if x + size > 1 or y + size > 1:
            raise SystemExit(f'Part {n} is not inside of the whole picture')
        part = photo.crop([round(v) for v in (left + x * width, top + y * height, left + (x + size) * width, top + (y + size) * height)])
        print(f'{a.name}-{n}.webp: {save(part, os.path.join(a.out, f"{a.name}-{n}.webp"), 1000 if n == 1 else 1200)}, from {part.width} pixels')
    print('crops: [' + ', '.join('[' + ', '.join(f'{v:g}' for v in part) + ']' for part in (a.near, a.wider)) + '],')


if __name__ == '__main__':
    main()
