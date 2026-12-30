"""Montage « À ta place » : poses 12/s -> vidéo 24 i/s 1080x1920, caméra lente, compteurs, sous-titres mot à mot, sons synthétisés."""
import numpy as np, os, math, subprocess, wave
from PIL import Image, ImageDraw, ImageFont, ImageFilter
L, H, IPS = 1080, 1920, 24
POL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marque', 'polices', 'BricolageGrotesque-ExtraBold.ttf')
CREME = (246, 238, 222)

def cadrer(im, zoom=1., dx=0., dy=0.):
    """Recadrage sous-pixel dans une image calculée 10 % plus large : zoom lent, glissement, tremblement."""
    w, h = im.size; k = zoom*1.02; cw, ch = w/k, h/k; x = min(max((w-cw)/2+dx*w, 0), w-cw); y = min(max((h-ch)/2+dy*h, 0), h-ch)
    return im.transform((L, H), Image.AFFINE, (cw/L, 0, x, 0, ch/H, y), Image.BICUBIC).filter(ImageFilter.UnsharpMask(1.6, 45, 2))

def etiquette(im, ch, x, y, angle, haut, droite=False, t=1.):
    """Plaque d'argile posée de travers ; t de 0 à 1 : elle tombe et rebondit."""
    e = Image.open(ch).convert('RGBA'); k = haut/e.height; pop = 1+.16*math.exp(-6*t)*math.cos(12*t) if t < 1 else 1; k *= pop
    e = e.resize((int(e.width*k), int(e.height*k)), Image.LANCZOS).rotate(angle, Image.BICUBIC, expand=True); px = int(x-e.width if droite else x); py = int(y-(1-min(1, t*4))*60)
    a = e.getchannel('A'); om = Image.new('RGBA', im.size, (0, 0, 0, 0)); om.paste((4, 6, 14, 150), (px+7, py+12), a); im.alpha_composite(om.filter(ImageFilter.GaussianBlur(11))); im.alpha_composite(e, (max(0, px), max(0, py)))

def sous_titre(im, mots, actif, cle, taille=84, y=.68, coul=(84, 150, 255)):
    f = ImageFont.truetype(POL, taille); d = ImageDraw.Draw(im); esp = taille*.27; ligs = [[]]; larg = 0
    for i, m in enumerate(mots):
        w = d.textlength(m, f)
        if larg+w > 800 and ligs[-1]: ligs.append([]); larg = 0
        ligs[-1].append((i, m, w)); larg += w+esp
    couche = Image.new('RGBA', im.size, (0, 0, 0, 0)); dc = ImageDraw.Draw(couche); pos = []; yy = y*H
    for l in ligs:
        x = 500-(sum(w for *_, w in l)+esp*(len(l)-1))/2      # centré dans la zone libre (bouton TikTok à droite)
        for i, m, w in l:
            if i <= actif: pos.append((x, yy, m, m.strip(' \u00a0\u202f.,!?…:«»').lower() in cle, i == actif))
            x += w+esp
        yy += taille*1.08
    for x, yy, m, *_ in pos: dc.text((x, yy+5), m, font=f, fill=(0, 0, 0, 235), anchor='lm', stroke_width=5, stroke_fill=(0, 0, 0, 200))
    im.alpha_composite(couche.filter(ImageFilter.GaussianBlur(9))); im.alpha_composite(couche.filter(ImageFilter.GaussianBlur(3)))
    for x, yy, m, c, a in pos: ImageDraw.Draw(im).text((x, yy-(3 if a else 0)), m, font=f, fill=coul if c else CREME, anchor='lm')

# --- Sons synthétisés (libres de droits) ------------------------------------------------
SR = 48000
def _filtre(x, bas=None, haut=None):
    from scipy.signal import butter, sosfilt
    if haut: x = sosfilt(butter(2, haut, 'highpass', fs=SR, output='sos'), x)
    if bas: x = sosfilt(butter(2, bas, 'lowpass', fs=SR, output='sos'), x)
    return x
def pluie(d, g=1):
    r = np.random.default_rng(g); n = int(d*SR); x = _filtre(r.normal(size=n), 5200, 500)*.05+_filtre(r.normal(size=n), 420)*.10
    for _ in range(int(d*26)):
        i = r.integers(0, n-2400); t = np.arange(2400)/SR; x[i:i+2400] += r.uniform(.01, .05)*np.sin(2*np.pi*r.uniform(900, 2600)*t*(1+3*t))*np.exp(-t*r.uniform(140, 320))
    return x
