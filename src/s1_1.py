"""Série 1, partie 1 : les plans. Usage : python src/s1_1.py <plan> <sortie.png> <largeur> <hauteur> <échantillons>"""
from s1_chambre import *

def fin():
    """« Repose ça. » Maman dans la porte, à contre-jour ; son ombre arrive jusqu'à toi."""
    chambre(); carton((-.93, -1.05, 0), .16); fenetre_pluie(2500, cible=(-.55, 2, 2.7), k=.42)
    p = Perso((-.2, -.5, 0), .1, **TOI); p.bouche('o'); p.t.rotation_euler = (.02, -.05, .5); p.regard(.42, .02); p.paupieres(.98, .8, .12); p.sourcils(.03, .75)
    p.bras(d=((.32, -.4, .84), (-.35, -.35, .85), (-.75, .1, -.3), 'crochet'), g=((-.36, -.2, .55), (.2, -.35, -.9), (.7, .5, 0), 'griffe'))
    q = p.prise[1]; bpy.context.view_layer.update(); a = p.r.matrix_world@((q[1]+q[2])/2); kk = cle(a+Vector((0, -.005, .012)), (0, .1, .25), 1.15, lueur=.22); lampe(a+Vector((-.02, -.12, -.2)), a+Vector((-.1, .3, -.2)), 1.1, '#2f7dff', .12, 'POINT', reflet=False)
    m = Perso((.8, 2.0, 0), -.1, **MAMAN); m.t.rotation_euler = (.1, 0, -.12); m.regard(-.3, -.24); m.paupieres(.40, .5, -.02); m.sourcils(-.01, -.10, .008); m.bouche('pince')
    m.bras(d=((.27, -.1, .47), (-.1, -.15, -1), (-1, 0, 0), 'repos'), g=((-.27, -.1, .47), (.1, -.15, -1), (1, 0, 0), 'repos'), coude=((.25, .5, -.2), (-.25, .5, -.2)))
    lampe((1.0, 3.55, 2.95), (.35, -.4, .0), 5200, '#ff9d45', .07, 'SPOT', 80, reflet=False); lampe((.8, 2.75, 3.1), (.8, 3.7, 1.2), 130, '#ffa850', .8)
    lampe((-2.3, -3.2, 2.5), (-.2, -.4, 1.1), 165, '#86adff', 1.1); lampe((1.9, -1.2, 1.7), (0, -.5, 1.2), 30, '#ffab66', .6)
    lampe((.1, .5, 2.4), (.8, 1.9, 1.4), 1.5, '#ffc08a', .5, reflet=False); lampe((.9, .7, 2.5), (-.2, -.5, 1.5), 20, '#ff9c4a', .35, reflet=False)
    lampe((.2, -1.9, .5), (.12, -.9, .75), 5, '#cfe0ff', .3)
    lampe((1.45, 2.75, 2.2), (.8, 2.0, 1.4), 40, '#ffb066', .25, reflet=False); poussiere((.42, .9, 1.9), (.5, 1.2, 1.2), 26, .0016)
    camera((.18, -6.0, 1.24), (.18, 0, .98), 56, net=(-.1, -.9, 1), ouverture=1.8); fin.p, fin.m, fin.k = p, m, kk; return .55

def reflet_cle(p, ech=.2, dx=0, dz=0, force=.62):
    """La clé bleue se reflète dans tes deux yeux : silhouette lumineuse posée sur la cornée."""
    m = matiere('reflet', '#0040ff', .1, 0, emission=force); L = []
    for o in p.yeux:
        c = Vector(o.location); k = vide('refl', (0, 0, 0), p.t); k.location = c
        P = []
        for a in np.linspace(0, 2*math.pi, 28): P.append((.16*math.cos(a)*(1+.1*math.cos(4*a)), .42+.16*math.sin(a)))
        def sur(x, z):   # projette sur la sphère de l'œil
            x, z = x*ech+dx, z*ech+dz; return (x, -math.sqrt(max(1e-6, (R_OEIL+.0012)**2-x*x-z*z)), z)
        def plaque(G, nx, ny): return maillage('r', [sur(*q) for q in G], [[i*ny+j, (i+1)*ny+j, (i+1)*ny+j+1, i*ny+j+1] for i in range(nx-1) for j in range(ny-1)], m, k)
        G = []                                              # tête de la clé percée d'un trou
        for a in np.linspace(0, 2*math.pi, 40):
            for r in (.055, .11, .17): G.append((r*math.cos(a)*(1+.12*math.cos(4*a+math.pi))*(.9 if r < .06 else 1.05), .2+r*math.sin(a)*(1+.12*math.cos(4*a+math.pi))))
        L.append(plaque(G, 40, 3)); G = []
        for z in np.linspace(.05, -.32, 38): G += [(-.03, z), (0, z), (.034-.02*(math.sin(z*70) > .2 and z < -.04), z)]
        L.append(plaque(G, 38, 3))
    for e in L: e.visible_shadow = False; e.visible_diffuse = False
    p.reflets = [e.parent for e in L[::2]]; return L

