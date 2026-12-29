"""Série 1, partie 1 : montage. Usage : s1_1_montage.py fixes | extrait"""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from montage import *
from montage import _filtre
R = os.path.join(R0, 'rendus', '1.1'); ET = os.path.join(R0, 'marque', 'serie-1'); OUT = os.path.join(R0, 'out'); os.makedirs(OUT, exist_ok=True)
CLE = {'prison', 'coupable', 'clé', 'bleue', 'ça'}
def compteurs(im, g, d, t=1.):
    etiquette(im, f'{ET}/{g}.png', 50, 236, 3.2, 176, t=t); etiquette(im, f'{ET}/{d}.png', 914, 250, -2.2, 160, droite=True, t=max(0, t-.12) if t < 1 else 1)
def partie(im, a=1.):
    c = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(c).text((500, 1508), 'Partie 1/3', font=ImageFont.truetype(POL, 38), fill=(*CREME, int(225*a)), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, int(120*a))); im.alpha_composite(c)

# plan, début (s), poses, zoom début -> fin, glissement vertical, tremblement
PLANS = [('a', 0, 28, 1.0, 1.075, 0, 0), ('b', 28/12, 27, 1.045, 1.0, 0, 0), ('c', 55/12, 13, 1.03, 1.075, 0, 1)]
# groupes de sous-titres : (début, fin, [(mot, instant)], taille)
ST = [(0, 1.15, [('Ton', 0), ('frère', 0), ('est', 0), ('en', 0), ('prison', 0)], 112), (1.15, 2.2, [('depuis', 1.15), ('huit', 1.5), ('ans.', 1.85)], 100), (2.22, 3.95, [('Et', 2.22), ('ce', 2.68), ('soir,', 3.15)], 88), (3.98, 4.6, [('tu', 3.98), ('découvres', 4.03), ('que', 4.48)], 88), (4.6, 5.62, [('la', 4.6), ('coupable…', 4.76)], 112)]
FIN = 68/12

def extrait():
    N = int(FIN*IPS); cache = {}
    def images():
        g = np.random.default_rng(1)
        for i in range(N):
            t = i/IPS; q = [p for p in PLANS if p[1] <= t+1e-6][-1]; n, d, np_, z0, z1, dy, tr = q; u = (t-d)/(np_/12); u = u*u*(3-2*u) if n != 'b' else u
            k = min(np_-1, int((t-d)*12+1e-6)); ch = f'{R}/humains/anim/{n}_{k:03d}.png'
            if ch not in cache: cache.clear(); cache[ch] = Image.open(ch).convert('RGB')
            s = tr*math.exp(-(t-d)*3.5)*.006; im = cadrer(cache[ch], z0+(z1-z0)*u, s*g.normal(), dy+s*g.normal()).convert('RGBA')
            compteurs(im, 'g1', 'd1', min(1, .35+t)); 
            if t < 2: partie(im, min(1, (2-t)*4))
            for a, b, mots, ta in ST:
                if a <= t < b: sous_titre(im, [m for m, _ in mots], sum(x <= t+.02 for _, x in mots)-1, CLE, ta)
            yield im
    voix = lire_audio(os.path.join(R0, 'videos', '1.1', 'voix.mp3'), FIN); m = np.zeros(int(FIN*SR), np.float32); poser(m, voix, 0); fo = np.minimum(1, (FIN-np.arange(len(m))/SR)/.06); m *= fo
    voix_rms = np.sqrt((voix[np.abs(voix) > .02]**2).mean()); m *= .16/voix_rms; X = np.zeros_like(m, dtype=np.float64)
    poser(X, pluie(FIN), 0, .20); poser(X, nappe(FIN, 4.58), 0, .55); poser(X, souffle_grave(), 0, .16); poser(X, cliquetis(3), .02, .16)
    for t0, g, v in ((2.36, 4, .34), (2.9, 5, .22), (3.45, 6, .13)): poser(X, cliquetis(g), t0, v)
    poser(X, tonnerre(), 4.64, .20); ecrire_wav(f'{R}/son.wav', m+X); encoder(images(), f'{R}/son.wav', f'{OUT}/1.1-extrait-5s.mp4'); print('extrait', FIN)

def fixes():
    for nom, src, g, d, mots, ta in (('1_choc', 'choc', 'g1', 'd1', 'Ton frère est en prison', 112), ('2_revelation', 'revelation', 'g2', 'd2', 'Une clé bleue.', 104), ('3_maman', 'fin', 'g3', 'd3', '« Repose ça. »', 104)):
        im = Image.open(f'{R}/humains/{src}.png').convert('RGBA').resize((L, H)); compteurs(im, g, d); w = mots.replace('« ', '«\u00a0').replace(' »', '\u00a0»').split(' '); sous_titre(im, w, 99, CLE, ta, .70 if nom[0] == '3' else .68)
        if nom[0] == '1': partie(im)
        im.convert('RGB').save(f'{OUT}/1.1-image-{nom}.png')

