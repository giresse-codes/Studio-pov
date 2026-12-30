"""Série 1, partie 3 : montage (image, étiquettes, sous-titres). Le son vient de s1_3_son.py. Usage : s1_3_montage.py film | image <instant> <sortie>"""
import sys, os, json; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from montage import *; from s1_3_temps import PLANS, DUREE, VOIX; from concurrent.futures import ThreadPoolExecutor; import functools
R = os.path.join(R0, 'rendus'); ET = os.path.join(R0, 'marque', 'serie-1'); OUT = os.path.join(R0, 'out')
mots = json.load(open(os.path.join(R0, 'videos', '1.3', 'mots.json'))); G = groupes(mots, DUREE); N = round(DUREE*IPS); T = np.random.default_rng(3).normal(size=(N, 2))
cles = {'clé', 'tué', 'père', 'poche', "d'inès", 'inès', 'frère', 'sourit', 'non', 'lèves', 'chaise', 'mère', 'moi', 'lâche', 'dehors', 'soleil', 'tout', 'toi', 'vite', 'mort', 'respires', 'mens', 'reste', 'réponds', 'quoi'}
C = [(0, 'g7', 'd7'), (21.42, 'g7', None), (23.33, 'g7', 'd7'), (25.94, 'g8', None), (27.6, 'g8', 'd8'), (36.8, None, None), (44.66, 'g9', None), (57.15, None, None), (61.95, 'g9', None), (63.62, 'g9', 'd9'), (69.05, None, None), (75.16, 'g9', 'd9')]
Y_ = {'duo': .755, 'horloge': .755, 'poche': .755, 'fin': .755, 'mains': .755, 'lache': .74, 'voit_main': .755}     # la clé ou les mains restent visibles
EXP = {'debout': 1.45, 'barre': 1.2, 'leve': 1.15, 'lache': 1.25, 'entre': 1.12}
SEC = {'visage': .003, 'derriere': .0010, 'phares': .002, 'explose': .0022, 'frappe': .0012}     # tremblement de la caméra
y_, x_ = np.mgrid[0:H, 0:L]; r_ = np.hypot((x_-L/2)/(L*.62), (y_-H*.45)/(H*.56)); VIG = np.clip(1.10-.62*np.clip(r_-.5, 0, 1)**1.3*1.6, .2, 1)[..., None].astype(np.float32); VN = np.clip(1.04-.22*np.clip(r_-.5, 0, 1), .8, 1)[..., None].astype(np.float32)
@functools.lru_cache(40)
def liste(n, s): return json.load(open(f'{R}/{s}/film/{n}.json'))
def pose(n, i, s): return f'{R}/{s}/film/{n}_{max(u for u in liste(n, s) if u <= i):03d}.png'
def partie(im, a=1.):
    c = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(c).text((172, 436), 'Partie 3/3', font=ImageFont.truetype(POL, 38), fill=(*CREME, int(225*a)), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, int(120*a))); im.alpha_composite(c)
def image(f):
    t = f/IPS
    if f >= N-3: return Image.new('RGB', (L, H))
    t = min(t, VOIX); n, d, e, z0, z1, dx, dy, so, src, dec = [p for p in PLANS if p[1] <= t+1e-6][-1]; u = min(1, (t-d)/(e-d)); us = u*u*(3-2*u)*.5+u*.5; k = min(f, int(VOIX*IPS))
    im = Image.open(pose(n, dec+min(int(round((e-d)*12))-1, int((t-d)*12+1e-6)), src)).convert('RGB'); s = SEC.get(n, 0)
    im = cadrer(im, z0+(z1-z0)*us, s*T[k, 0]+dx*(us-.5), s*T[k, 1]+dy*(us-.5)); A = np.asarray(im, np.float32)
    if so: lu = A@np.array([.3, .59, .11], np.float32); A = (A*.76+lu[..., None]*.24*np.array([.92, 1., 1.12], np.float32))*VIG
    else: A = A*VN
    if n in EXP: A = 255*(1-(1-np.clip(A/255, 0, 1))**EXP[n])                                     # on relève les visages trop sombres
    if n == 'phares' and t-d < .4: A = A*min(1, .2+(t-d)*2)                                        # on entre dans le souvenir
    if n == 'soleil' and t-d < .5: A = A+190*math.exp(-(t-d)*9)                                   # le jour, d'un coup
    im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).convert('RGBA'); j = max(i for i, c in enumerate(C) if c[0] <= t); c = C[j]; av = C[j-1] if j else (0, None, None); dt = t-c[0]
    for q, (x, y, a, h, dr) in ((1, (50, 236, 3.2, 176, False)), (2, (914, 250, -2.2, 160, True))):
        if c[q]: etiquette(im, f'{ET}/{c[q]}.png', x, y, a, h, droite=dr, t=min(1, .35+t) if j == 0 else (min(1, dt) if av[q] != c[q] else 1))
    if t < 2: partie(im, min(1, (2-t)*4))
    if t < 1.74: sous_titre(im, ['Tu', 'es', 'assis', 'au', 'tribunal.'], 9, cles, 108, y=.74)
    else:
        for a, b, w in G:
            w = [q for q in w if q['d'] >= 1.7]
            if w and max(a, 1.74) <= t < b: sous_titre(im, [q['m'] for q in w], sum(q['d'] <= t+.03 for q in w)-1, cles, 88 if len(w) > 3 or sum(len(q['m']) for q in w) > 14 else 104, y=Y_.get(n, .68))
    return im.convert('RGB')
if __name__ == '__main__':
    if sys.argv[1] == 'image': image(int(float(sys.argv[2])*IPS)).save(sys.argv[3])
    else:
        W = f'{R}/1.3/son.wav'      # d'abord s1_3_son.py
        with ThreadPoolExecutor(4) as ex: encoder(ex.map(image, range(N)), W, f'{OUT}/1.3.mp4', 23)
        print('film', DUREE, N)
