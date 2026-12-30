"""Série 1, partie 3 : découpage calé sur la voix. (plan, début, fin, zoom début, zoom fin, glissement x, y, souvenir, partie d'où vient l'image, première pose)"""
VOIX = 77.976; DUREE = 78.476
_P = [('mains', 0, 1., 1.05), ('duo', 21, 1., 1.05), ('poche', 48, 1., 1.09), ('horloge', 91, 1.06, 1.), ('tremble', 109, 1., 1.06), ('entre', 153, 1., 1.05), ('malik', 181, 1., 1.07), ('sourit', 223, 1., 1.05), ('voit_main', 257, 1., 1.10), ('comprend', 280, 1., 1.06),
      ('juge', 331, 1., 1.05), ('plongee', 357, 1.08, 1.), ('leve', 385, 1., 1.05), ('chaise', 414, 1., 1.05), ('debout', 442, 1., 1.08), ('dit', 464, 1., 1.05), ('explose', 492, 1.08, 1.), ('lache', 509, 1., 1.06),
      ('soleil', 535, 1.05, 1.), ('yeux', 569, 1., 1.08), ('attend', 616, 1., 1.05), ('dort', 645, 1., 1.03, 0, '1.1', 0), ('barre', 661, 1., 1.05), ('phares', 686, 1., 1.05, 1, '1.1', 6), ('visage', 702, 1., 1.06, 1, '1.2', 0), ('derriere', 716, 1., 1.08, 1, '1.2', 6),
      ('frappe', 743, 1., 1.05), ('ines_porte', 763, 1., 1.05), ('ines_dit', 803, 1., 1.06), ('pere', 829, 1.02, 1.08, 0, '1.2', 0), ('masque', 854, 1., 1.05, 1, '1.2', 0), ('ines', 874, 1., 1.05, 0, '1.2', 9), ('fin', 902, 1., 1.02, 0, '1.3', 0), ('toi_gros', 917, 1.02, 1.05, 0, '1.2', 13), ('fin', 929, 1.02, 1.05, 0, '1.3', 27)]   # débuts en poses (12 par seconde)
PLANS = [(p[0], p[1]/12, (_P[i+1][1]/12 if i+1 < len(_P) else DUREE), p[2], p[3], 0, 0, *(p[4:7] if len(p) > 4 else (0, '1.3', 0))) for i, p in enumerate(_P)]
def poses(nom): return max(1, max(p[9]+round((p[2]-p[1])*12) for p in PLANS if p[0] == nom and p[8] == '1.3'))