# ================== La partie entière ==================
def film(apercu=0):
    import json; from s1_1_temps import PLANS as P, DUREE; from concurrent.futures import ThreadPoolExecutor
    mots = json.load(open(os.path.join(R0, 'videos', '1.1', 'mots.json'))); G = groupes(mots, DUREE); N = round(DUREE*IPS); VOIX = 77.57; g = np.random.default_rng(1); T = g.normal(size=(N, 2)); GEL = VOIX
    cles = {'prison', 'coupable', 'clé', 'bleue', 'juge', 'place', 'ça', 'toi', 'main', 'promettre', 'moi', 'maman'}
    C = [(0, 'g1', 'd1'), (8.96, 'g2', 'd1'), (22.5, 'g2', 'd2'), (67.9, 'g3', 'd2'), (69.3, 'g3', 'd3')]
    y, x = np.mgrid[0:H, 0:L]; r = np.hypot((x-L/2)/(L*.62), (y-H*.45)/(H*.56)); vig = np.clip(1.12-.62*np.clip(r-.45, 0, 1)**1.3*1.8, .16, 1)[..., None].astype(np.float32); vn = np.clip(1.04-.22*np.clip(r-.5, 0, 1), .8, 1)[..., None].astype(np.float32)
    def pose(n, i):
        U = json.load(open(f'{R}/film/{n}.json')); return f'{R}/film/{n}_{max(u for u in U if u <= i):03d}.png'
    def image(f):
        t = f/IPS
        if f >= N-3: return Image.new('RGB', (L, H))
        t = min(t, GEL); q = [p for p in P if p[1] <= t+1e-6][-1]; n, d, e, z0, z1, dx, dy, so = q; u = min(1, (t-d)/(e-d)); us = u*u*(3-2*u)*.5+u*.5
        im = Image.open(pose(n, min(int(round((e-d)*12))-1, int((t-d)*12+1e-6)))).convert('RGB'); im = im.crop([int(v) for v in (.05*im.width, .075*im.height, .85*im.width, .875*im.height)]) if n == 'serre' else im
        if n == 'parloir': b = np.asarray(im, np.float32); h_ = np.linspace(0, 1, len(b)); im = Image.fromarray((b*(1-.985*np.clip((h_-.685)/.045, 0, 1))[:, None, None]).astype(np.uint8))   # dessous de table dans l'ombre
        s = math.exp(-(t-d)*3.5)*.006 if n in ('c', 'porte') else (.0011 if n in ('phares', 'fuite', 'serre') else 0); k = f if t < GEL else int(GEL*IPS)
        im = cadrer(im, z0+(z1-z0)*us, s*T[k, 0]+dx*(us-.5), s*T[k, 1]+dy*(us-.5)); A = np.asarray(im, np.float32)
        if so: lu = A@np.array([.3, .59, .11], np.float32); A = (A*.72+lu[..., None]*.28*np.array([.92, 1., 1.12], np.float32))*vig; A *= min(1, .25+(t-d)*5) if n in ('phares', 'police', 'fleuve', 'noel') else 1
        else: A = A*vn
        if n == 'porte' and t-d < .3: A = A*(1+.55*math.exp(-(t-d)*13)*(1 if int((t-d)*12) != 1 else .25))
        im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).convert('RGBA'); j = max(i for i, c in enumerate(C) if c[0] <= t); c = C[j]; av = C[j-1] if j else (0, None, None); dt = t-c[0]
        a = min(1, .35+t) if j == 0 else 1; lettre_ = n == 'phrase' or (n == 'papier' and t-d > 1.6)   # la lettre ouverte se lit sans étiquettes
        if not lettre_: etiquette(im, f'{ET}/{c[1]}.png', 50, 236, 3.2, 176, t=a if j == 0 else (min(1, dt) if av[1] != c[1] else 1)); etiquette(im, f'{ET}/{c[2]}.png', 914, 250, -2.2, 160, droite=True, t=a if j == 0 else (min(1, dt) if av[2] != c[2] else 1))
        if t < 2: partie(im, min(1, (2-t)*4))
        if t < 1.15: sous_titre(im, ['Ton', 'frère', 'est', 'en', 'prison'], 9, cles, 112)
        elif not 47.7 < t < 50.6:      # pendant la lettre, l'écriture de maman EST le texte
            for a, b, w in G:
                if t < 2.3 and a < 1.1: continue
                if a <= t < b: sous_titre(im, [q['m'] for q in w], sum(q['d'] <= t+.03 for q in w)-1, cles, 88 if max(len(w), 3) > 3 or sum(len(q['m']) for q in w) > 14 else 104, y=.755 if n == 'phrase' else .705 if n in ('b', 'porte', 'finale', 'connais') else .68)
        return im.convert('RGB')
    if apercu == 1: return image
    # ---- son
    v = lire_audio(os.path.join(R0, 'videos', '1.1', 'voix.mp3'), VOIX); n = int(DUREE*SR); m = np.zeros(n); poser(m, v*np.minimum(1, (len(v)-np.arange(len(v)))/(.03*SR)), 0, .16/np.sqrt((v[np.abs(v) > .02]**2).mean())); X = np.zeros(n)
    D = {p[0]: (p[1], p[2]) for p in P}
    def amb(a, b, s, g_): poser(X, bord(s(b-a+.1), .06, .08), a, g_)
    for a, b, q in ((0, D['horloge'][0], .20), (D['horloge'][0], 8.92, .12), (12.92, 25.75, .13), (25.75, 31.33, .38), (40.5, 53.92, .11), (64., VOIX, .15)): amb(a, b, lambda d: pluie(d, int(a*7)+1), q)
    amb(8.92, 12.92, ronron, .30); amb(31.33, 37.42, lambda d: ronron(d, 50), .32); amb(57.5, 64., ronron, .30); amb(37.42, 40.5, lambda d: _filtre(np.random.default_rng(8).normal(size=int(d*SR)), 500, 60), .10)
    for a, b in ((0, 4.58), (7.0, 22.35), (23.6, 47.75), (50.8, 69.2), (69.9, 75.2)):   # la nappe s'arrête net à chaque révélation
        poser(X, nappe(b-a+.05, b-a), a, .55)
    for t0, s, q in ((0, souffle_grave(), .16), (.02, cliquetis(3), .16), (2.36, cliquetis(4), .30), (2.9, cliquetis(5), .2), (3.45, cliquetis(6), .12), (4.64, tonnerre(), .20), (5.68, souffle_grave(), .14),
                     (8.94, metal_son(.6, 2.2, 2), .07), (12.95, etoffe(.6, 2), .12), (15.0, etoffe(.5, 3), .1), (16.4, carton_son(1), .22), (17.1, carton_son(2), .16), (19.45, etoffe(.7, 4), .3), (20.0, etoffe(.6, 5), .25), (20.9, cliquetis(7), .22), (22.42, souffle_grave(), .2), (22.45, cliquetis(8, .8), .2),
                     (23.7, cliquetis(9), .2), (24.4, cliquetis(10), .13), (25.75, bord(moteur(2.6, 55, 95), .8, .05), .19), (28.33, bord(moteur(3., 92, 58), .02, 2.2), .17), (28.36, souffle_grave(), .18), (33.4, papier_son(.4, 3), .08), (36.0, souffle_grave(), .1), (37.6, cliquetis(11), .12), (38.4, cliquetis(12), .08), (39.80, plouf(), .30),
                     (40.6, cliquetis(13), .15), (43.8, papier_son(.8, 5), .30), (44.6, papier_son(.5, 6), .2), (47.75, souffle_grave(), .16), (50.7, papier_son(.35, 7), .14), (60.6, metal_son(.9, 1.6, 3), .10), (60.75, grincement(.9), .12), (62.42, metal_son(.55, 2.4, 4), .20), (67.0, cliquetis(14, .7), .2), (67.05, etoffe(.3, 6), .2), (68.1, etoffe(.5, 7), .18), (69.27, tonnerre(), .13), (69.27, souffle_grave(), .28), (68.7, grincement(.6, 2), .10), (70.4, cliquetis(15), .08), (76.4, cliquetis(16), .07)): poser(X, s, t0, q)
    for i in range(4): poser(X, tic(i % 2), 7.05+i*.5, .22)
    for i in range(9): poser(X, tic(i % 2), 64.1+i*.5, .06)
    poser(X, coeur(3.1, 62), 50.8, .22); poser(X, coeur(3.6, 72), 63.9, .26); poser(X, coeur(5.6, 84), 71.4, .22)
    tt = np.arange(int(3.5*SR))/SR; bo = np.zeros(int(3.6*SR))      # boîte à musique lointaine, à Noël
    for k, fr in enumerate((659, 784, 988, 784, 1175, 988)): q = np.arange(int(1.4*SR))/SR; poser(bo, (np.sin(2*np.pi*fr*q)+.35*np.sin(2*np.pi*fr*3.01*q)*np.exp(-q*6))*np.exp(-q*3.4), k*.52, .3)
    poser(X, bord(bo, .02, .5), 53.98, .09)
    env = np.convolve(np.abs(m), np.ones(4800)/4800, 'same')[::480]; duck = 1-.35*np.clip(np.interp(np.arange(n), np.arange(len(env))*480, env)/.05, 0, 1); X *= duck
    fi = int(VOIX*SR); X[fi:] = 0; X[fi-600:fi] *= np.linspace(1, 0, 600); ecrire_wav(f'{R}/son.wav', m+X)      # fin coupée net, silence
    if apercu: return
    with ThreadPoolExecutor(4) as ex: encoder(ex.map(image, range(N)), f'{R}/son.wav', f'{OUT}/1.1.mp4', 23)
    print('film', DUREE, N)

if __name__ == '__main__': globals()[sys.argv[1]]()
