"""NASA Blue Marble (public domain) cut to Indonesia, 94-142 E and 8 N-12 S, plus Natural Earth borders."""
import io, json, sys, requests
from PIL import Image
Image.MAX_IMAGE_PIXELS = None; out = sys.argv[1]; H = {'User-Agent': 'BahasaDrill/1.0 (learning app)'}
base = 'https://eoimages.gsfc.nasa.gov/images/imagerecords/'
for u in ['73000/73776/world.topo.bathy.200408.3x21600x10800.jpg', '73000/73801/world.topo.bathy.200409.3x21600x10800.jpg', '73000/73909/world.topo.bathy.200412.3x21600x10800.jpg', '73000/73726/world.topo.bathy.200406.3x21600x10800.jpg', '73000/73751/world.topo.bathy.200407.3x21600x10800.jpg', '73000/73580/world.topo.bathy.200401.3x21600x10800.jpg']:
    try:
        r = requests.get(base + u, headers=H, timeout=180); print(u, r.status_code, len(r.content))
        if not r.ok: continue
        im = Image.open(io.BytesIO(r.content)).convert('RGB'); k = im.width / 360; print(im.size)
        im.crop((round((94 + 180) * k), round((90 - 8) * k), round((142 + 180) * k), round((90 + 12) * k))).save(out + '/map.png'); break
    except Exception as e: print(u, e)
g = requests.get('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson', timeout=180).json()
json.dump([f['geometry'] for f in g['features'] if f['properties']['ADMIN'] == 'Indonesia'][0], open(out + '/indonesia.json', 'w'))
