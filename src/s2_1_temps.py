"""Série 2, partie 1 : découpage calé sur la voix. (plan, début, fin, zoom début, zoom fin, glissement x, y, première pose)"""
VOIX = 67.464; DUREE = 67.96
_P = [('visage', 0, 1., 1.06, 0, .008), ('ecran', 1.92, 1.02, 1.13, 0, -.02), ('large', 4.36, 1., 1.05), ('saisons', 5.96, 1., 1.06), ('bus', 8.42, 1., 1.05), ('chef', 9.22, 1., 1.10), ('personne', 10.50, 1., 1.07), ('bien', 11.80, 1., 1.06),
      ('chevet', 13.94, 1., 1.07), ('tape', 15.30, 1., 1.06), ('vu', 19.72, 1., 1.14), ('panne', 23.50, 1., 1.05), ('points', 26.15, 1., 1.09), ('yeux', 27.72, 1., 1.06), ('citron', 28.86, 1., 1.08), ('fruit', 30.52, 1., 1.08), ('papa', 32.20, 1., 1.06), ('chut', 35.05, 1., 1.05),
      ('croyais', 36.76, 1., 1.05), ('tape2', 38.30, 1., 1.06), ('revien', 41.17, 1., 1.10), ('blague', 44.70, 1., 1.05), ('voleur', 45.98, 1., 1.05), ('photo', 47.24, 1., 1.09), ('honte', 48.70, 1., 1.06), ('arrive', 50.96, 1., 1.08), ('immeuble', 53.78, 1., 1.05),
      ('pieds', 54.88, 1., 1.04), ('eteint', 55.98, 1.03, 1.), ('rideau', 56.94, 1., 1.06), ('fenetre', 60.10, 1., 1.03), ('manteau', 63.32, 1., 1.08), ('fenetre', 65.92, 1.03, 1.05, 0, 0, 38)]
PLANS = [(p[0], p[1], (_P[i+1][1] if i+1 < len(_P) else DUREE), p[2], p[3], *((p[4], p[5]) if len(p) > 4 else (0, 0)), p[6] if len(p) > 6 else 0) for i, p in enumerate(_P)]
def poses(nom): return max(p[7]+max(1, round((p[2]-p[1])*12+.49)) for p in PLANS if p[0] == nom)
