"""Looks for free photos of Indonesia on Wikimedia Commons and makes contact sheets to choose from.
Only licences that allow reuse (public domain, CC0, CC BY, CC BY-SA)."""
import json, io, os, re, sys, time, html, requests
from PIL import Image, ImageDraw
S = requests.Session(); S.headers['User-Agent'] = 'BahasaDrill/1.0 (https://github.com/Almondboy666/bahasa-drill; learning app)'
API = 'https://commons.wikimedia.org/w/api.php'
TOPICS = json.load(open(sys.argv[1])); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
OK = re.compile(r'^(cc0|public domain|pd|cc by(-sa)? [\d.]+|cc-by(-sa)?-[\d.]+)', re.I)
def get(**p):
    for i in range(4):
        try:
            r = S.get(API, params={'format': 'json', 'formatversion': 2, **p}, timeout=20)
            if r.ok and 'error' not in r.json(): return r.json()
            print('  wait', r.status_code, r.text[:120].replace('\n', ' '), flush=True)
        except Exception as e: print('  wait', type(e).__name__, flush=True)
        time.sleep(4 + 4 * i)
    return {}
clean = lambda s: html.unescape(re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', s or ''))).strip()
res = {}; END = time.time() + 420
for key, queries in TOPICS.items():
    seen = {}
    if time.time() > END: print('no time for', key); continue
    for q in queries:
        how = dict(generator='categorymembers', gcmtitle='Category:' + q[4:], gcmtype='file', gcmlimit=50) if q.startswith('cat:') else dict(generator='search', gsrnamespace=6, gsrsearch=q + ' filetype:bitmap', gsrlimit=50)
        d = get(action='query', **how, prop='imageinfo', iiprop='url|size|mime|extmetadata', iiurlwidth=500)
        pages = d.get('query', {}).get('pages', [])
        for _ in range(3):
            if not (q.startswith('cat:') and d.get('continue')): break
            d = get(action='query', **how, prop='imageinfo', iiprop='url|size|mime|extmetadata', iiurlwidth=500, **d['continue']); pages += d.get('query', {}).get('pages', [])
        for p in pages:
            if not p.get('imageinfo'): continue
            i = p['imageinfo'][0]; m = i.get('extmetadata', {}); lic = clean(m.get('LicenseShortName', {}).get('value'))
            if not OK.match(lic) or i['width'] < 1000 or i['mime'] not in ('image/jpeg', 'image/png'): continue
            a = (m.get('Assessments', {}).get('value') or '').lower(); cats = (m.get('Categories', {}).get('value') or '')
            rank = 4 * ('featured' in a) + 3 * ('potd' in a) + 2 * ('quality' in a) + ('valued' in a) + 3 * bool(re.search(r'(winner|winning|finalist)', cats, re.I)) + bool(re.search(r'Wiki Loves', cats)) - p.get('index', 50) / 40
            seen[p['title']] = dict(title=p['title'], thumb=i['thumburl'], url=i['url'], page=i['descriptionurl'], w=i['width'], h=i['height'], lic=lic, licurl=clean(m.get('LicenseUrl', {}).get('value')), by=clean(m.get('Artist', {}).get('value'))[:120], desc=clean(m.get('ImageDescription', {}).get('value'))[:200], a=a, rank=round(rank, 2))
    top = sorted(seen.values(), key=lambda x: -x['rank'])[:18]; cells = []
    for n, t in enumerate(top):
        try: im = Image.open(io.BytesIO(S.get(t['thumb'], timeout=15).content)).convert('RGB')
        except Exception: im = Image.new('RGB', (300, 200), 'red')
        im.thumbnail((300, 210)); c = Image.new('RGB', (306, 232), 'white'); c.paste(im, (3, 18)); ImageDraw.Draw(c).text((4, 3), f"{key}:{n}  {t['a'][:24]} {t['w']}x{t['h']}", fill='black'); cells.append(c); time.sleep(.3)
    res[key] = top; json.dump(res, open(OUT + '/found.json', 'w'), indent=1, ensure_ascii=False)
    if not cells: print(key, 0, flush=True); continue
    sh = Image.new('RGB', (306 * 9, 232 * ((len(cells) + 8) // 9)), 'white')
    for n, c in enumerate(cells): sh.paste(c, (306 * (n % 9), 232 * (n // 9)))
    sh.save(f'{OUT}/{key}.jpg', quality=80); print(key, len(seen), flush=True)
