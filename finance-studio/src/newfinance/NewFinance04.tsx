import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-04-mots.json';
import {Bonhomme} from '../composants/Bonhomme';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Decor, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, halo} from '../style';
import {HookGrand, MentionChiffres, MorceauHook, TexteNeon} from './FaceCam';
import {Camera, CleCamera, Couche, Particules} from './Profondeur';

// New Finance #4 — Les cases oubliées de la déclaration d'impôts. Format 2,5D :
// un reçu qui se déchire, puis la caméra traverse la déclaration feuille après feuille.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF04 = FIN_SCENE + 1.0;
const FIN_HOOK = w(14) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'LA MOITIÉ', c: 'or', k: 1.4}],
  [{t: 'DE CES DÉPENSES,'}],
  [{t: "L'ÉTAT TE LA REND."}],
];

const PHRASES: Phrase[] = [
  {debut: 14, couleurs: {'19': 'bleu', '23': 'or', '24': 'or'}},
  {debut: 25, couleurs: {'30': 'or'}},
  {debut: 31, couleurs: {'34': 'bleu', '37': 'bleu', '38': 'bleu'}},
  {debut: 39, couleurs: {'45': 'bleu'}},
  {debut: 49, couleurs: {'55': 'rouge'}},
  {debut: 56},
  {debut: 58, couleurs: {'60': 'bleu', '61': 'bleu', '62': 'bleu'}},
  {debut: 63},
  {debut: 73, couleurs: {'75': 'or', '76': 'or', '83': 'vert'}},
  {debut: 84, couleurs: {'87': 'bleu', '93': 'or', '94': 'or'}},
  {debut: 95},
  {debut: 103, couleurs: {'106': 'or', '107': 'or', '109': 'vert'}},
  {debut: 110, couleurs: {'113': 'bleu'}},
  {debut: 118, couleurs: {'119': 'or', '120': 'or', '125': 'vert'}},
  {debut: 129},
  {debut: 139, couleurs: {'140': 'bleu', '141': 'bleu', '143': 'vert'}},
  {debut: 151, couleurs: {'153': 'or', '157': 'vert'}},
  {debut: 158, couleurs: {'161': 'or', '164': 'or'}},
  {debut: 167, couleurs: {'168': 'bleu', '175': 'bleu'}},
  {debut: 178, couleurs: {'182': 'rouge'}},
  {debut: 185, couleurs: {'189': 'vert'}},
  {debut: 194, couleurs: {'201': 'or', '204': 'or', '205': 'or', '206': 'or'}},
];

/* ---------- Trajet de la caméra ---------- */
// Feuilles de la déclaration, en couches successives
const Z1 = 3000;
const Z2 = 4700;
const Z3 = 6400;
const Z4 = 8100;
const ZB = 9800; // « versé même sans impôt »
const ZF = 11500; // factures → dossier
const XO = 1500; // allée finale : corriger en ligne + envoi
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: 3.6, z: 70},
  {t: 5.4, z: 60}, // la moitié du reçu, l'État
  {t: w(31) - 0.2, z: 120},
  {t: w(39), z: Z1 - 900}, // avance jusqu'à la déclaration
  {t: w(56) - 0.3, z: Z1 - 840},
  {t: w(60), z: Z2 - 900}, // traverse la 1re feuille
  {t: w(84) - 0.3, z: Z2 - 820},
  {t: w(87), z: Z3 - 900},
  {t: w(110) - 0.3, z: Z3 - 820},
  {t: w(113), z: Z4 - 900},
  {t: w(129) - 0.3, z: Z4 - 820},
  {t: w(139), z: ZB - 900}, // traverse la dernière feuille
  {t: w(158) - 0.3, z: ZB - 820},
  {t: w(162), z: ZF - 900},
  {t: w(178) - 0.3, z: ZF - 820},
  {t: w(182), z: ZF - 760, x: XO}, // glisse vers l'ordinateur
  {t: w(194) - 0.2, z: ZF - 720, x: XO},
  {t: FIN_SCENE, z: ZF - 1100, x: XO}, // recule : toi et la personne à qui tu l'envoies
];

