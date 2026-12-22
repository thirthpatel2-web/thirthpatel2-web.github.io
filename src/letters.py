"""Turns the 11 letters of THIRTH PATEL and a full stop into smooth, inflated 3D meshes."""
import gzip, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from skimage import measure
font = ImageFont.truetype('Unbounded.ttf', 400); font.set_variation_by_axes([900])
STEP, R = 6, 58   # voxel size and roundness, in font pixels
shapes, blob, meta = {}, bytearray(), []
def mesh(ch):
    l, t, r, b = font.getbbox(ch, anchor='ls'); pad = 60
    im = Image.new('L', (r - l + 2 * pad, 300 + 2 * pad + 40), 0)
    ImageDraw.Draw(im).text((pad - l, 300 + pad), ch, 255, font=font, anchor='ls')
    a = np.array(im) > 127
    d = nd.distance_transform_edt(a) - nd.distance_transform_edt(~a)
    d = nd.gaussian_filter(d, 7)[::STEP, ::STEP]
    z = np.arange(-90, 91, STEP)
    inside = np.clip(d, -200, R)
    # rounded edge: a point is inside while its distance from the rim circle stays under R
    f = R - np.sqrt((R - inside)[None] ** 2 + (z[:, None, None] * 1.0) ** 2)
    f = nd.gaussian_filter(f, 1.7)
    v, tri, n, _ = measure.marching_cubes(f, 0)
    p = np.stack([v[:, 2] * STEP - pad, 300 + pad - v[:, 1] * STEP, v[:, 0] * STEP - 90], 1) / 300
    return p, tri, (r - l) / 300
out = []
for i, ch in enumerate('THIRTHPATEL.'):
    if ch not in shapes: shapes[ch] = mesh(ch)
    p, tri, w = shapes[ch]; out.append((ch, len(p), len(tri), round(w, 3)))
order = list(shapes); 
for ch in order:
    p, tri, w = shapes[ch]
    q = np.round(p * 8000).astype('<i2'); assert len(p) < 65536
    meta.append(dict(ch=ch, w=round(w, 4), v=len(p), t=len(tri), at=len(blob)))
    blob += q.tobytes()
    if len(blob) % 4: blob += b'\0' * (4 - len(blob) % 4)
    meta[-1]['ti'] = len(blob); blob += tri.astype('<u2').tobytes()
    if len(blob) % 4: blob += b'\0' * (4 - len(blob) % 4)
open('letters.bin', 'wb').write(gzip.compress(bytes(blob), 9)); json.dump(meta, open('letters.json', 'w'))
print(out); print('bytes', len(blob), 'packed', len(gzip.compress(bytes(blob), 9)))
