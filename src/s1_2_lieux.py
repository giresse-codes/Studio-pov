"""Série 1, partie 2 : les nouveaux lieux. Le coin du lit, l'intérieur de la voiture, l'hôpital, le téléphone."""
from s1_lieux import *
from figurines import _N
from PIL import Image, ImageDraw, ImageFont
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); POLI = os.path.join(RAC, 'marque', 'polices', 'BricolageGrotesque-ExtraBold.ttf'); PHO = os.path.join(RAC, 'rendus', '1.2', 'photos')
def image_mat(nom, im, force=1., rug=.25, vernis=0.):
    os.makedirs(CACHE, exist_ok=True); ch = os.path.join(CACHE, f'{nom}_{os.getpid()}.png'); im.convert('RGB').save(ch); N = _N(nom); t = N.n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(ch); t.image.pack(); os.remove(ch); N.l.new(N.co.outputs['UV'], t.inputs['Vector']); N.b.inputs['Roughness'].default_value = rug; N.b.inputs['Coat Weight'].default_value = vernis
    if force: N.b.inputs['Base Color'].default_value = (0, 0, 0, 1); N.l.new(t.outputs[0], N.b.inputs['Emission Color']); N.b.inputs['Emission Strength'].default_value = force
    else: N.l.new(t.outputs[0], N.b.inputs['Base Color'])
    return N.m
def plan_image(nom, l, h, mat, parent=None, p=(0, 0, 0)):
    """Rectangle texturé, dans le plan XZ, face à -Y."""
    x, y, z = p; return maillage(nom, [(x-l/2, y, z-h/2), (x+l/2, y, z-h/2), (x+l/2, y, z+h/2), (x-l/2, y, z+h/2)], [[0, 1, 2, 3]], mat, parent, np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), False)
def gouttes(l, h, n=120, graine=3, parent=None, r=.0045):
    """Pluie sur une vitre : gouttes et coulures, plan XZ."""
    g = random.Random(graine); m = matiere('goutte_v', '#cfe0ff', .04, 0, vernis=1); m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .85; L = []
    for i in range(n):
        c = g.random() < .25; q = g.uniform(.5, 1.3)*r; L.append(boule((g.uniform(-l/2, l/2), 0, g.uniform(-h/2, h/2)), q, m, parent, (1, .45, g.uniform(4, 11) if c else g.uniform(1, 1.5))))
    return L
def fenetre(p, l=.95, h=1.15, parent=None, ciel=1.):
    o = vide('fen', p, parent); b = bois_use('chassis', '#a99a80', '#cbbd9f', 'z', .5, .1, ecaille='#cfc3aa')
    N = _N('nuitv'); N.b.inputs['Base Color'].default_value = rgb('#0a1526'); N.b.inputs['Roughness'].default_value = .05; N.b.inputs['Emission Color'].default_value = rgb('#2c4f94'); N.b.inputs['Emission Strength'].default_value = .5*ciel; boite((0, .02, 0), (l, .01, h), N.m, o, 0)
    for q, t in (((0, -.02, h/2), (l+.14, .07, .07)), ((0, -.04, -h/2), (l+.2, .13, .06)), ((-l/2, -.02, 0), (.07, .07, h)), ((l/2, -.02, 0), (.07, .07, h)), ((0, -.02, 0), (.045, .05, h)), ((0, -.02, h*.12), (l, .05, .04))): boite(q, t, b, o, .008)
    gouttes(l, h, 90, 5, vide('gv', (0, .0, 0), o), .006); g = random.Random(8)
    for i in range(7): boule((g.uniform(-l/2+.05, l/2-.05), .012, g.uniform(-h/2, 0)), g.uniform(.018, .034), matiere('bk%d' % (i % 2), ('#ff9b45', '#7fa8ff')[i % 2], .5, 0, emission=1.6), o, (1, .1, 1))
    return o
