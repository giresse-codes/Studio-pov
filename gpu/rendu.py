"""Rendu sur carte graphique (Google Colab), reprenable. Lit gpu/taches.json.
  python gpu/rendu.py essai   <video> <qualité> <dossier Drive>
  python gpu/rendu.py tout    <video> <qualité> <dossier Drive> [processus=2]
  python gpu/rendu.py montage <video> <qualité> <dossier Drive>"""
import json, os, re, shutil, subprocess, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
R0 = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.chdir(R0)
QUAL = {'mini': (108, 192, 1), 'test': (540, 960, 16), 'belle': (1188, 2112, 96), 'max': (1188, 2112, 224)}
act, video, qual, drive = sys.argv[1:5]; T = json.load(open('gpu/taches.json'))
if video not in T: sys.exit(f'Vidéo inconnue : {video}. Disponibles : {", ".join(T)}')
V = T[video]; l, h, e = QUAL[qual]; LOC = os.path.join(R0, V['dossier']); DR = os.path.join(drive, video, qual); IM = os.path.join(DR, 'images'); os.makedirs(LOC, exist_ok=True); os.makedirs(IM, exist_ok=True)
EXT = ('.png', '.webp', '.json')
def liste(d): return {f for f in os.listdir(d) if f.endswith(EXT) and '.tmp' not in f and '.fin' not in f}
verrou = threading.Lock()
def copier(a, b, tous=False):
    """Copie ce qui manque, sans jamais laisser un fichier à moitié écrit."""
    with verrou:
        for f in sorted(liste(a)):
            p, q = os.path.join(a, f), os.path.join(b, f)
            if os.path.exists(q) and not (f.endswith('.json') and os.path.getmtime(p) > os.path.getmtime(q)): continue
            if not tous and time.time()-os.path.getmtime(p) < 2: continue
            shutil.copy(p, q+'.part'); os.replace(q+'.part', q)
def preparer():
    marque = os.path.join(LOC, '.qualite')
    if (open(marque).read() if os.path.exists(marque) else None) != qual:   # autre qualité : on repart d'un dossier vide, les images restent sur Drive
        for f in liste(LOC): os.remove(os.path.join(LOC, f))
        open(marque, 'w').write(qual)
    copier(IM, LOC, True)
def lancer(plan, env=None):
    c = [x.format(plan=plan, dossier=LOC, l=l, h=h, e=e) for x in V.get('commandes', {}).get(plan, V['commande'])]
    return subprocess.Popen([sys.executable, *c], env={**os.environ, **{k: v.format(dossier=LOC) for k, v in V.get('env', {}).items()}, **(env or {})}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors='replace')
def suivre(p, plan):
    fin = []
    for x in p.stdout:
        x = x.rstrip(); fin = (fin+[x])[-14:]
        if re.match(r'(pose|PLAN|IMAGE|CARTE|carte)', x): print(time.strftime('%H:%M'), x, flush=True)
    return p.wait(), fin
def plan_entier(plan):
    vide = 0
    while True:   # certains scripts avancent par paquets : on relance tant que des images arrivent
        n = len(liste(LOC)); av = {f for f in liste(LOC) if re.match(re.escape(plan)+r'[_0-9.]', f)}; r, fin = suivre(lancer(plan), plan); ap = {f for f in liste(LOC) if re.match(re.escape(plan)+r'[_0-9.]', f)}
        if r: 
            vide += 1; print(f'!! {plan} : arrêt (code {r})', *fin[-6:], sep='\n   ', flush=True)
            if vide > 2: return plan
        elif ap == av or any('complet' in x and x.startswith('PLAN') for x in fin): return None
def poses(): return sum(V['poses'].values())
if act == 'essai':
    preparer(); p0 = V['essai']; D = os.path.join(R0, 'rendus', 'essai'); shutil.rmtree(D, ignore_errors=True); os.makedirs(D); LOC = D; t0 = time.time(); p = lancer(p0); n = 0; t1 = None; dates = []
    carte = False
    for x in p.stdout:
        x = x.rstrip(); carte |= x.startswith('CARTE')
        if re.match(r'(pose|PLAN|IMAGE|CARTE|carte|Error|Traceback|.*Error)', x): print(x, flush=True)
        if re.match(r'(pose|IMAGE)', x): dates.append(time.time())
        if len(dates) == 3: p.kill(); break
    p.wait()
    if not carte: print('ATTENTION : calcul sur processeur, la carte graphique n\'a pas été trouvée. Vérifie le type d\'exécution (T4 GPU).')
    if not dates: sys.exit("Aucune image : copie ce qui s'affiche au-dessus et envoie-le à Claude.")
    c = (dates[-1]-dates[0])/(len(dates)-1) if len(dates) > 1 else dates[0]-t0; im = sorted(f for f in os.listdir(D) if f.endswith(('.png', '.webp')) and '.tmp' not in f)
    shutil.copy(os.path.join(D, im[0]), os.path.join(DR, 'essai'+os.path.splitext(im[0])[1])); fait = len([f for f in liste(IM) if not f.endswith('.json')]); print(f"\nPremière image : {dates[0]-t0:.0f} s. Ensuite : {c:.0f} s par image.\nVidéo entière : au plus {poses()} images, environ {(c*poses()+(dates[0]-t0-c)*len(V['poses']))/3600:.1f} h avec un seul processus. Déjà sur Drive : {fait}.")
elif act == 'tout':
    preparer(); np_ = int(sys.argv[5]) if len(sys.argv) > 5 else 2; stop = threading.Event()
    def sauver():
        while not stop.wait(15):
            try: copier(LOC, IM)
            except Exception as x: print('sauvegarde Drive à réessayer :', x, flush=True)
    th = threading.Thread(target=sauver, daemon=True); th.start(); t0 = time.time()
    with ThreadPoolExecutor(np_) as ex: rates = [p for p in ex.map(plan_entier, V['poses']) if p]
    stop.set(); th.join(); copier(LOC, IM, True); print(f'\nTerminé en {(time.time()-t0)/60:.0f} min. {len([f for f in liste(IM) if not f.endswith(".json")])} images sur Drive.', ('Plans en échec : '+', '.join(rates)) if rates else 'Aucun échec.'); sys.exit(1 if rates else 0)
elif act == 'montage':
    preparer(); vx = V.get('voix')
    if vx and not os.path.exists(vx):
        s = next((os.path.join(drive, video, f) for f in os.listdir(os.path.join(drive, video)) if f.lower().startswith('voix.')), None)
        if not s: sys.exit(f'Il manque la voix. Dépose-la sur Google Drive ici : {os.path.join(drive, video)}/voix.mp3 (ou .wav), puis relance cette case.')
        os.makedirs(os.path.dirname(vx), exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, vx], check=True)
    for c in V['montage']: subprocess.run([sys.executable if x == 'python' else x for x in c], check=True)
    f = os.path.join(DR, os.path.basename(V['sortie'])); shutil.copy(V['sortie'], f); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', 'fps=1/3,scale=270:-1,tile=7x5', '-frames:v', '1', os.path.join(DR, 'planche.jpg')]); print('VIDEO', f)
