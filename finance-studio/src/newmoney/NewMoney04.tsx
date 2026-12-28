import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newmoney-04-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Decor, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, couleur as resoudre, H, SOL_Y, W} from '../style';
import {HookGrand, MorceauHook, TexteNeon} from '../newfinance/FaceCam';
import {Camera, CleCamera, Couche} from '../newfinance/Profondeur';
import {PieceDollar} from './Elements';

// New Money #4 — The subscription gap. Format 2,5D : des applis-robinets qui gouttent des pièces,
// la caméra recule sur un mur entier et un sol inondé, puis traverse six écrans d'annulation.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const DUREE_NM04 = 69.4;
const FIN_HOOK = w(11) - 0.08;

const HOOK: MorceauHook[][] = [
  [{t: 'PEOPLE GUESS'}],
  [{t: '$86 A MONTH.'}],
  [{t: 'THE REAL NUMBER'}],
  [{t: 'WAS'}, {t: '$219.', c: 'or', k: 1.4}],
];

const PHRASES: Phrase[] = [
  {debut: 11, couleurs: {'13': 'or', '14': 'or'}},
  {debut: 15},
  {debut: 18, couleurs: {'21': 'rouge'}},
  {debut: 22, couleurs: {'29': 'or', '30': 'or'}},
  {debut: 31},
  {debut: 40, couleurs: {'42': 'rouge', '43': 'rouge', '44': 'rouge', '45': 'rouge'}},
  {debut: 46, couleurs: {'51': 'or'}},
  {debut: 52, couleurs: {'55': 'or'}},
  {debut: 56, couleurs: {'59': 'or'}},
  {debut: 60, couleurs: {'66': 'rouge'}},
  {debut: 70, couleurs: {'73': 'rouge', '74': 'rouge'}},
  {debut: 75, couleurs: {'80': 'rouge', '81': 'rouge'}},
  {debut: 82, couleurs: {'82': 'vert', '84': 'vert'}},
  {debut: 85, couleurs: {'87': 'or'}},
  {debut: 89, couleurs: {'91': 'bleu', '92': 'bleu', '95': 'rouge'}},
  {debut: 96, couleurs: {'98': 'or', '99': 'or', '100': 'or'}},
  {debut: 101, couleurs: {'105': 'or', '106': 'or', '107': 'or'}},
  {debut: 108},
  {debut: 116, couleurs: {'122': 'or', '123': 'or'}},
  {debut: 127, couleurs: {'127': 'rouge'}},
  {debut: 133, couleurs: {'135': 'or', '137': 'or'}},
  {debut: 138, couleurs: {'141': 'vert', '146': 'rouge'}},
  {debut: 147, couleurs: {'149': 'bleu', '150': 'bleu', '154': 'or', '155': 'or'}},
  {debut: 159, couleurs: {'159': 'rouge', '164': 'or', '165': 'or'}},
  {debut: 167, couleurs: {'171': 'or', '172': 'or'}},
  {debut: 173, couleurs: {'179': 'or', '180': 'or'}},
];

/* ---------- Stations et trajet ---------- */
const ZM = 1500; // mur de robinets
const X1 = 3000; // design : prix, date, nom
const X2 = X1 + 900;
const X3 = X1 + 1800;
const ZD = 900;
const ZC = 1900; // premier des six écrans d'annulation (x = X3)
const PAS = 430;
const ZS = ZC + 5 * PAS + 1700; // relevé
const XF = X3 + 1700; // robinets qui se ferment (même profondeur que le relevé)
const XE = XF + 1500; // essai gratuit
const ZN = ZS + 1700; // ton vrai chiffre

// la caméra marque un arrêt devant chaque écran ; il s'efface quand elle le traverse
const TE = (i: number) => w(72) + (i * (w(78) - w(72))) / 5;

const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: FIN_HOOK, z: 60},
  {t: w(22) - 0.3, z: 20},
  {t: w(24), z: -30},
  {t: w(31) - 0.1, z: -10},
  {t: w(39), z: -330}, // recule : tout le mur
  {t: w(46) - 0.35, z: -290},
  {t: w(48), z: 0, x: X1},
  {t: w(56) - 0.25, z: 40, x: X1},
  {t: w(57) + 0.2, z: 0, x: X2},
  {t: w(60) - 0.25, z: 30, x: X2},
  {t: w(61) + 0.25, z: 0, x: X3},
  {t: w(70) - 0.2, z: 50, x: X3},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({t: TE(i), z: ZC + i * PAS - 900, x: X3})),
  {t: w(85) - 0.3, z: ZC + 5 * PAS - 850, x: X3},
  {t: w(87), z: ZS - 900, x: X3},
  {t: w(127) - 0.3, z: ZS - 840, x: X3},
  {t: w(138) - 0.35, z: ZS - 860, x: X3},
  {t: w(140) + 0.1, z: ZS - 900, x: XF},
  {t: w(147) - 0.4, z: ZS - 850, x: XF},
  {t: w(148) + 0.1, z: ZS - 900, x: XE},
  {t: w(167) - 0.4, z: ZS - 885, x: XE},
  {t: w(168) + 0.3, z: ZN - 930, x: XE},
  {t: DUREE_NM04, z: ZN - 860, x: XE},
];

