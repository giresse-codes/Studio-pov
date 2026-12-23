import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-06-mots.json';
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

// New Finance #6 — Le faux conseiller bancaire. Format 2,5D : le téléphone qui vibre au premier plan,
// la caméra passe derrière l'écran et découvre l'escroc masqué, puis les bons réflexes.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF06 = FIN_SCENE + 1.0;
const FIN_HOOK = w(13) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'TA'}, {t: 'BANQUE', c: 'bleu'}, {t: 'NE'}],
  [{t: "T'APPELLERA JAMAIS"}],
  [{t: 'POUR ÇA.'}],
  [{t: 'JAMAIS.', c: 'rouge', k: 1.4}],
];

const PHRASES: Phrase[] = [
  {debut: 13, couleurs: {'17': 'bleu'}},
  {debut: 18, couleurs: {'25': 'bleu', '26': 'bleu'}},
  {debut: 27, couleurs: {'31': 'or', '36': 'or'}},
  {debut: 37, couleurs: {'41': 'rouge', '42': 'rouge', '49': 'rouge', '50': 'rouge'}},
  {debut: 51, couleurs: {'56': 'rouge', '64': 'rouge'}},
  {debut: 66, couleurs: {'71': 'rouge'}},
  {debut: 79, couleurs: {'87': 'rouge', '89': 'or'}},
  {debut: 90, couleurs: {'95': 'rouge'}},
  {debut: 96, couleurs: {'100': 'rouge'}},
  {debut: 102, couleurs: {'106': 'rouge'}},
  {debut: 107, couleurs: {'113': 'rouge'}},
  {debut: 114, couleurs: {'116': 'rouge'}},
  {debut: 123, couleurs: {'129': 'vert', '132': 'vert', '138': 'vert'}},
  {debut: 139, couleurs: {'143': 'bleu'}},
  {debut: 148, couleurs: {'151': 'rouge', '153': 'or'}},
  {debut: 161, couleurs: {'165': 'or'}},
  {debut: 166, couleurs: {'170': 'or'}},
  {debut: 172},
];

/* ---------- Trajet de la caméra ---------- */
const ZT = 640; // téléphone
const ZS = 1900; // l'escroc
const XR = 1600; // raccrocher
const XC = 3200; // carte, banque, code, parents
const ZR = 4100;
const ZB = 5900;
const ZC = 7700;
const ZP = 9500;
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: 3.6, z: 60},
  {t: w(27) - 0.3, z: 120},
  {t: w(30) + 0.2, z: ZS - 950}, // passe derrière l'écran
  {t: w(51) - 0.3, z: ZS - 900},
  {t: w(79) - 0.3, z: ZS - 860},
  {t: w(90) - 0.3, z: ZS - 820},
  {t: w(91) + 0.6, z: ZS - 1250, x: 0}, // recule
  {t: w(107) - 0.3, z: ZS - 1200, x: 0},
  {t: w(112), z: ZR - 900, x: XR}, // la règle : raccrocher
  {t: w(123) - 0.3, z: ZR - 860, x: XR},
  {t: w(124) + 0.4, z: ZR - 860, x: XC}, // glisse vers la carte
  {t: w(139) - 0.3, z: ZR - 820, x: XC},
  {t: w(140) + 0.4, z: ZB - 900, x: XC}, // la vraie banque
  {t: w(148) - 0.3, z: ZB - 860, x: XC},
  {t: w(150) + 0.3, z: ZC - 900, x: XC}, // le code SMS
  {t: w(166) - 0.3, z: ZC - 850, x: XC},
  {t: w(167) + 0.3, z: ZP - 900, x: XC}, // tes parents
  {t: FIN_SCENE, z: ZP - 1150, x: XC},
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

