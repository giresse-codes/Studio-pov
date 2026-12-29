"""Série 1, partie 1 : bande-son avec la vraie banque de sons, remise sur l'image sans la réencoder."""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from banque import *
from montage import gain_lufs
D, VOIX = 78.07, 77.57; n = int(D*SR); Z = lambda: np.zeros((n, 2)); V, M, X = Z(), Z(), Z()
v = lire(os.path.join(R0, 'videos', '1.1', 'voix.mp3'))[:int(VOIX*SR)]; a = np.abs(v).max(1); poser(V, fondu(v, .001, .03), 0, .16/np.sqrt((v[a > .02]**2).mean()))
# ---- musiques : (son, début dans le son, de, à, niveau, montée) ; coupées net à chaque révélation
for nom, d0, t0, t1, g, fa in (
    ('musique_tension_3', 19.72-4.60, 0, 11.5, .032, .02),          # son coup final tombe sur « la coupable »
    ('musique_mystere_piano', 4.0, 6.9, 22.36, .034, 1.2),          # l'armoire, le carton
    ('musique_tension_2', 40.0, 23.55, 35.95, .032, .5),            # la nuit de l'accident
    ('musique_mystere_2', 8.6, 37.4, 47.78, .034, .6),              # le fleuve, le doute, le papier
    ('musique_triste_2', 3.6, 50.62, 62.44, .040, .15),             # la lettre relue, Noël, le parloir
    ('musique_tension_1', 9.4, 63.95, 69.25, .034, .4),             # « si tu te tais »
    ('musique_tension_2', 78.0, 70.0, 75.22, .026, 1.)): poser(M, musique(nom, d0, t1-t0, fa, 3. if t1 == 11.5 else .05), t0, g)
# ---- bruitages : (son, extrait, instant, niveau)
S = son; L = [
    (S('cles', .3, 1.05), .0, .10), (S('cles', 7.0, 9.2, fb=.6), 2.36, .15), (S('choc_grave', 0, 5, fb=2.5), 4.58, .30),
    (S('tonnerre', .8, 7.5, fb=3), 4.62, .20), (S('horloge', 0, 1.95), 7.02, .22), (S('grille_prison', 5.45, 8.6, fa=.01, fb=1.6), 8.90, .15),
    (S('tissu', 0), 13.0, .07), (S('papier', 5.05, 5.8), 15.0, .06), (S('carton'), 16.35, .22), (S('tissu'), 17.75, .07),
    (S('tissu'), 19.4, .13), (S('tissu', .3), 20.15, .10), (S('cles', 14.15, 15.1), 21.0, .11), (S('choc_grave', 0, 6, fb=3), 22.40, .30), (S('cles', 20.4, 21.3), 22.55, .12),
    (S('cles', 17.0, 18.2), 23.75, .12), (S('flashback', .1, 5.5, fb=2), 24.35, .15), (S('voiture_passe', .1, 5.7, fa=.6, fb=1.2), 26.2, .24),
    (S('papier', .05, .7), 33.4, .06), (S('choc_long', 0, 7, fb=4), 35.95, .20), (S('cles', 23.0, 23.7), 37.7, .10), (S('plouf', 19.55, 21.2, fb=.6), 39.60, .30),
    (S('cles', 25.5, 26.7), 40.6, .10), (S('papier', 2.75, 3.7), 43.72, .20), (S('papier', 5.05, 5.85), 44.55, .17), (S('choc_long', 0, 8, fb=5), 47.75, .15), (S('papier', .05, .7), 50.66, .10),
    (S('flashback', .1, 5.0, fb=2.5), 52.5, .09), (S('grille_prison', .05, 1.95, fa=.05, fb=.4), 60.5, .10), (S('grille_prison', 5.45, 9.2, fa=.004, fb=2), 62.44, .24),
    (S('horloge', 0, 8), 64.0, .07), (S('coeur', 0, 3.2, fb=.4), 64.0, .16), (S('cles', 28.7, 29.7), 66.95, .15), (S('tissu'), 67.0, .08), (S('tissu'), 68.0, .13), (S('pas_parquet', 1.0, 2.75, fa=.02, fb=.2), 67.25, .13), (S('porte_grince'), 68.55, .17),
    (S('choc_grave', 0, 6, fb=3.5), 69.25, .32), (S('tonnerre', 2.55, 9, fb=4), 69.27, .17), (S('pluie_voiture', .5, 2.75, fa=.2, fb=.2), 25.9, .13), (S('coeur', 5.4, 11.8, fa=.4, fb=.6), 71.2, .19), (S('cles', .3, 1.05), 76.35, .05)]
for s, t, g in L: poser(X, s, t, g)
for nom, a_, b_, t0, t1, g in (      # le lieu s'entend dès la première image du plan
    ('pluie_fenetre', 37, 46, 0, 8.92, .0085), ('prison', 9.5, 24.5, 8.92, 12.92, .012), ('pluie_fenetre', 37, 46, 12.92, 25.75, .0070), ('pluie_orage', .3, 9, 25.75, 31.33, .030), ('bureau', 5, 60, 31.33, 37.42, .0085), ('eau', 20, 60, 37.42, 40.5, .016),
    ('pluie_fenetre', 37, 46, 40.5, 53.92, .0070), ('prison', 28, 48, 57.5, 64.0, .011), ('pluie_fenetre', 37, 46, 64.0, 77.57, .0085)): poser(X, ambiance(nom, a_, b_, t1-t0, .04 if t0 in (0, 25.75) else .25), t0, g)
e = enveloppe(V); d = np.clip(e/.035, 0, 1); M *= .74*(1.6-.6*d)[:, None]; X *= (1-.30*d)[:, None]         # la musique remonte dans les silences
A = V+M+X; f = int(VOIX*SR); A[f:] = 0; A[f-400:f] *= np.linspace(1, 0, 400)[:, None]
def db(x, i, j): return 20*np.log10(np.sqrt((filtre(x[i:j], 200)**2).mean())+1e-9)
if 'mesure' in sys.argv:
    for t in range(0, 77, 3): i, j = t*SR, (t+3)*SR; print(f'{t:3d}s voix {db(V,i,j):6.1f}  musique {db(M,i,j):6.1f}  bruits {db(X,i,j):6.1f}')
W = os.path.join(R0, 'rendus', '1.1', 'son.wav'); ecrire(W, A*.8); O = os.path.join(R0, 'out', '1.1.mp4'); af = gain_lufs(W)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O, '-i', W, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', O+'.tmp.mp4'], check=True); os.replace(O+'.tmp.mp4', O); print('son', af)
