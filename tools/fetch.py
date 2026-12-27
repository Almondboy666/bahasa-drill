"""Downloads the chosen photos (tools/photos.json) as small webp files, and cuts out candidates for the boat."""
import io, json, os, sys, time, requests
from PIL import Image, ImageOps
out = sys.argv[1]; os.makedirs(out + '/photos', exist_ok=True)
S = requests.Session(); S.headers['User-Agent'] = 'BahasaDrill/1.0 (https://github.com/Almondboy666/bahasa-drill; learning app)'
P = json.load(open('tools/photos.json'))
def load(x):
    big = x['thumb'].replace('/500px-', '/1280px-') if x['w'] > 1280 else x['url']
    for u in (big, x['url'], x['thumb']):
        for i in range(3):
            try:
                r = S.get(u, timeout=40)
                if r.ok: return ImageOps.exif_transpose(Image.open(io.BytesIO(r.content))).convert('RGB')
                print('  ', r.status_code, u[-60:], flush=True); time.sleep(5 + 5 * i)
            except Exception as e: print('  ', type(e).__name__, flush=True)
    return None
for k, x in P['photos'].items():
    im = load(x)
    if im is None: print('fail', k, flush=True); continue
    if x.get('crop'): l, t, r, b = x['crop']; im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    im.thumbnail((1080, 1080), Image.LANCZOS); im.save(f'{out}/photos/{k}.webp', quality=74, method=6); print(k, im.size, os.path.getsize(f'{out}/photos/{k}.webp') // 1024, 'kB', flush=True); time.sleep(.5)
from rembg import remove, new_session
for model in ('isnet-general-use', 'u2net'):
    s = new_session(model)
    for k, x in P['boats'].items():
        im = load(x)
        if im is None: continue
        c = remove(im, session=s, alpha_matting=False); bb = c.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
        if bb: c = c.crop(bb)
        c.thumbnail((700, 700), Image.LANCZOS); c.save(f'{out}/boat-{k}-{model[:5]}.png'); print('boat', k, model, c.size, flush=True)
