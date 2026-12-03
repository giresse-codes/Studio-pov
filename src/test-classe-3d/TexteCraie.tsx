import {Text} from '@react-three/drei';
import React, {Suspense, useCallback, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import monoUrl from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff';

/*
 * Texte 3D (troika) avec une police monospace locale (JetBrains Mono, sous-ensemble latin :
 * n'utiliser que des caractères latins, sinon troika irait chercher une police de secours sur Internet).
 * Le rendu attend que la police et la mise en page soient prêtes (delayRender) : rendu déterministe.
 * Le texte n'est jamais modifié pendant l'animation : on le révèle avec clipRect (largeur de caractère fixe).
 */

// URL absolue : troika charge la police depuis un web worker, où une URL relative ne se résout pas
const POLICE = new URL(monoUrl, window.location.href).href;

export const LARGEUR_CAR = 0.6; // largeur d'un caractère, en fraction de fontSize

type Props = {
  texte: string;
  position: [number, number, number];
  taille: number;
  couleur?: string;
  visibles?: number; // nombre de caractères révélés
  opacite?: number;
  ancre?: 'left' | 'center';
};

export const TexteCraie: React.FC<Props> = (props) => {
  // le delayRender vit dans ce composant, qui ne se suspend jamais (le <Text> de drei, lui, se suspend
  // le temps de charger la police : son état serait perdu)
  const [handle] = useState(() => delayRender(`Police du tableau : ${props.texte}`));
  const fait = useRef(false);
  const pret = useCallback(() => {
    if (!fait.current) {
      fait.current = true;
      continueRender(handle);
    }
  }, [handle]);
  return (
    <Suspense fallback={null}>
      <TexteTroika {...props} onSync={pret} />
    </Suspense>
  );
};

const TexteTroika: React.FC<Props & {onSync: () => void}> = ({texte, position, taille, couleur = '#f5f3ea', visibles, opacite = 1, ancre = 'left', onSync}) => {
  const largeur = visibles === undefined ? 1e3 : visibles * taille * LARGEUR_CAR;
  return (
    <Text
      font={POLICE}
      position={position}
      fontSize={taille}
      color={couleur}
      anchorX={ancre}
      anchorY="middle"
      clipRect={ancre === 'left' ? [-0.01, -10, largeur, 10] : undefined}
      fillOpacity={opacite}
      onSync={onSync}
    >
      {texte}
    </Text>
  );
};
