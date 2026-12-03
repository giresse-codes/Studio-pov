import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/jetbrains-mono/800.css';
import {useState} from 'react';
import {continueRender, delayRender} from 'remotion';

export const POLICE = '"JetBrains Mono", monospace';

/** Bloque le rendu tant que JetBrains Mono n'est pas chargée (indispensable pour dessiner dans un canvas). */
export const usePoliceChargee = (): boolean => {
  const [pret, setPret] = useState(false);
  useState(() => {
    const h = delayRender('Police JetBrains Mono');
    Promise.all([document.fonts.load(`800 64px ${POLICE}`), document.fonts.load(`700 64px ${POLICE}`)])
      .then(() => {
        setPret(true);
        continueRender(h);
      })
      .catch(() => continueRender(h));
    return null;
  });
  return pret;
};
