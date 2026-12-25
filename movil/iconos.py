# Genera los iconos de Android e iOS a partir de assets/
from PIL import Image, ImageDraw
import glob
full = Image.open('assets/icon-only.png').convert('RGB'); fg = Image.open('assets/icon-fg.png').convert('RGBA'); R = 'android/app/src/main/res/'
for d, k in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    n = int(48 * k); im = full.resize((n, n), Image.LANCZOS); im.save(f'{R}mipmap-{d}/ic_launcher.png')
    m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
    r = im.convert('RGBA'); r.putalpha(m.resize((n, n), Image.LANCZOS)); r.save(f'{R}mipmap-{d}/ic_launcher_round.png')
    f = int(108 * k); c = Image.new('RGBA', (f, f)); q = int(f * .72); c.paste(fg.resize((q, q), Image.LANCZOS), ((f - q) // 2,) * 2); c.save(f'{R}mipmap-{d}/ic_launcher_foreground.png')
full.save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
for p in glob.glob(R + 'drawable*/splash.png') + glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    s = Image.open(p).size; b = Image.new('RGB', s, '#e8251a'); q = int(min(s) * .4); i = fg.resize((q, q), Image.LANCZOS); b.paste(i, ((s[0] - q) // 2, (s[1] - q) // 2), i); b.save(p)
