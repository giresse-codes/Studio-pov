"""Série 1, partie 1, avec de vrais humains : première image, révélation, maman dans la porte, et les 5 premières secondes.
Usage : python src/s1_1h.py <plan> <sortie.png> <l> <h> <éch>   |   python src/s1_1h.py anim <a|b|c> <dossier> <l> <h> <éch> [part parts]"""
from s1_personnages import *
from s1_1 import interp
def cle_en_main(h, c='R', ech=.29, rot=(0, 0, .3), lueur=.22):
    """La clé pend vraiment entre le pouce et l'index."""
    a = h.entre_doigts(c)+Vector((0, 0, .004)); return cle(a, rot, ech, lueur=lueur), a
def contre_jour(p=2600):
    lampe((1.0, 3.55, 2.95), (.35, -.4, .1), p, '#ff9d45', .08, 'SPOT', 80, reflet=False); lampe((.8, 2.75, 3.1), (.8, 3.7, 1.2), 110, '#ffa850', .8)
# ---------- la clé dans les pupilles
def reflets(h, tourne=0., ech=1.42, force=.8):
    for o in [o for o in bpy.data.objects if o.name.startswith('refl')]: bpy.data.objects.remove(o)
    m = bpy.data.materials.get('reflet_cle') or matiere('reflet_cle', '#0040ff', .1, 0, emission=force); R = Matrix((H.euler(z=h.rot)@h.G[H.IO['head']]).tolist())
    for e in h.yeux:
        k = vide('refl', e.location); k.rotation_euler = R.to_euler(); k.scale = e.scale; ct, st = math.cos(tourne), math.sin(tourne)
        def sur(x, z): x, z = x*ech*(.55+.45*ct)+z*st*.25, z*ech-.045; return (x, -math.sqrt(max(1e-6, 1.012**2-x*x-z*z)), z)
        def pl(G, nx, ny):
            o = maillage('refl_', [sur(*q) for q in G], [[i*ny+j, (i+1)*ny+j, (i+1)*ny+j+1, i*ny+j+1] for i in range(nx-1) for j in range(ny-1)], m, k); o.visible_shadow = o.visible_diffuse = False
        pl([(r*math.cos(a)*(1+.12*math.cos(4*a+math.pi)), .13+r*math.sin(a)*(1+.12*math.cos(4*a+math.pi))) for a in np.linspace(0, 2*math.pi, 40) for r in (.05, .105, .16)], 40, 3)
        pl([q for z in np.linspace(-.01, -.37, 38) for q in ((-.03, z), (0, z), (.036-.02*(math.sin(z*70) > .2 and z < -.10), z))], 38, 3)
# ---------- les plans
def choc(expr='choc', **k):
    """Première image : ton visage en très gros plan, la clé bleue dans les yeux."""
    chambre(couloir=False, tapis=False); h = TOI((0, -.6, 0), 0); h.expression('peur', force=.75, eye_left_opened_up=.85, eye_right_opened_up=.85, mouth_open=.24); h.tourner('tete', x=.03, y=.05, z=.05); h.regard(0, .0)
    h.bras('D', (-.27, -.03, .86), (0, -.1, -1), (.9, .3, 0), 'souple', (-.3, .6, -.3)); h.bras('G', (.27, -.03, .86), (0, -.1, -1), (-.9, .3, 0), 'souple', (.3, .6, -.3)); habiller_toi(h); reflets(h)
    y = (h.yeux[0].location+h.yeux[1].location)/2; c = Vector((0, -.6, y.z))
    lampe((-1.3, -2.3, 2.3), c, 46, '#7fa9ff', .8); lampe((1.25, -1.5, 1.45), c, 40, '#ff9c4a', .45); lampe((.1, -1.35, 1.2), c-Vector((0, 0, .05)), 1.1, '#2f7dff', .2, reflet=False); lampe((.8, .4, 2.3), c, 60, '#ffab66', .35, reflet=False); lampe((-.9, .3, 2.2), c, 26, '#7fa9ff', .4, reflet=False)
    g = random.Random(3); [boule((g.uniform(-.6, .6), g.uniform(1, 1.7), g.uniform(1.2, 2.2)), g.uniform(.012, .022), matiere('bokeh%d' % i, g.choice(('#ff9b45', '#5f8dff', '#5f8dff', '#ffcf8a')), .5, 0, emission=g.uniform(2, 7))) for i in range(12)]
    camera((.02, y.y-1.75, y.z-.02), (y.x+.002, y.y, y.z-.043), 205, net=(y.x, y.y-.012, y.z), ouverture=9); choc.h, choc.y = h, y; return .45
