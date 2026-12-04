import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/financechristmas-03-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant, SurSol} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, entree, Etiquette, PieceQuiTombe, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {BadgeJour, Flocons, HookPlein} from '../composants/Noel';
import {C, halo, SOL_Y} from '../style';

// Édition Christmas — financechristmas#3 : le vrai budget de Noël (méthode des 5 enveloppes)
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MONO = '"JetBrains Mono", monospace';

// Hook en entier (remplace les mots 0 à 12), puis mot à mot dès « Quand on prévoit Noël… ».
const HOOK: Array<Array<[string, string?]>> = [
  [['TON'], ['BUDGET'], ['DE'], ['NOËL']],
  [['EST'], ['FAUX.', 'rouge']],
  [['IL'], ['LUI'], ['MANQUE'], ['4', 'or'], ['LIGNES.']],
];

const PHRASES: Phrase[] = [
  {debut: 13, couleurs: {cadeaux: 'or'}},
  {debut: 21, couleurs: {reste: 'rouge'}},
  {debut: 28},
  {debut: 40, couleurs: {respecte: 'vert'}},
  {debut: 50, couleurs: {vide: 'rouge'}},
  {debut: 57, couleurs: {cinq: 'or', enveloppes: 'or'}},
  {debut: 63, couleurs: {premier: 'or', decembre: 'or'}},
  {debut: 73, couleurs: {maximum: 'or', cinq: 'or'}},
  {debut: 82, couleurs: {cadeaux: 'or'}},
  {debut: 87, couleurs: {nourriture: 'or'}},
  {debut: 94, couleurs: {trajets: 'bleu'}},
  {debut: 101, couleurs: {deco: 'or'}},
  {debut: 112, couleurs: {dix: 'or', cent: 'or'}},
  {debut: 124, couleurs: {montant: 'or'}},
  {debut: 138, couleurs: {avant: 'vert'}},
  {debut: 143, couleurs: {apres: 'rouge'}},
  {debut: 151, couleurs: {trois: 'or'}},
  {debut: 161, couleurs: {tirage: 'or'}},
  {debut: 176},
  {debut: 182, couleurs: {vide: 'rouge'}},
  {debut: 194, couleurs: {repas: 'or'}},
  {debut: 207, couleurs: {liberateur: 'vert'}},
  {debut: 216, couleurs: {culpabilite: 'vert'}},
  {debut: 232, couleurs: {cinq: 'or', enveloppes: 'or'}},
  {debut: 242},
  {debut: 249, couleurs: {janvier: 'or'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(40), coupe(57), coupe(82), coupe(124), coupe(151), coupe(182), coupe(207), coupe(232)];
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_FC03 = FIN_SCENE + 1.0;
const FIN_HOOK = w(13) - 0.05;

/* ---------- Éléments ---------- */

/**
 * Enveloppe néon posée au sol. `niveau` (0 → 1) = pièces dedans (lueur dorée qui monte),
 * `ferme` (0 → 1) = le rabat se referme, `cadenas` (0 → 1) = petit cadenas qui se pose.
 */
const Enveloppe: React.FC<{
  x: number;
  l: number;
  a: number;
  couleur?: string;
  niveau?: number;
  ferme?: number;
  cadenas?: number;
  intensite?: number;
  y?: number;
}> = ({x, l, a, couleur = C.blanc, niveau = 0, ferme = 0, cadenas = 0, intensite = 1, y}) => {
  const t = useT();
  const e = entree(t, a, 0.45, 20);
  const h = l * 0.7;
  // rabat ouvert : pointe en haut (y = -26) ; fermé : pointe vers le bas (y = 40)
  const pointe = interpolate(ferme, [0, 1], [-26, 40]);
  return (
    <SurSol x={x} largeur={l} hauteur={h} y={y}>
      <div style={{width: '100%', height: '100%', opacity: e.opacity * intensite, transform: e.transform}}>
        <svg viewBox="0 0 100 70" width="100%" height="100%" style={{overflow: 'visible', filter: halo(couleur, 0.7)}}>
          <defs>
            <clipPath id={`env-${x}`}>
              <rect x={4} y={4} width={92} height={62} rx={6} />
            </clipPath>
          </defs>
          {niveau > 0 && (
            <rect x={4} y={66 - 62 * niveau} width={92} height={62 * niveau} fill={C.or} fillOpacity={0.22} clipPath={`url(#env-${x})`} />
          )}
          {niveau > 0 &&
            Array.from({length: Math.round(niveau * 6)}).map((_, i) => (
              <circle key={i} cx={18 + (i % 3) * 32 + (Math.floor(i / 3) % 2) * 12} cy={58 - Math.floor(i / 3) * 12} r={6} fill="none" stroke={C.or} strokeWidth={2.5} />
            ))}
          <rect x={4} y={4} width={92} height={62} rx={6} fill={couleur} fillOpacity={0.06} stroke={couleur} strokeWidth={3.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={`M6 6 L50 ${pointe} L94 6`} fill={ferme > 0.5 ? `${couleur}14` : 'none'} stroke={couleur} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {cadenas > 0 && (
        <div style={{position: 'absolute', left: l / 2 - l * 0.13, top: h * 0.42 - (1 - cadenas) * 30, width: l * 0.26, height: l * 0.26, opacity: cadenas}}>
          <IconeNeon nom="cadenas" couleur="or" epaisseur={4} remplissage={0.2} />
        </div>
      )}
    </SurSol>
  );
};

/** Feuille « BUDGET » posée au sol : une ligne cadeaux, puis 4 lignes oubliées en rouge. */
const FeuilleBudget: React.FC = () => {
  const t = useT();
  // la feuille arrive dès la première image : glisse depuis le bas et se redresse
  const k = interpolate(t, [0, 1.1], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  const l = 560;
  const h = 620;
  const oubliees: Array<{label: string; i: number; icone: NomIcone}> = [
    {label: 'REPAS', i: 29, icone: 'assiette'},
    {label: 'TRAJETS', i: 31, icone: 'train'},
    {label: 'DÉCO', i: 33, icone: 'sapin'},
    {label: 'TENUES', i: 36, icone: 'tshirt'},
  ];
  const ligne = (y: number, contenu: React.ReactNode, o: number, couleur: string, pointille = false) => (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: y,
        height: 62,
        borderBottom: `2px ${pointille ? 'dashed' : 'solid'} ${couleur}`,
        opacity: o,
        display: 'flex',
        alignItems: 'center',
        fontFamily: MONO,
        fontWeight: 800,
        fontSize: 32,
        letterSpacing: '0.1em',
        color: couleur,
        filter: halo(couleur, 0.35),
      }}
    >
      {contenu}
    </div>
  );
  return (
    <SurSol x={540} largeur={l} hauteur={h} style={{transform: `translateY(${(1 - k) * 120}px) rotate(${(1 - k) * -7}deg)`}} opacity={0.75 + 0.25 * k}>
      <div style={{position: 'absolute', inset: 0, border: `3px solid ${C.blanc}`, borderRadius: 14, background: 'rgba(242,245,248,0.04)', filter: halo(C.blanc, 0.45)}} />
      <div style={{position: 'absolute', top: 34, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 40, letterSpacing: '0.24em', color: C.texte}}>BUDGET</div>
      {ligne(
        112,
        <>
          <div style={{width: 46, height: 46, marginRight: 18}}>
            <IconeNeon nom="cadeau" couleur="or" epaisseur={3} remplissage={0.15} />
          </div>
          <span style={{color: C.or}}>CADEAUX</span>
          <span style={{marginLeft: 'auto', color: C.or}}>{Math.round(interpolate(t, [0.2, 1.4], [0, 300], clamp))} €</span>
        </>,
        1,
        C.or,
      )}
      {oubliees.map((o, i) => {
        // avant d'être nommée : ligne fantôme qui clignote doucement à « quatre »
        const fantome = prog(t, w(11), 0.4) * (0.55 + 0.25 * Math.sin((t - w(11)) * 5));
        const nommee = prog(t, w(o.i), 0.35);
        return (
          <React.Fragment key={i}>
            {nommee < 1 && ligne(212 + i * 92, <span>????</span>, fantome * (1 - nommee), C.rouge, true)}
            {nommee > 0 &&
              ligne(
                212 + i * 92,
                <>
                  <div style={{width: 46, height: 46, marginRight: 18}}>
                    <IconeNeon nom={o.icone} couleur="rouge" epaisseur={3} remplissage={0.1} />
                  </div>
                  <span>{o.label}</span>
                  <span style={{marginLeft: 'auto'}}>0 €</span>
                </>,
                nommee,
                C.rouge,
              )}
          </React.Fragment>
        );
      })}
    </SurSol>
  );
};

/** Liste de noms avec un montant chacun. */
const ListeNoms: React.FC<{x: number; a: number; surbrillance?: number; rayes?: number}> = ({x, a, surbrillance = 0, rayes = 0}) => {
  const t = useT();
  const noms: Array<[string, string, boolean]> = [
    ['MAMAN', '40 €', true],
    ['PAPA', '40 €', true],
    ['LÉA', '30 €', true],
    ['COLLÈGUE', '10 €', false],
    ['VOISIN', '5 €', false],
  ];
  return (
    <SurSol x={x} largeur={460} hauteur={560}>
      <div style={{position: 'absolute', inset: 0, opacity: entree(t, a).opacity, border: `3px solid ${C.blanc}`, borderRadius: 14, background: 'rgba(242,245,248,0.03)', filter: halo(C.blanc, 0.4)}} />
      {noms.map(([nom, montant, proche], i) => {
        const o = entree(t, a + 0.35 + i * 0.28);
        const gold = proche ? surbrillance : 0;
        const c = gold > 0.5 ? C.or : C.texte;
        const raye = !proche && i === 4 ? rayes : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 34,
              right: 34,
              top: 40 + i * 100,
              height: 70,
              display: 'flex',
              alignItems: 'center',
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 32,
              letterSpacing: '0.08em',
              color: c,
              opacity: o.opacity * (proche ? 1 : 1 - 0.45 * surbrillance),
              transform: o.transform,
              borderBottom: `2px solid ${c}55`,
            }}
          >
            <span>{nom}</span>
            <span style={{marginLeft: 'auto', color: proche ? C.or : C.texte}}>{montant}</span>
            {raye > 0 && <div style={{position: 'absolute', left: -8, top: 33, height: 4, width: `${raye * 104}%`, background: C.rouge, boxShadow: `0 0 10px ${C.rouge}`}} />}
          </div>
        );
      })}
    </SurSol>
  );
};

