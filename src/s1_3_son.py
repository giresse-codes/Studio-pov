"""Série 1, partie 3 : bande-son avec la banque de vrais sons. Écrit rendus/1.3/son.wav ; « remettre » la remplace aussi dans out/1.3.mp4 sans toucher à l'image."""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from banque import *; from montage import gain_lufs; from s1_3_temps import DUREE, VOIX
n = int(DUREE*SR); Z = lambda: np.zeros((n, 2)); V, M, X = Z(), Z(), Z(); S = son
v = lire(os.path.join(R0, 'videos', '1.3', 'voix.mp3'))[:int(VOIX*SR)]; a = np.abs(v).max(1); poser(V, fondu(v, .001, .02), 0, .16/np.sqrt((v[a > .02]**2).mean()))
for nom, d0, t0, t1, g, fa in (      # musiques, coupées net à chaque révélation
    ('musique_mystere_2', 24.0, 0, 12.70, .034, .02),          # la clé dans ta poche
    ('musique_triste_3', 27.0, 14.1, 21.42, .036, .5),          # Malik sourit
    ('musique_tension_1', 9.4, 23.4, 29.75, .034, .4),          # il fait non
    ('musique_tension_2', 60.0, 32.10, 34.50, .036, .1),        # tu te lèves, puis plus rien : la chaise
    ('musique_emotion', 0.0, 38.1, 42.45, .036, .6),            # « C'était moi »
    ('musique_matin', 0.0, 44.66, 55.10, .036, .4),             # dehors, au soleil
    ('musique_mystere_2', 60.0, 55.2, 59.70, .034, .3),
    ('musique_nuit', 0.0, 63.63, 66.9, .034, .5),
    ('musique_triste_pluie', 0.0, 69.05, VOIX, .036, .3)): poser(M, musique(nom, d0, t1-t0, fa, .05), t0, g)
L = [(S('choc_grave', 0, 6, fb=3), 0, .26), (S('tissu'), .5, .08), (S('tissu', .3), 4.1, .12), (S('cles', .3, 1.05), 5.5, .15), (S('cles', 7.0, 8.0), 6.3, .10), (S('choc_long', 0, 5, fb=3), 6.2, .13),
     (S('horloge', 0, 1.4), 7.6, .20), (S('coeur', 0, 3.5, fa=.3, fb=.5), 9.2, .10), (S('grille_prison', 0, 2.4, fa=.02, fb=.6), 12.7, .13), (S('pas_parquet', 1.0, 3.6, fa=.02, fb=.3), 12.9, .13), (S('cles', 14.15, 15.1), 13.6, .05),
     (S('choc_long', 0, 5, fb=3), 21.45, .14), (S('cles', 17.0, 18.0), 22.3, .10), (S('coeur', 0, 3.6, fa=.2, fb=.4), 23.7, .15), (S('choc_grave', 0, 5, fb=3), 26.2, .18),
     (S('papier', .1, 1.6), 27.7, .14), (S('papier', 2.8, 4.2), 28.9, .10), (S('tissu'), 32.2, .14), (S('coeur', 0, 2.2, fb=.2), 32.4, .15), (S('porte_grince'), 34.92, .26), (S('choc_grave', 0, 6, fb=3), 36.82, .32), (S('choc_long', 0, 5, fb=3), 40.05, .17),
     (S('tissu'), 41.0, .10), (S('choc_grave', 0, 4, fb=2), 41.02, .18), (S('tissu', .3), 43.2, .16), (S('choc_long', 0, 4, fb=2.4), 43.25, .15),
     (S('grille_prison', 5.45, 8.6, fa=.004, fb=1.6), 44.62, .16), (S('papier', 5.1, 6.4), 51.6, .10), (S('flashback', .1, 5.0, fb=2), 56.6, .12), (S('voiture_passe', .1, 5.7, fa=.4, fb=1.3), 56.5, .13), (S('choc_grave', 0, 5, fb=3), 59.72, .26), (S('coeur', 0, 2.2, fa=.1, fb=.4), 59.8, .20),
     (S('porte_toc', 0, 1.6, fb=.1), 61.95, .30), (S('porte_grince'), 63.55, .16), (S('choc_grave', 0, 6, fb=4), 68.45, .26), (S('choc_long', 0, 4, fb=2.5), 72.8, .12), (S('cles', .3, 1.05), 75.35, .13), (S('coeur', 0, 2.5, fa=.1, fb=.05), 75.4, .13)]
for s, t, g in L: poser(X, s, t, g)
for nom, a_, b_, t0, t1, g in (      # le lieu s'entend dès la première image du plan
    ('bureau', 5, 60, 0, 44.60, .0075), ('pluie_voiture', .5, 20, 57.15, 61.95, .020), ('pluie_fenetre', 37, 46, 61.95, 69.05, .0075), ('pluie_fenetre', 37, 46, 75.15, VOIX, .0075)):
    poser(X, ambiance(nom, a_, b_, t1-t0, .04 if t0 in (0, 57.15) else .15), t0, g)
e = enveloppe(V); d = np.clip(e/.035, 0, 1); M *= .74*(1.6-.6*d)[:, None]; X *= (1-.30*d)[:, None]         # la musique remonte dans les silences
A = V+M+X; f = int(VOIX*SR); A[f:] = 0; A[f-400:f] *= np.linspace(1, 0, 400)[:, None]
def db(x, i, j): return 20*np.log10(np.sqrt((filtre(x[i:j], 200)**2).mean())+1e-9)
if 'mesure' in sys.argv:
    for t in range(0, 77, 3): i, j = t*SR, (t+3)*SR; print(f'{t:3d}s voix {db(V,i,j):6.1f}  musique {db(M,i,j):6.1f}  bruits {db(X,i,j):6.1f}')
W = os.path.join(R0, 'rendus', '1.3', 'son.wav'); ecrire(W, A*.8); print('écrit', gain_lufs(W))
if 'remettre' in sys.argv:
    O = os.path.join(R0, 'out', '1.3.mp4'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O, '-i', W, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', gain_lufs(W), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', O+'.tmp.mp4'], check=True); os.replace(O+'.tmp.mp4', O)
