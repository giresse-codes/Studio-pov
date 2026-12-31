"""Série 2, partie 1 : montage. Usage : s2_1_montage.py fixes <dossier des images> | extrait | film | image <instant> <sortie>. Le son du film vient de s2_1_son.py"""
import sys, os, json; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path[:0] = [os.path.join(R0, 'outils'), '/home/user/sons-a-ta-place']
from montage import *
R = os.path.join(R0, 'rendus', '2.1'); ET = os.path.join(R0, 'marque', 'serie-2'); OUT = os.path.join(R0, 'out'); os.makedirs(OUT, exist_ok=True)
JAUNE = (255, 196, 74); CLE = {'mort', 'répondre', 'message', 'vu', 'citron', 'papa', 'père', 'enterré', 'manteau', 'bas'}
def compteurs(im, g, d, t=1.):
    if g: etiquette(im, f'{ET}/{g}.png', 48, 236, 3.0, 196, t=t)
    if d: etiquette(im, f'{ET}/{d}.png', 912, 246, -2.4, 184, droite=True, t=max(0, t-.12) if t < 1 else 1)
def partie(im, a=1.):
    c = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(c).text((500, 1502), 'Partie 1/3', font=ImageFont.truetype(POL, 38), fill=(*CREME, int(225*a)), anchor='mm', stroke_width=2, stroke_fill=(0, 0, 0, int(140*a))); im.alpha_composite(c)
def taille(ms, maxi=96, mini=78):
    """La plus grande taille qui tient sur une ligne ; sinon deux lignes."""
    for s in range(maxi, mini-1, -2):
        f = ImageFont.truetype(POL, s)
        if sum(f.getlength(m) for m in ms)+s*.27*(len(ms)-1) < 790: return s
    return 90