def coin_lit(allume=True, fen=True):
    """L'autre côté de ta chambre : le lit, la fenêtre sous la pluie, la lampe de chevet. Bord du lit : y = .10, hauteur .50."""
    M = papier_peint('mur', '#27495a', '#4f7f86'); S = bois_use('parquet', '#3d2112', '#8a5a34', 'y', .4, .22); PL = bois_use('plinthe', '#a99a80', '#cbbd9f', 'x', .5, .1, ecaille='#cfc3aa'); T = bois_use('lit', '#3a2012', '#7d5030', 'x', .4, .3); LB = bois_use('lambris', '#20394a', '#2b4a5a', 'z', .5, .1, ecaille='#2f5364')
    for i in range(18): boite((-2.4+i*.28, -1.2, -.03), (.272, 5, .06), S, None, .006)
    boite((0, 1.35, 2.1), (6, .15, 4.2), M, arrondi=0); boite((0, 1.24, .93), (6, .06, .05), PL, None, .012); boite((0, 1.24, .1), (6, .05, .2), PL, None, .014)
    for i in range(24): boite((-2.4+i*.21, 1.262, .5), (.2, .03, .82), LB, None, .008)
    boite((.0, .66, .20), (2.3, 1.06, .24), T, None, .03); boite((-1.18, .66, .55), (.07, 1.1, 1.0), T, None, .04); boite((1.18, .66, .40), (.07, 1.1, .66), T, None, .04)
    dr = argile('drap', '#cfc6b4', .85, .3, 0); boite((0, .66, .40), (2.22, 1.02, .20), dr, None, .07)
    f = lambda P: smax(np.maximum(np.abs(P[:, 0]-.28)-.80, np.abs(P[:, 1]-.66)-.555)*.8, np.abs(P[:, 2]-.44)-.085+.012*np.sin(P[:, 0]*9+2*np.sin(P[:, 1]*7)), .07)+bosses(P, .012, 7, 4)
    sculpter('couvre', f, (-.65, .0, .30), (1.2, 1.32, .62), .012, argile('couv', '#8c6a2f', .9, .1, 0, maille=image_maille()), None, lambda v: np.stack([v[:, 0]/.045, (v[:, 1]-v[:, 2])/.042], -1))
    f = lambda P: ell(P, (-.86, .68, .60), (.25, .40, .11))+.010*np.sin(P[:, 1]*16+3*np.sin(P[:, 0]*7))+bosses(P, .010, 7, 4); sculpter('oreiller', f, (-1.2, .15, .42), (-.52, 1.2, .8), .011, dr)
    boite((1.50, .98, .30), (.46, .44, .60), T, None, .02); lt = metal_use('laiton', '#c89a45', .3); boule((1.46, .98, .65), .07, lt, None, (1, 1, .7)); balayage('pied', [(1.46, .98, .65), (1.46, .98, .95)], .013, lt); a = np.linspace(0, 2*np.pi, 49); V = [(1.46+r*math.cos(x), .98+r*math.sin(x), z) for x in a for r, z in ((.18, .92), (.105, 1.17))]
    o = maillage('abat', V, [[2*i, 2*i+2, 2*i+3, 2*i+1] for i in range(48)], matiere('abat', '#ffb45e', .8, 0, emission=2.2 if allume else .05)); o.visible_shadow = False
    if allume: lampe((1.40, .90, 1.08), (.3, .3, .9), 26, '#ffa550', .14, 'POINT', reflet=False)
    if fen: fenetre((-.52, 1.24, 1.78))
    cadre((.50, 1.24, 1.92), .34, .42, .03, '#c7a678'); cadre((.94, 1.24, 1.66), .22, .28, -.05, '#87a09a', ((0, 1.1),))