/* ---------- Objets ---------- */

const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.45}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

const Icone: React.FC<{nom: NomIcone; couleur?: string; remplissage?: number; intensite?: number; trace?: number; epaisseur?: number}> = (p) => (
  <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />
);

// Déchirure en zigzag au milieu du reçu (viewBox 200 x 280)
const ZIG = [100, 92, 108, 94, 106, 90, 104, 96, 110, 92, 102];
const zigPts = ZIG.map((x, i) => `${x},${(i / (ZIG.length - 1)) * 280}`).join(' ');

/** Moitié de reçu (gauche ou droite), en néon. */
const RecuMoitie: React.FC<{cote: 'g' | 'd'; couleur: string}> = ({cote, couleur}) => {
  const id = `clip-recu-${cote}`;
  const poly = cote === 'g' ? `0,0 ${zigPts} 0,280` : `200,0 ${zigPts} 200,280`;
  return (
    <svg viewBox="0 0 200 280" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.8)}}>
      <defs>
        <clipPath id={id}>
          <polygon points={poly} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d="M20 8 H180 V262 L166 272 L152 262 L138 272 L124 262 L110 272 L96 262 L82 272 L68 262 L54 272 L40 262 L26 272 L20 266 Z" fill={couleur} fillOpacity={0.1} stroke={couleur} strokeWidth={4} strokeLinejoin="round" />
        <text x={100} y={44} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={18} fill={couleur} letterSpacing="3">
          FACTURE
        </text>
        {[76, 102, 128, 154].map((y) => (
          <path key={y} d={`M38 ${y} H120 M140 ${y} H162`} stroke={couleur} strokeWidth={4} strokeLinecap="round" strokeOpacity={0.65} />
        ))}
        <path d="M38 190 H162" stroke={couleur} strokeWidth={3} strokeDasharray="6 6" strokeOpacity={0.6} />
        <text x={38} y={226} fontFamily="JetBrains Mono" fontWeight={800} fontSize={20} fill={couleur}>
          TOTAL
        </text>
        <text x={162} y={226} textAnchor="end" fontFamily="JetBrains Mono" fontWeight={800} fontSize={20} fill={couleur}>
          €
        </text>
      </g>
      <polyline points={zigPts} fill="none" stroke={couleur} strokeWidth={3} strokeOpacity={0.9} clipPath={`url(#${id})`} />
    </svg>
  );
};

/** Ligne grise d'une feuille de déclaration (libellé flou + petite case). */
const LigneGrise: React.FC<{a?: number; i: number}> = ({a = -10, i}) => {
  const t = useT();
  const k = prog(t, a, 0.3);
  const l = 52 + random(`lg${i}`) * 34;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24, height: 64, opacity: 0.35 + 0.3 * k}}>
      <div style={{flex: 1}}>
        <div style={{width: `${l}%`, height: 10, borderRadius: 5, background: C.gris, opacity: 0.55}} />
      </div>
      <div style={{width: 96, height: 44, borderRadius: 8, border: `3px solid ${C.gris}`, opacity: 0.7}} />
    </div>
  );
};

/** Ligne mise en avant : icône + libellé ; la case s'allume en bleu, puis se coche. */
const LigneCase: React.FC<{a: number; icone?: NomIcone; label: string; taille?: number}> = ({a, icone, label, taille = 30}) => {
  const t = useT();
  const k = prog(t, a, 0.4);
  const coche = prog(t, a + 0.5, 0.4);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 110, opacity: 0.4 + 0.6 * k}}>
      {icone && (
        <div style={{width: 76, height: 76, flex: 'none'}}>
          <IconeNeon nom={icone} couleur={k > 0.5 ? 'bleu' : C.gris} epaisseur={4} remplissage={0.1 * k} carre={false} />
        </div>
      )}
      <TexteNeon couleur={k > 0.5 ? 'blanc' : 'gris'} taille={taille} style={{flex: 1, lineHeight: 1.25}}>
        {label}
      </TexteNeon>
      <div
        style={{
          width: 96,
          height: 70,
          flex: 'none',
          borderRadius: 10,
          border: `4px solid ${k > 0.5 ? C.bleu : C.gris}`,
          background: `rgba(77,163,255,${0.14 * k})`,
          boxShadow: k > 0.5 ? `0 0 ${22 * k}px ${C.bleu}aa` : undefined,
          padding: 10,
        }}
      >
        <IconeNeon nom="coche" couleur="bleu" epaisseur={8} trace={coche} />
      </div>
    </div>
  );
};

