"""Série 2, partie 1 : bande-son avec la banque de vrais sons. Écrit rendus/2.1/son.wav ; « remettre » la remplace aussi dans out/2.1.mp4 sans toucher à l'image."""
import sys, os; R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R0, 'outils'))
from banque import *; from montage import gain_lufs; from s2_1_temps import DUREE, VOIX
n = int(DUREE*SR); Z = lambda: np.zeros((n, 2)); V, M, X = Z(), Z(), Z(); S = son
v = lire(os.path.join(R0, 'videos', '2.1', 'voix.mp3'))[:int(VOIX*SR)]; a = np.abs(v).max(1); poser(V, fondu(v, .001, .02), 0, .16/np.sqrt((v[a > .02]**2).mean()))
for nom, d0, t0, t1, g, fa in (      # musiques, coupées net à chaque révélation
    ('musique_mystere_piano', 0.0, 0, 5.90, .034, .05),        # il vient de répondre
    ('musique_piano_cordes', 0.0, 5.96, 21.10, .034, .4),       # chaque soir, tu lui écris
    ('musique_tension_3', 0.0, 23.54, 28.86, .034, .3),         # une panne ? les trois points
    ('musique_triste_2', 3.6, 32.20, 38.26, .036, .3),          # le souvenir de la soupe
    ('musique_tension_1', 9.4, 39.88, 50.90, .034, .4),         # qui êtes-vous ?
    ('musique_sombre', 0.0, 54.88, 63.30, .036, .4)): poser(M, musique(nom, d0, t1-t0, fa, .05), t0, g)
L = [(S('choc_grave', 0, 6, fb=3), 0, .24), (S('tissu'), .45, .07), (S('papier', .1, 1.3), 1.88, .10), (S('coeur', 0, 2.4, fa=.1, fb=.3), 1.95, .13), (S('tissu', .3), 4.36, .09),
     (S('papier', .1, 1.0), 6.55, .07), (S('papier', 2.8, 3.8), 7.15, .07), (S('papier', 5.1, 6.1), 7.75, .07), (S('voiture_passe', 1.2, 3.4, fa=.1, fb=.6), 8.35, .10), (S('tonnerre', .6, 3.2, fb=1), 9.2, .16), (S('tissu'), 11.8, .06),
     (S('papier', 2.8, 4.2), 19.0, .09), (S('choc_grave', 0, 6, fb=3), 22.72, .30), (S('choc_long', 0, 5, fb=3), 23.5, .11), (S('papier', .1, 1.3), 26.2, .11), (S('coeur', 0, 2.4, fa=.1, fb=.3), 26.7, .15),
     (S('choc_grave', 0, 6, fb=3), 28.90, .28), (S('papier', .1, 1.3), 28.90, .10), (S('plouf', 19.6, 20.6, fb=.3), 31.03, .09), (S('plouf', 19.6, 20.6, fb=.3), 31.86, .06), (S('flashback', .1, 4.0, fb=2), 30.75, .12), (S('tissu'), 35.0, .07), (S('choc_long', 0, 4, fb=2.5), 36.76, .13),
     (S('papier', 2.8, 3.8), 40.8, .08), (S('papier', .1, 1.0), 41.25, .09), (S('papier', 2.8, 3.6), 42.55, .07), (S('papier', .1, 1.0), 43.75, .09), (S('papier', 5.1, 6.1), 44.7, .10), (S('papier', 5.1, 6.1), 45.95, .10), (S('coeur', 0, 3.2, fa=.2, fb=.4), 47.5, .13),
     (S('choc_grave', 0, 6, fb=3), 52.20, .28), (S('papier', .1, 1.3), 52.20, .10), (S('choc_long', 0, 6, fb=3), 53.80, .16), (S('tissu'), 54.8, .13), (S('pas_parquet', 1.0, 2.9, fa=.02, fb=.3), 55.0, .12), (S('cles', .3, .5), 56.42, .10), (S('tissu', .3), 58.0, .15), (S('coeur', 0, 4.2, fa=.3, fb=.5), 59.0, .15),
     (S('choc_long', 0, 6, fb=3), 61.40, .16), (S('choc_grave', 0, 6, fb=3), 63.30, .30), (S('coeur', 0, 2.6, fa=.1, fb=.05), 64.8, .15)]
for s, t, g in L: poser(X, s, t, g)
for nom, a_, b_, t0, t1, g in (      # le lieu s'entend dès la première image du plan
    ('horloge', 0, 6, 0, 5.96, .035), ('pluie_fenetre', 37, 46, 8.42, 9.22, .030), ('horloge', 0, 6, 10.5, 32.2, .035), ('horloge', 0, 6, 36.76, 44.7, .030), ('horloge', 0, 6, 47.24, 53.78, .035), ('voiture_passe', .1, 1.6, 53.78, 54.88, .02), ('horloge', 0, 6, 54.88, 60.1, .030)):
    poser(X, ambiance(nom, a_, b_, t1-t0, .04), t0, g)
e = enveloppe(V); d = np.clip(e/.035, 0, 1); M *= .74*(1.6-.6*d)[:, None]; X *= (1-.30*d)[:, None]         # la musique remonte dans les silences
A = V+M+X; f = int(VOIX*SR); A[f:] = 0; A[f-400:f] *= np.linspace(1, 0, 400)[:, None]
def db(x, i, j): return 20*np.log10(np.sqrt((filtre(x[i:j], 200)**2).mean())+1e-9)
if 'mesure' in sys.argv:
    for t in range(0, 66, 3): i, j = t*SR, (t+3)*SR; print(f'{t:3d}s voix {db(V,i,j):6.1f}  musique {db(M,i,j):6.1f}  bruits {db(X,i,j):6.1f}')
W = os.path.join(R0, 'rendus', '2.1', 'son.wav'); ecrire(W, A*.8); print('écrit', gain_lufs(W))
if 'remettre' in sys.argv:
    O = os.path.join(R0, 'out', '2.1.mp4'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O, '-i', W, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', gain_lufs(W), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', O+'.tmp.mp4'], check=True); os.replace(O+'.tmp.mp4', O)