def revelation(glisse=1., mains=1., sim=True):
    """« Une clé bleue » : par tes yeux. Tes mains écartent les pulls ; elle est là, seul objet éclairé. Carton à taille réelle."""
    chambre(couloir=False, tapis=False); av = set(bpy.data.objects); S = .47; e = .07*mains
    carton((0, .05, 0), 0, (1.12, 1.2, .46), pulls=False); pull_plie((0, -.02, .06), '#3a3f4d', (.95, 1.05, .13), .03, 41); pull_plie((-.36, .36, .19), '#5d6b52', (.6, .42, .12), .1, 44); pull_plie((.34, .4, .19), '#a5653a', (.6, .4, .12), -.12, 45)
    pull_plie((-.385-e, -.02, .19), '#7c2f35', (.46, .8, .15), .07, 42); pull_plie((.385+e, .0, .19), '#c9b48c', (.46, .8, .15), -.09, 43); pull_plie((-.43-e, .06, .33), '#49666e', (.42, .6, .1), .13, 46)
    pa = argile('papier', '#d8c9a4', .8, 0, 0); boite((.0, .05, .222), (.25, .33, .005), pa, None, .002, (.015, .03, .22)); boite((.05, .13, .232), (.2, .16, .004), pa, None, .0015, (.05, -.16, .36))
    r = vide('boite_reelle', (0, 0, .0)); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o not in av and o.parent is None and o is not r]: o.parent = r
    r.scale = (S,)*3
    k = cle((-.018, .105, (.245+.1*(1-glisse))*S+.014), (-1.5+.25*(1-glisse), .05, .2), .36, lueur=.3); Y, Z = -.70, -.70
    h = TOI((0, Y, Z), math.pi); w = lambda x, y, z: (-x, -(y-Y), z-Z); d = max(.033*mains, -.052); h.tourner('buste', x=.16)
    h.bras('D', w(.150+d, -.165, .238), (.34, -1, -.2), (.2, .1, -1), ((.22, .30, .2), (.2, .32, .22), (.26, .36, .24), (.34, .4, .26)), (-.9, .3, .1)); h.bras('G', w(-.150-d, -.150, .262), (-.34, -1, -.2), (-.2, .1, -1), ((.16, .28, .2), (.2, .32, .22), (.24, .36, .24), (.3, .4, .26)), (.9, .3, .1)); h.expression('neutre'); habiller_toi(h, sim=sim)
    for o in h.objets:
        if o.name.startswith(('cheveux', 'cils', 'sourcils')): o.hide_render = True
    lampe((.06, .05, 1.25), (-.005, .03, .1), 15, '#dfe8ff', .018, 'SPOT', 13); lampe((-.65, -.3, .95), (0, -.05, .14), 8, '#6f9bff', .3); lampe((.6, .35, .55), (0, -.06, .18), 7.5, '#ff9c4a', .15)
    poussiere((0, 0, .38), (.2, .25, .4), 24, .0006); camera((0, -.36, .94), (0, -.002, .115), 50, net=(0, .05, .13), ouverture=6); revelation.h, revelation.k = h, k; return .5
def main_cle():
    """« Et ce soir, tu découvres que… » : tu lèves la clé devant toi, la porte éclairée derrière."""
    chambre(); fenetre_pluie(2300, cible=(-.55, 2, 2.7), k=.42); h = TOI((-.10, -.6, 0), .16); h.appui('G', .9); h.expression('peur', force=.55); h.tourner('buste', z=-.06, x=.04).tourner('tete', x=.12, z=-.10); h.regard(-.10, -.22)
    h.bras('D', (-.185, -.36, 1.40), (.35, -.80, .10), (.55, .1, -.75), 'pince', (-.7, .35, -.6)); h.bras('G', (.27, -.02, .87), (0, -.12, -1), (-.9, .35, 0), 'souple', (.3, .6, -.3)); habiller_toi(h); k, a = cle_en_main(h, rot=(0, 0, .1), lueur=.3)
    lampe(a+Vector((.02, -.22, -.12)), a+Vector((.05, .2, .15)), .9, '#3a86ff', .06, 'POINT', reflet=False); contre_jour(2100)
    lampe((-1.9, -2.7, 2.3), (-.1, -.6, 1.4), 120, '#86adff', .9); lampe((.35, -2.0, 1.0), a, 2.6, '#cfe0ff', .3); lampe((1.5, -1.9, 1.75), (-.05, -.6, 1.45), 48, '#ffab66', .55); lampe((.9, .5, 2.4), (-.1, -.6, 1.6), 52, '#ff9c4a', .35, reflet=False)
    poussiere((.35, .6, 1.7), (.6, 1.2, 1.2), 26, .0013); camera((.10, -4.0, 1.46), (-.075, -.6, 1.405), 118, net=(-.12, -.76, 1.58), ouverture=5.5); main_cle.h, main_cle.k, main_cle.a = h, k, a; return .5