/** Une feuille de la déclaration : panneau sombre à contour blanc, en-tête gris, lignes. */
const Feuille: React.FC<{numero: string; children: React.ReactNode}> = ({numero, children}) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      borderRadius: 18,
      border: `4px solid ${C.blanc}99`,
      background: 'rgba(7,10,17,0.92)',
      boxShadow: `0 0 20px ${C.blanc}33`,
      padding: '34px 44px',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `3px solid ${C.gris}55`, paddingBottom: 18, marginBottom: 14}}>
      <TexteNeon couleur="gris" taille={26}>
        DÉCLARATION DE REVENUS
      </TexteNeon>
      <TexteNeon couleur="gris" taille={26}>
        {numero}
      </TexteNeon>
    </div>
    {children}
  </div>
);

/** Badge arrondi (ex. « 50 % », « VERSÉ MÊME SANS IMPÔT »). */
const Badge: React.FC<{couleur: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 44, children}) => {
  const c = couleur === 'vert' ? C.vert : couleur === 'or' ? C.or : couleur === 'bleu' ? C.bleu : couleur;
  return (
    <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999, border: `4px solid ${c}`, background: `${c}14`, boxShadow: `0 0 22px ${c}77`}}>
      <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center'}}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** Dossier néon (viewBox 200 x 160). */
const Dossier: React.FC<{plein: number}> = ({plein}) => (
  <svg viewBox="0 0 200 160" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.or, 0.6)}}>
    <path d="M8 30 V150 H192 V44 H96 L80 26 H14 Z" fill={C.or} fillOpacity={0.06 + 0.1 * plein} stroke={C.or} strokeWidth={5} strokeLinejoin="round" />
    <path d="M8 62 H192" stroke={C.or} strokeWidth={4} strokeOpacity={0.7} />
    <text x={100} y={118} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={22} fill={C.or} letterSpacing="3">
      REÇUS
    </text>
  </svg>
);

