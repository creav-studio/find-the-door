"""대전 밤거리 사진을 잘라 첫 화면의 street.jpg 를 만든다. 쓰기: python3 photo/crop.py <원본 1280px 사진>
원본: https://commons.wikimedia.org/wiki/File:Daejeon_lights.jpg (Aatu Dorochenko, CC BY-SA 4.0). 고친 그림도 같은 조건."""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB').crop((0, 0, 640, 560)).resize((1280, 1120), Image.LANCZOS)
im.save('src/street.jpg', quality=80, optimize=True, progressive=True)
