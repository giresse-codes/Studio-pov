"""Planche d'un personnage : python src/serie3d/planche.py <dossier> <n|i> <échantillons> <hauteur> face,profil,visage"""
import sys; from cour import *; from vedette import *
S,qui,ech,ht=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); vider(); cour(); lumiere(); s=creer_nora() if qui=='n' else creer_ilyes()
s.pos=np.array([.2,-6.6,0.]); hz=s.jh[IO['upperleg01.L']][2]
if qui=='n': s.bras('D',(-.235,-.07,hz-.03),(.12,-.25,-1),(1,.1,0),'souple',(-.35,.8,0)); s.bras('G',(.165,-.10,hz+.06),(-.75,-.35,-.6),(-.5,.9,0),'souple',(.9,.55,0)); s.appui('D',.9); s.tourner('tete',z=.10,y=.05); s.expression({'mouth-corner-puller':.45})
else: s.bras('D',(-.26,-.05,hz-.05),(.10,-.2,-1),(1,.1,0),'souple',(-.35,.8,0)); s.bras('G',(.26,-.09,hz-.02),(-.08,-.25,-1),(-1,.1,0),'souple',(.35,.8,0)); s.appui('G',.9); s.tourner('tete',z=-.10,y=-.04); s.expression({'mouth-corner-puller':.3,'eyebrows-left-up':.3})
s.decal=s.decal*[1,1,.3]+[0,0,.006]; s.appliquer(); P=np.array(s.pos); eclairer(P+[0,0,1.4]); z=(s.monde(s.G[IO['head']]@(s._oc['L']-s.jh[IO['head']])+s.T[IO['head']]))[2]; h=s.taille
V={'face':(P+[-.45,-4.5,1.0],P+[0,0,h*.52],88),'profil':(P+[-4.5,-.35,1.0],P+[0,0,h*.52],88),'visage':(P+[-.38,-1.45,z+.03],P+[0,0,z-.045],112)}
for v in sys.argv[5].split(','):
    p,c,f=V[v]; camera(p,c,f,net=P+[0,-.08,z] if v=='visage' else P+[0,0,1],f=1.6 if v=='visage' else 1.2); rendre(f'{S}/{qui}_{v}.png',ht*9//16,ht,ech)
