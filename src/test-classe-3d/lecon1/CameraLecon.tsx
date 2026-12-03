import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect} from 'react';
import {Easing, useCurrentFrame} from 'remotion';

/* Caméra par plans : à la frame f, elle part vers (pos, cible) en d frames (ease-in-out). */

type V3 = [number, number, number];
export type PlanCam = {f: number; pos: V3; cible: V3; d?: number};

const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const camA = (plans: PlanCam[], frame: number) => {
  let pos = plans[0].pos;
  let cible = plans[0].cible;
  for (let i = 1; i < plans.length; i++) {
    const p = plans[i];
    if (frame < p.f) break;
    const t = Easing.inOut(Easing.cubic)(Math.min(1, (frame - p.f) / Math.max(1, p.d ?? 30)));
    pos = mix(pos, p.pos, t);
    cible = mix(cible, p.cible, t);
  }
  return {pos, cible};
};

export const CameraLecon: React.FC<{plans: PlanCam[]; derive?: number}> = ({plans, derive = 1}) => {
  const f = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const {pos, cible} = camA(plans, f);
  // léger mouvement permanent, déterministe
  const dx = Math.sin(f * 0.021) * 0.05 * derive;
  const dy = Math.sin(f * 0.017 + 1) * 0.03 * derive;
  useLayoutEffect(() => {
    camera.position.set(pos[0] + dx, pos[1] + dy, pos[2]);
    camera.lookAt(cible[0] + dx * 0.3, cible[1] + dy * 0.3, cible[2]);
    camera.updateProjectionMatrix();
  });
  return null;
};