/* ---------- Scènes ---------- */

// Hook + « Quand on prévoit Noël… le repas, les déplacements, la décoration, et les tenues pour les fêtes. »
const S1: React.FC = () => (
  <Plan debut={-0.1} fin={K[1]} fondu={0.01}>
    <FeuilleBudget />
    {[0, 1, 2].map((i) => (
      <PieceQuiTombe key={i} x={880 + i * 48} a={i * 0.25} y0={900} yFin={SOL_Y} taille={40} duree={0.7} />
    ))}
  </Plan>
);

// « Résultat : le budget cadeaux est respecté au centime près, et le compte est vide quand même. »
const S2: React.FC = () => {
  const t = useT();
  const vide = interpolate(t, [w(52), w(54) + 0.8], [0.85, 0.02], clamp);
  return (
    <Plan debut={K[1]} fin={K[2]}>
      <ObjetSol x={290} l={250} h={230} a={w(42)} nom="cadeau" couleur="or" epaisseur={5} remplissage={0.1} carre={false} />
      <ObjetAir x={290} y={1130} l={100} h={80} a={w(46)} nom="coche" couleur="vert" epaisseur={7} />
      <Etiquette x={290} y={1060} texte="300 €" couleur="or" taille={40} a={w(48)} />
      <ObjetSol x={780} l={300} h={190} a={w(51)} nom="carteBancaire" epaisseur={5} remplissage={0.06} />
      <Flottant x={780} y={1170} largeur={300} hauteur={34}>
        <Apparait a={w(52)}>
          <div style={{position: 'absolute', inset: 0, border: `3px solid ${C.blanc}`, borderRadius: 17, filter: halo(C.blanc, 0.5)}}>
            <div style={{position: 'absolute', left: 5, top: 5, bottom: 5, width: `${vide * 97}%`, borderRadius: 12, background: C.rouge, filter: halo(C.rouge)}} />
          </div>
        </Apparait>
      </Flottant>
      <Etiquette x={780} y={1110} texte="0 €" couleur="rouge" taille={52} a={w(54) + 0.6} />
    </Plan>
  );
};

