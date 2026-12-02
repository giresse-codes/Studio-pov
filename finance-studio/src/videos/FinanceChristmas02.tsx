import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/financechristmas-02-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant, SurSol} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {BadgeJour, Flocons, HookPlein} from '../composants/Noel';
import {C, halo, SOL_Y} from '../style';

// Édition Christmas — financechristmas#2 : l'emballage de cadeaux
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Hook en entier (remplace l'affichage des mots 0 à 9), puis mot à mot dès « Et c'est un métier… ».
const HOOK: Array<Array<[string, string?]>> = [
  [['EMBALLER'], ['DES'], ['CADEAUX']],
  [['PEUT'], ['RAPPORTER']],
  [['15', 'or'], ['€', 'or'], ['DE'], ["L'HEURE."]],
];

const PHRASES: Phrase[] = [
  {debut: 10, couleurs: {decembre: 'or'}},
  {debut: 18, couleurs: {millions: 'bleu'}},
  {debut: 27, couleurs: {cauchemar: 'rouge'}},
  {debut: 35},
  {debut: 53},
  {debut: 60, couleurs: {lemballer: 'or'}},
  {debut: 65, couleurs: {entres: 'vert'}},
  {debut: 70, couleurs: {business: 'or'}},
  {debut: 84, couleurs: {stand: 'or'}},
  {debut: 96, couleurs: {domicile: 'bleu'}},
  {debut: 104},
  {debut: 115},
  {debut: 125, couleurs: {cinquante: 'or', euros: 'or'}},
  {debut: 131, couleurs: {deux: 'or', cinq: 'or', euros: 'or'}},
  {debut: 144, couleurs: {luxe: 'or'}},
  {debut: 154, couleurs: {main: 'or'}},
  {debut: 164},
  {debut: 171, couleurs: {milieu: 'or'}},
  {debut: 179},
  {debut: 184, couleurs: {boutique: 'bleu', librairie: 'bleu'}},
  {debut: 202, couleurs: {caisse: 'or'}},
  {debut: 212, couleurs: {gagne: 'vert', contents: 'vert'}},
  {debut: 223, couleurs: {dizaines: 'or'}},
  {debut: 233, couleurs: {nom: 'or'}},
  {debut: 242, couleurs: {video: 'or'}},
  {debut: 255},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(18), coupe(53), coupe(65), coupe(84), coupe(104), coupe(131), coupe(164), coupe(179), coupe(202), coupe(223), coupe(242)];
const FIN_VOIX = 80.71;
const FIN_SCENE = 81.0;
export const DUREE_FC02 = FIN_SCENE + 1.2;
const FIN_HOOK = w(10) - 0.05;

/** Paquet raté : boîte de travers, traits tordus, scotch qui dépasse. */
const PaquetRate: React.FC<{x: number; l: number; a: number}> = ({x, l, a}) => {
  const t = useT();
  const o = prog(t, a, 0.4);
  return (
    <SurSol x={x} largeur={l} hauteur={l * 0.9}>
      <svg viewBox="0 0 100 90" width="100%" height="100%" style={{overflow: 'visible', opacity: o, filter: halo('#C9D1DB', 0.5)}}>
        <g fill="none" stroke="#C9D1DB" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
          <path d="M12 88 L8 34 L52 26 L94 36 L90 88 Z" fill="#C9D1DB" fillOpacity={0.05} />
          <path d="M8 34 C30 40 70 30 94 36" />
          <path d="M46 28 L54 50 L44 70 L52 88" />
          <path d="M70 34 L80 18 L92 22 M74 32 L60 14" />
          <path d="M18 50 L30 46 L26 60 M78 60 L88 70 L76 74" strokeOpacity={0.6} />
          <rect x={58} y={44} width={34} height={8} transform="rotate(-18 75 48)" fill="#C9D1DB" fillOpacity={0.15} />
        </g>
      </svg>
    </SurSol>
  );
};

/** Paquet parfait : cadeau net avec ruban doré. */
const PaquetParfait: React.FC<{x: number; l: number; a: number; y?: number}> = ({x, l, a, y}) => (
  <>
    <ObjetSol x={x} y={y} l={l} h={l * 0.85} a={a} nom="cadeau" epaisseur={5} remplissage={0.08} carre={false} />
    <Flottant x={x} y={SOL_Y + (y ?? 0) - l * 0.85 - l * 0.12} largeur={l * 0.5} hauteur={l * 0.42}>
      <Apparait a={a + 0.2}>
        <IconeNeon nom="ruban" couleur="or" epaisseur={4} remplissage={0.2} />
      </Apparait>
    </Flottant>
  </>
);

/* ---------- Scènes ---------- */

// Hook + « Et c'est un métier qui n'existe qu'en décembre. »
const S1: React.FC = () => {
  const t = useT();
  // le rouleau de papier doré se déroule sur le sol dès la première image
  const p = interpolate(t, [0, 2.2], [0, 1], clamp);
  const x0 = 120;
  const x = x0 + p * 700;
  return (
    <Plan debut={K[0]} fin={K[1]} fondu={0.01}>
      <div style={{position: 'absolute', left: x0, top: SOL_Y - 16, width: x - x0, height: 14, background: `${C.or}33`, border: `3px solid ${C.or}`, borderRadius: 3, filter: halo(C.or, 0.6)}} />
      <Flottant x={x + 30} y={SOL_Y - 50} largeur={110} hauteur={110} style={{transform: `rotate(${p * 720}deg)`}}>
        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.or)}}>
          <circle cx={50} cy={50} r={44} fill={`${C.or}22`} stroke={C.or} strokeWidth={5} />
          <circle cx={50} cy={50} r={16} fill="none" stroke={C.or} strokeWidth={4} />
          <path d="M50 6 V34" stroke={C.or} strokeWidth={4} />
        </svg>
      </Flottant>
      <PaquetParfait x={420} l={200} a={w(13)} y={-14} />
      <ObjetAir x={780} y={1050} l={170} h={160} a={w(17)} nom="calendrier" couleur="or" epaisseur={4} remplissage={0.06} />
      <Etiquette x={780} y={1200} texte="DÉC" couleur="or" taille={34} a={w(17)} />
    </Plan>
  );
};

