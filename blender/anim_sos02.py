"""sos#2 : seule série nouvelle, Inès qui pose sa question (le reste vient de public/plans/sos-01). Reprenable, 12 poses par seconde.
python3 blender/anim_sos02.py I [largeur=864] [ech=14]    IMAGE=0,4 : seulement ces poses. SORTIE=dossier"""
import sys, os; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim_sos01 as A; from anim_sos01 import *
A.MOTS = json.load(open('videos/sos-02/mots.json'))
cu = {**H._2('eyebrows-%s-up', .45), **H._2('eye-%s-opened-up', .30), 'mouth-corner-puller': .15}; ma = {**H._2('eyebrows-%s-extern-up', .5), **H._2('eyebrows-%s-up', .30), **H._2('eye-%s-opened-up', .30), 'mouth-corner-puller': .35}
def i_(x, r, t, d='pose_ines_D', cl=0.): return dict(expr=x, regard=r, tete=t, droite=d, clignement=cl)
# elle réfléchit (yeux en l'air), regarde le prof, ouvre la main sur « couleur », attend la réponse sourcils levés
SER2 = {'I': ('ines', 'repare', 40.05, 39, 'ines', {'ines': [(0, i_(cu, (.25, .22), (-.06, .04, .12))), (4, i_(cu, (.22, .22), (-.08, .05, .14))), (7, i_(cu, (.0, .02), (-.02, .02, .04), cl=.9)), (10, i_(cu, (-.05, .02), (.02, -.03, -.10))),
     (14, i_(cu, (-.05, .02), (.05, -.05, -.12))), (17, i_(ma, (-.05, .02), (.02, -.07, -.10), 'demande_D')), (23, i_(ma, (-.05, .02), (.07, -.09, -.08), 'demande_D')), (25, i_(ma, (-.05, .02), (.04, -.10, -.08), 'demande_D', .9)), (28, i_({**ma, **H._2('eyebrows-%s-up', .65)}, (-.05, .03), (-.02, -.13, -.09), 'demande_D')), (38, i_({**ma, **H._2('eyebrows-%s-up', .65)}, (-.05, .03), (.0, -.15, -.10), 'demande_D'))]})}
if __name__ == '__main__':
    a = sys.argv; k = a[1]; l = int(a[2]) if len(a) > 2 else 864; ech = int(a[3]) if len(a) > 3 else 14; d = os.environ.get('SORTIE', 'public/plans/sos-02'); os.makedirs(d, exist_ok=True)
    plan, amb, t0_, n, voix, C = SER2[k]; L = [int(x) for x in os.environ['IMAGE'].split(',')] if os.environ.get('IMAGE') else range(n); L = [i for i in L if not os.path.exists(f'{d}/{k}{i:02d}.webp')]
    if L: construire(plan, amb, gens=False); table(1., -.98); tabourets(); cahiers(); ac = {q: Acteur(Q.INES, True, False) for q in C}
    for i in L:
        t0 = time.time(); f = os.path.abspath(f'{d}/{k}{i:02d}')
        for q, c in C.items(): e = entre(c, i); ac[q].pose(parle(e, t0_+i/12) if voix == q else e)
        t1 = time.time(); calcul(f+'.png', amb, l, ech); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f+'.png', '-quality', '93', f+'.webp'], check=True); os.remove(f+'.png'); print('IMAGE', k, i, 'pose', round(t1-t0), 's, calcul', round(time.time()-t1), 's', flush=True)