def tonnerre(d=3.2, g=2):
    r = np.random.default_rng(g); n = int(d*SR); t = np.arange(n)/SR; c = _filtre(r.normal(size=n), 3500, 200)*np.exp(-t*16)*.55
    e = sum(a*np.exp(-((t-u)/s)**2) for a, u, s in ((1, .12, .12), (.7, .45, .25), (.5, 1.0, .4), (.3, 1.8, .6))); return c+_filtre(r.normal(size=n), 110)*e*2.6
def cliquetis(g=3, f=1.):
    r = np.random.default_rng(g); n = int(.7*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for u in sorted(r.uniform(0, .22, 4)):
        for fr in (2310, 3470, 4920, 6630, 8210): q = np.maximum(t-u, 0); x += (t > u)*r.uniform(.3, 1)*np.sin(2*np.pi*fr*f*r.uniform(.98, 1.02)*q)*np.exp(-q*r.uniform(16, 42))*.05
    return x
def nappe(d, fin):
    """Nappe très basse qui s'arrête net sur la révélation."""
    n = int(d*SR); t = np.arange(n)/SR; x = sum(a*np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*v*t)) for f, a, v in ((55, .5, .11), (82.4, .3, .17), (110.3, .18, .23), (130.8, .12, .13))); return _filtre(x, 600)*np.clip(t/1.2, 0, 1)*np.clip((fin-t)/.05, 0, 1)*.10
def souffle_grave(): t = np.arange(int(1.4*SR))/SR; return np.sin(2*np.pi*(62*t-14*t*t))*np.exp(-t*3.2)*.55
def poser(m, s, t, g=1.):
    i = int(t*SR); s = s[:max(0, len(m)-i)]; m[i:i+len(s)] += s*g
def ecrire_wav(ch, x):
    w = wave.open(ch, 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes()); w.close()
def lire_audio(ch, d=None):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', ch, *(['-t', str(d)] if d else []), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2').astype(np.float32)/32768
def gain_lufs(son, cible=-14.):
    """Gain mesuré puis limiteur : volume juste même sur un extrait court."""
    g = 0.
    for _ in range(4):
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', son, '-af', f'volume={g:.2f}dB,alimiter=limit=0.8:level=0,ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        g += cible-float(r.rsplit('I:', 1)[1].split()[0])
    return f'volume={g:.2f}dB,alimiter=limit=0.8:level=0'
def encoder(images, son, sortie, crf=16):
    af = gain_lufs(son)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{L}x{H}', '-r', str(IPS), '-i', '-', '-i', son, '-af', af, '-ar', '48000', '-c:v', 'libx264', '-crf', str(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sortie], stdin=subprocess.PIPE)
    for im in images: p.stdin.write(im.convert('RGB').tobytes())
    p.stdin.close(); assert p.wait() == 0

# --- Sous-titres et sons pour une partie entière ---------------------------------------
def groupes(mots, fin):
    """2 à 4 mots par écran, coupés sur le sens : ponctuation, silences, jamais un petit mot en fin d'écran."""
    petits = {'la', 'le', 'les', 'de', 'un', 'une', 'et', 'qui', 'que', 'a', 'à', 'est', 'ne', "n'a", "s'est", 'il', "qu'il", 'elle', 'tu', 'te', 'ta', 'ton', 'au', 'ce', 'lui', 'pour', 'dans', 'sous', 'met', "c'est", 'y', 'avait', 'ans', "m'a", 'vingt-deux', 'en', 'chaque', 'pas'}
    F = [[]]
    for w in mots:
        g = F[-1]
        if g and (g[-1]['m'].rstrip('\u00a0»')[-1] in '.,?!…:' and w['d']-g[-1]['f'] > .12 or w['d']-g[-1]['f'] > .55 or g[-1]['m'].rstrip('\u00a0»')[-1] in '.?…:'): F.append([]); g = F[-1]
        g.append(w)
    G = []
    for f in F:
        n = len(f); best = [(0, None)]+[(1e9, None)]*n
        for b in range(1, n+1):
            for a in range(max(0, b-4), b):
                c = len(' '.join(q['m'] for q in f[a:b])); k = b-a; e = best[a][0]+1+(3 if k == 1 and n > 1 else 0)+(4 if c > 24 else 0)+(2.5 if b < n and f[b-1]['m'].lower() in petits else 0)+(-1 if b < n and f[b-1]['m'][-1] == ',' else 0)+(1.5 if any(q['m'][-1] == ',' for q in f[a:b-1]) else 0)
                if e < best[b][0]: best[b] = (e, a)
        b, L_ = n, []
        while b: a = best[b][1]; L_.append(f[a:b]); b = a
        G += L_[::-1]
    return [(g[0]['d'], min(G[i+1][0]['d'] if i+1 < len(G) else fin, g[-1]['f']+.55), g) for i, g in enumerate(G)]