// « Chaque année, des millions de personnes achètent leurs cadeaux et se retrouvent devant le même cauchemar :
//   le papier qui se déchire, le scotch qui colle partout, et un paquet qui ressemble à un accident. »
const S2: React.FC = () => {
  const t = useT();
  const bascule = w(35) - 0.3;
  return (
    <Plan debut={K[1]} fin={K[2]}>
      <div style={{position: 'absolute', inset: 0, opacity: sortie(t, bascule)}}>
        {Array.from({length: 14}).map((_, i) => (
          <ObjetAir key={i} x={160 + (i % 7) * 127} y={1000 + Math.floor(i / 7) * 160} l={70} h={80} a={w(21) + i * 0.04} nom="personne" couleur="#AEB6C0" epaisseur={3} remplissage={0} intensite={0.3} />
        ))}
        {Array.from({length: 7}).map((_, i) => (
          <ObjetAir key={i} x={200 + i * 115} y={1400} l={60} h={55} a={w(26) + i * 0.05} nom="cadeau" couleur="or" epaisseur={3} remplissage={0.1} />
        ))}
      </div>
      <Perso x={220} gris cles={[[0, 'debout'], [w(33), 'mainsTete']]} a={bascule} />
      <PaquetRate x={680} l={320} a={w(36)} />
      <ObjetAir x={880} y={1080} l={110} h={110} a={w(41)} nom="scotch" couleur="#C9D1DB" epaisseur={4} remplissage={0.04} intensite={0.5} />
      <Etiquette x={680} y={1060} texte="?!" couleur="rouge" taille={60} a={w(51)} />
    </Plan>
  );
};