def habitacle():
    """L'intérieur de la voiture, vu depuis le tableau de bord. L'avant regarde -Y ; volant devant x = .36."""
    N0 = argile('plastique', '#1b1f26', .55, .4, 0, vernis=.15); C = argile('siege', '#3a4654', .85, .5, 0, maille=image_maille()); CI = argile('ciel_v', '#4a4f57', .95, .2, 0)
    boite((0, .4, .08), (1.5, 2.6, .1), N0); boite((0, .05, 1.40), (1.42, 2.9, .06), CI, None, .03); boite((.0, -.80, 1.315), (.24, .03, .075), N0, None, .014); boite((.0, -.80, 1.36), (.02, .02, .06), N0, None, .004); vi = matiere('nuit_v', '#0a1424', .06, 0, emission=0, vernis=1); vi.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = rgb('#24427c'); vi.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .35
    for s in (-1, 1):
        boite((s*.74, .4, .50), (.08, 2.6, .80), N0, None, .03); boite((s*.73, .4, 1.14), (.02, 2.3, .52), vi, None, 0); boite((s*.70, .48, 1.13), (.07, .09, .56), N0, None, .02); boite((s*.71, .4, .905), (.09, 2.4, .05), N0, None, .02); g = vide('gl', (s*.715, .4, 1.13), None, (0, 0, math.pi/2)); gouttes(2.2, .46, 60, 5+s, g, .005)
    for s in (-1, 1):   # sièges avant
        sculpter('dos', lambda P: smax(np.maximum(np.abs(P[:, 0])-.21-.02*P[:, 2], np.abs(P[:, 2]-.3)-.30), np.abs(P[:, 1]-.10*(P[:, 2]-.3))-.06, .06)*.9+bosses(P, .004, 9, 2)+.006*np.cos(P[:, 0]*48)*(np.abs(P[:, 0]) < .15), (-.3, -.16, -.06), (.3, .16, .66), .011, C, None, lambda v: np.stack([v[:, 0]/.03, v[:, 2]/.03], -1)).location = (s*.36, .22, .34)
        boite((s*.36, -.08, .27), (.46, .52, .16), C, None, .06); boite((s*.36, .30, 1.06), (.25, .09, .17), C, None, .045); [balayage('t', [(s*.36+x, .29, .9), (s*.36+x, .30, 1.03)], .007, metal_use('acier', '#c9ced6')) for x in (-.05, .05)]
    boite((0, .98, .28), (1.36, .54, .18), C, None, .07); boite((0, 1.26, .66), (1.36, .15, .68), C, None, .07, (-.12, 0, 0))
    boite((0, 1.46, 1.13), (1.2, .02, .46), vi, None, 0); gouttes(1.1, .42, 60, 9, vide('gl', (0, 1.44, 1.13)), .005); boite((0, 1.42, .93), (1.36, .2, .04), N0, None, .01); [boite((s*.62, 1.42, 1.15), (.10, .07, .5), N0, None, .02, (0, -s*.22, 0)) for s in (-1, 1)]
    for i, (x, z, c) in enumerate(((-.32, 1.10, '#ffa04a'), (.18, 1.2, '#ffa04a'), (-.05, 1.02, '#ff3a22'), (.40, 1.05, '#7fa8ff'))): boule((x, 1.448, z), .032, matiere('bkv%d' % i, c, .5, 0, emission=2.2), None, (1, .1, 1))
    cu = argile('cuir', '#15171b', .45, .6, 0, vernis=.2); v = vide('volant', (.36, -.50, .80), None, (-.42, 0, 0)); balayage('jante', [(.175*math.cos(a), 0, .175*math.sin(a)) for a in np.linspace(0, 2*math.pi, 64)], .0155, cu, v, 14); boule((0, .01, 0), .055, cu, v, (1, .4, .8))
    for a in (0, math.pi, -math.pi/2): balayage('br', [(0, .01, 0), (.17*math.cos(a), 0, .17*math.sin(a))], .013, cu, v, 10)
    return v
