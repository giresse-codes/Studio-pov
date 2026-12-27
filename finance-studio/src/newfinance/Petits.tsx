import React from 'react';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {entree, prog, useT} from '../composants/anim';
import {C, H} from '../style';
import {TexteNeon} from './FaceCam';

/** Petits éléments communs aux cartes et écrans entiers du format FACE CAMÉRA. */

export const SOL = H * 0.78;

export const Icone: React.FC<{nom: NomIcone; couleur?: string; l: number; h?: number}> = ({nom, couleur = 'blanc', l, h = l}) => (
  <div style={{width: l, height: h, flex: 'none'}}>
    <IconeNeon nom={nom} couleur={couleur} epaisseur={4} remplissage={0.1} carre={false} />
  </div>
);

export const Coche: React.FC<{a: number; taille?: number}> = ({a, taille = 44}) => {
  const t = useT();
  return (
    <div style={{width: taille, height: taille, flex: 'none', opacity: t > a ? 1 : 0}}>
      <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={prog(t, a, 0.4)} />
    </div>
  );
};

export const Badge: React.FC<{couleur: 'vert' | 'rouge' | 'bleu' | 'or'; taille?: number; a?: number; children: React.ReactNode}> = ({couleur, taille = 30, a = -1, children}) => {
  const e = entree(useT(), a, 0.35, 10);
  return (
    <div style={{border: `3px solid ${C[couleur]}`, borderRadius: 40, padding: '8px 24px', boxShadow: `0 0 14px ${C[couleur]}55`, background: 'rgba(6,9,15,0.9)', opacity: e.opacity, transform: e.transform, whiteSpace: 'nowrap'}}>
      <TexteNeon couleur={couleur} taille={taille}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** Élément qui entre en douceur (fondu + léger glissement) à l'instant `a`. */
export const Entre: React.FC<{a: number; style?: React.CSSProperties; children: React.ReactNode}> = ({a, style, children}) => {
  const e = entree(useT(), a, 0.35, 14);
  return <div style={{...style, opacity: e.opacity, transform: e.transform}}>{children}</div>;
};

/** Contenu d'un écran entier + son reflet au sol (positions en pixels d'écran, bas des objets à `SOL`). */
export const Reflet: React.FC<{children: React.ReactNode}> = ({children}) => (
  <>
    {children}
    <div style={{position: 'absolute', left: 0, right: 0, top: SOL, height: 300, overflow: 'hidden', opacity: 0.22, WebkitMaskImage: 'linear-gradient(180deg, #000, transparent 80%)', maskImage: 'linear-gradient(180deg, #000, transparent 80%)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -SOL, height: 2 * SOL, transform: 'scaleY(-1)'}}>{children}</div>
    </div>
  </>
);
