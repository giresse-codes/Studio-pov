"""Série 2, partie 1 : petites retouches sur les images calculées (une seule fois, l'original est gardé dans orig/).
Le visage sous la capuche reste dans l'ombre ; le joint noir du trottoir entre les jambes disparaît."""
import os, glob, shutil, numpy as np; from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rendus', '2.1'); O = os.path.join(R, 'orig'); os.makedirs(O, exist_ok=True)
def lire(n):
    a = f'{O}/{n}.png'
    if not os.path.exists(a): shutil.copy(f'{R}/{n}.png', a)
    return np.asarray(Image.open(a).convert('RGB'), np.float32)
def joint(A, x0, x1, y0, y1):
    B = A.copy(); u = np.linspace(0, 1, x1-x0)[None, :, None]; g, d = A[y0:y1, x0-3:x0].mean(1)[:, None], A[y0:y1, x1:x1+3].mean(1)[:, None]; B[y0:y1, x0:x1] = g*(1-u)+d*u+np.random.default_rng(1).normal(size=(y1-y0, x1-x0, 1))*1.5; return B
y, x = np.mgrid[0:1280, 0:720]; r = np.hypot((x-320)/31, (y-637)/43); M = (1-.90*np.clip((1.12-r)/.35, 0, 1))[..., None]
ref = lire('fenetre_016'); ref2 = joint(ref, 326, 340, 852, 969)*M
for f in sorted(glob.glob(f'{R}/fenetre_*.png')):
    n = os.path.basename(f)[:-4]; A = lire(n); from scipy.ndimage import gaussian_filter as gf; m = (gf(np.abs(A-ref).mean(2), 1.5) < 9)[..., None]; Image.fromarray(np.clip(np.where(m, A*(1-(np.abs(ref2-ref).max(2, keepdims=True) > .5))+ref2*(np.abs(ref2-ref).max(2, keepdims=True) > .5), A), 0, 255).astype(np.uint8)).save(f)
Image.fromarray(np.clip(joint(lire('manteau_000'), 338, 384, 901, 1280), 0, 255).astype(np.uint8)).save(f'{R}/manteau_000.png')
