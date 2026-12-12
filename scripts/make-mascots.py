"""
마스코트 이미지 가공: 흰 배경을 투명하게 빼고, 여백을 잘라 정사각형으로 맞춘 뒤 public/mascot/에 쓴다.
  python3 scripts/make-mascots.py assets/mascot/cheer.webp cheer
  python3 scripts/make-mascots.py assets/mascot/direct.webp direct
direct 원본이 없으면 cheer 원본의 초록을 빨강으로 바꾼 임시본을 만든다 (--recolor-from-cheer).
결과: public/mascot/{name}.webp (512px, 화면용), public/mascot/{name}-256.webp
"""
import colorsys, sys
from PIL import Image, ImageDraw

def cutout(src: Image.Image) -> Image.Image:
    im = src.convert('RGB')
    w, h = im.size
    lum = im.convert('L')
    # 모서리에서 flood fill — 검은 외곽선 바깥(배경·그림자)만 잡힌다
    mask = lum.copy()
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        ImageDraw.floodfill(mask, seed, 0, thresh=70)
    bgl = sorted(lum.getpixel((x, y)) for x, y in [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)])[1] or 250
    out = Image.new('RGBA', (w, h))
    px, lp, mp, op = im.load(), lum.load(), mask.load(), out.load()
    for y in range(h):
        for x in range(w):
            if mp[x, y] == 0:  # 배경 영역: 밝기 차이만큼만 남긴다 (외곽선 안티에일리어싱·옅은 그림자)
                a = max(0.0, (bgl - lp[x, y]) / bgl)
                a = 0 if a < 0.05 else min(1.0, a * 1.15)
                op[x, y] = (20, 20, 20, int(a * 255))
            else:
                op[x, y] = (*px[x, y], 255)
    bbox = out.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    out = out.crop(bbox)
    side = int(max(out.size) * 1.06)
    sq = Image.new('RGBA', (side, side))
    sq.paste(out, ((side - out.width) // 2, (side - out.height) // 2))
    return sq

def green_to_red(im: Image.Image) -> Image.Image:
    im = im.copy(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            hh, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if 0.22 < hh < 0.5 and s > 0.2:  # 초록 계열만 빨강(#f04438 근처)으로
                nr, ng, nb = colorsys.hsv_to_rgb(0.01, min(1, s * 1.3), min(1, v * 1.12))
                p[x, y] = (int(nr * 255), int(ng * 255), int(nb * 255), a)
    return im

def save(sq: Image.Image, name: str):
    for size, suffix in [(512, ''), (256, '-256')]:
        sq.resize((size, size), Image.LANCZOS).save(f'public/mascot/{name}{suffix}.webp', 'WEBP', quality=90, method=6)

if __name__ == '__main__':
    src, name = sys.argv[1], sys.argv[2]
    sq = cutout(Image.open(src))
    if '--recolor-from-cheer' in sys.argv:
        sq = green_to_red(sq)
    save(sq, name)
    print('wrote', name, sq.size)
