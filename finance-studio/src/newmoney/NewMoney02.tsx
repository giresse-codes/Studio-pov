import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-02-mots.json';
import {Bonhomme} from '../composants/Bonhomme';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Decor, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, couleur as resoudre, halo} from '../style';
import {HookGrand, MorceauHook, TexteNeon} from '../newfinance/FaceCam';
import {Camera, CleCamera, Couche, Particules} from '../newfinance/Profondeur';
import {PieceDollar} from './Elements';

// New Money #2 — The call from your own bank. Format 2,5D : le téléphone géant vibre vers la caméra,
// on traverse la vitre et on découvre l'ombre qui tient un masque ; puis LE geste : raccrocher.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const DUREE_NM02 = 60.8;
const FIN_HOOK = w(9) - 0.05;

const HOOK: MorceauHook[][] = [
  [{t: 'THE CALL COMES FROM'}],
  [{t: "YOUR BANK'S"}],
  [{t: 'REAL NUMBER.', c: 'or', k: 1.4}],
  [{t: "IT'S STILL A"}, {t: 'SCAM.', c: 'rouge'}],
];

const PHRASES: Phrase[] = [
  {debut: 9, couleurs: {'10': 'or'}},
  {debut: 12, couleurs: {'16': 'or', '17': 'or'}},
  {debut: 18, couleurs: {'20': 'rouge', '21': 'rouge'}},
  {debut: 25, couleurs: {'30': 'or', '31': 'or'}},
  {debut: 32, couleurs: {'32': 'rouge'}},
  {debut: 33, couleurs: {'38': 'rouge'}},
  {debut: 39, couleurs: {'42': 'rouge', '49': 'or'}},
  {debut: 53, couleurs: {'56': 'rouge'}},
  {debut: 57, couleurs: {'64': 'rouge'}},
  {debut: 65, couleurs: {'80': 'rouge', '81': 'rouge'}},
  {debut: 82, couleurs: {'87': 'rouge'}},
  {debut: 88, couleurs: {'93': 'rouge', '94': 'rouge', '95': 'rouge', '96': 'rouge', '97': 'rouge'}},
  {debut: 99, couleurs: {'101': 'rouge'}},
  {debut: 106, couleurs: {'108': 'or', '109': 'or'}},
  {debut: 110, couleurs: {'110': 'rouge', '111': 'rouge'}},
  {debut: 112, couleurs: {'117': 'rouge', '118': 'rouge'}},
  {debut: 119, couleurs: {'121': 'bleu'}},
  {debut: 122, couleurs: {'125': 'vert', '129': 'vert', '132': 'vert'}},
  {debut: 133, couleurs: {'139': 'vert'}},
  {debut: 146, couleurs: {'150': 'bleu'}},
  {debut: 155, couleurs: {'160': 'vert', '161': 'vert'}},
  {debut: 162, couleurs: {'165': 'or', '166': 'or', '167': 'or'}},
];

/* ---------- Stations et trajet de la caméra ---------- */
const ZT = 640; // A. téléphone géant
const ZM = 1900; // B. l'ombre au masque
const XB = 1700; // C. la vraie banque
const ZB = 2500;
const ZF = 4300; // D. numéro imité, fuite de données (x = XB)
const ZL = 6100; // E. 3,5 milliards (x = XB)
const XH = 3400; // F. raccrocher
const ZH = 6900;
const XC = 4900; // G/H. attendre, puis la carte
const ZU = 8700; // 159 (x = XC)
const ZQ = 10500; // I. si c'était vrai / faux
const ZE = 12300; // J. l'aîné

const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: 2.6, z: 40},
  {t: w(12) - 0.35, z: 90},
  {t: w(14), z: ZM - 960}, // traverse la vitre
  {t: w(32) - 0.1, z: ZM - 880},
  {t: w(32) + 0.35, z: ZM - 800}, // « Stop. »
  {t: w(39) - 0.35, z: ZM - 860},
  {t: w(41), z: ZB - 900, x: XB},
  {t: w(57) - 0.35, z: ZB - 850, x: XB},
  {t: w(59) + 0.1, z: ZF - 900, x: XB - 40},
  {t: w(65) - 0.2, z: ZF - 880, x: XB - 40},
  {t: w(67), z: ZF - 900, x: XB + 900}, // glisse vers le dossier
  {t: w(88) - 0.5, z: ZF - 850, x: XB + 900},
  {t: w(90), z: ZL - 900, x: XB + 900},
  {t: w(106) - 0.4, z: ZL - 840, x: XB + 900},
  {t: w(108) + 0.2, z: ZH - 900, x: XH},
  {t: w(119) - 0.4, z: ZH - 860, x: XH},
  {t: w(120) + 0.4, z: ZH - 900, x: XC},
  {t: w(122) - 0.3, z: ZH - 850, x: XC},
  {t: w(123) + 0.3, z: ZH - 900, x: XC + 1000},
  {t: w(133) - 0.35, z: ZH - 850, x: XC + 1000},
  {t: w(135) + 0.2, z: ZU - 900, x: XC + 1000},
  {t: w(146) - 0.35, z: ZU - 860, x: XC + 1000},
  {t: w(148) + 0.2, z: ZQ - 900, x: XC + 1000},
  {t: w(162) - 0.35, z: ZQ - 860, x: XC + 1000},
  {t: w(163) + 0.5, z: ZE - 960, x: XC + 1000},
  {t: DUREE_NM02, z: ZE - 860, x: XC + 1000},
];

