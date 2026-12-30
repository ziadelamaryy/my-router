"""Builds assets/index.html and the icon PNGs from the files in ui/. Needs `npm install` first, for the font."""
import base64, os, re, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
r = lambda f: open(f, encoding='utf8').read()

font = '../node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-%s-%d-normal.woff2'
ranges = {'arabic': 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC', 'latin': 'U+0000-00FF,U+2000-206F'}
fonts = ''
for script, chars in ranges.items():
    for weight in (400, 500, 600):
        data = base64.b64encode(open(font % (script, weight), 'rb').read()).decode()
        fonts += "@font-face{font-family:Plex;font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (weight, data, chars)

page = r('index.src.html')
for mark, value in [
    ('/*CSS*/', fonts + r('style.css')),
    ('/*VERSION*/', re.search(r'versionName="([^"]+)"', r('../AndroidManifest.xml'))[1]),
    ('/*ICONS*/', r('icons.txt').strip()),
    ('/*TEXT*/', r('text.js')),
    ('/*LOGIN*/', r('login.js')),
    ('/*APP*/', r('app.js')),
    ('/*UPDATE*/', r('update.js')),
    ('/*NEWS*/{}', r('news.json').strip()),
]:
    page = page.replace(mark, value, 1)
os.makedirs('../assets', exist_ok=True)
open('../assets/index.html', 'w', encoding='utf8').write(page)

out = '../res/mipmap-xxxhdpi'
os.makedirs(out, exist_ok=True)
logo, tile = r('logo.svg'), '<rect width="108" height="108" rx="26" fill="#17335c"/>'
for name, size, bg in [('icon', 192, tile), ('icon_plain', 288, tile), ('icon_fg', 432, '')]:
    subprocess.run(['rsvg-convert', '-w', str(size), '-o', f'{out}/{name}.png'], input=logo.replace('<!--BG-->', bg).encode(), check=True)