def choc(eclair=0.):
    """Première image : tes yeux en très gros plan, la clé bleue dedans, un éclair."""
    chambre(couloir=False, tapis=False); p = Perso((0, -.6, 0), 0, pas=.0048, pupille=.47, **TOI); p.t.rotation_euler = (.05, .05, .06)
    p.bouche('o'); p.regard(0, -.12); p.paupieres(1.02, .82, .12); p.sourcils(.035, .8); p.bras()
    reflet_cle(p, .165, 0, -.022)
    lampe((-1.5, -2.6, 2.3), (0, -.7, 1.4), 60, '#7fa9ff', .9); lampe((1.5, -1.2, 1.2), (0, -.8, 1.35), 45, '#ff9c4a', .5); lampe((.15, -1.9, .85), (0, -.85, 1.35), 5, '#2f7dff', .3, reflet=False)
    lampe((.9, .5, 2.2), (0, -.6, 1.5), 50, '#ffab66', .4, reflet=False)
    g = random.Random(3)
    for i in range(16): boule((g.uniform(-1.2, 1.2), g.uniform(1, 1.7), g.uniform(.7, 2.4)), g.uniform(.02, .035), matiere('bokeh%d' % i, g.choice(('#ff9b45', '#5f8dff', '#5f8dff', '#ffcf8a')), .5, 0, emission=g.uniform(2, 7)))
    if eclair: lampe((-2.4, -1.8, 2.6), (0, -.7, 1.45), 420*eclair, '#cfdcff', .5)
    camera((.012, -3.6, 1.325), (.012, -.8, 1.235), 99, net=(-.1, -.95, 1.4), ouverture=2.6); choc.p = p; return .35

def revelation(glisse=1., mains=1.):
    """« Une clé bleue » : vue par tes yeux. Tes mains écartent les pulls, elle est là, seul objet éclairé."""
    chambre(couloir=False, tapis=False); carton((0, .05, 0), 0, (1.12, 1.2, .46), pulls=False)
    pull_plie((0, -.02, .06), '#3a3f4d', (.95, 1.05, .13), .03, 41); pull_plie((-.36, .36, .19), '#5d6b52', (.6, .42, .12), .1, 44); pull_plie((.34, .4, .19), '#a5653a', (.6, .4, .12), -.12, 45)
    e = .05*mains
    pull_plie((-.385-e, -.02, .19), '#7c2f35', (.46, .8, .15), .07, 42); pull_plie((.385+e, .0, .19), '#c9b48c', (.46, .8, .15), -.09, 43); pull_plie((-.43-e, .06, .33), '#49666e', (.42, .6, .1), .13, 46)
    p = Perso((0, 0, 0), 0, pas=.006, tete=False, **TOI)
    p.avant_bras(1, (.44, -.86, .74), (.275+e, -.41, .47), (-.10, .95, -.06), (-.12, -.06, -1), 'posee'); p.avant_bras(-1, (-.46, -.86, .8), (-.28-e, -.39, .56), (.08, .95, -.06), (.12, -.06, -1), 'posee')
    pa = argile('papier', '#d8c9a4', .8, 0, 0); boite((.0, .05, .2), (.25, .33, .005), pa, None, .002, (.015, .03, .22)); boite((.05, .13, .212), (.2, .16, .004), pa, None, .0015, (.05, -.16, .36))
    cle((-.035, .235, .245+.1*(1-glisse)), (-1.5+.25*(1-glisse), .05, .2), .98, lueur=.3)
    lampe((.12, .1, 2.6), (0, .05, .2), 62, '#dfe8ff', .035, 'SPOT', 13.5); lampe((-1.4, -.6, 1.9), (0, -.1, .3), 17, '#6f9bff', .6); lampe((1.3, .7, 1.1), (0, 0, .4), 16, '#ff9c4a', .3)
    poussiere((0, .0, .8), (.4, .5, .8), 24, .0011)
    camera((0, -.78, 1.98), (0, -.02, .24), 47, net=(0, .1, .26), ouverture=4); return .5