/* ---------- Objets ---------- */

const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.4}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

const Icone: React.FC<{nom: NomIcone; couleur?: string; intensite?: number; trace?: number; epaisseur?: number}> = (p) => <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />;

const Titre: React.FC<{couleur?: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 34, children}) => (
  <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap'}}>
    {children}
  </TexteNeon>
);

const Combine: React.FC<{couleur: string; rot?: number}> = ({couleur, rot = 0}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', display: 'block'}}>
    <path transform={`rotate(${rot} 50 50)`} d="M26 30 C26 22 32 18 38 20 L44 34 C45 37 43 40 40 41 L36 43 C40 53 47 60 57 64 L59 60 C60 57 63 55 66 56 L80 62 C82 68 78 74 70 74 C44 74 26 56 26 30 Z" fill={couleur} />
  </svg>
);

/** Téléphone 380 x 600. `faux` : numéro qui défile puis FAKED. `fini` : appel terminé. */
const Telephone: React.FC<{reel?: number; faux?: number; defile?: boolean; fini?: number; appui?: number}> = ({reel = 0, faux = 0, defile, fini = 0, appui = 0}) => {
  const t = useT();
  const pulse = 0.5 + 0.5 * Math.sin(t * 7);
  const chiffres = '1-800-555-0142'
    .split('')
    .map((c, i) => (defile && c !== '-' ? String(Math.floor(random(`n${i}-${Math.floor(t * 14)}`) * 10)) : c))
    .join('');
  const cadre = faux > 0.5 ? C.rouge : C.blanc;
  return (
    <div style={{position: 'relative', width: 380, height: 600, boxSizing: 'border-box', borderRadius: 54, border: `6px solid ${cadre}`, background: 'rgba(7,10,17,0.95)', boxShadow: `0 0 26px ${cadre}55`}}>
      <div style={{position: 'absolute', top: 22, left: 134, width: 100, height: 12, borderRadius: 6, background: `${C.blanc}66`}} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - fini}}>
        <div style={{position: 'absolute', top: 72, width: '100%'}}>
          <Titre couleur="gris" taille={24}>
            INCOMING CALL
          </Titre>
        </div>
        <div style={{position: 'absolute', top: 122, left: 119, width: 130, height: 130}}>
          <IconeNeon nom="banque" couleur="bleu" epaisseur={5} remplissage={0.1} carre={false} />
        </div>
        <div style={{position: 'absolute', top: 278, width: '100%'}}>
          <Titre couleur="bleu" taille={46}>
            YOUR BANK
          </Titre>
        </div>
        <div style={{position: 'absolute', top: 350, width: '100%'}}>
          <TexteNeon couleur={faux > 0.5 ? 'rouge' : reel > 0.5 ? 'or' : 'gris'} taille={27} style={{textAlign: 'center', letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>
            {chiffres}
          </TexteNeon>
        </div>
        <div style={{position: 'absolute', left: 90, right: 90, top: 390, padding: '1px 0', borderRadius: 10, border: `3px solid ${C.rouge}`, opacity: faux, transform: `rotate(-4deg) scale(${1.5 - 0.5 * faux})`}}>
          <Titre couleur="rouge" taille={30}>
            FAKED
          </Titre>
        </div>
        <div style={{position: 'absolute', bottom: 48, right: 52, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `4px solid ${C.vert}`, padding: 16, boxShadow: `0 0 ${8 + 14 * pulse}px ${C.vert}88`}}>
          <Combine couleur={C.vert} />
        </div>
      </div>
      <div style={{position: 'absolute', bottom: 48, left: 52, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `4px solid ${C.rouge}`, background: `rgba(255,77,61,${0.08 + 0.6 * appui})`, boxShadow: `0 0 ${10 + 40 * appui}px ${C.rouge}`, padding: 16, transform: `scale(${1 - 0.12 * appui})`, opacity: 1 - 0.5 * fini}}>
        <Combine couleur={appui > 0.5 ? C.blanc : C.rouge} rot={135} />
      </div>
      <div style={{position: 'absolute', top: 200, width: '100%', opacity: fini}}>
        <Titre couleur="vert" taille={44}>
          CALL ENDED
        </Titre>
        <div style={{width: 110, height: 110, margin: '26px auto 0'}}>
          <IconeNeon nom="coche" couleur="vert" epaisseur={8} trace={fini} />
        </div>
      </div>
    </div>
  );
};