const X5 = [140, 340, 540, 740, 940];

// « Voici la méthode des cinq enveloppes. Reprends le chiffre… le premier décembre, ton maximum… découpe-le en cinq. »
const S3: React.FC = () => {
  const t = useT();
  const decoupe = w(79);
  return (
    <Plan debut={K[2]} fin={K[3]}>
      {X5.map((x, i) => (
        <Enveloppe key={i} x={x} l={170} a={w(61) + i * 0.15} />
      ))}
      <ObjetAir x={540} y={890} l={170} h={160} a={w(65)} nom="calendrier" couleur="or" epaisseur={4} remplissage={0.06} disparait={decoupe} />
      <div style={{position: 'absolute', inset: 0, opacity: sortie(t, decoupe)}}>
        <Etiquette x={540} y={918} texte="1" couleur="or" taille={56} a={w(71)} />
        <Etiquette x={540} y={1060} texte="MAX" couleur="or" taille={46} a={w(74)} />
      </div>
      {X5.map((x, i) => (
        <PieceQuiTombe key={i} x={x} a={decoupe + 0.2 + i * 0.12} y0={1000} yFin={SOL_Y - 70} taille={46} duree={0.6} />
      ))}
    </Plan>
  );
};

// « Première enveloppe : les cadeaux. … Cinquième : une réserve pour les imprévus, au moins dix pour cent. »
const S4: React.FC = () => {
  const t = useT();
  const etapes: Array<{i: number; nom: NomIcone; couleur?: string}> = [
    {i: 86, nom: 'cadeau', couleur: 'or'},
    {i: 90, nom: 'assiette'},
    {i: 97, nom: 'train', couleur: 'bleu'},
    {i: 104, nom: 'sapin', couleur: 'or'},
    {i: 115, nom: 'alerte'},
  ];
  return (
    <Plan debut={K[3]} fin={K[4]}>
      {X5.map((x, k) => {
        const a = w(etapes[k].i);
        const actif = prog(t, a - 0.3, 0.3);
        return (
          <React.Fragment key={k}>
            <Enveloppe x={x} l={170} a={K[3] + 0.05} niveau={prog(t, a + 0.3, 0.9) * (k === 4 ? 0.4 : 0.8)} intensite={0.45 + 0.55 * actif} />
            <ObjetAir x={x} y={1240} l={110} h={110} a={a} nom={etapes[k].nom} couleur={etapes[k].couleur} epaisseur={4} remplissage={0.08} />
            {[0, 1].map((j) => (
              <PieceQuiTombe key={j} x={x - 16 + j * 32} a={a + 0.25 + j * 0.2} y0={1120} yFin={SOL_Y - 40} taille={34} duree={0.55} />
            ))}
          </React.Fragment>
        );
      })}
      <Etiquette x={940} y={1130} texte="≥ 10 %" couleur="or" taille={36} a={w(121)} />
    </Plan>
  );
};

