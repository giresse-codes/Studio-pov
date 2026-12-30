"""Série 1, partie 2 : montage (image, étiquettes, sous-titres). Le son vient de s1_2_son.py. Usage : s1_2_montage.py film | image <instant> <sortie>"""
import sys, os, json; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from montage import *; from s1_2_temps import PLANS, DUREE, VOIX; from concurrent.futures import ThreadPoolExecutor; import functools
R = os.path.join(R0, 'rendus', '1.2'); ET = os.path.join(R0, 'marque', 'serie-1'); OUT = os.path.join(R0, 'out')
mots = json.load(open(os.path.join(R0, 'videos', '1.2', 'mots.json'))); G = groupes(mots, DUREE); N = round(DUREE*IPS); T = np.random.default_rng(2).normal(size=(N, 2))
cles = {'prison', 'cacher', 'clé', 'bleue', 'toi', 'asthme', "d'asthme", 'quatre', 'vite', 'homme', 'visage', 'respirer', 'arrêtée', 'sauvé', 'non', 'tiendrai', 'rien', 'inès', 'tribunal', 'père', 'moi'}
C = [(0, 'g4', 'd4'), (18.60, 'g5', 'd5'), (51.92, None, None), (58.17, 'g6', None), (59.80, 'g6', 'd6'), (64.42, None, None)]     # entre les deux heures du soir : plus d'étiquette, l'image parle seule
BAS = ('malik_cle', 'couloir')          # la clé est à la hauteur habituelle du sous-titre : il passe dessous
SEC = {'crochet': .004, 'compteur': .0022, 'arriere': .0013, 'homme': .0015, 'visage': .003, 'derriere': .0010, 'veille': 0}     # tremblement de la caméra
y_, x_ = np.mgrid[0:H, 0:L]; r_ = np.hypot((x_-L/2)/(L*.62), (y_-H*.45)/(H*.56)); VIG = np.clip(1.10-.62*np.clip(r_-.5, 0, 1)**1.3*1.6, .2, 1)[..., None].astype(np.float32); VN = np.clip(1.04-.22*np.clip(r_-.5, 0, 1), .8, 1)[..., None].astype(np.float32)
@functools.lru_cache(40)
def liste(n): return json.load(open(f'{R}/film/{n}.json'))
def pose(n, i): return f'{R}/film/{n}_{max(u for u in liste(n) if u <= i):03d}.png'
def partie(im, a=1.):
    c = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(c).text((500, 285), 'Partie 2/3', font=ImageFont.truetype(POL, 38), fill=(*CREME, int(225*a)), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, int(120*a))); im.alpha_composite(c)
def image(f):
    t = f/IPS
    if f >= N-3: return Image.new('RGB', (L, H))
    t = min(t, VOIX); n, d, e, z0, z1, dx, dy, so = [p for p in PLANS if p[1] <= t+1e-6][-1]; u = min(1, (t-d)/(e-d)); us = u*u*(3-2*u)*.5+u*.5; k = min(f, int(VOIX*IPS))
    im = Image.open(pose(n, min(int(round((e-d)*12))-1, int((t-d)*12+1e-6)))).convert('RGB'); s = SEC.get(n, 0)
    im = cadrer(im, z0+(z1-z0)*us, s*T[k, 0]+dx*(us-.5), s*T[k, 1]+dy*(us-.5)); A = np.asarray(im, np.float32)
    if so: lu = A@np.array([.3, .59, .11], np.float32); A = (A*.76+lu[..., None]*.24*np.array([.92, 1., 1.12], np.float32))*VIG
    else: A = A*VN
    if n == 'enfant' and t-d < .5: A = A*min(1, .15+(t-d)*2)                                       # on entre dans le souvenir
    if n == 'homme' and t > e-.21: A = A*(1+(t-(e-.21))*9)+(t-(e-.21))*420                         # les phares, puis on coupe
    if n == 'visage' and t-d < .35: A = A+150*math.exp(-(t-d)*11)
    if n == 'vitre' and t-d < .3: A = A*min(1, .4+(t-d)*2)
    im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).convert('RGBA'); j = max(i for i, c in enumerate(C) if c[0] <= t); c = C[j]; av = C[j-1] if j else (0, None, None); dt = t-c[0]
    for q, (x, y, a, h, dr) in ((1, (50, 236, 3.2, 176, False)), (2, (914, 250, -2.2, 160, True))):
        if c[q] and n != 'compteur': etiquette(im, f'{ET}/{c[q]}.png', x, y, a, h, droite=dr, t=min(1, .35+t) if j == 0 else (min(1, dt) if av[q] != c[q] else 1))
    if t < 2: partie(im, min(1, (2-t)*4))
    if t < 2.18: sous_titre(im, ['Ton', 'frère', 'a', 'fait', 'huit', 'ans', 'de', 'prison'], 9, cles, 108)
    elif not (n == 'message' and t > 64.9):          # le message se lit sur le téléphone
        for a, b, w in G:
            w = [q for q in w if q['d'] >= 2.17]
            if w and max(a, 2.18) <= t < b: sous_titre(im, [q['m'] for q in w], sum(q['d'] <= t+.03 for q in w)-1, cles, 76 if n == 'fin' else 88 if len(w) > 3 or sum(len(q['m']) for q in w) > 14 else 104, y=.755 if n in BAS else .55 if n == 'fin' else .68)
    return im.convert('RGB')
if __name__ == '__main__':
    if sys.argv[1] == 'image': image(int(float(sys.argv[2])*IPS)).save(sys.argv[3])
    else:
        W = f'{R}/son.wav'      # d'abord s1_2_son.py
        with ThreadPoolExecutor(4) as ex: encoder(ex.map(image, range(N)), W, f'{OUT}/1.2.mp4', 23)
        print('film', DUREE, N)