/** Le téléphone 380x600 remis à l'échelle. */
const Tel: React.FC<{largeur: number} & React.ComponentProps<typeof Telephone>> = ({largeur, ...p}) => (
  <div style={{width: 380, height: 600, transform: `scale(${largeur / 380})`, transformOrigin: '0 0'}}>
    <Telephone {...p} />
  </div>
);

const Ondes: React.FC<{fin: number}> = ({fin}) => {
  const t = useT();
  return (
    <svg viewBox="0 0 200 100" width="100%" height="100%" style={{overflow: 'visible', opacity: 1 - prog(t, fin, 0.4)}}>
      {[0, 1, 2].map((i) => {
        const k = (t * 1.5 + i / 3) % 1;
        return (
          <g key={i} opacity={(1 - k) * 0.85} stroke={C.blanc} strokeWidth={2.4} fill="none" strokeLinecap="round">
            <path d={`M${26 - k * 24} ${28 - k * 10} Q${16 - k * 24} 50 ${26 - k * 24} ${72 + k * 10}`} />
            <path d={`M${174 + k * 24} ${28 - k * 10} Q${184 + k * 24} 50 ${174 + k * 24} ${72 + k * 10}`} />
          </g>
        );
      })}
    </svg>
  );
};

/** Ombre qui tient un masque devant son visage ; `bas` 0 → 1 : elle le baisse et on voit le vide dessous. */
const Ombre: React.FC<{bas: number}> = ({bas}) => {
  const mx = 100 + 62 * bas;
  const my = 74 + 92 * bas;
  return (
    <svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible'}}>
      <g fill="#070A10" stroke={C.gris} strokeWidth={3.5} strokeOpacity={0.6}>
        <path d="M14 300 C14 196 46 146 100 146 C154 146 186 196 186 300 Z" />
        <path d="M100 14 C138 14 152 48 150 82 C148 122 128 146 100 146 C72 146 52 122 50 82 C48 48 62 14 100 14 Z" />
      </g>
      {/* yeux rouges quand le masque tombe */}
      <g opacity={bas} style={{filter: halo(C.rouge, 0.8)}} stroke={C.rouge} strokeWidth={5} strokeLinecap="round">
        <path d="M76 72 L92 80 M124 72 L108 80" />
      </g>
      {/* bras + manche du masque */}
      <path d={`M176 262 L${mx + 34} ${my + 74}`} stroke={C.gris} strokeOpacity={0.7} strokeWidth={13} strokeLinecap="round" />
      <path d={`M${mx + 34} ${my + 78} L${mx + 22} ${my + 30}`} stroke={C.blanc} strokeWidth={5} strokeLinecap="round" />
      <g transform={`translate(${mx} ${my}) rotate(${bas * 22})`} style={{filter: halo(C.blanc, 0.5)}}>
        <path d="M-38 -34 Q0 -56 38 -34 Q44 20 0 50 Q-44 20 -38 -34 Z" fill="#131B2A" stroke={C.blanc} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-24 -12 Q-15 -22 -6 -12 M6 -12 Q15 -22 24 -12" stroke={C.blanc} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-20 12 Q0 34 20 12" stroke={C.blanc} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Bulle: React.FC<{couleur: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 32, children}) => {
  const c = resoudre(couleur);
  return (
    <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 26, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.92)', boxShadow: `0 0 18px ${c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Titre couleur={couleur} taille={taille}>
        {children}
      </Titre>
    </div>
  );
};