/** Pièce qui tombe du ciel jusqu'au sol (monde 2,5D). */
const PieceTombe: React.FC<{a: number; x: number; z: number; y0?: number; taille?: number; disparait?: number}> = ({a, x, z, y0 = -700, taille = 60, disparait = 1e9}) => {
  const t = useT();
  if (t < a) return null;
  const k = interpolate(t, [a, a + 0.8], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const rebond = interpolate(t, [a + 0.8, a + 0.95, a + 1.1], [0, -18, 0], clamp);
  const y = y0 - y0 * k + rebond;
  return (
    <Couche x={x} y={Math.min(0, y)} z={z} largeur={taille} hauteur={taille} reflet={k >= 1 ? 0.25 : 0} opacity={1 - prog(t, disparait, 0.5)}>
      <IconeNeon nom="piece" couleur="or" epaisseur={3} remplissage={0.2} />
    </Couche>
  );
};

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // Le reçu en gros plan : il tombe et se pose, se déchire, la moitié droite part en or vers la caméra.
  const arrivee = interpolate(t, [0, 0.5], [-160, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const dechire = interpolate(t, [0.45, 1.1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const vol = interpolate(t, [1.0, 4.2], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const orD = interpolate(t, [0.8, 1.4], [0, 1], clamp);
  const xG = -10 - 150 * dechire;
  const xD = 10 + 150 * dechire + 260 * vol;
  const zD = 560 - 360 * vol;
  const yD = -260 * vol + Math.sin(vol * Math.PI) * -60;
  const rotD = 14 * dechire + 30 * vol;
  // Factures qui se rangent dans le dossier
  const NB_FACT = 5;
  return (
    <>
      {/* 1. Le reçu (gros plan, dès la première image) */}
      <Couche x={xG} y={arrivee * (1 - dechire)} z={560} largeur={300} hauteur={420} reflet={0.25}>
        <div style={{width: '100%', height: '100%', transform: `rotate(${-6 * dechire}deg)`, transformOrigin: '50% 100%'}}>
          <RecuMoitie cote="g" couleur={C.blanc} />
        </div>
      </Couche>
      <Couche x={xD} y={Math.min(0, arrivee * (1 - dechire) + yD)} z={zD} largeur={300} hauteur={420} reflet={vol < 0.05 ? 0.25 : 0}>
        <div style={{position: 'relative', width: '100%', height: '100%', transform: `rotate(${rotD}deg)`, transformOrigin: '50% 100%'}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - orD}}>
            <RecuMoitie cote="d" couleur={C.blanc} />
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: orD}}>
            <RecuMoitie cote="d" couleur={C.or} />
          </div>
        </div>
      </Couche>
      <Particules n={22} z0={420} z1={1400} x0={-600} x1={600} graine="recu" opacite={0.45} />

      {/* Les dépenses citées, derrière le reçu */}
      {(
        [
          {nom: 'maison', a: w(1), x: -390},
          {nom: 'personne', a: w(5), x: -130},
          {nom: 'livre', a: w(7), x: 130},
          {nom: 'coeur', a: w(10), x: 390},
        ] as Array<{nom: NomIcone; a: number; x: number}>
      ).map((d, i) => (
        <Couche key={i} x={d.x} z={1450} largeur={150} hauteur={150} opacity={1 - prog(t, w(31) - 0.2, 0.5)}>
          <Entre a={d.a}>
            <Icone nom={d.nom} couleur={C.blanc} />
          </Entre>
        </Couche>
      ))}

      {/* 2. L'État rend une partie */}
      <Couche x={0} y={-620} z={1450} largeur={250} hauteur={230} reflet={0} opacity={1 - prog(t, w(31) - 0.2, 0.5)}>
        <Entre a={w(19)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      {[0, 1, 2, 3, 4].map((i) => (
        <PieceTombe key={i} a={w(21) + i * 0.12} x={-240 + i * 120} z={1300} taille={90} y0={-560} disparait={w(31) - 0.2} />
      ))}
      <Couche x={330} z={1050} largeur={240} hauteur={290} opacity={1 - prog(t, w(31) - 0.2, 0.5)}>
        <Entre a={w(25)}>
          <Bonhomme cles={[[0, 'debout'], [w(27), 'brasLeves']]} couleur={C.blanc} />
        </Entre>
      </Couche>

      {/* 3. Feuille 1 : réductions et crédits d'impôt, des cases que personne ne regarde */}
      <Couche x={0} z={Z1} largeur={820} hauteur={940}>
        <Feuille numero="1/4">
          <LigneCase a={w(34)} label="RÉDUCTIONS D'IMPÔT" taille={32} />
          <LigneCase a={w(37)} label="CRÉDITS D'IMPÔT" taille={32} />
          {Array.from({length: 7}).map((_, i) => (
            <LigneGrise key={i} i={i} a={w(45) + i * 0.08} />
          ))}
        </Feuille>
      </Couche>

      {/* 4. Feuille 2 : emploi à domicile */}
      <Couche x={0} z={Z2} largeur={820} hauteur={940}>
        <Feuille numero="2/4">
          <LigneGrise i={11} />
          <LigneCase a={w(60)} icone="maison" label="EMPLOI À DOMICILE" />
          <div style={{display: 'flex', justifyContent: 'space-around', margin: '26px 0'}}>
            {(
              [
                ['maison', 63, 'MÉNAGE'],
                ['soleil', 64, 'JARDIN'],
                ['livre', 65, 'SOUTIEN'],
                ['personne', 70, 'AIDE'],
              ] as Array<[NomIcone, number, string]>
            ).map(([nom, m, l]) => (
              <div key={l} style={{width: 150, height: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
                <div style={{width: 100, height: 100}}>
                  <Entre a={w(m)}>
                    <Icone nom={nom} couleur={C.blanc} />
                  </Entre>
                </div>
                <div style={{opacity: prog(t, w(m), 0.4)}}>
                  <TexteNeon couleur="gris" taille={22}>
                    {l}
                  </TexteNeon>
                </div>
              </div>
            ))}
          </div>
          {Array.from({length: 4}).map((_, i) => (
            <LigneGrise key={i} i={20 + i} />
          ))}
        </Feuille>
      </Couche>
      <Couche x={150} y={-120} z={Z2 - 260} largeur={300} hauteur={130} reflet={0}>
        <Entre a={w(75)}>
          <Badge couleur="or" taille={64}>
            50 %
          </Badge>
        </Entre>
      </Couche>

      {/* 5. Feuille 3 : garde d'enfant de moins de 6 ans */}
      <Couche x={0} z={Z3} largeur={820} hauteur={940}>
        <Feuille numero="3/4">
          <LigneGrise i={31} />
          <LigneCase a={w(87)} icone="personne" label="GARDE D'ENFANT - DE 6 ANS" taille={28} />
          <div style={{display: 'flex', justifyContent: 'space-around', margin: '26px 0'}}>
            {(
              [
                ['immeuble', 96, 'CRÈCHE'],
                ['maison', 100, 'ASSISTANTE MAT.'],
              ] as Array<[NomIcone, number, string]>
            ).map(([nom, m, l]) => (
              <div key={l} style={{width: 280, height: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
                <div style={{width: 100, height: 100}}>
                  <Entre a={w(m)}>
                    <Icone nom={nom} couleur={C.blanc} />
                  </Entre>
                </div>
                <div style={{opacity: prog(t, w(m), 0.4)}}>
                  <TexteNeon couleur="gris" taille={22}>
                    {l}
                  </TexteNeon>
                </div>
              </div>
            ))}
          </div>
          {Array.from({length: 4}).map((_, i) => (
            <LigneGrise key={i} i={40 + i} />
          ))}
        </Feuille>
      </Couche>
      <Couche x={-160} y={-130} z={Z3 - 260} largeur={330} hauteur={120} reflet={0}>
        <Entre a={w(108)}>
          <Badge couleur="vert" taille={48}>
            RENDU
          </Badge>
        </Entre>
      </Couche>

      {/* 6. Feuille 4 : dons aux associations */}
      <Couche x={0} z={Z4} largeur={820} hauteur={940}>
        <Feuille numero="4/4">
          <LigneGrise i={51} />
          <LigneGrise i={52} />
          <LigneCase a={w(113)} icone="coeur" label="DONS AUX ASSOCIATIONS" />
          {Array.from({length: 6}).map((_, i) => (
            <LigneGrise key={i} i={60 + i} />
          ))}
        </Feuille>
      </Couche>
      <Couche x={160} y={-110} z={Z4 - 260} largeur={360} hauteur={120} reflet={0}>
        <Entre a={w(125)}>
          <Badge couleur="vert" taille={48}>
            DÉDUIT
          </Badge>
        </Entre>
      </Couche>

      {/* 7. Versé même sans impôt : l'argent arrive sur ton compte */}
      <Couche x={0} y={-640} z={ZB} largeur={820} hauteur={130} reflet={0}>
        <Entre a={w(143)}>
          <Badge couleur="vert" taille={44}>
            VERSÉ MÊME SANS IMPÔT
          </Badge>
        </Entre>
      </Couche>
      <Couche x={-300} z={ZB} largeur={240} hauteur={290}>
        <Entre a={w(129)}>
          <Bonhomme cles={[[0, 'debout'], [w(152), 'presenteDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={-300} y={-330} z={ZB} largeur={240} hauteur={60} reflet={0}>
        <Entre a={w(146)}>
          <TexteNeon couleur="gris" taille={32} style={{textAlign: 'center'}}>
            IMPÔT : 0 €
          </TexteNeon>
        </Entre>
      </Couche>
      <Couche x={250} z={ZB} largeur={300} hauteur={190}>
        <Entre a={w(151)}>
          <Icone nom="carteBancaire" couleur={prog(t, w(156), 0.4) > 0.5 ? 'vert' : C.blanc} remplissage={0.08} />
        </Entre>
      </Couche>
      {[0, 1, 2, 3].map((i) => (
        <PieceTombe key={i} a={w(153) + i * 0.15} x={190 + i * 40} z={ZB - 30} y0={-420} />
      ))}

      {/* 8. Factures et reçus de l'année → dossier ; printemps */}
      {Array.from({length: NB_FACT}).map((_, i) => {
        const a = w(161) + i * 0.3;
        const k = interpolate(t, [a, a + 0.8], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
        const x = -300 + 560 * k;
        const y = -i * 70 * (1 - k) - Math.sin(k * Math.PI) * 220 - 40 * k;
        return (
          <Couche key={i} x={x + (i % 2) * 14 * (1 - k)} y={Math.min(0, y)} z={ZF + i * 4} largeur={220} hauteur={260} reflet={i === 0 && k < 0.05 ? 0.2 : 0} opacity={1 - prog(t, a + 0.7, 0.2)}>
            <Entre a={w(158) + i * 0.08}>
              <Icone nom="contrat" couleur={C.blanc} remplissage={0.1} />
            </Entre>
          </Couche>
        );
      })}
      <Couche x={290} z={ZF - 20} largeur={380} hauteur={300}>
        <Entre a={w(159)}>
          <Dossier plein={prog(t, w(161), 2)} />
        </Entre>
      </Couche>
      <Couche x={0} y={-560} z={ZF} largeur={170} hauteur={170} reflet={0}>
        <Entre a={w(168)}>
          <Icone nom="calendrier" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={0} y={-400} z={ZF} largeur={360} hauteur={60} reflet={0}>
        <Entre a={w(168) + 0.2}>
          <TexteNeon couleur="bleu" taille={36} style={{textAlign: 'center'}}>
            AU PRINTEMPS
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 9. Corriger en ligne */}
      <Couche x={XO} z={ZF + 200} largeur={320} hauteur={260}>
        <Entre a={w(185)}>
          <Icone nom="ordinateur" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={XO} y={-400} z={ZF + 200} largeur={600} hauteur={110} reflet={0}>
        <Entre a={w(189)}>
          <Badge couleur="vert" taille={38}>
            CORRIGER EN LIGNE
          </Badge>
        </Entre>
      </Couche>

      {/* 10. Envoie ça à quelqu'un */}
      <Couche x={XO - 560} z={ZF + 250} largeur={240} hauteur={290}>
        <Entre a={w(194)}>
          <Bonhomme cles={[[0, 'debout'], [w(196), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={XO + 560} z={ZF + 250} largeur={160} hauteur={220}>
        <Entre a={w(197)}>
          <Icone nom="personne" couleur={C.gris} intensite={0.55} />
        </Entre>
      </Couche>
      <Couche x={XO + 560} y={-280} z={ZF + 250} largeur={90} hauteur={130} reflet={0}>
        <Entre a={w(199)}>
          <Icone nom="telephone" couleur="or" />
        </Entre>
      </Couche>
    </>
  );
};

export const NewFinance04: React.FC = () => {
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
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.12} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-04.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.5, 'pop-leger'],
  [0.7, 'clic-doux'],
  [w(21), 'piece'],
  [w(34), 'clic-doux'],
  [w(37), 'clic-doux'],
  [w(60), 'clic-doux'],
  [w(87), 'clic-doux'],
  [w(113), 'clic-doux'],
  [w(143), 'pop-leger'],
  [w(153), 'piece'],
  [w(189), 'clic-doux'],
];
