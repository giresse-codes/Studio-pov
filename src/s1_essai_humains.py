"""Essai : les vrais adultes dans la chambre de « La clé bleue ». Usage : python src/s1_essai_humains.py <plan> <sortie> <l> <h> <éch>"""
from s1_chambre import *
import humains as H
def TOI(pos, rot): return H.Humain(pos, rot, sexe=1, age=21, taille=1.79, ethnie={'african': .72, 'caucasian': .28}, muscle=.46, poids=.36, visage={'cheek/cheek-bones-incr': .5, 'chin/chin-width-incr': .2, 'head/head-oval': .35, 'chin/chin-prominent-incr': .25})
def habiller_toi(h, **k): return h.construire(dict(j=H.pantalon(), p=H.pull('#b9781d', '#c98b2e'), c=H.chaussures()), peau=('#70442d', '#6b2f2a'), cheveux=dict(coul='#060403', style='boucles', long=.05), barbe=dict(ombre=.3), **k)
def MAMAN(pos, rot): return H.Humain(pos, rot, sexe=0, age=57, taille=1.67, ethnie={'african': .68, 'caucasian': .32}, muscle=.42, poids=.58, visage={'cheek/cheek-bones-incr': .6, 'head/head-oval': .35, 'chin/chin-jaw-drop-decr': .2})
def habiller_maman(h, **k): return h.construire(dict(j=H.jupe('#4a0f1d', '#64182a', .24), p=H.pull('#5a1424', '#6f1c30', ample=.02), c=H.chaussures('#3a2620', '#1f1613', .06)), peau=('#6a402c', '#6a3230'), iris=('#24120a', '#573017'), cheveux=dict(sourcils='#2c2725', coul='#8a8580', melange='#3a3634', style='chignon', n=11000, haut=.95, chignon=.036), graine=5, **k)
def poser_cle(h, cote='R', ech=.30, rot=(0, 0, 0), lueur=.2):
    a = (h.point(f'finger1-3.{cote}', True)+h.point(f'finger2-3.{cote}', True))/2; return cle(a+Vector((0, 0, .012)), rot, ech, lueur=lueur), a
def lumieres_nuit():
    lampe((1.0, 3.55, 2.95), (.35, -.4, .2), 1700, '#ff9d45', .12, 'SPOT', 80, reflet=False); lampe((.8, 2.75, 3.1), (.8, 3.7, 1.2), 90, '#ffa850', .8)
def face_a_face():
    """« Elle est là. » Toi au premier plan, la clé au bout des doigts ; maman dans la porte."""
    chambre(); fenetre_pluie(1500, cible=(-.55, 2, 2.7), k=.42)
    h = TOI((-.36, -.35, 0), .16).expression('peur', force=.8); h.tourner('buste', z=.22).tourner('tete', x=.02, z=.50); h.regard(.30, .0)
    h.bras('D', (-.16, -.32, 1.14), (.5, -.75, .25), (.45, .2, -.85), 'tient', (-.5, .5, -.6)); h.bras('G', (.33, -.02, .86), (0, -.12, -1), (-1, 0, 0), 'crispee', (.3, .6, -.3)); habiller_toi(h)
    k, a = poser_cle(h, rot=(0, 0, .5)); lampe(a+Vector((0, -.25, -.12)), a+Vector((0, 0, -.05)), .8, '#3a86ff', .06, 'POINT', reflet=False)
    m = MAMAN((.82, 1.95, 0), -.12).expression('froid'); m.tourner('tete', x=.05, z=-.22); m.regard(-.12, -.05); m.bras('D', (-.25, -.06, .82), (0, -.08, -1), (1, 0, 0), 'repos'); m.bras('G', (.36, -.02, 1.16), (.75, .1, .6), (0, .9, -.1), 'ouverte', (.4, .6, -.5)); habiller_maman(m)
    lumieres_nuit(); lampe((-2.0, -2.9, 2.5), (-.2, -.4, 1.3), 85, '#86adff', 1.); lampe((1.5, -1.9, 1.8), (-.2, -.3, 1.4), 40, '#ffb478', .6); lampe((.75, .7, 2.3), (.8, 1.9, 1.55), 55, '#ffd2a6', .5, reflet=False)
    camera((.14, -5.6, 1.45), (.14, 0, 1.17), 66, net=(-.3, -.45, 1.5), ouverture=2.2); return .5