// « Ensuite, les cadeaux. Fais la liste… un montant avant d'entrer dans un magasin. Pas après. Les proches d'abord… »
const S5: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[4]} fin={K[5]}>
      <ListeNoms x={330} a={w(129)} surbrillance={prog(t, w(146), 0.4)} />
      <ObjetSol x={820} l={230} h={200} a={w(141)} nom="caisse" epaisseur={5} remplissage={0.06} />
      <Etiquette x={820} y={1150} texte="AVANT" couleur="vert" taille={38} a={w(138)} />
      <ObjetAir x={900} y={1144} l={56} h={46} a={w(138) + 0.2} nom="coche" couleur="vert" epaisseur={6} />
      <Etiquette x={820} y={1030} texte="APRÈS" couleur="rouge" taille={32} a={w(143)} />
      <Flottant x={820} y={1016} largeur={170} hauteur={60}>
        <svg viewBox="0 0 170 60" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.rouge, 0.7)}}>
          <path d="M6 30 H164" stroke={C.rouge} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, w(144), 0.4)} />
        </svg>
      </Flottant>
    </Plan>
  );
};

// « Si le total dépasse l'enveloppe, tu as trois choix : baisser…, retirer des noms, ou un tirage au sort… On en reparle… »
const S6: React.FC = () => {
  const t = useT();
  const deborde = prog(t, w(154), 0.6);
  return (
    <Plan debut={K[5]} fin={K[6]}>
      <Enveloppe x={540} l={210} a={K[5] + 0.1} couleur={deborde > 0.5 ? C.rouge : C.blanc} niveau={0.6 + 0.4 * deborde} intensite={1 - 0.55 * prog(t, w(160), 0.4)} />
      {[0, 1, 2].map((i) => (
        <PieceQuiTombe key={i} x={500 + i * 40} a={w(154) + 0.2 + i * 0.15} y0={1200} yFin={SOL_Y} taille={34} duree={0.5} />
      ))}
      <div style={{position: 'absolute', inset: 0, opacity: sortie(t, w(160))}}>
        <Etiquette x={540} y={1210} texte="TOTAL > ENVELOPPE" couleur="rouge" taille={30} a={w(153)} />
      </div>
      {/* 1 : baisser */}
      <ObjetAir x={190} y={1000} l={110} h={110} a={w(161)} nom="flecheBas" couleur="or" epaisseur={5} />
      <Etiquette x={190} y={1110} texte="− €" couleur="or" taille={36} a={w(162)} />
      {/* 2 : retirer des noms */}
      <ObjetAir x={540} y={1000} l={90} h={110} a={w(164)} nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.05} />
      <Flottant x={540} y={1000} largeur={130} hauteur={130}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={5} trace={prog(t, w(166), 0.4)} />
      </Flottant>
      {/* 3 : tirage au sort */}
      <ObjetAir x={890} y={1000} l={120} h={120} a={w(170)} nom="cadeau" couleur="or" epaisseur={4} remplissage={0.08} carre={false} />
      <Etiquette x={890} y={1130} texte="?" couleur="or" taille={46} a={w(172)} />
    </Plan>
  );
};