// « Tout le monde sait acheter un cadeau. Presque personne ne sait l'emballer. »
const S3: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[2]} fin={K[3]}>
      <PaquetRate x={300} l={280} a={K[2] + 0.1} />
      <Flottant x={300} y={SOL_Y - 130} largeur={230} hauteur={230}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(61), 0.45)} />
      </Flottant>
      <PaquetParfait x={780} l={260} a={w(63)} />
      <ObjetAir x={780} y={1060} l={100} h={75} a={w(64)} nom="coche" couleur="vert" epaisseur={7} />
    </Plan>
  );
};

// « C'est là que tu entres. En Europe et aux États-Unis, l'emballage de cadeaux est un vrai petit business saisonnier. »
const S4: React.FC = () => {
  const t = useT();
  const x = interpolate(t, [K[3] + 0.1, w(69) + 0.4], [-80, 260], clamp);
  return (
    <Plan debut={K[3]} fin={K[4]}>
      <Perso x={x} cles={[[0, 'debout'], [w(71), 'presenteDroite']]} marche={t < w(69) + 0.4 ? 10 : 0} />
      <ObjetAir x={740} y={1080} l={260} h={260} a={w(71)} nom="globe" couleur="bleu" epaisseur={5} remplissage={0.08} />
      <PaquetParfait x={740} l={160} a={w(80)} />
    </Plan>
  );
};

// « On le trouve en stand dans les centres commerciaux, devant les librairies, ou à domicile pour les gens trop occupés. »
const S5: React.FC = () => (
  <Plan debut={K[4]} fin={K[5]}>
    <ObjetSol x={200} l={260} h={260} a={w(88)} nom="stand" couleur="or" epaisseur={5} remplissage={0.08} />
    <ObjetSol x={540} l={180} h={150} a={w(95)} nom="livre" epaisseur={5} remplissage={0.06} />
    <ObjetSol x={860} l={240} h={210} a={w(98)} nom="maison" epaisseur={5} remplissage={0.06} />
    <ObjetAir x={860} y={1060} l={90} h={90} a={w(102)} nom="horloge" couleur="bleu" epaisseur={4} remplissage={0.05} aiguille={(w(102)) * 200} />
  </Plan>
);

// « Le matériel : des rouleaux de papier, du ruban, des étiquettes, du scotch double face et une bonne paire de ciseaux.
//   Moins de cinquante euros pour commencer. »
const S6: React.FC = () => {
  const items: Array<{nom: NomIcone; i: number; couleur?: string}> = [
    {nom: 'rouleau', i: 108, couleur: 'or'},
    {nom: 'ruban', i: 112, couleur: 'or'},
    {nom: 'etiquette', i: 114},
    {nom: 'scotch', i: 116},
    {nom: 'ciseaux', i: 124},
  ];
  return (
    <Plan debut={K[5]} fin={K[6]}>
      {items.map((it, k) => (
        <ObjetAir key={k} x={140 + k * 200} y={1300} l={140} h={120} a={w(it.i)} nom={it.nom} couleur={it.couleur} epaisseur={4} remplissage={0.08} carre={it.nom === 'rouleau' || it.nom === 'etiquette' ? false : undefined} />
      ))}
      <Etiquette x={540} y={1040} texte="< 50 €" couleur="or" taille={72} a={w(127)} />
    </Plan>
  );
};

// « Tu factures au paquet : deux à cinq euros pour un petit cadeau, plus pour un gros ou pour une finition de luxe
//   avec ruban en tissu et étiquette écrite à la main. »
const S7: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[6]} fin={K[7]}>
      <PaquetParfait x={230} l={150} a={w(134)} />
      <Etiquette x={230} y={1140} texte="2-5 €" couleur="or" taille={46} a={w(136)} />
      <PaquetParfait x={580} l={270} a={w(147)} />
      <Etiquette x={580} y={1000} texte="+ €" couleur="or" taille={50} a={w(150)} />
      <Flottant x={870} y={1220} largeur={200} hauteur={110}>
        <Apparait a={w(159)}>
          <IconeNeon nom="etiquette" couleur="or" epaisseur={4} remplissage={0.1} carre={false} />
        </Apparait>
      </Flottant>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: halo(C.or, 0.6)}}>
        <path
          d="M 800 1222 C 815 1205 825 1238 840 1220 S 865 1205 880 1222"
          fill="none"
          stroke={C.or}
          strokeWidth={3}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - prog(t, w(160), 0.8)}
        />
      </svg>
    </Plan>
  );
};

