"""NASA Blue Marble with relief and sea floor (public domain), only Indonesia: 94-142 E and 8 N-12 S."""
import io, sys, requests
from PIL import Image
out = sys.argv[1]; H = {'User-Agent': 'BahasaDrill/1.0 (learning app)'}
for layer in ['BlueMarble_ShadedRelief_Bathymetry', 'BlueMarble_NextGeneration', 'BlueMarble_ShadedRelief']:
    for host in ['https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi', 'https://gibs-a.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi']:
        try:
            r = requests.get(host, headers=H, timeout=40, params=dict(SERVICE='WMS', VERSION='1.3.0', REQUEST='GetMap', LAYERS=layer, STYLES='', CRS='EPSG:4326', BBOX='-12,94,8,142', WIDTH=2400, HEIGHT=1000, FORMAT='image/jpeg'))
            print('map', layer, r.status_code, r.headers.get('content-type'), len(r.content), flush=True)
            Image.open(io.BytesIO(r.content)).convert('RGB').save(f'{out}/map-{layer}.png'); break
        except Exception as e: print('fail map', layer, type(e).__name__, flush=True)