def fin(toi=True):
    """« Elle est dans l'encadrement de la porte. » Toi au premier plan qui te retournes, la clé dans la main ; maman à contre-jour."""
    chambre(); carton((-.95, .55, 0), .16); fenetre_pluie(2300, cible=(-.45, 2, 2.6), k=.42)
    if toi:
        h = TOI((-.17, -.42, 0), .80); h.appui('G', .8, avance=.10); h.expression('peur', force=.95, eye_left_opened_up=.55, eye_right_opened_up=.55, mouth_open=.20); h.tourner('buste', z=.10, x=.02).tourner('tete', x=.0, z=.26); h.regard(.44, .02)
        h.bras('D', (-.20, -.33, 1.16), (.28, -.85, .05), (.55, .1, -.75), 'pince', (-.7, .4, -.6)); h.bras('G', (.27, -.04, .88), (.05, -.2, -1), (-.9, .35, 0), 'crispee', (.3, .6, -.3)); habiller_toi(h); k, a = cle_en_main(h, rot=(0, 0, .2), lueur=.28)
        lampe(a+Vector((.03, -.22, -.12)), a+Vector((0, 0, -.05)), .9, '#3a86ff', .05, 'POINT', reflet=False)
        lampe(a+Vector((-.25, -.55, .05)), a-Vector((0, 0, .08)), .9, '#cfe0ff', .12, reflet=True)
        fin.h, fin.k = h, k
    m = MAMAN((.80, 1.86, 0), -.16); m.appui('G', .75, avance=.05); m.expression('froid', force=1., mouth_depression=.45); m.tourner('tete', x=.07, z=-.10); m.regard(-.10, -.10)
    m.bras('D', (-.085, -.235, .875), (.80, -.12, -.55), (.25, .95, .1), ((.35, .45, .3),)*4, (-.75, .5, -.4)); m.bras('G', (.075, -.262, .905), (-.80, -.10, -.55), (-.25, .95, .1), ((.45, .55, .35),)*4, (.75, .5, -.4)); habiller_maman(m)
    contre_jour(3600); lampe((1.45, 2.75, 2.2), (.8, 1.9, 1.5), 34, '#ffb066', .25, reflet=False); lampe((-.35, .35, 1.9), (.8, 1.86, 1.45), 48, '#ffcf9e', .4, reflet=False)
    lampe((-1.9, -3.0, 2.3), (-.15, -.4, 1.3), 52, '#86adff', .9); lampe((1.1, -1.9, 1.9), (-.15, -.4, 1.55), 30, '#ffab66', .5, reflet=False); lampe((.62, -.75, 1.78), (-.12, -.42, 1.6), 15, '#ffab62', .22, reflet=False)
    poussiere((.45, .9, 1.8), (.6, 1.2, 1.2), 30, .0014); camera((.24, -3.75, 1.44), (.25, 0, 1.20), 56, net=(-.05, -.35, 1.55), ouverture=5); fin.m = m; return .5
# ---------- 5 secondes animées, 12 poses par seconde. Le regard part avant la tête ; paupières, sourcils et bouche bougent ensemble.
def anim_a():
    ex = choc(); h, y = choc.h, choc.y
    def pose(i):
        x, z, tz, o, b = interp({0: (0, .0, .05, .85, .24), 9: (0, .0, .05, .8, .22), 14: (0, 0, .045, .95, .28), 16: (-.09, -.01, .045, .95, .26), 20: (.08, -.01, .035, .95, .22), 23: (0, 0, .02, .9, .2), 27: (0, 0, .015, .9, .22)}, i); cl = {10: .55, 11: 1., 12: .5}.get(i, 0.); s = .75+.25*min(1, i/18)+(.05 if i % 4 < 2 else 0)
        if cl: o *= 1-cl
        h.expression('peur', force=s, eye_left_opened_up=o, eye_right_opened_up=o, mouth_open=b, clignement=cl); h.tourner('tete', x=.03+.03*min(1, i/27), y=.05-.02*i/27, z=tz).regard(x, z); h.rejouer()
        if cl < .9: reflets(h, .75*math.sin(i*.42)*math.exp(-i*.02))
        else: [bpy.data.objects.remove(q) for q in list(bpy.data.objects) if q.name.startswith('refl')]
    return ex, pose, 28