/** Le combiné (poignée de téléphone), pour les boutons d'appel. */
const Combine: React.FC<{couleur: string; rot?: number}> = ({couleur, rot = 0}) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible'}}>
    <g transform={`rotate(${rot} 50 50)`}>
      <path d="M26 30 C26 22 32 18 38 20 L44 34 C45 37 43 40 40 41 L36 43 C40 53 47 60 57 64 L59 60 C60 57 63 55 66 56 L80 62 C82 68 78 74 70 74 C44 74 26 56 26 30 Z" fill={couleur} fillOpacity={0.9} />
    </g>
  </svg>
);

/** Téléphone néon en gros plan : appel entrant « MA BANQUE ». */
const Telephone: React.FC<{coche: number; imite: number}> = ({coche, imite}) => {
  const t = useT();
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 54, border: `6px solid ${C.blanc}`, background: 'rgba(7,10,17,0.94)', boxShadow: `0 0 26px ${C.blanc}55`}}>
      <div style={{position: 'absolute', top: 22, left: '50%', marginLeft: -50, width: 100, height: 12, borderRadius: 6, background: `${C.blanc}66`}} />
      <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center'}}>
        <TexteNeon couleur="gris" taille={26}>
          APPEL ENTRANT
        </TexteNeon>
      </div>
      <div style={{position: 'absolute', top: 150, left: '50%', marginLeft: -70, width: 140, height: 140}}>
        <IconeNeon nom="banque" couleur="bleu" epaisseur={5} remplissage={0.1} carre={false} />
      </div>
      <div style={{position: 'absolute', top: 320, width: '100%', textAlign: 'center'}}>
        <TexteNeon couleur="bleu" taille={46}>
          MA BANQUE
        </TexteNeon>
        <div style={{display: 'inline-block', width: 48, height: 48, marginTop: 10, opacity: coche}}>
          <IconeNeon nom="coche" couleur="bleu" epaisseur={8} trace={coche} />
        </div>
      </div>
      {/* barré « IMITÉ » */}
      <div style={{position: 'absolute', left: 40, right: 40, top: 350, height: 6, borderRadius: 3, background: C.rouge, boxShadow: `0 0 10px ${C.rouge}`, transform: `scaleX(${imite})`, transformOrigin: '0 50%'}} />
      <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center', opacity: imite}}>
        <TexteNeon couleur="rouge" taille={40}>
          IMITÉ
        </TexteNeon>
      </div>
      <div style={{position: 'absolute', bottom: 60, left: 60, width: 96, height: 96, borderRadius: '50%', border: `4px solid ${C.rouge}`, padding: 16}}>
        <Combine couleur={C.rouge} rot={135} />
      </div>
      <div style={{position: 'absolute', bottom: 60, right: 60, width: 96, height: 96, borderRadius: '50%', border: `4px solid ${C.vert}`, padding: 16, boxShadow: `0 0 ${10 + 14 * pulse}px ${C.vert}88`}}>
        <Combine couleur={C.vert} />
      </div>
    </div>
  );
};

/** Téléphone réduit (le dessin est prévu pour 380 x 600). */
const PetitTelephone: React.FC<{largeur: number; coche: number; imite: number}> = ({largeur, coche, imite}) => (
  <div style={{width: 380, height: 600, transform: `scale(${largeur / 380})`, transformOrigin: '0 0'}}>
    <Telephone coche={coche} imite={imite} />
  </div>
);

/** Ondes de vibration autour du téléphone. */
const Ondes: React.FC<{fin: number}> = ({fin}) => {
  const t = useT();
  const op = 1 - prog(t, fin, 0.5);
  return (
    <svg viewBox="0 0 200 100" width="100%" height="100%" style={{overflow: 'visible', opacity: op}}>
      {[0, 1, 2].map((i) => {
        const k = (t * 1.4 + i / 3) % 1;
        return (
          <g key={i} opacity={(1 - k) * 0.8} stroke={C.blanc} strokeWidth={3} fill="none" strokeLinecap="round">
            <path d={`M${30 - k * 24} ${30 - k * 10} Q${18 - k * 24} 50 ${30 - k * 24} ${70 + k * 10}`} />
            <path d={`M${170 + k * 24} ${30 - k * 10} Q${182 + k * 24} 50 ${170 + k * 24} ${70 + k * 10}`} />
          </g>
        );
      })}
    </svg>
  );
};

