"""Compteurs de la série 1 : petites plaques d'argile, lettres pressées dans la matière. Usage : s1_etiquettes.py <dossier> <texte1|texte2> <nom> ..."""
from s1_chambre import *
D = sys.argv[1]; POL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marque', 'polices', 'BricolageGrotesque-ExtraBold.ttf')
for i, q in enumerate(sys.argv[2:]):
    nom, haut, bas = q.split('|'); vider(); f = bpy.data.fonts.load(POL); encre = argile('encre', '#14203a', .5, .2, 0); T = []
    for tx, ta, z in ((haut, .13, .108), (bas, .225, -.068)):
        c = bpy.data.curves.new('t', 'FONT'); c.body = tx; c.font = f; c.size = ta; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.bevel_depth = .002; c.space_character = 1.04; c.materials.append(encre)
        o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); o.location = (0, -.053, z); o.rotation_euler = (math.pi/2, 0, 0); T.append(o)
    bpy.context.view_layer.update(); L = max(o.dimensions.x for o in T)/2+.07; H = .215; g = i+2
    def p(P):
        n = .010*np.sin(P[:, 0]*11+g)+.008*np.sin(P[:, 2]*17+g*2); a = np.abs(P[:, [0, 2]])-np.array([L-.07, H-.07], np.float32); d2 = np.linalg.norm(np.maximum(a, 0), axis=-1)+np.minimum(a.max(-1), 0)-.07+n
        d = smax(d2, np.abs(P[:, 1])-.05, .045)
        for k in range(3): d = smax(d, -(np.linalg.norm((P-np.array([L*(.93-.9*k*.99), -.075, H*(.8 if k != 1 else -.86)], np.float32))/np.array([1.3, 1, 1], np.float32), axis=-1)-.032), .02)   # traces de doigts
        return d+bosses(P, .003, 12, g)
    pl = sculpter('plaque', p, (-L-.05, -.09, -H-.05), (L+.05, .09, H+.05), .0055, argile('plaque', '#d9c7a2', .6, 1.6, 0))
    lampe((-1.2, -1.6, 1.5), (0, 0, 0), 48, '#dfe6ff', .4); lampe((1.6, -1., .2), (0, 0, 0), 26, '#ffb873', .4)
    W = 2*L+.12; HH = 2*H+.12; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W, HH); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = (0, -3, 0); o.rotation_euler = (math.pi/2, 0, 0); s = bpy.context.scene; s.camera = o
    s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; rendre(f'{D}/{nom}.png', int(W*420), int(HH*420), 32, exposition=.3, rebonds=3)