def anim_b():
    ex = main_cle(); h, k = main_cle.h, main_cle.k
    def pose(i):
        k.rotation_euler = (.05*math.sin(i*.5), .40*math.cos(i*.52)*math.exp(-i*.055), .1+.6*math.sin(i*.33)*math.exp(-i*.04)); x, z = interp({0: (-.10, -.22), 6: (-.05, -.23), 12: (-.13, -.22), 15: (-.10, -.22), 18: (.10, .02), 27: (.10, .02)}, i); tx, tz = interp({0: (.13, -.11), 17: (.12, -.10), 22: (.0, .0), 27: (-.01, .01)}, i)
        cl = {7: .5, 8: 1., 9: .4, 17: .75, 18: .45}.get(i, 0.); f, o, b = interp({0: (.5, .15, .03), 17: (.55, .15, .04), 21: (.95, .75, .16), 27: (.9, .7, .22)}, i); h.expression('peur', force=f, eye_left_opened_up=o*(1-cl), eye_right_opened_up=o*(1-cl), mouth_open=b, clignement=cl); h.tourner('tete', x=tx, z=tz).regard(x, z); h.rejouer()
    return ex, pose, 27
def anim_c():
    ex = choc(); h, y = choc.h, choc.y; c = bpy.context.scene.camera; c.data.lens = 238; c0 = Vector((0, -.6, y.z)); L = [lampe((-2.0, -1.9, 2.6), c0, 0, '#cfdcff', .4), lampe((.4, .7, 2.6), c0, 0, '#dfe8ff', .4, reflet=False)]
    def pose(i):
        f = {1: 1., 2: .3, 3: .85, 4: .45, 5: .2, 6: .08}.get(i, 0); L[0].data.energy = 300*f; L[1].data.energy = 260*f; o, s, b, tx = interp({0: (.4, .8, .14, .07), 1: (1.1, 1.1, .3, .02), 4: (1.0, 1.1, .28, .03), 12: (.95, 1.05, .24, .035)}, i)
        h.expression('peur', force=s, eye_left_opened_up=o, eye_right_opened_up=o, mouth_open=b); h.tourner('tete', x=tx, y=.03, z=.02).regard(0, 0); h.rejouer(); reflets(h, .35*math.sin(i*.6+1))
    return ex, pose, 13
def animer(nom, dossier, l, h_, e, part=0, parts=1, lot=12):
    """Poses manquantes d'un plan ; s'arrête après `lot` poses pour garder la mémoire propre (relancer pour la suite)."""
    os.makedirs(dossier, exist_ok=True); n = {'a': 28, 'b': 27, 'c': 13}[nom]; I = [i for i in range(n) if i % parts == part and not os.path.exists(f'{dossier}/{nom}_{i:03d}.png')][:lot]
    if not I: print('FINI', nom, part, flush=True); return
    ex, pose, _ = globals()['anim_'+nom]()
    for i in I: t = time.time(); pose(i); s = f'{dossier}/{nom}_{i:03d}.png'; rendre(s+'.tmp.png', l, h_, e, exposition=ex, rebonds=4); os.replace(s+'.tmp.png', s); print('rendu', nom, i, round(time.time()-t, 1), flush=True)
if __name__ == '__main__':
    if sys.argv[1] == 'anim': _, _, nom, d, l, h, e, *q = sys.argv; vider(); animer(nom, d, int(l), int(h), int(e), *map(int, q)); sys.exit()
    n, s, l, h, e = sys.argv[1:6]; vider(); t = time.time(); ex = globals()[n](); print('construit', round(time.time()-t, 1)); t = time.time(); rendre(s, int(l), int(h), int(e), exposition=ex, rebonds=4); print('fini', round(time.time()-t, 1))