/** Silhouette grise dans l'ombre, avec un masque souriant. `chute` fait tomber le masque. */
const Escroc: React.FC<{chute: number}> = ({chute}) => (
  <svg viewBox="0 0 200 300" width="100%" height="100%" style={{overflow: 'visible'}}>
    <g fill="#0B0F17" stroke={C.gris} strokeWidth={4} strokeOpacity={0.55}>
      <circle cx={100} cy={70} r={46} />
      <path d="M20 300 C20 190 50 140 100 140 C150 140 180 190 180 300 Z" />
    </g>
    {/* main au téléphone */}
    <path d="M150 120 L150 70" stroke={C.gris} strokeWidth={10} strokeLinecap="round" strokeOpacity={0.5} />
    <g transform={`translate(0 ${chute * 200}) rotate(${chute * 40} 100 70)`} opacity={1 - chute} style={{filter: halo(C.blanc, 0.5)}}>
      <ellipse cx={100} cy={70} rx={38} ry={44} fill={C.blanc} fillOpacity={0.12} stroke={C.blanc} strokeWidth={4} />
      <path d="M78 58 Q86 50 94 58 M106 58 Q114 50 122 58" stroke={C.blanc} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M76 80 Q100 108 124 80" stroke={C.blanc} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

/** Bulle de parole. */
const Bulle: React.FC<{couleur: string; taille?: number; children: React.ReactNode}> = ({couleur, taille = 34, children}) => {
  const c = couleur === 'rouge' ? C.rouge : couleur === 'bleu' ? C.bleu : couleur === 'or' ? C.or : C.gris;
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.88)', boxShadow: `0 0 18px ${c}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px'}}>
        <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', lineHeight: 1.25}}>
          {children}
        </TexteNeon>
      </div>
    </div>
  );
};

/** SMS avec le code. */
const CodeSMS: React.FC<{couleur: string}> = ({couleur}) => {
  const c = couleur === 'rouge' ? C.rouge : couleur === 'or' ? C.or : C.blanc;
  return (
    <div style={{width: '100%', height: '100%', borderRadius: 24, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.9)', boxShadow: `0 0 18px ${c}66`, padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 10}}>
      <TexteNeon couleur="gris" taille={22}>
        SMS · CODE
      </TexteNeon>
      <TexteNeon couleur={couleur} taille={44} style={{letterSpacing: '0.14em', whiteSpace: 'nowrap'}}>
        482 913
      </TexteNeon>
    </div>
  );
};

/** Carte bancaire qui pivote : recto (icône) puis verso avec le numéro du service client. */
const CarteRetournee: React.FC<{k: number}> = ({k}) => {
  const ang = k * 180;
  const verso = ang > 90;
  const sx = Math.abs(Math.cos((ang * Math.PI) / 180));
  return (
    <div style={{width: '100%', height: '100%', transform: `scaleX(${Math.max(0.02, sx)})`}}>
      {!verso ? (
        <IconeNeon nom="carteBancaire" couleur={C.blanc} epaisseur={4} remplissage={0.08} carre={false} />
      ) : (
        <div style={{width: '100%', height: '100%', borderRadius: 26, border: `5px solid ${C.vert}`, background: `${C.vert}10`, boxShadow: `0 0 22px ${C.vert}77`, position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 34, height: 50, background: `${C.vert}55`}} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 120, textAlign: 'center'}}>
            <TexteNeon couleur="vert" taille={24}>
              SERVICE CLIENT
            </TexteNeon>
            <TexteNeon couleur="vert" taille={38} style={{marginTop: 10, letterSpacing: '0.12em'}}>
              ☎ AU DOS
            </TexteNeon>
          </div>
        </div>
      )}
    </div>
  );
};

