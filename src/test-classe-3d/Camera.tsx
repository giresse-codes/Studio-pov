import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect} from 'react';
import {useCurrentFrame} from 'remotion';
import {SALLE} from './Salle';
import {cles, T} from './timing';

/* Caméra pilotée par la frame : plan large → zoom sur le tableau → tableau plein cadre → dézoom. */

type V3 = [number, number, number];

const LARGE_POS: V3 = [0.4, 2.75, 8.4];
const LARGE_CIBLE: V3 = [0, 1.7, -1.6];
const B = SALLE.tableau;
const TABLEAU_POS: V3 = [B.x, B.y, B.z + 6.1];
const TABLEAU_CIBLE: V3 = [B.x, B.y, B.z];
const FIN_POS: V3 = [0.35, 2.35, 6.3];
const FIN_CIBLE: V3 = [-0.2, 1.5, -1.2];

const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const CameraClasse: React.FC = () => {
  const f = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const set = useThree((s) => s.set);

  const zoom = cles(f, [[T.zoomDebut, 0], [T.zoomFin, 1]]);
  const dezoom = cles(f, [[T.dezoomDebut, 0], [T.dezoomFin, 1]]);
  // léger mouvement permanent (déterministe)
  const derive: V3 = [Math.sin(f * 0.02) * 0.25 * (1 - zoom + dezoom), Math.sin(f * 0.015) * 0.08, 0];
  const deriveTableau: V3 = [Math.sin(f * 0.03) * 0.02, Math.sin(f * 0.025) * 0.015, 0];

  let pos = mix(mix(LARGE_POS, TABLEAU_POS, zoom), FIN_POS, dezoom);
  let cible = mix(mix(LARGE_CIBLE, TABLEAU_CIBLE, zoom), FIN_CIBLE, dezoom);
  pos = [pos[0] + derive[0] + deriveTableau[0], pos[1] + derive[1] + deriveTableau[1], pos[2] - (f < T.zoomDebut ? f * 0.004 : 0)];
  cible = [cible[0] + derive[0] * 0.3, cible[1], cible[2]];

  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.lookAt(...cible);
    camera.updateProjectionMatrix();
    set({camera});
  });
  return null;
};