// « Trois formules suffisent : simple, soignée, luxe. La plupart des clients prennent celle du milieu. »
const S8: React.FC = () => {
  const t = useT();
  const formules = [
    {label: 'SIMPLE', i: 168},
    {label: 'SOIGNÉE', i: 169},
    {label: 'LUXE', i: 170},
  ];
  const milieu = prog(t, w(176), 0.5);
  return (
    <Plan debut={K[7]} fin={K[8]}>
      {formules.map((f, k) => {
        const x = 200 + k * 340;
        const on = k === 1 ? milieu : 0;
        return (
          <React.Fragment key={k}>
            <Flottant x={x} y={1150} largeur={270} hauteur={150}>
              <Apparait a={w(f.i)}>
                <div style={{position: 'absolute', inset: 0, opacity: 1 - on}}>
                  <IconeNeon nom="etiquette" epaisseur={4} remplissage={0.05} intensite={0.6} />
                </div>
                <div style={{position: 'absolute', inset: 0, opacity: on}}>
                  <IconeNeon nom="etiquette" couleur="or" epaisseur={5} remplissage={0.15} />
                </div>
              </Apparait>
            </Flottant>
            <Etiquette x={x - 30} y={1164} texte={f.label} couleur={on > 0.5 ? 'or' : 'blanc'} taille={28} a={w(f.i)} style={{letterSpacing: '0.06em'}} />
          </React.Fragment>
        );
      })}
      {[0, 1, 2].map((i) => (
        <ObjetAir key={i} x={440 + i * 100} y={1380} l={70} h={80} a={w(174) + i * 0.15} nom="personne" couleur={C.gris} epaisseur={3} remplissage={0.06} />
      ))}
    </Plan>
  );
};

// « Où trouver les clients ? Propose ton service à une boutique de jouets ou à une librairie qui n'a pas le temps d'emballer. »
const S9: React.FC = () => (
  <Plan debut={K[8]} fin={K[9]}>
    <Etiquette x={540} y={880} texte="?" couleur="bleu" taille={90} a={w(181)} />
    <ObjetSol x={280} l={260} h={220} a={w(189)} nom="maison" epaisseur={5} remplissage={0.06} />
    <ObjetAir x={280} y={1180} l={70} h={110} a={w(191)} nom="ballon" couleur="rose" epaisseur={3} remplissage={0.12} carre={false} />
    <ObjetSol x={790} l={260} h={220} a={w(195)} nom="maison" epaisseur={5} remplissage={0.06} />
    <ObjetAir x={790} y={1180} l={110} h={90} a={w(195) + 0.2} nom="livre" epaisseur={3} remplissage={0.06} />
    <ObjetAir x={790} y={1060} l={70} h={70} a={w(200)} nom="horloge" couleur="#AEB6C0" epaisseur={3} remplissage={0.04} intensite={0.4} aiguille={60} />
  </Plan>
);

// « Tu t'installes près de la caisse les week-ends de décembre, et le magasin y gagne aussi : ses clients repartent contents. »
const S10: React.FC = () => (
  <Plan debut={K[9]} fin={K[10]}>
    <ObjetSol x={300} l={220} h={190} a={w(207)} nom="caisse" epaisseur={5} remplissage={0.06} />
    <Perso x={560} echelle={0.75} cles={[[0, 'debout'], [w(204), 'presenteDroite']]} a={w(203)} />
    <PaquetParfait x={700} l={120} a={w(209)} />
    <ObjetAir x={300} y={1180} l={90} h={70} a={w(216)} nom="coche" couleur="vert" epaisseur={7} />
    {[0, 1].map((i) => (
      <React.Fragment key={i}>
        <Perso x={860 + i * 120} echelle={0.5} gris a={w(220) + i * 0.15} />
        <ObjetAir x={860 + i * 120} y={1060} l={50} h={45} a={w(222) + i * 0.15} nom="coeur" couleur="rose" epaisseur={3} />
      </React.Fragment>
    ))}
  </Plan>
);