def bruit_court(d, bas, haut, att=.01, dec=8, g=1):
    n = int(d*SR); t = np.arange(n)/SR; return _filtre(np.random.default_rng(g).normal(size=n), bas, haut)*np.minimum(1, t/att)*np.exp(-t*dec)
def tic(k=0): return bruit_court(.06, 5200, 1700, .0005, 95, 5+k)*1.2+.12*np.sin(2*np.pi*(2100-300*k)*np.arange(int(.06*SR))/SR)*np.exp(-np.arange(int(.06*SR))/SR*90)
def papier_son(d=.6, g=1):
    r = np.random.default_rng(g); x = np.zeros(int(d*SR))
    for _ in range(int(26*d)): poser(x, bruit_court(.09, 9000, 1500, .002, 45, int(r.integers(1e6))), r.uniform(0, d-.1), r.uniform(.1, .7))
    return x*.5
def etoffe(d=.7, g=1): n = int(d*SR); return _filtre(np.random.default_rng(g).normal(size=n), 2400, 350)*np.sin(np.pi*np.arange(n)/n)**2*.5
def carton_son(g=1): return bruit_court(.5, 1500, 140, .03, 7, g)*.9+papier_son(.5, g)*.4
def metal_son(f=1., d=2.2, g=1):
    n = int(d*SR); t = np.arange(n)/SR; r = np.random.default_rng(g); return sum(a*np.sin(2*np.pi*q*f*t+r.uniform(0, 6))*np.exp(-t*k) for q, a, k in ((187, .5, 3), (311, .4, 4), (523, .3, 5), (871, .22, 7), (1390, .15, 10), (2230, .08, 14)))+bruit_court(d, 3000, 200, .001, 30, g)
def grincement(d=.9, g=1): n = int(d*SR); t = np.arange(n)/SR; f = 330+90*np.sin(2*np.pi*.9*t)+30*np.sin(2*np.pi*7*t); ph = np.cumsum(f)/SR; return _filtre(((ph*2 % 1)-.5)*(.6+.4*np.sin(2*np.pi*23*t)), 2600, 500)*np.sin(np.pi*t/d)*.3
def plouf():
    n = int(1.6*SR); t = np.arange(n)/SR; x = bruit_court(1.6, 1800, 180, .004, 6, 4)*1.3; r = np.random.default_rng(6)
    for _ in range(12): u = r.uniform(.08, .8); q = np.maximum(t-u, 0); x += (t > u)*np.sin(2*np.pi*(r.uniform(380, 900)*q+900*q*q))*np.exp(-q*26)*.16
    return x
def moteur(d, f0=62, f1=80): n = int(d*SR); t = np.arange(n)/SR; ph = np.cumsum(np.linspace(f0, f1, n))/SR; return _filtre(sum(np.sin(2*np.pi*ph*k+.4*np.sin(k*t*3))/k for k in (1, 2, 3, 5)), 420)*.35+_filtre(np.random.default_rng(3).normal(size=n), 900, 200)*.12
def coeur(d, bpm=66):
    x = np.zeros(int(d*SR)); t = np.arange(int(.3*SR))/SR; b = np.sin(2*np.pi*(58*t-40*t*t))*np.exp(-t*17); u = 0
    while u < d-.4: poser(x, b, u, 1); poser(x, b, u+.24, .65); u += 60/bpm
    return x
def ronron(d, f=100): t = np.arange(int(d*SR))/SR; return sum(a*np.sin(2*np.pi*f*k*t) for k, a in ((1, .5), (2, .3), (3, .15), (6, .06)))*.15
def bord(x, a=.15, b=.2): n = len(x); t = np.arange(n)/SR; return x*np.minimum(1, t/a)*np.minimum(1, (n/SR-t)/b)