def tableau_compteur():
    """Compteur de vitesse et contact, gros plan. Renvoie (aiguille, clé)."""
    im = Image.new('RGB', (1200, 1200), (7, 9, 13)); d = ImageDraw.Draw(im); f = ImageFont.truetype(POLI, 86)
    for v in range(0, 181, 10):
        a = math.radians(222-v*264/180); c, s = math.cos(a), math.sin(a); g = v % 20 == 0; r0 = 470 if g else 500; co = (255, 96, 60) if v >= 130 else (236, 228, 208); d.line((600+r0*c, 600-r0*s, 548*c+600, 600-548*s), fill=co, width=14 if g else 7)
        if g: d.text((600+385*c, 600-385*s), str(v), font=f, fill=co, anchor='mm')
    d.text((600, 800), 'km/h', font=ImageFont.truetype(POLI, 64), fill=(150, 160, 180), anchor='mm'); N0 = argile('plastique', '#1b1f26', .5, .5, 0, vernis=.2); boite((0, .06, 0), (1.4, .1, 2.0), N0, None, 0); maillage('cad', [(0, 0, .09)]+[(.155*math.cos(a), 0, .09+.155*math.sin(a)) for a in np.linspace(0, 2*math.pi, 80, endpoint=False)], [[0, i+1, (i+1) % 80+1] for i in range(80)], image_mat('cadran', im, .75), None, np.array([[.5, .5]]+[(.5+.5*math.cos(a), .5+.5*math.sin(a)) for a in np.linspace(0, 2*math.pi, 80, endpoint=False)]), False); mt = metal_use('chrome', '#c9ced6', .2)
    balayage('cercle', [(.158*math.cos(a), -.004, .09+.158*math.sin(a)) for a in np.linspace(0, 6.2832, 80)], .011, mt, None, 14); e = vide('aiguille', (0, -.012, .09)); balayage('a', [(0, 0, -.025), (0, 0, .07), (0, 0, .122)], [.0045, .0036, .0012], matiere('rouge_a', '#ff4a26', .4, 0, emission=2.4), e, 10); boule((0, -.004, 0), .017, N0, e, (1, .5, 1))
    for i, c in enumerate(('#ff5a2a', '#ffb347', '#4fae6a')): boule((-.05+i*.05, -.002, -.115), .008, matiere('tem%d' % i, c, .4, 0, emission=(3, 1.2, .2)[i]), None, (1, .3, 1))
    b = vide('contact', (.085, .0, -.215)); boule((0, .01, 0), .036, mt, b, (1, .35, 1)); boule((0, -.004, 0), .026, N0, b, (1, .35, 1)); k = cle((.085, -.150, -.215), (math.pi/2, 0, 0), .40, lueur=.5); return e, k
def telephone(im, p=(0, 0, 0), rot=(0, 0, 0), force=1.):
    """Téléphone sans marque (7,6 x 16 cm), écran lumineux face à -Y. Renvoie (objet, matière de l'écran)."""
    o = vide('telephone', p, None, rot); N0 = matiere('coque', '#101216', .25, .02, vernis=.6); mt = metal_use('chrome', '#7d838c', .25); boite((0, .0045, 0), (.078, .009, .162), mt, o, .0042); boite((0, .0042, 0), (.0755, .0094, .1595), N0, o, .004); m = image_mat('ecran', im, force, .08, .6); e = plan_image('ecran', .071, .153, m, o, (0, -.0012, 0)); boule((0, -.0014, .0715), .0021, N0, o, (1, .3, 1)); boite((.0395, .004, .02), (.0014, .003, .022), mt, o, .0006); return o, m
