"""Série 1, partie 1 : montage. Usage : s1_1_montage.py fixes | extrait"""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from montage import *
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
            k = min(np_-1, int((t-d)*12+1e-6)); ch = f'{R}/anim/{n}_{k:03d}.png'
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
    for nom, g, d, mots, ta in (('1_choc', 'g1', 'd1', 'Ton frère est en prison', 112), ('2_revelation', 'g2', 'd2', 'Une clé bleue.', 104), ('3_fin', 'g3', 'd3', '« Repose ça. »', 104)):
        im = Image.open(f'{R}/fixes/{nom}.png').convert('RGBA').resize((L, H)); compteurs(im, g, d); w = mots.replace('« ', '«\u00a0').replace(' »', '\u00a0»').split(' '); sous_titre(im, w, 99, CLE, ta, .70 if nom[0] == '3' else .68)
        if nom[0] == '1': partie(im)
        im.convert('RGB').save(f'{OUT}/1.1-image-{nom}.png')
if __name__ == '__main__': globals()[sys.argv[1]]()