// « Le plus important : quand une enveloppe est vide, elle est vide. Tu ne pioches pas dans celle du repas pour un cadeau de plus. »
const S7: React.FC = () => {
  const t = useT();
  const vide = 1 - prog(t, w(187), 0.8);
  // une pièce part de l'enveloppe repas vers celle des cadeaux… et revient
  const aller = prog(t, w(196), 0.7);
  const retour = prog(t, w(204), 0.6);
  const p = aller * (1 - retour);
  const px = 760 - p * 460;
  const py = SOL_Y - 220 - Math.sin(p * Math.PI) * 120;
  return (
    <Plan debut={K[6]} fin={K[7]}>
      <Enveloppe x={300} l={220} a={K[6] + 0.1} niveau={0.5 * vide} ferme={prog(t, w(190), 0.6)} cadenas={prog(t, w(192), 0.4)} />
      <ObjetAir x={300} y={1160} l={110} h={110} a={K[6] + 0.2} nom="cadeau" couleur="or" epaisseur={4} remplissage={0.06} carre={false} />
      <Enveloppe x={760} l={220} a={w(194)} niveau={0.7} />
      <ObjetAir x={760} y={1160} l={110} h={110} a={w(194) + 0.1} nom="assiette" epaisseur={4} remplissage={0.06} />
      {aller > 0 && (
        <Flottant x={px} y={py} largeur={46} hauteur={46}>
          <IconeNeon nom="piece" couleur="or" epaisseur={3} />
        </Flottant>
      )}
      <Flottant x={530} y={SOL_Y - 300} largeur={120} hauteur={120}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(197), 0.45)} />
      </Flottant>
    </Plan>
  );
};

