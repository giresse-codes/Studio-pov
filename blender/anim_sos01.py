"""sos#1 : poses animées des 5 premières secondes (12 poses par seconde). Reprenable.
python3 blender/anim_sos01.py <plan A|B|C|D> [largeur=1080] [ech=32] [part=0] [parts=1]"""
import sys, os; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from plans import *
import subprocess
def melange(cles, i):
    """cles : [(image, pose)...]. Nombres et vecteurs interpolés en douceur ; textes pris à la clé courante."""
    a, b = cles[0], cles[-1]
    for u, v in zip(cles, cles[1:]):
        if u[0] <= i <= v[0]: a, b = u, v; break
    if i >= cles[-1][0]: return dict(cles[-1][1])
    k = (i-a[0])/max(1, b[0]-a[0]); k = k*k*(3-2*k); R = {}
    for q in {**a[1], **b[1]}:
        x, y = a[1].get(q), b[1].get(q); x = y if x is None else x; y = x if y is None else y
        R[q] = x if isinstance(x, str) else tuple(m+(n-m)*k for m, n in zip(x, y)) if isinstance(x, tuple) else x+(y-x)*k
    return R
def P(**k): return {**dict(regard=(0., 0.), ouv=1., sourcils=(0., 0.), bouche='ferme', pupille=1., main_d=(.42, -.24, .5), main_g=(-.42, -.24, .5), dir_d=(.2, -.6, -.5), dir_g=(-.2, -.6, -.5), pose_d='douce', pose_g='douce', tete=(0., 0., 0.), penche=0., tete_pos=(0., 0., 0.)), **k}
ec = dict(regard=(.9, -.4))
# B : il découvre l'écran blanc, recule, puis nous regarde
B = [(0, P(regard=(.75, -.35), tete=(.1, 0, .32), bouche='ferme', sourcils=(0., 0.))),
     (2, P(regard=(.85, -.4), tete=(.13, 0, .36), ouv=.25, bouche='ferme', tete_pos=(0, 0, -.02), sourcils=(-.02, 0))),
     (4, P(regard=(.95, -.45), tete=(-.04, -.07, .42), bouche='choc', pupille=.78, sourcils=(.06, .03), main_d=(.44, -.32, .86), dir_d=(.3, -.3, .9), pose_d='plat', main_g=(-.44, -.32, .8), dir_g=(-.3, -.3, .9), pose_g='plat', tete_pos=(-.02, .03, .035), penche=-.05)),
     (8, P(regard=(.95, -.45), tete=(.03, -.06, .4), bouche='choc', pupille=.82, sourcils=(.05, .03), main_d=(.42, -.3, .83), dir_d=(.35, -.3, .9), pose_d='plat', main_g=(-.42, -.3, .78), dir_g=(-.35, -.3, .9), pose_g='plat', penche=-.03)),
     (10, P(regard=(.5, -.2), tete=(.05, -.02, .2), ouv=.08, bouche='o', sourcils=(.03, .03), main_d=(.42, -.3, .82), dir_d=(.35, -.3, .9), pose_d='plat', main_g=(-.42, -.3, .77), dir_g=(-.35, -.3, .9), pose_g='plat')),
     (12, P(regard=(.12, .05), tete=(.02, .04, -.02), bouche='o', pupille=.85, sourcils=(.055, .035), main_d=(.42, -.3, .82), dir_d=(.35, -.3, .9), pose_d='plat', main_g=(-.42, -.3, .77), dir_g=(-.35, -.3, .9), pose_g='plat')),
     (15, P(regard=(.12, .05), tete=(.03, .07, -.03), bouche='o', pupille=.85, sourcils=(.055, .035), main_d=(.42, -.3, .81), dir_d=(.35, -.3, .9), pose_d='plat', main_g=(-.42, -.3, .76), dir_g=(-.35, -.3, .9), pose_g='plat'))]
# D : « Et c'est l'IA qui a tout codé » : pouce vers le tableau, puis épaules levées, gêné
mo = dict(main_d=(.5, -.02, .98), dir_d=(.75, .45, .55), pose_d='montre'); ha = dict(main_d=(.52, -.3, .72), dir_d=(.75, -.4, .25), pose_d='plat', main_g=(-.52, -.3, .72), dir_g=(-.75, -.4, .25), pose_g='plat')
D = [(0, P(regard=(.0, .05), tete=(0, 0, -.05), bouche='e', sourcils=(.0, .02))),
     (4, P(regard=(.8, .5), tete=(-.08, 0, .5), bouche='a', sourcils=(.03, 0), **mo)),
     (9, P(regard=(.85, .5), tete=(-.08, .03, .46), bouche='e', sourcils=(.03, 0), **mo)),
     (11, P(regard=(.3, .1), tete=(0, 0, .15), ouv=.1, bouche='o', **mo)),
     (14, P(regard=(.0, .1), tete=(.04, .13, -.05), bouche='e', sourcils=(.05, .05), tete_pos=(0, 0, -.045), **ha)),
     (21, P(regard=(.0, .1), tete=(.04, .15, -.05), bouche='ferme', coin=-.01, sourcils=(.05, .05), tete_pos=(0, 0, -.04), **ha))]
LEO = [(0, dict(tete=(0., 0., .35))), (5, dict(tete=(-.1, 0., -.1))), (12, dict(tete=(-.1, 0., -.12))), (17, dict(tete=(.0, .08, -.75)))]
INES = [(0, dict(tete=(0., 0., -.35))), (6, dict(tete=(-.1, 0., .05))), (13, dict(tete=(-.1, 0., .05))), (18, dict(tete=(.0, -.08, .72)))]
VIB = [(0, 0, 0), (.006, .003, .035), (-.005, -.002, -.03)]
PL = {'A': ('bureau', 3), 'B': ('prof', 15), 'C': ('telephone', 3), 'D': ('large', 21)}
if __name__ == '__main__':
    a = sys.argv; k = a[1]; l = int(a[2]) if len(a) > 2 else 1080; ech = int(a[3]) if len(a) > 3 else 32; part, parts = (int(a[4]), int(a[5])) if len(a) > 5 else (0, 1)
    seul = os.environ.get('IMAGE'); d = os.environ.get('SORTIE', 'public/plans/sos-01'); os.makedirs(d, exist_ok=True); plan, n = PL[k]
    for i in ([int(x) for x in seul.split(',')] if seul else range(n)):
        f = os.path.abspath(f'{d}/{k}{i:02d}'); 
        if i % parts != part or os.path.exists(f+'.webp'): continue
        if k in 'AC': construire(plan, 'panne', tel=VIB[i])
        elif k == 'B': construire(plan, 'panne', melange(B, i))
        else:
            q = melange(D, i); construire(plan, 'panne', q, leo=melange(LEO, i), ines=melange(INES, i))
        calcul(f+'.png', 'panne', l, ech); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f+'.png', '-quality', '93', f+'.webp'], check=True); os.remove(f+'.png'); print('IMAGE', f, flush=True)