_y, _x = np.mgrid[0:H, 0:L]; _r = np.hypot((_x-L/2)/(L*.62), (_y-H*.45)/(H*.56)); VIG = np.clip(1.05-.45*np.clip(_r-.5, 0, 1), .55, 1)[..., None].astype(np.float32); BAS = (1-.42*np.exp(-((_y-H*.70)/190)**2))[..., None].astype(np.float32)
def etalonner(im, g=None, st=True):
    """Vignette douce, bande plus sombre derrière les sous-titres, grain de papier."""
    A = np.asarray(im.convert('RGB'), np.float32)*VIG*(BAS if st else 1); A += (g or np.random.default_rng(3)).normal(size=(H//2, L//2, 1)).repeat(2, 0).repeat(2, 1).astype(np.float32)*2.2; return Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).convert('RGBA')
def fixes(D):
    for nom, src, g, d, mots, ta, y in (('1_premiere-image', 'visage', 'soir1', 'papa1', 'Ton père est mort', 86, .69), ('2_revelation', 'citron', 'soir3', 'papa1', '', 96, .68), ('3_derniere-image', 'fenetre', 'soir3', 'papa1', "vous l'avez enterré.", 86, .70)):
        im = etalonner(Image.open(f'{D}/{src}.png').resize((L, H)), st=bool(mots)); compteurs(im, g, d)
        if mots: sous_titre(im, mots.split(' '), 99, CLE, ta, y, JAUNE)
        if nom[0] == '1': partie(im)
        im.convert('RGB').save(f'{OUT}/2.1-image-{nom}.jpg', quality=93)
# plan, début, fin, zoom début -> fin, glissement x, y
P = [('visage', 0, 1.92, 1.0, 1.06, 0, .008), ('ecran', 1.92, 4.36, 1.02, 1.13, 0, -.02), ('large', 4.36, 5.92, 1.0, 1.05, 0, 0)]
FIN = 5.92
def extrait():
    mots = json.load(open(os.path.join(R0, 'videos', '2.1', 'mots.json'))); mots = [m for m in mots if m['d'] < FIN-.1]; G = groupes(mots, FIN); G[0] = (0, *G[0][1:]); g = np.random.default_rng(1)
    def images():
        for f in range(round(FIN*IPS)):
            t = f/IPS; n, d, e, z0, z1, dx, dy = [p for p in P if p[1] <= t+1e-6][-1]; i = int((t-d)*12+1e-6); i = i % 9 if n == 'ecran' else i; U = json.load(open(f'{R}/{n}.json')); u = min(1, (t-d)/(e-d)); im = cadrer(Image.open(f'{R}/{n}_{max(q for q in U if q <= i):03d}.png').convert('RGB'), z0+(z1-z0)*u, dx*(u-.5), dy*(u-.5)); im = etalonner(im, g)
            compteurs(im, 'soir1', 'papa1', min(1, .35+t))
            if t < 2: partie(im, min(1, (2-t)*4))
            for a, b, ms in G:
                if a <= t+1e-6 < b: sous_titre(im, [m['m'] for m in ms], max(0, sum(m['d'] <= t+.03 for m in ms)-1) if a else 3, CLE, taille([m['m'] for m in ms]), .755 if n == 'ecran' else .685, JAUNE); break
            yield im
    from banque import lire, son, musique, ambiance, poser as po, fondu, SR as S_
    n = int(FIN*S_); v = lire(os.path.join(R0, 'videos', '2.1', 'voix.mp3'))[:n]; a = np.abs(v).max(1); V = np.zeros((n, 2)); po(V, fondu(v, .001, .05), 0, .16/np.sqrt((v[a > .02]**2).mean()))
    po(V, musique('musique_mystere_piano', 0, FIN, .05, .3), 0, .034); po(V, ambiance('horloge', 0, 6, FIN, .1), 0, .035)
    for s, t, k in ((son('choc_grave', 0, 6, fb=3), 0, .24), (son('tissu'), .45, .07), (son('coeur', 0, 2.4, fa=.1, fb=.3), 1.95, .13), (son('papier', .1, 1.3), 1.88, .10), (son('tissu', .3), 4.36, .09)): po(V, s, t, k)
    from scipy.io import wavfile; wavfile.write(f'{R}/son5.wav', S_, (np.clip(V, -1, 1)*32767).astype(np.int16)); encoder(images(), f'{R}/son5.wav', f'{OUT}/2.1-extrait-5s.mp4', 20); print('extrait', FIN)
# ---------- le film entier
from s2_1_temps import PLANS, DUREE, VOIX
import functools
C = [(0, 'soir1', 'papa1'), (22.76, 'soir2', 'papa1'), (27.80, 'soir3', 'papa1')]
Y_ = dict(ecran=.755, personne=.775, tape=.76, tape2=.76, vu=.76, points=.76, revien=.76, arrive=.755, saisons=.755, chevet=.755, fruit=.74, papa=.755, chut=.755, citron=.76, photo=.755, eteint=.755, pieds=.72, manteau=.755, fenetre=.765)
N = round(DUREE*IPS); T_ = np.random.default_rng(3).normal(size=(N, 2)); SEC = dict(vu=.0007, manteau=.0008, chef=.0030)
@functools.lru_cache(60)
def liste(n): return json.load(open(f'{R}/{n}.json'))
def boucle(n, i):
    """Les points sautent en boucle de 9 poses : on réutilise les mêmes images."""
    if n == 'ecran': return i % 9
    if n == 'revien': i = i-30 if i >= 31 else (0 if i >= 18 else i); return i-9 if 14 <= i <= 16 else i
    return i
def pose(n, i): i = boucle(n, i); return f'{R}/{n}_{max(u for u in liste(n) if u <= i):03d}.png'
def image(f):
    t = f/IPS
    if f >= N-3: return Image.new('RGB', (L, H))
    t = min(t, VOIX); k = min(f, int(VOIX*IPS)); n, d, e, z0, z1, dx, dy, dec = [p for p in PLANS if p[1] <= t+1e-6][-1]; u = min(1, (t-d)/(e-d)); s = SEC.get(n, 0)
    im = cadrer(Image.open(pose(n, dec+int((t-d)*12+1e-6))).convert('RGB'), z0+(z1-z0)*u, dx*(u-.5)+s*T_[k, 0], dy*(u-.5)+s*T_[k, 1]); g = [q for q in GR if q[0] <= t+1e-6 < q[1]]; g = [] if n == 'citron' and g and g[0][0] > 28.9 else g; im = etalonner(im, np.random.default_rng(k), bool(g) and n not in ('manteau',))
    j = max(i for i, c in enumerate(C) if c[0] <= t+1e-6); c = C[j]; av = C[j-1] if j else (0, None, None); dt = t-c[0]
    for q, (x, y, a, h, dr) in ((1, (48, 236, 3.0, 196, False)), (2, (912, 246, -2.4, 184, True))): etiquette(im, f'{ET}/{c[q]}.png', x, y, a, h, droite=dr, t=min(1, .35+t) if j == 0 else (min(1, dt) if av[q] != c[q] else 1))
    if t < 2: partie(im, min(1, (2-t)*4))
    if g: a, b, ms = g[0]; sous_titre(im, [m['m'] for m in ms], max(0, sum(m['d'] <= t+.03 for m in ms)-1) if a else 3, CLE, taille([m['m'] for m in ms]), Y_.get(n, .685), JAUNE)
    return im.convert('RGB')
mots = json.load(open(os.path.join(R0, 'videos', '2.1', 'mots.json'))); GR = groupes(mots, DUREE); GR[0] = (0, *GR[0][1:])
def recouper(G, coupes):
    """Coupes choisies à la main, sur le sens : (instant du premier mot, nombres de mots par écran)."""
    for t0, ns in coupes:
        i = next(k for k, m in enumerate(mots) if m['d'] >= t0-.06); fin = i+sum(ns); a, b = mots[i]['d'], (mots[fin]['d'] if fin < len(mots) else DUREE); av = [g for g in G if g[0] < a-1e-3]; ap = [g for g in G if g[0] >= b-1e-3]; assert G[len(av)][0] == a and (not ap or ap[0][0] == b), (t0, a, b, ap[0][0]); mi = []
        for n in ns: ms = mots[i:i+n]; i += n; mi.append((ms[0]['d'], mots[i]['d'] if i < len(mots) else DUREE, ms))
        mi[-1] = (mi[-1][0], G[len(G)-len(ap)-1][1], mi[-1][2]); G = av+mi+ap
    return G
GR = recouper(GR, [(11.82, (4, 5)), (14.82, (3, 2)), (26.22, (2, 3, 1)), (28.92, (3, 2)), (32.26, (5, 4, 3)), (35.10, (4, 3)), (52.34, (3, 2))])
def film():
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: encoder(ex.map(image, range(N), chunksize=6), f'{R}/son.wav', f'{OUT}/2.1.mp4', 26)
    print('film', DUREE, N)
if __name__ == '__main__':
    if sys.argv[1] == 'film': film()
    elif sys.argv[1] == 'image': image(int(float(sys.argv[2])*IPS)).save(sys.argv[3])
    else: fixes(sys.argv[2]) if sys.argv[1] == 'fixes' else extrait()