/* ---------- Objets ---------- */

export const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.35}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

export const Titre: React.FC<{couleur?: string; taille?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({couleur, taille = 34, children, style}) => (
  <TexteNeon couleur={couleur} taille={taille} style={{textAlign: 'center', whiteSpace: 'nowrap', ...style}}>
    {children}
  </TexteNeon>
);

export const Boite: React.FC<{couleur?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({couleur = 'blanc', children, style}) => {
  const c = resoudre(couleur);
  return (
    <div style={{position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 26, border: `4px solid ${c}`, background: 'rgba(8,12,20,0.96)', boxShadow: `0 0 20px ${c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>{children}</div>
  );
};

export const Barre: React.FC<{a: number; top: string; rot?: number}> = ({a, top, rot = -3}) => {
  const t = useT();
  return <div style={{position: 'absolute', left: -10, right: -10, top, height: 11, borderRadius: 6, background: C.rouge, boxShadow: `0 0 16px ${C.rouge}`, transform: `rotate(${rot}deg) scaleX(${prog(t, a, 0.3)})`, transformOrigin: '0 50%'}} />;
};

const APPLIS: NomIcone[] = ['video', 'enceinte', 'haltere', 'livre', 'globe', 'coeur', 'micro', 'tasse', 'signal', 'boussole', 'sandwich', 'bulle'];

/** Une appli-robinet (200 x 240) : l'icône sert de poignée. `ferme` 0 → 1 : verte, plus aucune goutte. */
const Robinet: React.FC<{icone: NomIcone; ferme?: number; sobre?: boolean}> = ({icone, ferme = 0, sobre}) => {
  const c = ferme > 0.5 ? C.vert : C.blanc;
  return (
    <div style={{position: 'relative', width: 200, height: 240}}>
      <svg width={200} height={240} viewBox="0 0 200 240" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: sobre ? undefined : `drop-shadow(0 0 7px ${c}88)`}} fill="none" strokeLinecap="butt">
        <path d="M80 110 V160" stroke={c} strokeWidth={16} />
        <path d="M6 172 H112 Q158 172 158 206 V226" stroke={c} strokeWidth={42} />
        <path d="M10 172 H112 Q158 172 158 206 V222" stroke="#0C1320" strokeWidth={33} />
        <path d="M6 144 V200" stroke={c} strokeWidth={10} strokeLinecap="round" />
        <path d="M132 228 H184" stroke={c} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 22, top: 0, width: 116, height: 116, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${c}`, background: '#0C1320', padding: 20, transform: `rotate(${ferme * 90}deg)`, boxShadow: sobre ? undefined : `0 0 16px ${c}66`}}>
        <div style={{width: '100%', height: '100%', transform: `rotate(${-ferme * 90}deg)`}}>
          <IconeNeon nom={ferme > 0.5 ? 'coche' : icone} couleur={ferme > 0.5 ? 'vert' : 'blanc'} epaisseur={7} intensite={sobre ? 0.2 : 0.7} />
        </div>
      </div>
    </div>
  );
};

/** Gouttes-pièces qui tombent du bec jusqu'au sol. (x, y) = position du robinet dans le monde. */
const Gouttes: React.FC<{x: number; y: number; z: number; graine: string; debut: number; fin?: number; rythme?: number; taille?: number; n?: number}> = ({x, y, z, graine, debut, fin = 1e9, rythme = 1.1, taille = 46, n = 1}) => {
  const t = useT();
  const chute = Math.abs(y); // hauteur entre le bec et le sol
  const duree = 0.25 + Math.sqrt(chute) * 0.028;
  return (
    <>
      {Array.from({length: n + 1}).map((_, i) => {
        const cycle = rythme;
        const dec = random(`${graine}`) * cycle;
        const k0 = Math.floor((t + dec) / cycle) - i;
        const depart = k0 * cycle - dec;
        const age = t - depart;
        if (depart < debut || depart > fin || age > duree) return null;
        const gonfle = Math.min(1, age / 0.18);
        const p = Math.max(0, (age - 0.15) / (duree - 0.15));
        return (
          <Couche key={i} x={x + 58} y={y + chute * p * p + taille * 0.8} z={z - 2} largeur={taille} hauteur={taille} reflet={0}>
            <div style={{width: '100%', height: '100%', transform: `scale(${gonfle})`}}>
              <PieceDollar />
            </div>
          </Couche>
        );
      })}
    </>
  );
};

/** Carte qui se retourne : estimation puis réalité. */
const CarteChiffre: React.FC<{k: number}> = ({k}) => {
  const verso = k > 0.5;
  return (
    <div style={{width: '100%', height: '100%', transform: `scaleX(${Math.max(0.02, Math.abs(Math.cos(k * Math.PI)))})`}}>
      <Boite couleur={verso ? 'rouge' : 'or'} style={{flexDirection: 'column', gap: 4, borderWidth: 6, borderRadius: 36, boxShadow: `0 0 34px ${verso ? C.rouge : C.or}77, 0 0 80px rgba(0,0,0,0.9)`}}>
        <Titre couleur="gris" taille={32}>
          {verso ? 'REAL NUMBER' : 'THEIR GUESS'}
        </Titre>
        <Titre couleur={verso ? 'rouge' : 'or'} taille={150} style={{letterSpacing: 0}}>
          {verso ? '$219' : '$86'}
        </Titre>
        <Titre couleur="gris" taille={26}>
          A MONTH
        </Titre>
      </Boite>
    </div>
  );
};

/** Un des six écrans d'annulation. */
const ECRANS: Array<[string, string, string]> = [
  ['CANCEL PLAN?', 'KEEP MY PLAN', 'continue to cancel'],
  ["WE'LL MISS YOU", "I'LL STAY", 'continue'],
  ['50% OFF?', 'TAKE THE DEAL', 'no thanks'],
  ['PAUSE INSTEAD?', 'PAUSE', 'keep canceling'],
  ['TELL US WHY', 'GO BACK', 'skip'],
  ['ARE YOU SURE?', 'NO, STAY', 'YES'],
];
const EcranAnnuler: React.FC<{i: number; oui: number}> = ({i, oui}) => {
  const [titre, gros, petit] = ECRANS[i];
  const dernier = i === 5;
  return (
    <Boite couleur={dernier ? (oui > 0.5 ? 'vert' : 'rouge') : 'blanc'} style={{flexDirection: 'column', justifyContent: 'flex-start', borderRadius: 40, padding: '34px 40px', gap: 34, background: '#080C14'}}>
      <Titre couleur="gris" taille={30}>
        SCREEN {i + 1} OF 6
      </Titre>
      {dernier ? (
        <svg width={190} height={190} viewBox="0 0 120 120" fill="none" stroke={oui > 0.5 ? C.vert : C.blanc} strokeWidth={5} strokeLinecap="round">
          <circle cx={60} cy={60} r={52} />
          <circle cx={42} cy={50} r={3} fill={oui > 0.5 ? C.vert : C.blanc} />
          <circle cx={78} cy={50} r={3} fill={oui > 0.5 ? C.vert : C.blanc} />
          <path d={oui > 0.5 ? 'M38 74 Q60 96 82 74' : 'M38 86 Q60 66 82 86'} />
          {oui <= 0.5 && <path d="M42 60 V68" stroke={C.bleu} />}
        </svg>
      ) : (
        <div style={{width: 150, height: 190, display: 'flex', alignItems: 'center'}}>
          <IconeNeon nom={(['carteBancaire', 'coeur', 'cadeau', 'horloge', 'bulle'] as NomIcone[])[i]} couleur="blanc" epaisseur={5} />
        </div>
      )}
      <Titre couleur={dernier ? (oui > 0.5 ? 'vert' : 'rouge') : 'blanc'} taille={54}>
        {titre}
      </Titre>
      <div style={{width: '100%', height: 96}}>
        <Boite couleur={dernier ? 'gris' : 'bleu'} style={{borderRadius: 48, background: dernier ? undefined : `${C.bleu}33`}}>
          <Titre couleur={dernier ? 'gris' : 'bleu'} taille={36}>
            {gros}
          </Titre>
        </Boite>
      </div>
      {dernier ? (
        <div style={{width: '100%', height: 96, transform: `scale(${1 + 0.06 * Math.sin(Math.min(1, oui * 1.2) * Math.PI)})`}}>
          <Boite couleur="vert" style={{borderRadius: 48, background: `rgba(46,204,113,${0.08 + 0.45 * oui})`}}>
            <Titre couleur={oui > 0.5 ? 'blanc' : 'vert'} taille={44}>
              {petit}
            </Titre>
          </Boite>
        </div>
      ) : (
        <div style={{fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 21, color: C.attenue, textDecoration: 'underline', marginTop: -6}}>{petit}</div>
      )}
    </Boite>
  );
};

/** Relevé bancaire : les paiements qui reviennent s'allument, puis chacun reçoit sa question et son verdict. */
const LIGNES: Array<[string, string, boolean, boolean?]> = [
  ['GROCERY STORE', '$64.20', false],
  ['STRMFLX*8841', '$15.99', true, true],
  ['GAS STATION', '$41.00', false],
  ['FITAPP PRO', '$29.99', true, false],
  ['CLD STORAGE', '$9.99', true, true],
  ['RESTAURANT', '$38.50', false],
  ['XJ DGTL SVC', '$12.99', true, false],
  ['PLAYZONE+', '$16.99', true, false],
];
const Releve: React.FC = () => {
  const t = useT();
  let r = -1;
  return (
    <Boite couleur="blanc" style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'stretch', padding: '30px 34px', borderRadius: 18}}>
      <Titre couleur="bleu" taille={36} style={{marginBottom: 20}}>
        BANK STATEMENT <span style={{fontSize: 20, color: C.gris, textShadow: 'none'}}>EXAMPLE</span>
      </Titre>
      {LIGNES.map(([nom, prix, revient, garde]) => {
        if (revient) r++;
        const k = revient ? prog(t, w(103) + r * 0.22, 0.25) : 0;
        const q = revient ? prog(t, w(108) + r * 0.14, 0.25) : 0;
        const v = revient ? prog(t, w(123) + r * 0.22, 0.2) : 0;
        const eteint = !revient ? 1 - 0.65 * prog(t, w(103), 0.4) : 1;
        const c = v > 0.5 ? (garde ? 'vert' : 'rouge') : k > 0.5 ? 'or' : 'gris';
        return (
          <div key={nom} style={{position: 'relative', height: 82, display: 'flex', alignItems: 'center', gap: 16, opacity: eteint, borderTop: `2px solid ${C.gris}33`}}>
            <div style={{width: 46, height: 46, opacity: k}}>
              <svg viewBox="0 0 40 40" width="100%" height="100%" fill="none" stroke={resoudre(c)} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" style={{transform: `rotate(${(1 - k) * -180}deg)`}}>
                <path d="M33 20 A13 13 0 1 1 28 10" />
                <path d="M29 3 V11 H21" />
              </svg>
            </div>
            <Titre couleur={k > 0.5 ? c : 'blanc'} taille={29} style={{letterSpacing: '0.03em'}}>
              {nom}
            </Titre>
            <Titre couleur={c} taille={29} style={{marginLeft: 'auto', letterSpacing: 0}}>
              {prix}
            </Titre>
            <div style={{width: 52, height: 52, flex: 'none'}}>
              {v > 0 ? (
                <IconeNeon nom={garde ? 'coche' : 'croix'} couleur={c} epaisseur={11} trace={v} />
              ) : q > 0 ? (
                <div style={{width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 26, border: `4px solid ${C.or}`, opacity: q, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Titre couleur="or" taille={30} style={{letterSpacing: 0}}>
                    ?
                  </Titre>
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </Boite>
  );
};

/** Sol inondé d'argent : nappe dorée qui monte et ondule (en espace écran). */
const Inondation: React.FC = () => {
  const t = useT();
  const k = prog(t, w(33), 3.2) * (1 - prog(t, w(46) - 0.3, 0.5));
  if (k <= 0) return null;
  const haut = SOL_Y + 60 - 170 * k;
  const vague = (ph: number, amp: number) => {
    let d = `M0 ${H}`;
    for (let x = 0; x <= W; x += 30) d += ` L${x} ${haut + Math.sin(x / 95 + t * 1.9 + ph) * amp + Math.sin(x / 41 - t * 1.3 + ph) * amp * 0.4}`;
    return `${d} L${W} ${H} Z`;
  };
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, zIndex: 100000 - 1000, opacity: Math.min(1, k * 3)}}>
      <defs>
        <linearGradient id="flot" x1="0" y1={haut} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5E430E" stopOpacity="0.72" />
          <stop offset="0.5" stopColor="#3A2A0A" stopOpacity="0.82" />
          <stop offset="1" stopColor="#05070B" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path d={vague(2, 9)} fill="url(#flot)" opacity={0.6} />
      <path d={vague(0, 7)} fill="url(#flot)" />
      <path d={vague(0, 7).replace(/^M\S+ \S+ L/, 'M').replace(/ L\S+ \S+ Z$/, '')} fill="none" stroke={C.or} strokeWidth={3.5} style={{filter: `drop-shadow(0 0 8px ${C.or})`}} />
    </svg>
  );
};

/* ---------- Monde ---------- */

const MUR = Array.from({length: 27}).map((_, i) => {
  const col = i % 9;
  const lig = Math.floor(i / 9);
  return {x: (col - 4) * 262 + (lig % 2 ? 70 : 0), y: -(330 + lig * 520), icone: APPLIS[(i * 5 + lig) % APPLIS.length], ordre: random(`m${i}`)};
});

const Monde: React.FC = () => {
  const t = useT();
  const flip = prog(t, w(42) - 0.1, 0.55);
  const faux = prog(t, w(21), 0.3);
  const oui = prog(t, w(82), 0.25);
  const jour = t < w(57) ? 14 : t < w(59) ? [14, 27, 3, 19, 8][Math.floor((t - w(57)) * 9) % 5] : 19;
  const sortA = 1 - prog(t, w(22) - 0.25, 0.4);
  const voileReleve = 1 - 0.8 * prog(t, w(127) - 0.1, 0.3);
  return (
    <>
      {/* A. Trois applis-robinets en gros plan */}
      {t < w(24) &&
        (
          [
            [-15, -130, 620, 'video', 0.62],
            [-330, -150, 900, 'enceinte', 0.9],
            [270, -170, 960, 'haltere', 0.8],
          ] as Array<[number, number, number, NomIcone, number]>
        ).map(([x, y, z, ic, r], i) => (
          <React.Fragment key={ic}>
            <Couche x={x} y={y} z={z} largeur={200} hauteur={240} opacity={sortA * (i ? 0.75 : 1)} reflet={0}>
              <div style={{transform: `rotate(${Math.sin(t * 9 + i) * 0.7}deg)`}}>
                <Robinet icone={ic} />
              </div>
            </Couche>
            {sortA > 0.9 && <Gouttes x={x} y={y} z={z} graine={`a${i}`} debut={-3} rythme={r} taille={44} n={2} />}
          </React.Fragment>
        ))}
      <Couche x={0} y={-520} z={740} largeur={420} hauteur={170} reflet={0} opacity={sortA * prog(t, w(11), 0.25)}>
        <Boite couleur={faux > 0.5 ? 'rouge' : 'or'} style={{flexDirection: 'column'}}>
          <Titre couleur="gris" taille={24}>
            YOUR GUESS
          </Titre>
          <Titre couleur={faux > 0.5 ? 'rouge' : 'or'} taille={76} style={{letterSpacing: 0}}>
            $ {t > w(15) ? '???' : '?'.repeat(1 + (Math.floor(t * 4) % 3))}
          </Titre>
          {faux > 0 && <Barre a={w(21)} top="62%" rot={-6} />}
        </Boite>
      </Couche>

      {/* B. Le mur entier de robinets, et la carte estimation / réalité */}
      {t > w(21) &&
        t < w(48) &&
        MUR.map((m, i) => {
          const a = w(31) + m.ordre * (w(40) - w(31));
          const proche = Math.abs(m.x) < 200 && m.y > -400;
          const debut = proche ? w(22) : a;
          return (
            <React.Fragment key={i}>
              <Couche x={m.x} y={m.y} z={ZM} largeur={200} hauteur={240} reflet={0} opacity={0.12 * prog(t, w(22), 0.4) + 0.88 * prog(t, debut, 0.3)}>
                <Robinet icone={m.icone} sobre />
              </Couche>
              <Gouttes x={m.x} y={m.y} z={ZM} graine={`w${i}`} debut={debut} rythme={0.8 + m.ordre * 0.6} taille={52} n={2} />
            </React.Fragment>
          );
        })}
      <Inondation />
      <Couche x={0} y={-270} z={580} largeur={470} hauteur={300} reflet={0} opacity={1 - prog(t, w(46) - 0.25, 0.3)}>
        <Entre a={w(27)}>
          <CarteChiffre k={flip} />
        </Entre>
      </Couche>

      {/* C. Ce n'est pas la bêtise, c'est le design */}
      <Couche x={X1} y={-690} z={ZD} largeur={520} hauteur={90} reflet={0}>
        <Entre a={w(48)}>
          <Titre couleur="gris" taille={62}>
            STUPIDITY
          </Titre>
          <Barre a={w(49) + 0.1} top="42%" />
        </Entre>
      </Couche>
      <Couche x={X1} y={-530} z={ZD - 40} largeur={620} hauteur={130} reflet={0}>
        <Entre a={w(51)}>
          <Titre couleur="or" taille={104}>
            DESIGN
          </Titre>
        </Entre>
      </Couche>
      <Couche x={X1} y={-140} z={ZD - 80} largeur={500} hauteur={290} reflet={0}>
        <Entre a={w(52)}>
          <Boite couleur="or" style={{borderRadius: 34, justifyContent: 'space-evenly'}}>
            <div style={{width: 150, height: 150}}>
              <IconeNeon nom="etiquette" couleur="or" epaisseur={5} />
            </div>
            <div style={{transform: `scale(${1.15 - 0.3 * prog(t, w(55), 0.4)})`}}>
              <Titre couleur="or" taille={62} style={{letterSpacing: 0}}>
                $4.99
              </Titre>
              <Titre couleur="gris" taille={24}>
                JUST A BIT
              </Titre>
            </div>
          </Boite>
        </Entre>
      </Couche>
      <Couche x={X2} y={-150} z={ZD} largeur={480} hauteur={620} reflet={0}>
        <Entre a={w(56) - 0.2}>
          <Boite couleur="blanc" style={{flexDirection: 'column', justifyContent: 'flex-start', borderRadius: 34, overflow: 'hidden'}}>
            <div style={{width: '100%', padding: '22px 0', background: `${C.or}33`, borderBottom: `4px solid ${C.or}`}}>
              <Titre couleur="or" taille={38}>
                CHARGED ON
              </Titre>
            </div>
            <Titre taille={270} style={{letterSpacing: 0, marginTop: 40, transform: `translateY(${t > w(57) && t < w(59) ? Math.sin(t * 60) * 8 : 0}px)`}}>
              {jour}
            </Titre>
            <Titre couleur="gris" taille={34}>
              RANDOM DAY
            </Titre>
          </Boite>
        </Entre>
      </Couche>
      <Couche x={X3} y={-560} z={ZD} largeur={230} hauteur={230} reflet={0} opacity={1 - prog(t, w(70) - 0.2, 0.4)}>
        <Entre a={w(60) - 0.2}>
          <Boite couleur="blanc" style={{borderRadius: 54, padding: 48}}>
            <IconeNeon nom="video" couleur="blanc" epaisseur={6} />
          </Boite>
        </Entre>
      </Couche>
      <Couche x={X3} y={-420} z={ZD} largeur={160} hauteur={110} reflet={0} opacity={1 - prog(t, w(70) - 0.2, 0.4)}>
        <Entre a={w(66)}>
          <Titre couleur="rouge" taille={100} style={{letterSpacing: 0}}>
            ≠
          </Titre>
        </Entre>
      </Couche>
      <Couche x={X3} y={-170} z={ZD - 60} largeur={760} hauteur={200} reflet={0} opacity={1 - prog(t, w(70) - 0.2, 0.4)}>
        <Entre a={w(63)}>
          <Boite couleur="rouge" style={{flexDirection: 'column', gap: 12}}>
            <Titre couleur="gris" taille={26}>
              ON YOUR STATEMENT
            </Titre>
            <Titre couleur="rouge" taille={50} style={{letterSpacing: '0.02em'}}>
              XJ*DGTL SVC 8841
            </Titre>
          </Boite>
        </Entre>
      </Couche>

      {/* D. Six écrans d'annulation, traversés un par un */}
      {t > w(66) &&
        ECRANS.map((_, i) => (
          <Couche key={i} x={X3 + (i === 5 ? 0 : i % 2 ? 46 : -46)} y={-50} z={ZC + i * PAS} largeur={600} hauteur={i === 5 ? 830 : 740} reflet={0} opacity={prog(t, w(70) - 0.3, 0.4) * (1 - prog(t, i < 5 ? TE(i) + 0.12 : w(85) - 0.2, i < 5 ? 0.25 : 0.35))}>
            <EcranAnnuler i={i} oui={oui} />
          </Couche>
        ))}

      {/* E. La réparation en dix minutes, puis le relevé */}
      <Couche x={X3} y={-280} z={ZS - 120} largeur={470} hauteur={470} reflet={0} opacity={1 - prog(t, w(89) - 0.25, 0.3)}>
        <Entre a={w(85)}>
          <svg viewBox="0 0 200 200" width="100%" height="100%" style={{overflow: 'visible', filter: `drop-shadow(0 0 14px ${C.or}88)`}}>
            <circle cx={100} cy={100} r={90} fill="#0A1019" stroke={C.gris} strokeOpacity={0.4} strokeWidth={6} />
            <circle cx={100} cy={100} r={90} fill="none" stroke={C.or} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, w(85), 1.6)} transform="rotate(-90 100 100)" />
            <text x={100} y={112} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={52} fill={C.or}>
              10:00
            </text>
            <text x={100} y={142} textAnchor="middle" fontFamily='"JetBrains Mono", monospace' fontWeight={800} fontSize={18} fill={C.gris}>
              MINUTES
            </text>
          </svg>
        </Entre>
      </Couche>
      <Couche x={X3} y={-30} z={ZS} largeur={760} hauteur={800} reflet={0} opacity={voileReleve * (1 - prog(t, w(138) - 0.2, 0.4))}>
        <Entre a={w(89) - 0.1}>
          <Releve />
        </Entre>
      </Couche>
      <Couche x={X3} y={-60} z={ZS - 130} largeur={440} hauteur={130} reflet={0} opacity={1 - prog(t, w(96) - 0.25, 0.25)}>
        <Entre a={w(93)}>
          <Boite couleur="gris">
            <Titre couleur="gris" taille={54}>
              MEMORY
            </Titre>
            <Barre a={w(95)} top="46%" />
          </Boite>
        </Entre>
      </Couche>
      {['MONTH 1', 'MONTH 2'].map((m, i) => (
        <Couche key={m} x={X3 + (i ? 200 : -200)} y={-170 - 14 * Math.sin(t * 1.4 + i)} z={ZS - 170} largeur={330} hauteur={330} reflet={0} opacity={1 - prog(t, w(101) - 0.15, 0.25)}>
          <Entre a={w(98) + i * 0.24}>
            <Boite couleur="or" style={{flexDirection: 'column', gap: 18, boxShadow: `0 0 24px ${C.or}66, 0 0 70px rgba(0,0,0,0.95)`}}>
              <div style={{width: 150, height: 150}}>
                <IconeNeon nom="calendrier" couleur="or" epaisseur={5} />
              </div>
              <Titre couleur="or" taille={38}>
                {m}
              </Titre>
            </Boite>
          </Entre>
        </Couche>
      ))}
      <Couche x={X3} y={-560} z={ZS - 150} largeur={760} hauteur={130} reflet={0} opacity={1 - prog(t, w(138) - 0.2, 0.3)}>
        <Entre a={w(127)}>
          <Boite couleur="gris">
            <Titre couleur="gris" taille={46}>
              USE IT SOMETIMES?
            </Titre>
            <Barre a={w(132) + 0.15} top="46%" rot={-2} />
          </Boite>
        </Entre>
      </Couche>
      <Couche x={X3} y={-250} z={ZS - 190} largeur={720} hauteur={210} reflet={0} opacity={1 - prog(t, w(138) - 0.2, 0.3)}>
        <Entre a={w(133)}>
          <Boite couleur="or" style={{borderWidth: 6, boxShadow: `0 0 34px ${C.or}77`}}>
            <Titre couleur="or" taille={66}>
              BUY IT AGAIN?
            </Titre>
          </Boite>
        </Entre>
      </Couche>

      {/* F. Les robinets se ferment un par un */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = XF + ((i % 3) - 1) * 300 - 10;
        const y = i < 3 ? -560 : -190;
        const a = w(141) + i * ((w(146) + 0.2 - w(141)) / 5.5);
        const z = ZS + (i < 3 ? 60 : 0);
        return (
          <React.Fragment key={i}>
            <Couche x={x} y={y} z={z} largeur={200} hauteur={240} reflet={0} opacity={prog(t, w(138) - 0.3, 0.3)}>
              <Robinet icone={APPLIS[i]} ferme={prog(t, a, 0.3)} />
            </Couche>
            {t > w(138) - 0.1 && <Gouttes x={x} y={y} z={z} graine={`f${i}`} debut={w(138) - 0.6} fin={a} rythme={0.6} taille={46} n={2} />}
          </React.Fragment>
        );
      })}

      {/* G. Essai gratuit : le rappel deux jours avant la fin */}
      <Couche x={XE} y={-735} z={ZS} largeur={520} hauteur={100} reflet={0}>
        <Entre a={w(147) - 0.35}>
          <Boite couleur="bleu" style={{borderRadius: 50}}>
            <Titre couleur="bleu" taille={46}>
              FREE TRIAL
            </Titre>
          </Boite>
        </Entre>
      </Couche>
      {[11, 12, 13, 14].map((j, i) => {
        const rappel = j === 12 && t > w(154);
        const finEssai = j === 14 && t > w(158);
        const c = rappel ? 'or' : finEssai ? 'rouge' : 'gris';
        return (
          <Couche key={j} x={XE + (i - 1.5) * 236} y={-240} z={ZS - 30} largeur={212} hauteur={280} reflet={0}>
            <Entre a={w(147) - 0.25 + i * 0.09}>
              <Boite couleur={c} style={{flexDirection: 'column', gap: 6, transform: rappel ? `translateY(${-24 * prog(t, w(154), 0.3)}px)` : undefined}}>
                <Titre couleur="gris" taille={26}>
                  DAY
                </Titre>
                <Titre couleur={rappel ? 'or' : finEssai ? 'rouge' : 'blanc'} taille={96} style={{letterSpacing: 0}}>
                  {j}
                </Titre>
                <Titre couleur={c} taille={26}>
                  {rappel ? 'REMIND' : finEssai ? 'CHARGED' : '\u00a0'}
                </Titre>
              </Boite>
            </Entre>
          </Couche>
        );
      })}
      <Couche x={XE + 1.5 * 236} y={-290} z={ZS - 60} largeur={180} hauteur={180} reflet={0} opacity={t > w(162) ? 1 : 0}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={8} trace={prog(t, w(162), 0.35)} />
      </Couche>
      {/* la cloche du rappel, qui sonne de nouveau sur « two days before » */}
      <Couche x={XE - 0.5 * 236} y={-556} z={ZS - 60} largeur={92} hauteur={92} reflet={0}>
        <Entre a={w(153)}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke={C.or} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{overflow: 'visible', filter: `drop-shadow(0 0 10px ${C.or})`, transformOrigin: '50% 8%', transform: `rotate(${Math.sin(t * 26) * 16 * ((t > w(154) && t < w(158)) || t > w(164) ? 1 : 0)}deg)`}}>
            <path d="M50 10 V18 M50 18 C30 18 26 36 26 50 C26 66 18 70 16 76 H84 C82 70 74 66 74 50 C74 36 70 18 50 18 Z M42 86 Q50 94 58 86" />
          </svg>
        </Entre>
      </Couche>
      <Couche x={XE} y={-90} z={ZS - 30} largeur={900} hauteur={60} reflet={0}>
        <Entre a={w(164)}>
          <Titre couleur="or" taille={44}>
            2 DAYS BEFORE
          </Titre>
        </Entre>
      </Couche>

      {/* H. Ton vrai chiffre contre 219 $ */}
      <Couche x={XE} y={-380} z={ZN} largeur={760} hauteur={340} reflet={0}>
        <Entre a={w(167)}>
          <Boite couleur="or" style={{flexDirection: 'column', gap: 6, borderWidth: 6, borderRadius: 40, boxShadow: `0 0 36px ${C.or}66`}}>
            <Titre couleur="gris" taille={36}>
              YOUR REAL NUMBER
            </Titre>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 190}}>
              <Titre couleur="or" taille={160} style={{letterSpacing: 0}}>
                ${t > w(171) && t < w(173) ? String(Math.floor(random(`c${Math.floor(t * 15)}`) * 380) + 40) : ''}
              </Titre>
              {(t < w(171) || t >= w(173)) && <div style={{width: 12, height: 140, marginLeft: 18, background: C.or, opacity: Math.floor(t * 2.4) % 2 ? 1 : 0.1, boxShadow: `0 0 14px ${C.or}`}} />}
            </div>
          </Boite>
        </Entre>
      </Couche>
      <Couche x={XE} y={-130} z={ZN - 40} largeur={560} hauteur={150} reflet={0}>
        <Entre a={w(178) - 0.1}>
          <Boite couleur="rouge" style={{gap: 24}}>
            <Titre couleur="rouge" taille={40}>
              BEAT
            </Titre>
            <Titre couleur="rouge" taille={90} style={{letterSpacing: 0}}>
              $219
            </Titre>
          </Boite>
        </Entre>
      </Couche>
      {[-1, 1].map((c, i) => (
        <React.Fragment key={c}>
          <Couche x={XE + c * 560} y={-170} z={ZN + 420} largeur={200} hauteur={240} reflet={0} opacity={0.8 * prog(t, w(167), 0.4)}>
            <Robinet icone={APPLIS[i]} ferme={i ? 1 : 0} />
          </Couche>
          {!i && t > w(168) && <Gouttes x={XE + c * 560} y={-170} z={ZN + 420} graine="h" debut={w(168)} rythme={0.9} taille={46} n={2} />}
        </React.Fragment>
      ))}
    </>
  );
};

export const NewMoney04: React.FC = () => {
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
      {/* ombre douce sous la zone de texte : rien ne gêne la lecture quand le mur est plein */}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 620, background: 'linear-gradient(180deg, rgba(5,7,11,0.85) 0%, rgba(5,7,11,0.7) 70%, rgba(5,7,11,0) 100%)'}} />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={72} interligne={1.08} espacement={0.08} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={DUREE_NM04 + 1} />
      <BandeSon voix="voix/newmoney-04.wav" mots={MOTS} effets={EFFETS} fin={DUREE_NM04} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(21), 'clic-doux'],
  [w(42), 'pop-leger'],
  [w(82), 'clic-doux'],
  [w(105), 'pop-leger'],
  [w(141), 'clic-doux'],
  [w(144), 'clic-doux'],
  [w(146), 'clic-doux'],
  [w(154), 'pop-leger'],
  [w(171), 'piece'],
];