// « Ça a l'air strict. En réalité, c'est libérateur : chaque achat qui rentre dans son enveloppe se fait sans culpabilité… »
const S8: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[7]} fin={K[8]}>
      <Perso x={250} echelle={0.85} cles={[[0, 'mainsHanches'], [w(214), 'brasOuverts'], [w(227), 'debout']]} a={K[7] + 0.1} />
      {/* souffle de soulagement : trois petits traits qui s'envolent */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(t, w(214), 0.4) * sortie(t, w(220)), filter: halo(C.blanc, 0.5)}}>
        {[0, 1, 2].map((i) => {
          const d = prog(t, w(214) + i * 0.15, 1.2);
          return <path key={i} d={`M ${330 + d * 40} ${930 + i * 22} q 20 -10 40 0`} fill="none" stroke={C.blanc} strokeWidth={3} strokeLinecap="round" opacity={1 - d * 0.6} />;
        })}
      </svg>
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <Enveloppe x={560 + i * 170} l={150} a={w(219) + i * 0.15} niveau={0.6} />
          <ObjetAir x={560 + i * 170} y={1300} l={70} h={56} a={w(225) + i * 0.2} nom="coche" couleur="vert" epaisseur={6} />
        </React.Fragment>
      ))}
    </Plan>
  );
};

// « Enregistre cette vidéo, et remplis tes cinq enveloppes ce soir, dans une note ou sur un papier. En janvier, tu te remercieras. »
const S9: React.FC = () => {
  const t = useT();
  const fin = w(236) - 0.2;
  return (
    <Plan debut={K[8]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(232)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(233)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      {X5.map((x, i) => (
        <Enveloppe key={i} x={x} l={150} a={w(238) + i * 0.12} niveau={prog(t, w(239) + i * 0.15, 0.6) * 0.7} />
      ))}
      <ObjetAir x={330} y={1090} l={130} h={150} a={w(244)} nom="contrat" epaisseur={4} remplissage={0.05} />
      <ObjetAir x={750} y={1090} l={150} h={140} a={w(250)} nom="calendrier" couleur="or" epaisseur={4} remplissage={0.06} />
      <Etiquette x={750} y={1215} texte="JANV" couleur="or" taille={30} a={w(250) + 0.1} />
      <ObjetAir x={860} y={990} l={60} h={56} a={w(252)} nom="coche" couleur="vert" epaisseur={6} />
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.1, 'piece'],
  [w(29), 'clic-doux'],
  [w(31), 'clic-doux'],
  [w(33), 'clic-doux'],
  [w(36), 'clic-doux'],
  [w(46), 'pop-leger'],
  [w(79) + 0.3, 'piece'],
  [w(86) + 0.3, 'piece'],
  [w(90) + 0.3, 'piece'],
  [w(97) + 0.3, 'piece'],
  [w(104) + 0.3, 'piece'],
  [w(115) + 0.3, 'piece'],
  [w(138), 'pop-leger'],
  [w(192), 'clic-doux'],
  [w(225), 'pop-leger'],
  [w(233), 'clic-doux'],
];

export const FinanceChristmas03: React.FC = () => (
  <>
    <CadreVideo
      scenes={
        <>
          <Flocons />
          <S1 />
          <S2 />
          <S3 />
          <S4 />
          <S5 />
          <S6 />
          <S7 />
          <S8 />
          <S9 />
        </>
      }
      texte={
        <>
          <HookPlein lignes={HOOK} fin={FIN_HOOK} />
          <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
          <BadgeJour jour={3} />
        </>
      }
      dessus={<FonduNoir coupes={K.slice(1)} finNoir={FIN_SCENE} ouverture={false} />}
    />
    <BandeSon voix="voix/financechristmas-03.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