def main_cle():
    """« Et ce soir, tu découvres que… » : tu lèves la clé devant toi, la porte éclairée derrière."""
    chambre(); fenetre_pluie(2500, cible=(-.55, 2, 2.7), k=.42)
    p = Perso((-.12, -.6, 0), .06, **TOI); p.t.rotation_euler = (.16, -.04, .2); p.bouche('neutre'); p.regard(.12, -.42); p.paupieres(.72, .7, .1); p.sourcils(.015, .5)
    p.bras(d=((.36, -.46, 1.02), (-.35, -.3, .88), (-.75, .1, -.3), 'crochet'), g=((-.36, -.12, .5), (.1, -.2, -1), (1, .3, 0), 'repos'))
    q = p.prise[1]; bpy.context.view_layer.update(); a = p.r.matrix_world@((q[1]+q[2])/2)+Vector((0, -.005, .012)); main_cle.k = cle(a, (0, .1, .1), 1.15, lueur=.3); main_cle.p = p
    lampe(a+Vector((-.02, -.12, -.2)), a+Vector((-.1, .3, -.1)), 1.4, '#2f7dff', .12, 'POINT', reflet=False)
    lampe((1.0, 3.55, 2.95), (.35, -.4, .0), 2200, '#ff9d45', .1, 'SPOT', 80, reflet=False); lampe((.8, 2.75, 3.1), (.8, 3.7, 1.2), 85, '#ffa850', .8)
    lampe((-2.0, -3.2, 2.4), (-.1, -.6, 1.2), 250, '#86adff', 1.); lampe((.5, -2.4, .7), a, 5.5, '#cfe0ff', .35); lampe((1.8, -1.9, 1.6), (0, -.6, 1.2), 62, '#ffab66', .6); lampe((.9, .6, 2.4), (-.1, -.6, 1.5), 55, '#ff9c4a', .35, reflet=False)
    camera((.02, -4.4, 1.24), (-.02, -.5, 1.04), 60, net=(.05, -.98, 1.1), ouverture=1.8); return .5

# ---- 5 secondes animées : 12 poses par seconde, avec de vraies tenues ------------------------
def interp(cles, i):
    """Poses clés {numéro de pose: valeurs} ; passage doux entre deux clés."""
    k = sorted(cles); a = max([q for q in k if q <= i] or k[:1]); b = min([q for q in k if q > i] or [a]); x = 0 if a == b else (i-a)/(b-a); x = x*x*(3-2*x)
    return [u+(v-u)*x for u, v in zip(cles[a], cles[b])]

def anim_a():   # 0 à 27 : les yeux écarquillés, un battement de cils, la clé qui tourne dans les pupilles
    ex = choc(); p = choc.p
    def pose(i):
        hx, hy, hz = interp({0: (.05, .05, .06), 9: (.06, .055, .05), 13: (.10, .04, .02), 27: (.115, .03, .0)}, i); p.t.rotation_euler = (hx, hy, hz)
        h, b = interp({0: (1.02, .82), 9: (1.0, .8), 10: (.45, .6), 11: (-.38, .42), 12: (.3, .55), 13: (.9, .76), 15: (1.06, .84), 27: (1.02, .8)}, i); p.paupieres(h, b, .12)
        m, n = interp({0: (.035, .8), 10: (.018, .6), 15: (.045, 1.), 27: (.036, 1.05)}, i); p.sourcils(m+(.003 if i % 4 < 2 else 0), n)
        x, z = interp({0: (0, -.12), 14: (0, -.12), 17: (-.05, -.12), 21: (.05, -.13), 24: (0, -.12), 27: (0, -.12)}, i); p.regard(x, z); p.bouche('o' if i < 10 or i > 14 else 'parle')
        for k in p.reflets: k.rotation_euler = (0, .20*math.sin(i*.42)*math.exp(-i*.03), 0); k.scale = (math.cos(i*.42)*.12+.88, 1, 1)
    return ex, pose, 28
