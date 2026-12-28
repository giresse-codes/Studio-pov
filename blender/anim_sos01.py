"""sos#1 : jeu des 5 premières secondes avec de vrais humains (12 poses par seconde). Reprenable.
Le vêtement est simulé à nouveau seulement quand les bras bougent ; sinon rejouer() (tête, regard, visage).
python3 blender/anim_sos01.py <A|B|C|D> [largeur=864] [ech=14]    IMAGE=0,4 : seulement ces poses. SORTIE=dossier"""
import sys, os; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plans import *
import subprocess, time, equipe as Q, humains as H
V = lambda **k: dict(k)
def visage(*L):
    """Mélange dosé d'expressions : visage(('choc', .8), ('parle_a', .3))"""
    d = {}
    for n, f in L:
        for a, b in H.EXPR[n].items(): d[a] = max(d.get(a, 0), b*f)
    return d
def entre(cles, i):
    """Clés (image, état). Visage, tête, regard : interpolés en douceur. Bras : positions interpolées aussi."""
    a = [c for c in cles if c[0] <= i][-1]; b = ([c for c in cles if c[0] > i] or [a])[0]; k = (i-a[0])/max(1, b[0]-a[0]); k = k*k*(3-2*k); x, y = a[1], b[1]; R = {}
    m = lambda u, v: tuple(m(p, q) for p, q in zip(u, v)) if isinstance(u, (tuple, list)) else u+(v-u)*k
    for q in x: 
        if q == 'expr': R[q] = {z: m(x[q].get(z, 0), y[q].get(z, 0)) for z in {*x[q], *y[q]}}
        elif q in ('gauche', 'droite'): R[q] = m(Q.GESTES[x[q]], Q.GESTES[y[q]]) if x[q] != y[q] and k > 0 else x[q]
        else: R[q] = m(x[q], y[q])
    return R
def E(expr, regard, tete, gauche='repos_G', droite='repos_D', buste=(0., 0., 0.), cl=0.): return dict(expr=expr, regard=regard, tete=tete, gauche=gauche, droite=droite, buste=buste, clignement=cl)
fr = {**H._2('eyebrows-%s-down', .55), **H._2('eye-%s-slit', .25), 'mouth-compression': .3}; ch = Q.CHOC; cm = visage(('choc', .75), ('gene', .5)); hh = dict(gauche='choc_G', droite='choc_D')
# B : il fronce les sourcils devant l'écran, comprend, recule, puis nous prend à témoin (les yeux d'abord)
B = [(0, E(fr, (.30, -.20), (.10, 0., .34))), (2, E(fr, (.34, -.22), (.13, 0., .38), cl=.0)), (3, E(fr, (.30, -.2), (.10, 0., .38), cl=.95)), (4, E(ch, (.32, -.24), (.06, .0, .38), buste=(-.02, 0., 0.))),
     (7, E(ch, (.32, -.24), (-.06, -.05, .36), buste=(-.09, 0., 0.), **hh)), (9, E(ch, (.0, -.05), (-.04, -.05, .34), buste=(-.09, 0., 0.), **hh)), (10, E(cm, (-.22, .02), (-.01, -.03, .25), buste=(-.09, 0., 0.), cl=.9, **hh)),
     (12, E(cm, (.04, .02), (.02, .05, -.06), buste=(-.09, 0., 0.), **hh)), (14, E(cm, (.0, .02), (.03, .08, -.08), buste=(-.09, 0., 0.), **hh))]
# D : « Et c'est l'IA qui a tout codé » : les yeux filent au tableau, il montre le robot, puis hausse les épaules
pa, po, pe = visage(('parle_a', .9), ('gene', .3)), visage(('parle_o', .9), ('gene', .3)), visage(('parle_e', 1.), ('gene', .5)); m1 = dict(gauche='montre_tableau'); ha = dict(gauche='hausse_G', droite='hausse_D')
D = [(0, E(pe, (.05, 0.), (.02, 0., .05))), (2, E(pe, (.38, .12), (.0, 0., .10))), (5, E(pa, (.30, .14), (-.10, -.04, .62), **m1)), (9, E(pe, (.30, .14), (-.10, -.02, .60), **m1)), (11, E(po, (-.25, 0.), (-.04, 0., .42), cl=.9, **m1)),
     (14, E(pa, (.0, .02), (.03, .10, .02), **ha)), (17, E(pe, (.0, .02), (.05, .14, -.02), **ha)), (18, E(Q.GENE, (.0, .02), (.05, .14, -.02), cl=.9, **ha)), (20, E(Q.GENE, (.0, .02), (.05, .15, -.03), **ha))]
