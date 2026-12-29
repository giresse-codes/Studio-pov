"""Banque de vrais sons (sons/banque/, hors du dépôt public). Tout est en stéréo 48 kHz.
  son('cles', .5, 1.2)            extrait calé en crête        musique('triste', 0, 12)   extrait calé en volume perçu"""
import os, subprocess, functools, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 48000; _I = os.path.dirname(os.path.abspath(__file__))
B = next((d for d in (os.environ.get('BANQUE_SONS', ''), os.path.join(_I, '..', 'sons'), '/home/user/sons-a-ta-place/sons', os.path.join(_I, '..', 'sons', 'banque')) if d and os.path.exists(os.path.join(d, 'cles.mp3'))), '')   # dépôt privé sons-a-ta-place
@functools.lru_cache(40)
def lire(nom):
    ch = nom if os.path.sep in nom else os.path.join(B, nom+'.mp3')
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ch, '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, '<i2').reshape(-1, 2).astype(np.float64)/32768
def filtre(x, bas=None, haut=None):
    if bas: x = sosfiltfilt(butter(2, bas, 'high', fs=SR, output='sos'), x, axis=0)
    if haut: x = sosfiltfilt(butter(2, haut, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def fondu(x, a, b):
    t = np.arange(len(x))/SR; T = len(x)/SR; return x*(np.clip(t/max(a, 1e-3), 0, 1)*np.clip((T-t)/max(b, 1e-3), 0, 1))[:, None]
def son(nom, a=0, b=None, fa=.006, fb=.08, bas=45, haut=None):
    x = lire(nom)[int(a*SR):int(b*SR) if b else None]; x = filtre(x, bas, haut); return fondu(x/np.abs(x).max(), fa, fb)
def musique(nom, a, d, fa=.8, fb=.05, bas=70):
    """Même volume perçu pour toutes : mesuré au-dessus de 250 Hz (ce qu'un téléphone fait entendre)."""
    x = filtre(lire(nom)[int(a*SR):int((a+d)*SR)], bas); y = filtre(x, 250); p = np.sqrt((y**2).mean())+.35*np.sqrt((x**2).mean()); return fondu(x/p, fa, fb)
def ambiance(nom, a, b, d, fa=.25, fb=.12, bas=60):
    """Fond continu de d secondes tiré de l'extrait a-b, bouclé en fondu enchaîné, volume perçu constant."""
    x = filtre(lire(nom)[int(a*SR):int(b*SR)], bas); x = x/np.sqrt((filtre(x, 200)**2).mean()); k = int(.6*SR); n = int(d*SR); r = np.sqrt(np.linspace(0, 1, k))[:, None]; o = x.copy()
    while len(o) < n: o = np.concatenate([o[:-k], o[-k:]*r[::-1]+x[:k]*r, x[k:]])
    return fondu(o[:n], fa, fb)
def poser(m, s, t, g=1.):
    i = int(t*SR); s = s[:max(0, len(m)-i)]; m[i:i+len(s)] += s*g
def enveloppe(v, lisse=.12):
    k = int(lisse*SR); e = np.abs(v).mean(1); c = np.cumsum(np.pad(e, (k, 0))); return np.pad((c[k:]-c[:-k])/k, (0, max(0, len(v)-len(c)+k)))[:len(v)]
def ecrire(ch, x):
    import wave
    w = wave.open(ch, 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes()); w.close()