// « Un samedi après-midi bien placé, c'est des dizaines de paquets. Et chaque paquet porte une étiquette avec ton nom. »
const S11: React.FC = () => {
  const t = useT();
  const n = Math.floor(interpolate(t, [w(229), w(232) + 1.2], [0, 9.99], clamp));
  return (
    <Plan debut={K[10]} fin={K[11]}>
      <Etiquette x={260} y={900} texte="≈ 15 €/H" couleur="or" taille={52} a={w(225)} />
      {Array.from({length: n}).map((_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        return (
          <Flottant key={i} x={460 + c * 110 + (r % 2) * 55} y={SOL_Y - 50 - r * 100} largeur={100} hauteur={90}>
            <IconeNeon nom="cadeau" couleur={i % 3 === 0 ? 'or' : 'blanc'} epaisseur={3} remplissage={0.08} carre={false} />
          </Flottant>
        );
      })}
      <Flottant x={830} y={950} largeur={320} hauteur={170}>
        <Apparait a={w(238)}>
          <IconeNeon nom="etiquette" couleur="or" epaisseur={4} remplissage={0.12} carre={false} />
        </Apparait>
      </Flottant>
      <Etiquette x={785} y={966} texte="TON NOM" couleur="or" taille={30} a={w(240)} style={{letterSpacing: '0.06em'}} />
    </Plan>
  );
};

// « Enregistre cette vidéo, et va voir la boutique de ton quartier cette semaine. Les cadeaux arrivent déjà,
//   et ils ne vont pas s'emballer tout seuls. »
const S12: React.FC = () => {
  const t = useT();
  const fin = w(246) - 0.2;
  return (
    <Plan debut={K[11]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(242)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={60} hauteur={70} opacity={sortie(t, fin)}>
        <Apparait a={w(242) + 0.1}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{filter: halo(C.bleu)}}>
            <path d="M25 12 L85 50 L25 88 Z" fill={C.bleu} fillOpacity={0.9} />
          </svg>
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(244)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      <Perso x={200} echelle={0.8} cles={[[0, 'debout'], [w(249), 'pointeDroite']]} a={w(246)} />
      <ObjetSol x={560} l={260} h={220} a={w(249)} nom="maison" epaisseur={5} remplissage={0.06} />
      <ObjetAir x={560} y={1150} l={70} h={95} a={w(252)} nom="pin" couleur="bleu" epaisseur={4} remplissage={0.25} />
      {[0, 1, 2].map((i) => (
        <ObjetSol key={i} x={790 + (i % 2) * 120} y={i === 2 ? -110 : 0} reflet={i === 2 ? 0 : 0.25} l={110} h={100} a={w(256) + i * 0.25} nom="cadeau" epaisseur={4} remplissage={0.05} carre={false} />
      ))}
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.2, 'pop-leger'],
  [w(13), 'pop-leger'],
  [w(36), 'clic-doux'],
  [w(61), 'clic-doux'],
  [w(64), 'pop-leger'],
  [w(88), 'pop-leger'],
  [w(108), 'pop-leger'],
  [w(127), 'piece'],
  [w(136), 'piece'],
  [w(176), 'pop-leger'],
  [w(216), 'pop-leger'],
  [w(225), 'piece'],
  [w(244), 'clic-doux'],
];

export const FinanceChristmas02: React.FC = () => (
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
          <S10 />
          <S11 />
          <S12 />
        </>
      }
      texte={
        <>
          <HookPlein lignes={HOOK} fin={FIN_HOOK} />
          <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
          <BadgeJour jour={2} />
        </>
      }
      dessus={<FonduNoir coupes={K.slice(1)} finNoir={FIN_SCENE} />}
    />
    <BandeSon voix="voix/financechristmas-02.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