/** Signature qui se dessine. */
const Signature: React.FC<{k: number}> = ({k}) => (
  <svg viewBox="0 0 300 120" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.or, 0.7)}}>
    <path
      d="M10 80 C30 20 50 20 46 70 C44 100 70 40 90 50 C110 60 96 96 120 80 C140 66 150 30 170 44 C188 58 170 92 196 84 C220 76 230 50 250 60 C266 68 270 84 292 70"
      fill="none"
      stroke={C.or}
      strokeWidth={6}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - k}
    />
    <path d="M20 108 H280" stroke={C.or} strokeOpacity={0.5} strokeWidth={3} />
  </svg>
);

/* ---------- Monde ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // le téléphone vibre fort au début puis se calme
  const vib = Math.sin(t * 70) * interpolate(t, [0, 2.5, 5], [16, 8, 3], clamp) * (t < w(27) ? 1 : 0);
  const arrivee = interpolate(t, [0, 0.4], [70, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  // le code SMS s'envole vers l'escroc et devient rouge
  const vol = interpolate(t, [w(80), w(84) + 0.4], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const codeRouge = prog(t, w(81), 0.4);
  const chuteMasque = prog(t, w(93), 0.9);
  const raccroche = interpolate(t, [w(113), w(113) + 0.15, w(113) + 0.35], [1, 0.9, 1], clamp);
  const flip = prog(t, w(127), 0.9);
  return (
    <>
      {/* 1. Le téléphone en gros plan */}
      <Couche x={vib} y={0} z={ZT + arrivee} largeur={380} hauteur={600} reflet={0.18}>
        <PetitTelephone largeur={380} coche={prog(t, w(22), 0.4)} imite={0} />
      </Couche>
      <Couche x={vib} y={-150} z={ZT + 10} largeur={560} hauteur={280} reflet={0}>
        <Ondes fin={w(18)} />
      </Couche>
      <Particules n={22} z0={500} z1={2400} x0={-700} x1={700} graine="appel" opacite={0.4} />

      {/* 2. Derrière l'écran : l'escroc masqué */}
      <Couche x={0} z={ZS} largeur={380} hauteur={570}>
        <Entre a={w(26)}>
          <Escroc chute={chuteMasque} />
        </Entre>
      </Couche>
      <Couche x={-330} y={-500} z={ZS - 80} largeur={260} hauteur={80} reflet={0} opacity={1 - prog(t, w(90) - 0.3, 0.4)}>
        <Entre a={w(31)}>
          <Bulle couleur="or" taille={30}>
            TON NOM
          </Bulle>
        </Entre>
      </Couche>
      <Couche x={330} y={-420} z={ZS - 80} largeur={320} hauteur={80} reflet={0} opacity={1 - prog(t, w(90) - 0.3, 0.4)}>
        <Entre a={w(35)}>
          <Bulle couleur="or" taille={28}>
            TES ACHATS
          </Bulle>
        </Entre>
      </Couche>
      <Couche x={0} y={-640} z={ZS - 60} largeur={520} hauteur={90} reflet={0} opacity={1 - prog(t, w(51) - 0.2, 0.3)}>
        <Entre a={w(41)}>
          <Bulle couleur="rouge" taille={32}>
            PAIEMENT SUSPECT !
          </Bulle>
        </Entre>
      </Couche>
      <Couche x={330} y={-260} z={ZS - 70} largeur={110} hauteur={110} reflet={0} opacity={1 - prog(t, w(51) - 0.2, 0.3)}>
        <Entre a={w(48)}>
          <IconeNeon nom="horloge" couleur="rouge" epaisseur={4} aiguille={(t - w(48)) * 400} />
        </Entre>
      </Couche>
      <Couche x={0} y={-640} z={ZS - 60} largeur={560} hauteur={130} reflet={0} opacity={prog(t, w(55), 0.4) * (1 - prog(t, w(90) - 0.3, 0.4))}>
        <Bulle couleur="rouge" taille={32}>
          VALIDEZ
          <br />
          POUR ANNULER
        </Bulle>
      </Couche>
      {/* le code SMS (près de toi) qui s'envole vers lui */}
      <Couche
        x={-170 + 170 * vol}
        y={-220 - 100 * Math.sin(vol * Math.PI) + 20 * vol}
        z={ZS - 300 + 280 * vol}
        largeur={360}
        hauteur={140}
        reflet={0}
        opacity={prog(t, w(70), 0.4) * (1 - prog(t, w(89), 0.4))}
      >
        <div style={{position: 'relative', width: '100%', height: '100%'}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - codeRouge}}>
            <CodeSMS couleur="blanc" />
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: codeRouge}}>
            <CodeSMS couleur="rouge" />
          </div>
        </div>
      </Couche>
      {/* ton argent part */}
      {Array.from({length: 7}).map((_, i) => {
        const a = w(87) + i * 0.1;
        const k = interpolate(t, [a, a + 0.9], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
        if (t < a) return null;
        return (
          <Couche key={i} x={-360 + 360 * k + (random(`ar${i}`) - 0.5) * 80} y={-120 - Math.sin(k * Math.PI) * 220} z={ZS - 450 + 430 * k} largeur={60} hauteur={60} reflet={0} opacity={1 - prog(t, a + 0.8, 0.2)}>
            <IconeNeon nom="piece" couleur="or" epaisseur={3} remplissage={0.2} />
          </Couche>
        );
      })}
      {/* « Le numéro affiché peut être imité. Tes informations ont pu fuiter. Ce n'est pas une preuve. » */}
      <Couche x={-430} z={ZS - 300} largeur={200} hauteur={320}>
        <Entre a={w(91)}>
          <PetitTelephone largeur={200} coche={1} imite={prog(t, w(94), 0.5)} />
        </Entre>
      </Couche>
      <Couche x={430} z={ZS - 300} largeur={180} hauteur={210}>
        <Entre a={w(97)}>
          <Icone nom="contrat" couleur={C.gris} intensite={0.6} />
        </Entre>
      </Couche>
      {Array.from({length: 6}).map((_, i) => {
        const a = w(99) + i * 0.15;
        const k = interpolate(t, [a, a + 1.4], [0, 1], clamp);
        if (t < a) return null;
        return (
          <Couche key={i} x={430 + 60 + k * (140 + i * 30)} y={-120 - k * (80 + i * 40)} z={ZS - 310} largeur={50} hauteur={60} reflet={0} opacity={(1 - k) * 0.9}>
            <Icone nom="contrat" couleur={C.gris} intensite={0.5} />
          </Couche>
        );
      })}
      <Couche x={0} y={-820} z={ZS - 200} largeur={560} hauteur={90} reflet={0}>
        <Entre a={w(104)}>
          <Bulle couleur="rouge" taille={34}>
            PAS UNE PREUVE
          </Bulle>
        </Entre>
      </Couche>

      {/* 3. La règle : tu raccroches, tu ne rappelles pas ce numéro */}
      <Couche x={XR - 120} y={-60} z={ZR} largeur={300} hauteur={300} reflet={0.2}>
        <Entre a={w(110)}>
          <div style={{width: '100%', height: '100%', borderRadius: '50%', border: `6px solid ${C.rouge}`, background: `${C.rouge}${prog(t, w(113), 0.2) > 0.5 ? '33' : '12'}`, boxShadow: `0 0 30px ${C.rouge}88`, padding: 60, transform: `scale(${raccroche})`}}>
            <Combine couleur={C.rouge} rot={135} />
          </div>
        </Entre>
      </Couche>
      <Couche x={XR + 300} y={-80} z={ZR} largeur={190} hauteur={300} reflet={0}>
        <Entre a={w(114)}>
          <div style={{position: 'relative', width: '100%', height: '100%'}}>
            <PetitTelephone largeur={190} coche={0} imite={0} />
            <div style={{position: 'absolute', left: -20, top: 40, width: 230, height: 230, opacity: t > w(116) ? 1 : 0}}>
              <IconeNeon nom="croix" couleur="rouge" epaisseur={7} trace={prog(t, w(116), 0.45)} />
            </div>
          </div>
        </Entre>
      </Couche>
      <Couche x={XR + 300} y={-420} z={ZR} largeur={300} hauteur={60} reflet={0}>
        <Entre a={w(116)}>
          <TexteNeon couleur="rouge" taille={30} style={{textAlign: 'center'}}>
            NE RAPPELLE PAS
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 4. Le numéro au dos de ta carte, ou ton appli */}
      <Couche x={XC - 120} y={-120} z={ZR} largeur={440} hauteur={280} reflet={0}>
        <Entre a={w(124)}>
          <CarteRetournee k={flip} />
        </Entre>
      </Couche>
      <Couche x={XC + 300} y={-60} z={ZR} largeur={150} hauteur={230} reflet={0.2}>
        <Entre a={w(135)}>
          <Icone nom="telephone" couleur="vert" />
        </Entre>
      </Couche>
      <Couche x={XC + 300} y={-330} z={ZR} largeur={240} hauteur={60} reflet={0}>
        <Entre a={w(137)}>
          <TexteNeon couleur="vert" taille={30} style={{textAlign: 'center'}}>
            TON APPLI
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 5. Si c'était vraiment ta banque, elle te le dira */}
      <Couche x={XC} z={ZB} largeur={280} hauteur={260}>
        <Entre a={w(139)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={XC + 250} y={-300} z={ZB - 20} largeur={120} hauteur={120} reflet={0} opacity={t > w(146) ? 1 : 0}>
        <IconeNeon nom="coche" couleur="vert" epaisseur={8} trace={prog(t, w(146), 0.45)} />
      </Couche>

      {/* 6. Ne lis jamais le code : c'est ta signature */}
      <Couche x={XC} y={-420} z={ZC} largeur={380} hauteur={160} reflet={0}>
        <Entre a={w(152)}>
          <CodeSMS couleur={prog(t, w(163), 0.4) > 0.5 ? 'or' : 'blanc'} />
        </Entre>
      </Couche>
      <Couche x={XC - 330} y={-440} z={ZC - 10} largeur={130} hauteur={130} reflet={0} opacity={t > w(151) ? 1 : 0}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={7} trace={prog(t, w(151), 0.45)} />
      </Couche>
      <Couche x={XC} y={-60} z={ZC} largeur={480} hauteur={190} reflet={0}>
        <Signature k={prog(t, w(161), 1.4)} />
      </Couche>
      <Couche x={XC} y={-280} z={ZC} largeur={420} hauteur={60} reflet={0}>
        <Entre a={w(165)}>
          <TexteNeon couleur="or" taille={34} style={{textAlign: 'center'}}>
            = TA SIGNATURE
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 7. Envoie ça à tes parents */}
      <Couche x={XC - 380} z={ZP} largeur={240} hauteur={290}>
        <Entre a={w(166)}>
          <Bonhomme cles={[[0, 'debout'], [w(168), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      {[0, 1].map((i) => (
        <Couche key={i} x={XC + 260 + i * 190} z={ZP} largeur={160} hauteur={230}>
          <Entre a={w(169) + i * 0.2}>
            <Icone nom="personne" couleur={C.gris} intensite={0.55} />
          </Entre>
        </Couche>
      ))}
      <Couche x={XC + 355} y={-330} z={ZP} largeur={80} hauteur={120} reflet={0}>
        <Entre a={w(173)}>
          <Icone nom="telephone" couleur="or" />
        </Entre>
      </Couche>
    </>
  );
};

export const NewFinance06: React.FC = () => {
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
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.08} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-06.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.4, 'clic-doux'],
  [w(22), 'clic-doux'],
  [w(41), 'pop-leger'],
  [w(81), 'clic-doux'],
  [w(87), 'piece'],
  [w(113), 'clic-doux'],
  [w(127), 'pop-leger'],
  [w(146), 'clic-doux'],
];
