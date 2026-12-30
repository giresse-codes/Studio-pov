"""Série 1, partie 2 : découpage calé sur la voix. (plan, début, fin, zoom début, zoom fin, glissement x, y, souvenir)"""
VOIX = 70.49; DUREE = 70.99
_P = [('derriere_barreaux', 0, 1., 1.08), ('cle_gros', 30, 1., 1.06), ('maman_porte', 51, 1., 1.05), ('assise', 81, 1.05, 1.), ('paume', 105, 1., 1.08), ('promet', 125, 1., 1.05), ('pasles', 157, 1.02, 1.08), ('toi_gros', 182, 1., 1.07), ('raconte', 208, 1., 1.05),
      ('enfant', 223, 1., 1.06, 1), ('souffle', 252, 1., 1.06, 1), ('levres', 276, 1.02, 1.08, 1), ('appel', 294, 1., 1.06, 1), ('crochet', 318, 1., 1.05, 1), ('arriere', 329, 1., 1.06, 1), ('compteur', 372, 1., 1.09, 1), ('homme', 389, 1., 1.05, 1), ('visage', 418, 1., 1.10, 1), ('derriere', 436, 1., 1.08, 1),
      ('repart', 470, 1.05, 1., 1), ('masque', 489, 1., 1.06, 1), ('trottoir', 509, 1.06, 1., 1), ('malik_cle', 522, 1., 1.06, 1), ('couloir', 558, 1., 1.05, 1), ('front', 596, 1., 1.07, 1),
      ('vitre', 623, 1., 1.07), ('parloir_vide', 650, 1.06, 1.), ('rien', 671, 1., 1.06), ('veille', 698, 1., 1.06), ('ines', 735, 1., 1.05), ('message', 773, 1., 1.05), ('pere', 812, 1., 1.10), ('fin', 837, 1., 1.05)]   # débuts en poses (12 par seconde)
PLANS = [(p[0], p[1]/12, (_P[i+1][1]/12 if i+1 < len(_P) else DUREE), p[2], p[3], 0, 0, p[4] if len(p) > 4 else 0) for i, p in enumerate(_P)]
def poses(nom):
    q = next(p for p in PLANS if p[0] == nom); return max(1, round((q[2]-q[1])*12))