# ---------- les écrans, dessinés à la main (aucune marque)
def _f(t): return ImageFont.truetype(POLI, t)
def ecran(mode='veille'):
    L, H = 1420, 3060; im = Image.new('RGB', (L, H), (5, 7, 12)); d = ImageDraw.Draw(im)
    def ph(nom, w, h, cy=.45, z=1.):
        q = os.path.join(PHO, nom+'.png'); p = Image.open(q).convert('RGB') if os.path.exists(q) else Image.new('RGB', (540, 960), (120, 90, 70)); r = max(w/p.width, h/p.height)*z; p = p.resize((int(p.width*r), int(p.height*r)), Image.LANCZOS); x = (p.width-w)//2; y = int(max(0, min(p.height-h, p.height*cy-h/2))); return p.crop((x, y, x+w, y+h))
    def rond(p, xy, r): m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, *[v-1 for v in p.size]), r, fill=255); im.paste(p, xy, m)
    if mode in ('veille', 'notif'):
        k = .30 if mode == 'veille' else 1.
        if mode == 'notif':
            for y in range(H): u = y/H; d.line((0, y, L, y), fill=(int(16+20*u), int(26+22*u), int(54+20*u)))
        c = tuple(int(v*k+5) for v in (238, 232, 216)); d.text((L/2, 700), '23:30', font=_f(400), fill=c, anchor='mm'); 
        if mode == 'notif':
            d.rounded_rectangle((70, 1180, L-70, 1800), 90, fill=(236, 228, 210)); rond(ph('ines', 420, 420, .42, 1.25), (140, 1280), 210); d.text((620, 1400), 'Inès', font=_f(190), fill=(22, 30, 54), anchor='lm'); d.text((620, 1600), '1 message', font=_f(118), fill=(96, 100, 116), anchor='lm')
        return im
    d.rectangle((0, 0, L, H), fill=(18, 26, 44)); d.rectangle((0, 0, L, 430), fill=(26, 38, 64)); rond(ph('ines', 250, 250, .42, 1.25), (80, 140), 125); d.text((390, 265), 'Inès', font=_f(140), fill=(240, 232, 214), anchor='lm'); d.text((L-90, 265), '23:30', font=_f(84), fill=(150, 162, 190), anchor='rm')
    def bulle(y, T, t=122): h = len(T)*int(t*1.28)+110; d.rounded_rectangle((60, y, L-110, y+h), 76, fill=(236, 228, 210)); [d.text((130, y+58+i*int(t*1.28)), s, font=_f(t), fill=(22, 30, 54)) for i, s in enumerate(T)]; return y+h+50
    y = bulle(520, ['Demain,', "c'est le tribunal."])
    if mode in ('msg2', 'msg3'): y = bulle(y, ["L'homme qui a tué", 'mon père demande', 'à sortir.'])
    if mode == 'msg3': bulle(y, ['Tu viens avec moi ?'])
    return im