/** SAFE ACCOUNT : panneau qui se fissure (`k`), ses deux moitiés s'écartent et passent au rouge. */
const CompteSur: React.FC<{k: number}> = ({k}) => {
  const c = k > 0.15 ? C.rouge : C.vert;
  // ligne de fissure commune aux deux moitiés (en %)
  const fente = '50% 0%, 46% 22%, 54% 41%, 45% 63%, 53% 82%, 48% 100%';
  const inverse = '48% 100%, 53% 82%, 45% 63%, 54% 41%, 46% 22%, 50% 0%';
  const moitie = (cote: -1 | 1) => (
    <div style={{position: 'absolute', inset: 0, clipPath: cote === -1 ? `polygon(-10% -20%, 50% -20%, ${fente}, 48% 120%, -10% 120%)` : `polygon(110% -20%, 110% 120%, 48% 120%, ${inverse}, 50% -20%)`, transform: `translate(${cote * 22 * k}px, ${(cote === 1 ? 26 : 6) * k}px) rotate(${cote * 5 * k}deg)`}}>
      <div style={{position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${c}`, background: '#0A1019', boxShadow: `0 0 20px ${c}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20}}>
        <div style={{width: 56, height: 56}}>
          <IconeNeon nom="cadenas" couleur={c} epaisseur={6} />
        </div>
        <Titre couleur={c} taille={44}>
          SAFE ACCOUNT
        </Titre>
      </div>
    </div>
  );
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      {moitie(-1)}
      {moitie(1)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: k > 0 && k < 0.5 ? 1 : 0}}>
        <path d="M50 0 L46 22 L54 41 L45 63 L53 82 L48 100" fill="none" stroke={C.blanc} strokeWidth={5} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};

/** Dossier de fuite : NAME, ADDRESS, LAST PURCHASE se remplissent, tampon LEAKED. */
const Dossier: React.FC = () => {
  const t = useT();
  const lignes: Array<[string, NomIcone, number]> = [
    ['YOUR NAME', 'personne', 65],
    ['YOUR ADDRESS', 'pin', 67],
    ['LAST PURCHASE', 'carteBancaire', 69],
  ];
  const k = interpolate(t, [w(80), w(80) + 0.22], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 220, height: 70, borderRadius: '18px 18px 0 0', border: `4px solid ${C.blanc}`, borderBottom: 'none', background: '#0A0F18', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', inset: '56px 0 0 0', boxSizing: 'border-box', borderRadius: '0 22px 22px 22px', border: `4px solid ${C.blanc}`, background: '#0A0F18', boxShadow: `0 0 20px ${C.blanc}33`, padding: '34px 34px'}}>
        <div style={{opacity: 1 - 0.45 * k}}>
          {lignes.map(([l, ic, i]) => (
            <div key={l} style={{height: 104, opacity: prog(t, w(i), 0.3), display: 'flex', alignItems: 'center', gap: 24}}>
              <div style={{width: 60, height: 60, flex: 'none'}}>
                <IconeNeon nom={ic} couleur="or" epaisseur={5} />
              </div>
              <TexteNeon taille={34} style={{whiteSpace: 'nowrap'}}>
                {l}
              </TexteNeon>
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 160, padding: '14px 0', borderRadius: 16, border: `7px solid ${C.rouge}`, background: 'rgba(20,5,6,0.9)', boxShadow: `0 0 26px ${C.rouge}77`, opacity: k, transform: `rotate(-9deg) scale(${1.6 - 0.6 * k})`}}>
        <Titre couleur="rouge" taille={54}>
          DATA LEAK
        </Titre>
      </div>
    </div>
  );
};

/** Pouce (le tien) qui vient appuyer ; la pointe est en haut à droite de sa boîte. */
const Pouce: React.FC = () => (
  <svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.blanc, 0.5)}}>
    <g transform="rotate(24 100 60)">
      <path d="M58 330 V70 C58 18 142 18 142 70 V330" fill="#101828" stroke={C.blanc} strokeWidth={6} strokeLinecap="round" />
      <path d="M74 84 V66 C74 38 126 38 126 66 V84 Q100 96 74 84 Z" fill="none" stroke={C.blanc} strokeWidth={4} strokeOpacity={0.7} />
      <path d="M78 150 Q100 158 122 150 M80 166 Q100 173 120 166" fill="none" stroke={C.blanc} strokeWidth={3} strokeOpacity={0.45} strokeLinecap="round" />
    </g>
  </svg>
);

/** Carte bancaire qui se retourne ; au dos, le numéro s'allume en vert. */
const CarteDos: React.FC<{k: number; allume: number}> = ({k, allume}) => {
  const verso = k > 0.5;
  return (
    <div style={{width: '100%', height: '100%', transform: `scaleX(${Math.max(0.02, Math.abs(Math.cos(k * Math.PI)))})`}}>
      {!verso ? (
        <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 34, border: `6px solid ${C.blanc}`, background: '#0B111C', boxShadow: `0 0 22px ${C.blanc}44`}}>
          <div style={{position: 'absolute', left: 50, top: 120, width: 96, height: 72, borderRadius: 14, border: `5px solid ${C.or}`}} />
          <div style={{position: 'absolute', left: 50, top: 46}}>
            <TexteNeon couleur="bleu" taille={36}>
              YOUR BANK
            </TexteNeon>
          </div>
          <div style={{position: 'absolute', left: 50, bottom: 52}}>
            <TexteNeon couleur="gris" taille={38} style={{whiteSpace: 'nowrap'}}>
              •••• •••• •••• ••••
            </TexteNeon>
          </div>
        </div>
      ) : (
        <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 34, border: `6px solid ${allume > 0.5 ? C.vert : C.blanc}`, background: '#0B111C', boxShadow: `0 0 ${20 + 20 * allume}px ${allume > 0.5 ? C.vert : C.blanc}55`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 48, height: 76, background: '#2A3342'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 172, opacity: 0.25 + 0.75 * allume}}>
            <Titre couleur={allume > 0.3 ? 'vert' : 'gris'} taille={28}>
              CUSTOMER SERVICE
            </Titre>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 232, opacity: 0.25 + 0.75 * allume, textShadow: `0 0 ${30 * allume}px ${C.vert}`}}>
            <Titre couleur={allume > 0.3 ? 'vert' : 'gris'} taille={50}>
              1-800-•••-••••
            </Titre>
          </div>
        </div>
      )}
    </div>
  );
};