def anim_b():   # 28 à 54 : la clé se balance au bout du doigt, tes yeux la suivent, puis se lèvent
    ex = main_cle(); p, k = main_cle.p, main_cle.k
    def pose(i):
        k.rotation_euler = (.05*math.sin(i*.5), .42*math.cos(i*.52)*math.exp(-i*.055), .1+.55*math.sin(i*.33)*math.exp(-i*.04))
        x, z = interp({0: (.12, -.42), 6: (.18, -.44), 12: (.09, -.42), 17: (.12, -.42), 20: (.1, -.05), 27: (.1, -.03)}, i); p.regard(x, z)
        p.t.rotation_euler = interp({0: (.18, -.04, .22), 17: (.15, -.05, .17), 21: (.02, -.02, .1), 27: (.0, -.02, .09)}, i)
        h, b = interp({0: (.7, .7), 16: (.62, .68), 18: (-.38, .42), 20: (.95, .78), 27: (1., .8)}, i); p.paupieres(h, b, .1); m, n = interp({0: (.012, .5), 17: (.005, .45), 21: (.035, .8), 27: (.035, .85)}, i); p.sourcils(m, n); p.bouche('neutre' if i < 20 else 'parle')
    return ex, pose, 27
def anim_c():   # 55 à 67 : « la coupable… » très gros plan, l'éclair
    ex = choc(); p = choc.p; s = bpy.context.scene; c = s.camera; c.data.lens = 113; c.location.x = .012
    bpy.context.view_layer.update(); L = [lampe((-2.4, -1.8, 2.6), (0, -.7, 1.45), 0, '#cfdcff', .5), lampe((.4, .9, 2.6), (0, -.6, 1.6), 0, '#dfe8ff', .4, reflet=False)]
    def pose(i):
        f = {1: 1., 2: .3, 3: .85, 4: .45, 5: .2, 6: .08}.get(i, 0); L[0].data.energy = 520*f; L[1].data.energy = 380*f
        p.t.rotation_euler = interp({0: (.1, .02, .0), 1: (.02, .035, .02), 4: (.035, .03, .01), 12: (.045, .03, .01)}, i); h, b = interp({0: (.8, .7), 1: (1.12, .9), 12: (1.08, .88)}, i); p.paupieres(h, b, .14)
        m, n = interp({0: (.02, .7), 1: (.05, 1.1), 12: (.045, 1.15)}, i); p.sourcils(m, n); p.regard(0, -.12); p.bouche('parle' if i < 1 else 'o')
        for k in p.reflets: k.rotation_euler = (0, .1*math.sin(i*.6+1), 0)
    return ex, pose, 13

def animer(nom, dossier, l, h, e, part=0, parts=1):
    """Calcule les poses manquantes d'un plan (reprise possible après une coupure)."""
    ex, pose, n = globals()['anim_'+nom](); os.makedirs(dossier, exist_ok=True)
    for i in range(n):
        s = f'{dossier}/{nom}_{i:03d}.png'
        if i % parts != part or os.path.exists(s): continue
        t = time.time(); pose(i); rendre(s, l, h, e, exposition=ex, rebonds=4); print('rendu', nom, i, round(time.time()-t, 1), flush=True)

if __name__ == '__main__' and sys.argv[1] == 'anim':
    _, _, nom, d, l, h, e, *q = sys.argv; vider(); animer(nom, d, int(l), int(h), int(e), *map(int, q)); sys.exit()
if __name__ == '__main__':
    n, s, l, h, e = sys.argv[1:6]; vider(); t = time.time(); ex = globals()[n](); print('sculpture', round(time.time()-t, 1)); t = time.time()
    rendre(s, int(l), int(h), int(e), exposition=ex, rebonds=4); print('rendu', round(time.time()-t, 1))