def hopital(nuit=True):
    """Chambre d'hôpital : même angle que le lit de maman. Tête du lit à gauche."""
    M = argile('mur_h', '#5f7f86', .8, .1, 0); boite((0, 1.35, 1.9), (6, .1, 4), M, arrondi=0); boite((0, 1.28, .62), (6, .04, 1.24), argile('bas_h', '#3f5c64', .5, .1, 0), None, 0); boite((0, 1.26, 1.26), (6, .05, .07), argile('lisse', '#c9c3b2', .5, .2, 0), None, .01); boite((0, -1, -.05), (6, 6, .1), argile('lino_h', '#4c5a5c', .3, .1, 0), arrondi=0)
    dr = argile('drap', '#dcd8cc', .85, .3, 0); mt = metal_use('chrome', '#aeb6bd', .3); boite((.45, .35, .5), (2.55, 1.10, .22), dr, None, .08); boite((.45, .35, .33), (2.6, 1.0, .06), mt, None, .02)
    for z in (.62, .78, .92): balayage('tete', [(-.98, -.15, z), (-.98, .85, z)], .016, mt)
    for y in (-.15, .85): balayage('mont', [(-.98, y, 0), (-.98, y, .95)], .02, mt)
    f = lambda P: ell(P, (-.52, .3, .7), (.36, .46, .13))+.012*np.sin(P[:, 0]*16+3*np.sin(P[:, 1]*7))*np.exp(-((P[:, 0]+.3)/.3)**2)+bosses(P, .012, 7, 4); sculpter('oreiller', f, (-1, -.25, .5), (-.05, .85, .92), .011, dr)
    g0 = lambda P: smin(ell(P, (.92, .3, .62), (.85, .42, .3)), ell(P, (.55, .32, .55), (.62, .66, .16)), .16); g = lambda P: smin(g0(P), ell(P, (.24, .3, .66), (.36, .52, .27)), .12)+.016*np.sin(P[:, 0]*11+2*np.sin(P[:, 1]*6))+bosses(P, .012, 6, 5); sculpter('couverture', g, (-.2, -.5, .3), (1.95, 1.05, 1.06), .012, argile('couv_h', '#7fa3ad', .9, .1, 0, maille=image_maille()), None, lambda v: np.stack([v[:, 0]/.045, (v[:, 1]-v[:, 2])/.042], -1))
    h = lambda P: smin(ell(P, (-.02, .3, .7), (.125, .56, .285)), ell(P, (.0, -.17, .5), (.12, .1, .17)), .1)+.009*np.sin(P[:, 1]*17+3*np.sin(P[:, 0]*9))+bosses(P, .009, 8, 9); sculpter('revers', h, (-.22, -.42, .3), (.2, .95, 1.06), .01, dr)
    cv, rv = bpy.data.objects['couverture'], bpy.data.objects['revers']; cv.location.x = rv.location.x = -.20; fenetre((.42, 1.29, 2.05), .9, 1.0, ciel=1. if nuit else 3.2)
    boite((-.95, 1.24, 1.62), (.32, .06, .16), argile('prise_h', '#d8d2c2', .4, .2, 0), None, .012); [boule((-1.03+i*.08, 1.20, 1.62), .022, argile('bt%d' % i, c, .4, .2, 0), None, (1, .5, 1)) for i, c in enumerate(('#3d7a5a', '#4a6f9a', '#b8b2a0'))]; return cv, rv
def couloir_h():
    """Couloir d'hôpital au petit matin."""
    M = argile('mur_h', '#5f7f86', .8, .1, 0); B = argile('bas_h', '#3f5c64', .5, .1, 0); li = argile('lisse', '#c9c3b2', .5, .2, 0); N = _N('lino_c'); N.b.inputs['Base Color'].default_value = rgb('#4f5c5a'); N.l.new(N.rampe(N.bruit(3, 4), [(.3, .10), (.7, .35)]), N.b.inputs['Roughness']); boite((0, 2, -.05), (3.2, 11, .1), N.m, None, 0); boite((0, 2, 2.75), (3.2, 11, .1), argile('plafond', '#7f8a8a', .9, .1, 0), None, 0)
    for s in (-1, 1):
        boite((s*1.4, 2, 1.4), (.1, 11, 2.8), M, None, 0); boite((s*1.335, 2, .6), (.04, 11, 1.2), B, None, 0); balayage('main_c', [(s*1.29, -3, 1.0), (s*1.29, 7, 1.0)], .03, li)
        for y in (1.6, 4.4): boite((s*1.34, y, 1.05), (.06, .95, 2.1), bois_use('porte_h', '#6a4a30', '#a07a50', 'z', .4, .2), None, .01); boite((s*1.335, y, 1.05), (.04, 1.08, 2.2), li, None, .01)
    boite((0, 7.2, 1.4), (3, .1, 2.9), matiere('aube', '#ffb877', .9, 0, emission=1.0), None, 0); [boite((x, 7.05, 1.4), (.07, .08, 2.9), li, None, 0) for x in (-1, -.35, .35, 1)]; [boite((0, 7.05, z), (3, .08, .07), li, None, 0) for z in (.9, 1.9)]
    for y in (-.5, 2.2, 4.9): boite((0, y, 2.68), (.6, .22, .04), matiere('neon_h', '#cfe0ff', .4, 0, emission=2.2), None, .01)
