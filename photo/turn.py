"""대전 밤거리 사진을 잘라 street.jpg 를, 간판 글자를 한 자씩 거꾸로 돌려 street-ko.jpg 를 만든다.
한글을 읽는 사람도 '못 읽는 거리'를 겪게 하려는 그림이다. 쓰기: python3 photo/turn.py <원본 1280px 사진>
원본: https://commons.wikimedia.org/wiki/File:Daejeon_lights.jpg (Aatu Dorochenko, CC BY-SA 4.0). 고친 그림도 같은 조건."""
import sys
from PIL import Image, ImageDraw, ImageFilter
K = 2
im = Image.open(sys.argv[1]).convert('RGB').crop((0, 0, 640, 560)).resize((640*K, 560*K), Image.LANCZOS)
col = lambda x, w, *ys: [(x, a, x+w, b) for a, b in ys]
box = [*col(36, 60, (134, 197), (205, 269), (277, 340)),
       *col(302, 37, (165, 183), (183, 207), (208, 227), (227, 247), (247, 265), (276, 297), (297, 315), (315, 338)), (300, 132, 337, 158),
       *col(307, 26, (405, 431), (432, 458), (460, 484), (485, 511)),
       *col(300, 40, (6, 47), (49, 89)),
       *col(465, 24, (100, 121), (122, 143), (144, 164), (165, 185), (186, 210), (210, 231), (231, 254)),
       *col(588, 22, (107, 126), (126, 145), (145, 165), (165, 182), (182, 200)),
       *col(588, 31, (238, 269), (283, 302), (302, 340)), (588, 341, 618, 354),
       *col(464, 29, (315, 343), (348, 377), (381, 410)),
       *col(467, 22, (464, 480), (480, 504), (504, 523), (523, 543)),
       *col(496, 31, (0, 15), (15, 46), (46, 75)),
       *col(500, 27, (415, 450), (450, 492)), (593, 480, 615, 550), (466, 75, 487, 86), (376, 463, 392, 482), (376, 482, 392, 506), (383, 533, 408, 558),
       (368, 348, 400, 388), (118, 330, 151, 382), (174, 0, 198, 57)]
# 비스듬한 간판: 왼쪽 x, 위, 아래, 오른쪽 x, 위, 아래. 평행사변형이라 반 바퀴 돌려도 제자리에 맞는다
slant = [(117, 198, 268, 282, 284, 354), (199, 6, 72, 245, 26, 92), (349, 156, 212, 443, 230, 286), (103, 486, 524, 160, 494, 532),
         (175, 352, 422, 252, 382, 452), (497, 288, 326, 561, 342, 380), (540, 72, 104, 567, 88, 120)]
out = im.copy()
def turn(poly):
    xs, ys = [p[0]*K for p in poly], [p[1]*K for p in poly]
    a = (int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys)))
    m = Image.new('L', (a[2]-a[0], a[3]-a[1]), 0)
    ImageDraw.Draw(m).polygon([(x-a[0], y-a[1]) for x, y in zip(xs, ys)], fill=255)
    pad = Image.new('L', (m.width+8, m.height+8), 0); pad.paste(m, (4, 4))
    m = pad.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.6)).crop((4, 4, 4+m.width, 4+m.height))
    out.paste(im.crop(a).rotate(180), a[:2], m)
for x0, y0, x1, y1 in box: turn([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
for xl, a, b, xr, c, d in slant: turn([(xl, a), (xr, c), (xr, d), (xl, b)])
for n, i in (('street', im), ('street-ko', out)):
    i.save(f'src/{n}.jpg', quality=80, optimize=True, progressive=True)