def portrait():
    """« Tu serres la clé. » Portrait serré."""
    chambre(); h = TOI((-.1, -.6, 0), .10).expression('peur', force=.7); h.tourner('tete', x=.12, z=-.08); h.regard(-.16, -.26)
    h.bras('D', (-.15, -.36, 1.40), (.45, -.45, .75), (.5, .5, -.6), 'tient', (-.55, .35, -.7)); h.bras('G', (.30, -.02, .86), (0, -.1, -1), (-1, 0, 0), 'repos', (.3, .6, -.3)); habiller_toi(h)
    k, a = poser_cle(h, rot=(0, 0, .35), lueur=.25); lampe(a+Vector((.02, -.22, -.10)), a+Vector((0, .1, .1)), .9, '#3a86ff', .05, 'POINT', reflet=False)
    lumieres_nuit(); lampe((-1.7, -2.4, 2.2), (-.1, -.6, 1.55), 55, '#86adff', .9); lampe((1.2, -1.9, 1.7), (-.1, -.6, 1.55), 34, '#ffb478', .5); lampe((.9, .3, 2.3), (-.1, -.6, 1.6), 40, '#ff9c4a', .35, reflet=False)
    portrait.h, portrait.k = h, k
    camera((.02, -3.0, 1.55), (-.075, -.6, 1.545), 118, net=(-.1, -.72, 1.6), ouverture=2.0); return .45
def maman():
    """« Repose ça. » Maman, plan poitrine."""
    chambre(); m = MAMAN((.82, 1.6, 0), -.10).expression('froid', eyebrows_left_down=.7, eyebrows_right_down=.7, mouth_depression=.45); m.tourner('tete', x=.06, z=-.05); m.regard(-.12, -.12); m.bras('D', (-.25, -.06, .82), (0, -.08, -1), (1, 0, 0)); m.bras('G', (.25, -.06, .82), (0, -.08, -1), (-1, 0, 0)); habiller_maman(m)
    lumieres_nuit(); lampe((-.5, -.9, 2.0), (.8, 1.6, 1.5), 95, '#c3d3ff', .6); lampe((1.9, -.1, 1.7), (.8, 1.6, 1.5), 42, '#ffb478', .5)
    camera((.66, -1.1, 1.52), (.82, 1.6, 1.44), 92, net=(.82, 1.48, 1.5), ouverture=2.4); return .5
def pose_anim(i):
    """Extrait animé (12 poses par seconde). Rend (tête x, z, regard x, z, clignement, dosage des expressions, balancement de la clé)."""
    f = lambda c: float(np.interp(i, sorted(c), [c[k] for k in sorted(c)]))
    lis = lambda c: (lambda k: (lambda a, b: c[a]+(c[b]-c[a])*(lambda x: x*x*(3-2*x))((i-a)/max(1, b-a)))(max([q for q in k if q <= i]), min([q for q in k if q >= i])))(sorted(c))
    tx = lis({0: .14, 14: .15, 20: .06, 30: .02, 37: .0, 54: .02}); tz = lis({0: -.08, 26: -.07, 30: -.02, 37: .58, 54: .62}); rx = lis({0: -.16, 24: -.16, 28: .34, 33: .42, 38: .20, 54: .18}); rz = lis({0: -.26, 24: -.24, 28: -.04, 54: 0.})
    cl = {9: .5, 10: 1., 11: .45, 27: .7, 28: .5, 45: .6, 46: 1., 47: .4}.get(i, 0.); peur = lis({0: .45, 18: .55, 24: .6, 31: 1., 54: .9}); o = lis({0: .02, 30: .05, 36: .22, 54: .14}); kb = .26*math.sin(i*.52)*math.exp(-i*.035)+(.16*math.sin((i-33)*.6)*math.exp(-(i-33)*.07) if i > 33 else 0)
    return [round(q, 3) for q in (tx, tz, rx, rz, cl, peur, o, kb)]
def animer(dos, l, h_, ech, a=0, b=54):
    portrait(); h, k = portrait.h, portrait.k; base = k.rotation_euler.copy(); pret = False
    for i in range(a, b):
        f = f'{dos}/{i:03d}.png'
        if os.path.exists(f): continue
        tx, tz, rx, rz, cl, pe, o, kb = pose_anim(i); h.expression('peur', force=pe, clignement=cl, mouth_open=o); h.tourner('tete', x=tx, z=tz).regard(rx, rz); h.rejouer(); k.rotation_euler = (base[0], base[1]+kb, base[2]+kb*.6); rendre(f, l, h_, ech, exposition=.45)
        [bpy.data.worlds.remove(w) for w in list(bpy.data.worlds) if not w.users]; print('pose', i, flush=True)
if __name__ == '__main__':
    a = sys.argv; vider(); t = time.time()
    if a[1] == 'anim': animer(a[2], int(a[3]), int(a[4]), int(a[5]), *map(int, a[6:8])); sys.exit()
    ex = globals()[a[1]](); print('construit', time.time()-t); rendre(a[2], int(a[3]), int(a[4]), int(a[5]), exposition=ex); print('fini', time.time()-t)
