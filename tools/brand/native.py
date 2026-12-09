# Android/iOS ikon ve açılış görsellerini assets/ altındaki PNG'lerden üretir.
# Önce: node tools/brand/render.cjs  → sonra: python3 tools/brand/native.py
import glob, os
from PIL import Image, ImageDraw
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
A = lambda p: os.path.join(R, p)
full, fg, bg = (Image.open(A(f'assets/{n}.png')).convert('RGBA') for n in ('icon-only', 'icon-foreground', 'icon-background'))
rounded = Image.open(A('tools/brand/icon-rounded.png')).convert('RGBA')
for d in glob.glob(A('android/app/src/main/res/mipmap-*dpi')):
    s = Image.open(os.path.join(d, 'ic_launcher.png')).size[0]
    rounded.resize((s, s), Image.LANCZOS).save(os.path.join(d, 'ic_launcher.png'))
    m = Image.new('L', (s * 4, s * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, s * 4 - 1, s * 4 - 1), fill=255)
    r = full.resize((s, s), Image.LANCZOS); r.putalpha(m.resize((s, s), Image.LANCZOS)); r.save(os.path.join(d, 'ic_launcher_round.png'))
    fg.resize((s, s), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))
    bg.convert('RGB').resize((s, s), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_background.png'))
sp = {0: Image.open(A('assets/splash.png')).convert('RGB'), 1: Image.open(A('assets/splash-dark.png')).convert('RGB')}
def cover(img, w, h):
    k = max(w / img.width, h / img.height); im = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
for f in glob.glob(A('android/app/src/main/res/drawable*/splash.png')) + glob.glob(A('ios/App/App/Assets.xcassets/Splash.imageset/*.png')):
    w, h = Image.open(f).size; cover(sp['night' in f or 'dark' in f], w, h).save(f)
full.convert('RGB').save(A('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'))
print('ok')