/** Aîné : bonhomme gris, voûté, avec une canne. */
const Aine: React.FC = () => (
  <div style={{position: 'relative', width: '100%', height: '100%'}}>
    <svg viewBox="0 0 640 700" width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <Combo />
    </svg>
  </div>
);
const Combo: React.FC = () => {
  const t = useT();
  const r = Math.sin(t * 1.3) * 3;
  return (
    <g stroke={C.gris} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={255} cy={120 + r} r={62} fill={C.gris} stroke="none" />
      <path d={`M285 ${212 + r} Q350 300 350 420`} />
      <path d="M350 420 L318 555 L325 688 M350 420 L385 555 L380 688" />
      <path d={`M298 ${238 + r} L250 340 L190 395`} />
      <path d="M190 690 V402 Q190 366 222 366" strokeWidth={14} stroke={C.or} />
    </g>
  );
};

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  const calme = t < w(12) ? 1 : 0;
  // secousses par salves (comme un vrai vibreur), et le téléphone vient vers la caméra
  const salve = Math.sin(t * 5.2 + 1.2) > -0.35 ? 1 : 0.25;
  const vib = Math.sin(t * 75) * 13 * salve * calme;
  const pousse = interpolate(t, [0, 0.5, 2.8], [40, 15, -15], {...clamp, easing: Easing.out(Easing.cubic)});
  const casse = interpolate(t, [w(32), w(32) + 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const masque = prog(t, w(36), 0.8);
  const appui = interpolate(t, [w(110), w(110) + 0.16, w(110) + 0.5], [0, 1, 0], clamp);
  // le pouce arrive, appuie, se retire
  const pouce = interpolate(t, [w(107), w(110) - 0.05, w(110) + 0.12, w(110) + 0.45, w(112) + 0.2], [420, 60, 0, 0, 520], {...clamp, easing: Easing.inOut(Easing.quad)});
  const fini = prog(t, w(110) + 0.3, 0.3);
  const montant = interpolate(t, [w(92), w(97) + 0.2], [0, 3.5], {...clamp, easing: Easing.out(Easing.quad)});
  const minute = interpolate(t, [w(119), w(122) - 0.1], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const flip = prog(t, w(125), 0.8);
  const allume = prog(t, w(129), 0.5);
  const XF = XB + 900;
  const XK = XC + 1000;
  return (
    <>
      {/* A. Téléphone géant qui vibre vers la caméra */}
      <Couche x={vib} z={ZT + pousse} largeur={380} hauteur={600} reflet={0.18}>
        <div style={{transform: `rotate(${vib * 0.09}deg)`}}>
          <Telephone reel={prog(t, w(9), 0.25)} />
        </div>
      </Couche>
      <Couche x={0} y={-150} z={ZT + 20} largeur={560} hauteur={280} reflet={0}>
        <Ondes fin={w(11)} />
      </Couche>
      <Particules n={24} z0={500} z1={2400} x0={-700} x1={700} graine="nm2a" opacite={0.4} />

      {/* B. Derrière la vitre : l'ombre et son masque */}
      <Couche x={0} z={ZM} largeur={400} hauteur={600}>
        <Entre a={w(12) - 0.1}>
          <Ombre bas={masque} />
        </Entre>
      </Couche>
      <Couche x={-250} y={-640} z={ZM - 60} largeur={430} hauteur={84} reflet={0} opacity={1 - prog(t, w(25) - 0.1, 0.3)}>
        <Entre a={w(16)}>
          <Bulle couleur="or" taille={28}>
            SUSPICIOUS PAYMENT
          </Bulle>
        </Entre>
      </Couche>
      <Couche x={260} y={-540} z={ZM - 130} largeur={380} hauteur={84} reflet={0} opacity={1 - prog(t, w(25) - 0.1, 0.3)}>
        <Entre a={w(20)}>
          <Bulle couleur="rouge" taille={28}>
            NOT SAFE THERE
          </Bulle>
        </Entre>
      </Couche>
      <Couche x={0} y={-660} z={ZM - 90} largeur={560} hauteur={130} reflet={0}>
        <Entre a={w(29)}>
          <CompteSur k={casse} />
        </Entre>
      </Couche>
      {/* éclats */}
      {t > w(32) &&
        Array.from({length: 14}).map((_, i) => {
          const k = t - w(32);
          return (
            <Couche key={i} x={(random(`ex${i}`) - 0.5) * 460 * (0.3 + k)} y={-720 + k * k * 520 - k * 220 * random(`ey${i}`)} z={ZM - 200} largeur={14} hauteur={14} reflet={0} opacity={Math.max(0, 1 - k)}>
              <div style={{width: '100%', height: '100%', background: C.rouge, transform: `rotate(${k * 400 + i * 40}deg)`, clipPath: 'polygon(50% 0, 100% 100%, 0 80%)'}} />
            </Couche>
          );
        })}

      {/* C. Une vraie banque ne te fait pas déplacer ton argent */}
      <Couche x={XB - 230} z={ZB} largeur={360} hauteur={330}>
        <Entre a={w(39)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={XB - 230} y={-365} z={ZB} largeur={360} hauteur={50} reflet={0}>
        <Entre a={w(39)}>
          <Titre couleur="bleu" taille={34}>
            REAL BANK
          </Titre>
        </Entre>
      </Couche>
      {[0, 1, 2, 3].map((i) => (
        <Couche key={i} x={XB + 265 + (i % 2 ? 60 : -60)} y={i > 1 ? -112 : 0} z={ZB - 40 + i * 6} largeur={106} hauteur={106} reflet={i > 1 ? 0 : 0.25}>
          <Entre a={w(47) + i * 0.09}>
            <PieceDollar />
          </Entre>
        </Couche>
      ))}
      <Couche x={XB + 265} y={-250} z={ZB - 40} largeur={360} hauteur={50} reflet={0}>
        <Entre a={w(47)}>
          <Titre couleur="or" taille={30}>
            STAYS PUT
          </Titre>
        </Entre>
      </Couche>
      <Couche x={XB - 190} y={-520} z={ZB - 60} largeur={300} hauteur={90} reflet={0}>
        <Entre a={w(53)} d={0.25}>
          <Bulle couleur="rouge">NOT TODAY</Bulle>
        </Entre>
      </Couche>
      <Couche x={XB + 190} y={-520} z={ZB - 60} largeur={300} hauteur={90} reflet={0}>
        <Entre a={w(55)} d={0.25}>
          <Bulle couleur="rouge">NOT EVER</Bulle>
        </Entre>
      </Couche>

      {/* D. Le numéro affiché est imité */}
      <Couche x={XB - 40} z={ZF} largeur={480} hauteur={758} reflet={0.2}>
        <Entre a={w(57) - 0.1}>
          <Tel largeur={480} reel={1} defile={t > w(58) && t < w(64)} faux={prog(t, w(64) - 0.05, 0.25)} />
        </Entre>
      </Couche>
      {/* … et le dossier de fuite à ton nom */}
      {[0, 1, 2].map((i) => (
        <Couche key={i} x={XF + [-520, 560, -470][i]} y={-[560, 420, 130][i] - Math.sin(t * 0.9 + i) * 14} z={ZF + [260, 340, 200][i]} largeur={120} hauteur={150} reflet={0}>
          <Entre a={w(76) + i * 0.15}>
            <Icone nom="contrat" couleur={C.gris} intensite={0.35} />
          </Entre>
        </Couche>
      ))}
      <Couche x={XF} y={-70} z={ZF} largeur={560} hauteur={470} reflet={0}>
        <Entre a={w(65) - 0.2}>
          <Dossier />
        </Entre>
      </Couche>
      <Couche x={XF} y={-600} z={ZF - 60} largeur={520} hauteur={110} reflet={0}>
        <Entre a={w(86)} d={0.3}>
          <Bulle couleur="rouge" taille={44}>
            ≠ PROOF
          </Bulle>
        </Entre>
      </Couche>

      {/* E. 3,5 milliards de dollars */}
      <Couche x={XF} y={-400} z={ZL} largeur={900} hauteur={250} reflet={0} opacity={1 - prog(t, w(106) - 0.5, 0.35)}>
        <Entre a={w(88) - 0.2}>
          <Titre couleur="rouge" taille={210}>
            ${montant.toFixed(1)}B
          </Titre>
        </Entre>
      </Couche>
      <Couche x={XF} y={-330} z={ZL} largeur={800} hauteur={50} reflet={0} opacity={1 - prog(t, w(106) - 0.5, 0.35)}>
        <Entre a={w(98)}>
          <Titre couleur="gris" taille={32}>
            LOST TO IMPOSTERS · 2025
          </Titre>
        </Entre>
      </Couche>
      {Array.from({length: 26}).map((_, i) => {
        const a = w(89) + random(`pa${i}`) * 4;
        if (t < a) return null;
        const dz = [-260, -60, 160, 380][i % 4];
        const y = interpolate(t, [a, a + 1.1], [-1000, 0], {...clamp, easing: Easing.in(Easing.quad)});
        // les pièces tombent sur les côtés, jamais devant le chiffre
        const cote = i % 2 ? 1 : -1;
        const x = dz < 100 ? cote * (400 + random(`px${i}`) * 60) * (1 + dz / 900) : cote * (590 + random(`px${i}`) * 110);
        return (
          <Couche key={i} x={XF + x} y={y} z={ZL + dz} largeur={70} hauteur={70} reflet={y === 0 ? 0.2 : 0} opacity={1 - prog(t, w(106) - 0.5, 0.4)}>
            <PieceDollar />
          </Couche>
        );
      })}

      {/* F. LE geste : raccrocher */}
      <Couche x={XH + 60} z={ZH} largeur={520} hauteur={821} reflet={0.2}>
        <Entre a={w(106) - 0.2}>
          <Tel largeur={520} appui={Math.min(1, appui)} fini={fini} />
        </Entre>
      </Couche>
      <Couche x={XH - 105 - pouce * 0.5} y={150 + pouce} z={ZH - 70} largeur={200} hauteur={300} reflet={0} opacity={prog(t, w(107), 0.3)}>
        <Pouce />
      </Couche>

      {(['ARGUE', 'EXPLAIN'] as const).map((m, i) => {
        const k = prog(t, w(113 + 2 * i) + 0.1, 0.3);
        return (
          <Couche key={m} x={XH + (i ? 215 : -215)} y={-850} z={ZH} largeur={330} hauteur={92} reflet={0} opacity={1 - 0.35 * k}>
            <Entre a={w(112 + 2 * i)} d={0.25}>
              <div style={{position: 'relative', width: '100%', height: '100%'}}>
                <Bulle couleur="gris" taille={40}>
                  {m}
                </Bulle>
                <div style={{position: 'absolute', left: 14, right: 14, top: 52, height: 8, borderRadius: 4, background: C.rouge, boxShadow: `0 0 12px ${C.rouge}`, transform: `scaleX(${k}) rotate(-5deg)`, transformOrigin: '0 50%'}} />
              </div>
            </Entre>
          </Couche>
        );
      })}

      {/* G. Attendre une minute */}
      <Couche x={XC} y={-130} z={ZH} largeur={480} hauteur={480} reflet={0}>
        <Entre a={w(119) - 0.2}>
          <svg viewBox="0 0 200 200" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.bleu, 0.7)}}>
            <circle cx={100} cy={100} r={90} fill="#0A1019" stroke={C.gris} strokeOpacity={0.4} strokeWidth={6} />
            <circle cx={100} cy={100} r={90} fill="none" stroke={C.bleu} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - minute} transform="rotate(-90 100 100)" />
            {Array.from({length: 12}).map((_, i) => (
              <path key={i} d="M100 22 V32" stroke={C.gris} strokeWidth={3} strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
            ))}
            <path d="M100 100 V38" stroke={C.blanc} strokeWidth={5} strokeLinecap="round" transform={`rotate(${minute * 360} 100 100)`} />
            <circle cx={100} cy={100} r={6} fill={C.blanc} />
            <text x={100} y={150} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={24} fill={C.bleu}>
              {minute >= 1 ? '1:00' : `0:${String(Math.floor(minute * 60)).padStart(2, '0')}`}
            </text>
          </svg>
        </Entre>
      </Couche>

      {/* H. Le numéro au dos de ta carte */}
      <Couche x={XK} y={-190 - Math.sin(t * 1.2) * 8} z={ZH} largeur={620} hauteur={390} reflet={0} opacity={1 - prog(t, w(133) - 0.3, 0.45)}>
        <Entre a={w(122) - 0.2}>
          <CarteDos k={flip} allume={allume} />
        </Entre>
      </Couche>
      <Couche x={XK} y={-70} z={ZH - 20} largeur={600} hauteur={60} reflet={0} opacity={1 - prog(t, w(133) - 0.4, 0.3)}>
        <Entre a={w(130)}>
          <Titre couleur="vert" taille={38}>
            CALL THIS ONE
          </Titre>
        </Entre>
      </Couche>

      {/* UK : 159 */}
      <Couche x={XK} y={-590} z={ZU} largeur={360} hauteur={80} reflet={0}>
        <Entre a={w(133)}>
          <Bulle couleur="bleu" taille={32}>
            IN THE UK
          </Bulle>
        </Entre>
      </Couche>
      {['1', '5', '9'].map((c, i) => (
        <Couche key={c} x={XK + (i - 1) * 250} y={-250} z={ZU} largeur={210} hauteur={270} reflet={0}>
          <Entre a={w(139) - 0.1 + i * 0.22} d={0.25}>
            <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 40, border: `6px solid ${C.vert}`, background: '#08130F', boxShadow: `0 0 30px ${C.vert}66`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Titre couleur="vert" taille={150}>
                <span style={{letterSpacing: 0}}>{c}</span>
              </Titre>
            </div>
          </Entre>
        </Couche>
      ))}
      <Couche x={XK} y={-140} z={ZU} largeur={700} hauteur={50} reflet={0}>
        <Entre a={w(141)}>
          <Titre couleur="gris" taille={32}>
            CONNECTS TO MOST BANKS
          </Titre>
        </Entre>
      </Couche>

      {/* I. Vrai : ils seront là. Faux : tu as tout gardé */}
      <Couche x={XK - 235} z={ZQ} largeur={300} hauteur={280}>
        <Entre a={w(146)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={XK - 235} y={-400} z={ZQ} largeur={420} hauteur={130} reflet={0}>
        <Entre a={w(150)}>
          <Titre couleur="bleu" taille={34}>
            REAL?
          </Titre>
          <Titre taille={28}>
            <span style={{opacity: prog(t, w(152), 0.3)}}>STILL THERE</span>
          </Titre>
        </Entre>
      </Couche>
      <Couche x={XK + 235} z={ZQ - 20} largeur={250} hauteur={250}>
        <Entre a={w(155)}>
          <Icone nom="tirelire" couleur="vert" />
        </Entre>
      </Couche>
      {[0, 1, 2].map((i) => {
        const a = w(159) + i * 0.28;
        const k = interpolate(t, [a, a + 0.45], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
        return t < a || k >= 1 ? null : (
          <Couche key={i} x={XK + 235} y={-340 + 110 * k} z={ZQ - 10} largeur={60} hauteur={60} reflet={0} opacity={Math.min(1, k * 5)}>
            <PieceDollar />
          </Couche>
        );
      })}
      <Couche x={XK + 235} y={-400} z={ZQ - 20} largeur={420} hauteur={130} reflet={0}>
        <Entre a={w(157)}>
          <Titre couleur="rouge" taille={34}>
            SCAM?
          </Titre>
          <Titre couleur="vert" taille={28}>
            <span style={{opacity: prog(t, w(160), 0.3)}}>KEPT IT ALL</span>
          </Titre>
        </Entre>
      </Couche>

      {/* J. Apprends-le à quelqu'un de plus âgé */}
      <Couche x={XK - 250} z={ZE} largeur={549} hauteur={600}>
        <Entre a={w(162)}>
          <Bonhomme cles={[[0, 'debout'], [w(163), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={XK + 250} z={ZE} largeur={521} hauteur={570}>
        <Entre a={w(166) - 0.1}>
          <Aine />
        </Entre>
      </Couche>
      <Couche x={XK + interpolate(t, [w(163), w(167)], [-60, 20], {...clamp, easing: Easing.inOut(Easing.cubic)})} y={-690 - Math.sin(t * 1.5) * 8} z={ZE - 40} largeur={380} hauteur={100} reflet={0}>
        <Entre a={w(163)}>
          <Bulle couleur="rouge" taille={44}>
            HANG UP
          </Bulle>
        </Entre>
      </Couche>
      <Particules n={20} z0={ZE - 700} z1={ZE + 500} x0={XK - 700} x1={XK + 700} graine="nm2j" couleur={C.or} opacite={0.35} />
    </>
  );
};

export const NewMoney02: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <Decor />
      <AbsoluteFill>
        <Camera cles={CAMERA}>
          <Monde />
        </Camera>
      </AbsoluteFill>
      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={70} interligne={1.12} espacement={0.05} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM02 + 1} />
      <BandeSon voix="voix/newmoney-02.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM02} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(31), 'pop-leger'],
  [w(32), 'clic-doux'],
  [w(64), 'clic-doux'],
  [w(80), 'clic-doux'],
  [w(97), 'piece'],
  [w(110), 'clic-doux'],
  [w(129), 'pop-leger'],
  [w(139), 'clic-doux'],
  [w(160), 'piece'],
];
