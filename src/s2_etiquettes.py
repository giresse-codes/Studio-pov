"""Compteurs de la série 2 : étiquettes de carton découpé, deux couches, lettres de papier collées, bord dentelé. s2_etiquettes.py <dossier> <nom|haut|bas> ..."""
from s2_papier import *
D = sys.argv[1]; os.makedirs(D, exist_ok=True)
for i, q in enumerate(sys.argv[2:]):
    nom, haut, bas = q.split('|'); vider(); e = papier('encre_e', '#12404a', 0, 0, '#0c2d35'); T = [texte(haut, (0, -.036, .118), .135, e, align='CENTER', ep=.003), texte(bas, (0, -.036, -.072), .235, e, align='CENTER', ep=.003)]
    bpy.context.view_layer.update(); L = max(o.dimensions.x for o in T)/2+.10; Hh = .235; n = int(L/.045); X = np.linspace(-L, L, 2*n+1); P = [(x, -Hh-(.022 if k % 2 else 0)) for k, x in enumerate(X)]+[(L, Hh-.07), (L-.07, Hh)]+[(-L+.07, Hh), (-L, Hh-.07)]
    decoupe('dos', [[(x*1.035+.012, z*1.09-.012) for x, z in P]], (0, .02, 0), papier('dos_e', '#1f6a6e', .1), .022); decoupe('carte', [P, cercle(-L+.055, Hh-.062, .017, 20)], (0, -.022, 0), papier('carte_e', '#f0dfb6', .15, .10), .020); decoupe('filet', [[(x, .036) for x in (-L+.08, L-.08)]+[(x, .030) for x in (L-.08, -L+.08)]], (0, -.034, 0), papier('filet', '#d9962a', 0, 0, None), .004)
    lampe((-.8, -2.2, 1.5), (0, 0, 0), 95, '#fff3e0', .3); lampe((1.6, -1.2, .1), (0, 0, 0), 14, '#ffc06a', .4); W_, HH = 2*L+.16, 2*Hh+.14; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(W_, HH); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = (0, -3, 0); o.rotation_euler = (math.pi/2, 0, 0); s = bpy.context.scene; s.camera = o
    s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; rendre(f'{D}/{nom}.png', int(W_*420), int(HH*420), 32, exposition=.35, rebonds=3)