def eleve(cles, i): return entre(cles, i)
def e_(t, r=(0., 0.), x=None, cl=0.): return dict(expr=x or {}, tete=t, regard=r, clignement=cl)
LEO = [(0, e_((0., 0., -.10))), (4, e_((-.14, 0., -.22))), (12, e_((-.14, 0., -.22))), (13, e_((-.12, 0., -.24), (-.35, 0.))), (17, e_((0., .05, -.95), (-.2, 0.), Q.GENE)), (20, e_((.0, .05, -1.), (-.1, 0.), Q.GENE))]
INES = [(0, e_((0., 0., .15))), (5, e_((-.12, 0., -.05))), (13, e_((-.12, 0., -.05))), (14, e_((-.10, 0., .0), (.35, 0.))), (18, e_((.0, -.05, .92), (.2, 0.), {**Q.SOURIRE})), (20, e_((.0, -.05, .98), (.1, 0.), {**Q.SOURIRE}))]
VIB = [(0, 0, 0), (.006, .003, .035), (-.005, -.002, -.03)]
PL = {'A': ('bureau', 3), 'B': ('prof', 15), 'C': ('telephone', 3), 'D': ('moyen', 21)}
class Acteur:
    """Garde un personnage entre deux poses : ne refait que ce qui bouge."""
    def __init__(s, f, bras=True): s.f, s.bras, s.cle, s.der, s.obj, s.h = f, bras, None, None, set(), None
    def pose(s, d):
        cle = repr((d.get('gauche'), d.get('droite'), d.get('buste'))) if s.bras else 'fixe'
        if repr(d) == s.der: return
        s.der = repr(d); av = set(bpy.data.objects)
        if cle != s.cle or not s.h:
            for o in s.obj: bpy.data.objects.remove(o, do_unlink=True)
            av = set(bpy.data.objects); s.cle = cle; s.h = s.f(**d); s.obj = set(bpy.data.objects)-av
        else:
            vieux = set(getattr(s, 'lun', [])); ch_ = set(s.h.chair); s.obj -= ch_|vieux; av -= ch_|vieux; h = s.h
            for n in vieux: bpy.data.objects.remove(n, do_unlink=True)
            h.expression(d['expr'], clignement=d['clignement']); h.tourner('tete', *d['tete']).regard(*d['regard']); h.rejouer()
            if s.bras: h.lunettes(r=.0295, ep=.0031)
            s.obj |= set(bpy.data.objects)-av
        s.lun = [o for o in s.obj if o.data and any(m and m.name.startswith('lunettes') for m in getattr(o.data, 'materials', []))]
def prof(**k): return Q.PROF(force=1., craie=False, **k)
if __name__ == '__main__':
    a = sys.argv; k = a[1]; l = int(a[2]) if len(a) > 2 else 864; ech = int(a[3]) if len(a) > 3 else 14
    seul = os.environ.get('IMAGE'); d = os.environ.get('SORTIE', 'public/plans/sos-01'); os.makedirs(d, exist_ok=True); plan, n = PL[k]; L = [int(x) for x in seul.split(',')] if seul else range(n)
    L = [i for i in L if not os.path.exists(f'{d}/{k}{i:02d}.webp')]; pret = False; ac = None
    for i in L:
        t0 = time.time(); f = os.path.abspath(f'{d}/{k}{i:02d}')
        if k in 'AC': construire(plan, 'panne', tel=VIB[i])
        else:
            if not pret:
                construire(plan, 'panne', gens=False); pret = True; ac = [Acteur(prof)]+([Acteur(Q.LEO, False), Acteur(Q.INES, False)] if k == 'D' else [])
                if k == 'D': table(-.98, -.98); table(1., -.98); tabourets(); cahiers()
            ac[0].pose(entre(B if k == 'B' else D, i))
            if k == 'D': ac[1].pose(entre(LEO, i)); ac[2].pose(entre(INES, i))
        t1 = time.time(); calcul(f+'.png', 'panne', l, ech); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f+'.png', '-quality', '93', f+'.webp'], check=True); os.remove(f+'.png'); print('IMAGE', k, i, 'pose', round(t1-t0), 's, calcul', round(time.time()-t1), 's', flush=True)
