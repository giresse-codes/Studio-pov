"""Série 1, partie 2 : bande-son avec la banque de vrais sons. Écrit rendus/1.2/son.wav ; « remettre » la remplace aussi dans out/1.2.mp4 sans toucher à l'image."""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from banque import *; from montage import gain_lufs; from s1_2_temps import DUREE, VOIX
n = int(DUREE*SR); Z = lambda: np.zeros((n, 2)); V, M, X = Z(), Z(), Z(); S = son
v = lire(os.path.join(R0, 'videos', '1.2', 'voix.mp3'))[:int(VOIX*SR)]; a = np.abs(v).max(1); poser(V, fondu(v, .001, .02), 0, .16/np.sqrt((v[a > .02]**2).mean()))
for nom, d0, t0, t1, g, fa in (      # musiques, coupées net à chaque révélation
    ('musique_triste_3', 27.0, 0, 15.17, .036, .02),            # la promesse
    ('musique_mystere_2', 24.0, 17.33, 27.42, .036, .8),        # l'enfant qui étouffe
    ('musique_urgence', 27.0, 27.42, 34.80, .040, .05),         # la route
    ('musique_triste_2', 0.0, 40.75, 51.92, .040, .4),          # sauvé ; ton frère prend la clé
    ('musique_piano_cordes', 6.0, 52.0, 57.0, .036, .5),        # huit ans de colère, puis silence sur « il n'a rien dit »
    ('musique_nuit', 0.0, 61.25, 66.3, .034, .5),               # Inès
    ('musique_tension_1', 9.4, 67.67, VOIX, .034, .1)): poser(M, musique(nom, d0, t1-t0, fa, .05), t0, g)
L = [(S('grille_prison', 5.45, 8.6, fa=.004, fb=1.6), 0, .20), (S('cles', .3, 1.05), 2.5, .13), (S('cles', 7.0, 9.2, fb=.6), 2.95, .13), (S('choc_long', 0, 6, fb=4), 4.24, .15),
     (S('tissu'), 6.95, .15), (S('tissu', .3), 7.55, .13), (S('porte_grince'), 7.4, .05), (S('cles', 14.15, 15.1), 8.75, .14), (S('cles', 17.0, 18.2), 9.75, .10),
     (S('choc_grave', 0, 6, fb=3), 15.17, .30), (S('coeur', 0, 2.4, fb=.4), 15.5, .14), (S('flashback', .1, 5.0, fb=2), 17.15, .16),
     (S('tissu'), 19.0, .07), (S('coeur', 0, 8.0, fa=.5, fb=.5), 21.0, .13), (S('choc_long', 0, 4, fb=3), 23.0, .12), (S('pas_parquet', 1.0, 2.6, fa=.02, fb=.2), 25.2, .14), (S('cles', 20.4, 21.3), 26.95, .24), (S('porte_toc', 0, .5), 27.36, .10),
     (S('voiture_passe', .1, 5.7, fa=.4, fb=1.2), 28.2, .18), (S('cles', 23.0, 23.7), 31.1, .12), (S('freins_choc', 0, 1.0, fa=.03, fb=.05), 33.82, .16), (S('choc_grave', 0, 6, fb=3.5), 34.82, .32), (S('tonnerre', .8, 7.5, fb=3), 34.86, .14),
     (S('coeur', 0, 4.2, fa=.1, fb=1.6), 35.0, .22), (S('voiture_passe', 2.6, 5.7, fa=.05, fb=1.5), 39.2, .20), (S('choc_long', 0, 6, fb=4), 42.45, .13),
     (S('cles', 25.5, 26.7), 43.6, .15), (S('tissu'), 45.7, .12), (S('cles', 28.7, 29.7), 45.75, .10), (S('tissu'), 49.8, .11), (S('tissu', .3), 50.7, .08),
     (S('choc_long', 0, 5, fb=3), 51.92, .12), (S('grille_prison', 5.45, 8.6, fa=.004, fb=1.8), 54.17, .17), (S('horloge', 0, 1.95), 58.2, .16),
     (S('sonnerie', 0, 1.35, fa=.01, fb=.25, haut=1500), 59.80, .17), (S('choc_grave', 0, 5, fb=3), 66.38, .24), (S('choc_grave', 0, 6, fb=2), 67.70, .32), (S('coeur', 0, 2.8, fb=.1), 67.7, .18), (S('cles', .3, 1.05), 69.95, .06)]
for s, t, g in L: poser(X, s, t, g)
for nom, a_, b_, t0, t1, g in (      # le lieu s'entend dès la première image du plan
    ('prison', 9.5, 24.5, 0, 2.5, .013), ('pluie_fenetre', 37, 46, 2.5, 27.42, .0072), ('pluie_voiture', .5, 20, 27.42, 34.83, .020), ('pluie_voiture', .5, 20, 34.83, 39.17, .008), ('pluie_orage', .3, 9, 39.17, 40.75, .028),
    ('bureau', 5, 60, 40.75, 42.42, .006), ('eau', 20, 60, 42.42, 43.5, .007), ('bureau', 5, 60, 43.5, 51.92, .007), ('pluie_fenetre', 37, 46, 51.92, 54.17, .010), ('prison', 28, 48, 54.17, 58.17, .012), ('pluie_fenetre', 37, 46, 58.17, 61.25, .0072), ('pluie_fenetre', 37, 46, 64.42, VOIX, .0072)):
    poser(X, ambiance(nom, a_, b_, t1-t0, .04 if t0 in (0, 27.42) else .15), t0, g)
e = enveloppe(V); d = np.clip(e/.035, 0, 1); M *= .74*(1.6-.6*d)[:, None]; X *= (1-.30*d)[:, None]         # la musique remonte dans les silences
A = V+M+X; f = int(VOIX*SR); A[f:] = 0; A[f-400:f] *= np.linspace(1, 0, 400)[:, None]
def db(x, i, j): return 20*np.log10(np.sqrt((filtre(x[i:j], 200)**2).mean())+1e-9)
if 'mesure' in sys.argv:
    for t in range(0, 69, 3): i, j = t*SR, (t+3)*SR; print(f'{t:3d}s voix {db(V,i,j):6.1f}  musique {db(M,i,j):6.1f}  bruits {db(X,i,j):6.1f}')
W = os.path.join(R0, 'rendus', '1.2', 'son.wav'); ecrire(W, A*.8); print('écrit', gain_lufs(W))
if 'remettre' in sys.argv:
    O = os.path.join(R0, 'out', '1.2.mp4'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O, '-i', W, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', gain_lufs(W), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', O+'.tmp.mp4'], check=True); os.replace(O+'.tmp.mp4', O)
