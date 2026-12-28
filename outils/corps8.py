"""Corps du voisin sans les points de chemise qui percent le gilet dans le dos : public/objets/p8-corps.bin."""
import json
import numpy as np
b = bytearray(open('public/objets/p4-voisin-corps.bin', 'rb').read()); e = json.loads(b[:128].decode().strip('\0 \n')); n = e['nv']
P = np.frombuffer(b, '<f4', n * 3, 128).reshape(-1, 3); C = np.frombuffer(b, '<f4', n * 3, 128 + n * 12).reshape(-1, 3).copy()
G = np.array((.26, .035, .045)); chemise = (C[:, 2] > C[:, 0]) & (np.abs(C[:, 2] - .66) < .12); k = chemise & (P[:, 2] > 0) & (P[:, 1] < 143.5)
print(n, 'points ;', chemise.sum(), 'de chemise ;', k.sum(), 'repeints ; y', P[k][:, 1].min(), P[k][:, 1].max()); C[k] = G
b[128 + n * 12:128 + n * 24] = C.astype('<f4').tobytes(); open('public/objets/p8-corps.bin', 'wb').write(b)
