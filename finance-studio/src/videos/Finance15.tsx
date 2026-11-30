import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/finance-15-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, PileDePieces, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {Fleche} from '../composants/Fleche';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {C, halo} from '../style';

// Script 15 — Le stand de petit-déjeuner
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const PHRASES: Phrase[] = [
  {debut: 0, couleurs: {six: 'bleu', heures: 'bleu'}},
  {debut: 13, couleurs: {dix: 'vert'}},
  {debut: 19, couleurs: {stand: 'or'}},
  {debut: 23, couleurs: {devant: 'bleu'}},
  {debut: 33},
  {debut: 38},
  {debut: 49, couleurs: {cent: 'or', cinquante: 'or', euros: 'or'}},
  {debut: 54, couleurs: {trente: 'attenue', euros: 'attenue'}},
  {debut: 60, couleurs: {cent: 'or', a: 'or', cinquante: 'or'}},
  {debut: 68, couleurs: {fini: 'vert'}},
  {debut: 79, couleurs: {peine: 'attenue'}},
  {debut: 86, couleurs: {emplacement: 'bleu', heure: 'bleu'}},
  {debut: 100, couleurs: {chiffre: 'or', daffaires: 'or'}},
  {debut: 110, couleurs: {deuxieme: 'vert', point: 'vert'}},
  {debut: 122, couleurs: {video: 'or'}},
  {debut: 125, couleurs: {cinquante: 'bleu', personnes: 'bleu'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(19), coupe(23), coupe(33), coupe(38), coupe(54), coupe(68), coupe(86), coupe(110), coupe(122)];
const FIN_VOIX = 48.55;
const FIN_SCENE = 48.85;
export const DUREE_F15 = FIN_SCENE + 1.2;

/* ---------- Scènes ---------- */

// « Le business le plus ancien du monde commence à six heures du matin. Et il est fini à dix. »
const S1: React.FC = () => {
  const t = useT();
  // aiguille des minutes en degrés : 6 h = 2160°, 10 h = 3600° (l'aiguille des heures suit)
  const ang = interpolate(t, [w(9), w(18) + 0.3], [2160, 3600], clamp);
  return (
    <Plan debut={K[0]} fin={K[1]}>
      <ObjetAir x={540} y={1150} l={340} h={340} a={w(7)} nom="horloge" epaisseur={6} remplissage={0.05} aiguille={ang} />
      <Etiquette x={300} y={1400} texte="6 H" couleur="bleu" taille={50} a={w(9)} />
      <Etiquette x={780} y={1400} texte="10 H" couleur="vert" taille={50} a={w(18)} />
      <ObjetAir x={850} y={890} l={130} h={130} a={w(11)} nom="soleil" couleur="or" epaisseur={4} remplissage={0.1} />
    </Plan>
  );
};

// « Le stand de petit-déjeuner. »
const S2: React.FC = () => (
  <Plan debut={K[1]} fin={K[2]}>
    <ObjetSol x={540} l={420} h={400} a={K[1] + 0.1} nom="stand" couleur="or" epaisseur={6} remplissage={0.08} />
    <ObjetAir x={470} y={1090} l={60} h={60} a={w(22)} nom="tasse" epaisseur={3} remplissage={0.08} />
    <ObjetAir x={610} y={1090} l={60} h={60} a={w(22) + 0.15} nom="donut" epaisseur={3} remplissage={0.08} />
  </Plan>
);

// « Devant un chantier, une gare, un bureau, une université : »
const S3: React.FC = () => {
  const t = useT();
  const lieux: Array<{nom: NomIcone; i: number; l: number; h: number}> = [
    {nom: 'cone', i: 25, l: 120, h: 150},
    {nom: 'train', i: 27, l: 140, h: 170},
    {nom: 'immeuble', i: 29, l: 120, h: 230},
    {nom: 'livre', i: 31, l: 160, h: 130},
  ];
  const xs = [150, 400, 660, 910];
  // la foule qui défile
  const dx = ((t - K[2]) * 120) % 1200;
  return (
    <Plan debut={K[2]} fin={K[3]}>
      {lieux.map((l, k) => (
        <ObjetSol key={k} x={xs[k]} l={l.l} h={l.h} a={w(l.i)} nom={l.nom} epaisseur={4} remplissage={0.06} />
      ))}
      <div style={{position: 'absolute', inset: 0, opacity: 0.5 * prog(t, w(24), 0.5)}}>
        {Array.from({length: 9}).map((_, i) => {
          const x = ((i * 140 + dx) % 1260) - 90;
          return (
            <Flottant key={i} x={x} y={1000 + (i % 2) * 40} largeur={60} hauteur={70}>
              <IconeNeon nom="personne" couleur="#AEB6C0" epaisseur={3} remplissage={0} intensite={0.3} />
            </Flottant>
          );
        })}
      </div>
    </Plan>
  );
};

// « café, thé, beignets, sandwichs, œufs. »
const S4: React.FC = () => {
  const items: Array<{nom: NomIcone; i: number; couleur?: string}> = [
    {nom: 'tasse', i: 33},
    {nom: 'tasse', i: 34, couleur: 'bleu'},
    {nom: 'donut', i: 35, couleur: 'or'},
    {nom: 'sandwich', i: 36},
    {nom: 'oeuf', i: 37, couleur: 'or'},
  ];
  return (
    <Plan debut={K[3]} fin={K[4]}>
      <ObjetSol x={540} l={760} h={150} a={K[3] + 0.1} nom="table" epaisseur={4} remplissage={0.04} intensite={0.6} />
      {items.map((it, k) => (
        <ObjetAir key={k} x={170 + k * 185} y={1250} l={130} h={120} a={w(it.i)} nom={it.nom} couleur={it.couleur} epaisseur={4} remplissage={0.08} carre={it.nom === 'oeuf' || it.nom === 'sandwich' ? true : undefined} />
      ))}
    </Plan>
  );
};

// « Le matériel : une table, un thermos, une plaque, des gobelets. Moins de cent cinquante euros. »
const S5: React.FC = () => {
  const items: Array<{nom: NomIcone; i: number; l: number; h: number}> = [
    {nom: 'table', i: 42, l: 220, h: 150},
    {nom: 'thermos', i: 44, l: 90, h: 180},
    {nom: 'plaque', i: 46, l: 200, h: 120},
    {nom: 'gobelet', i: 48, l: 90, h: 120},
  ];
  const xs = [160, 400, 620, 880];
  return (
    <Plan debut={K[4]} fin={K[5]}>
      {items.map((it, k) => (
        <ObjetSol key={k} x={xs[k]} l={it.l} h={it.h} a={w(it.i)} nom={it.nom} epaisseur={4} remplissage={0.06} />
      ))}
      <Etiquette x={540} y={1040} texte="< 150 €" couleur="or" taille={70} a={w(51)} />
    </Plan>
  );
};

// « Les ingrédients d'une matinée, trente euros. Les ventes d'une matinée, cent à cent cinquante. »
const S6: React.FC = () => (
  <Plan debut={K[5]} fin={K[6]}>
    <ObjetSol x={220} l={200} h={200} a={w(55)} nom="carton" epaisseur={5} remplissage={0.06} carre />
    <ObjetAir x={160} y={1180} l={80} h={80} a={w(55) + 0.2} nom="oeuf" epaisseur={3} remplissage={0.06} carre />
    <ObjetAir x={280} y={1170} l={70} h={70} a={w(55) + 0.3} nom="tasse" epaisseur={3} remplissage={0.06} />
    <Etiquette x={220} y={1060} texte="30 €" taille={56} a={w(58)} style={{color: '#AEB6C0'}} />
    <Fleche x1={360} y1={1300} x2={560} y2={1300} a={w(61)} d={0.5} couleur="vert" />
    <PileDePieces x={780} a={w(61)} n={16} d={w(67) - w(61) + 0.3} largeur={170} />
    <Etiquette x={780} y={1000} texte="100-150 €" couleur="or" taille={56} a={w(64)} />
  </Plan>
);

// « À dix heures, tu as déjà fini ta journée de travail. Les autres commencent à peine la leur. »
const S7: React.FC = () => (
  <Plan debut={K[6]} fin={K[7]}>
    <ObjetAir x={540} y={880} l={170} h={170} a={w(69)} nom="horloge" epaisseur={5} remplissage={0.05} aiguille={3600} />
    <Etiquette x={720} y={900} texte="10 H" couleur="vert" taille={44} a={w(70)} />
    <Perso x={250} cles={[[0, 'debout'], [w(74), 'brasLeves']]} />
    {[0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        <Perso x={620 + i * 150} echelle={0.6} gris a={w(80) + i * 0.15} />
        <ObjetAir x={620 + i * 150} y={1030} l={70} h={60} a={w(81) + i * 0.15} nom="ordinateur" couleur="#AEB6C0" epaisseur={3} remplissage={0.03} intensite={0.4} />
      </React.Fragment>
    ))}
  </Plan>
);

// « Le secret, c'est le même emplacement tous les jours, à la même heure : les gens prennent l'habitude, et l'habitude, c'est ton chiffre d'affaires. »
const S8: React.FC = () => {
  const t = useT();
  const jours = ['L', 'M', 'M', 'J', 'V'];
  return (
    <Plan debut={K[7]} fin={K[8]}>
      <ObjetSol x={300} l={300} h={290} a={K[7] + 0.1} nom="stand" couleur="or" epaisseur={5} remplissage={0.08} />
      <ObjetAir x={300} y={1080} l={70} h={95} a={w(91)} nom="pin" couleur="bleu" epaisseur={4} remplissage={0.25} />
      {jours.map((j, i) => {
        const on = prog(t, w(92) + i * 0.15, 0.25);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 560 + i * 90, top: 860, width: 70, height: 70, borderRadius: 12, border: `3px solid ${C.bleu}`, background: `${C.bleu}33`, boxShadow: `0 0 12px ${C.bleu}66`, opacity: on}} />
            <Etiquette x={595 + i * 90} y={910} texte={j} couleur="bleu" taille={30} a={w(92) + i * 0.15} />
          </React.Fragment>
        );
      })}
      <ObjetAir x={720} y={1010} l={90} h={90} a={w(98)} nom="horloge" couleur="bleu" epaisseur={4} remplissage={0.05} aiguille={2520} />
      {[0, 1, 2].map((i) => (
        <ObjetAir key={i} x={600 + i * 120} y={1200} l={70} h={80} a={w(101) + i * 0.15} nom="personne" couleur={C.gris} epaisseur={3} remplissage={0.06} />
      ))}
      <ObjetAir x={830} y={1360} l={200} h={170} a={w(107)} nom="graphique" couleur="#C9D1DB" couleurCourbe="or" courbe="monte" epaisseur={4} intensite={0.6} />
    </Plan>
  );
};

// « Puis tu ajoutes un deuxième point, tenu par quelqu'un que tu formes. »
const S9: React.FC = () => (
  <Plan debut={K[8]} fin={K[9]}>
    <ObjetSol x={270} l={280} h={270} a={K[8] + 0.1} nom="stand" couleur="or" epaisseur={5} remplissage={0.08} />
    <ObjetSol x={790} l={280} h={270} a={w(114)} nom="stand" couleur="vert" epaisseur={5} remplissage={0.08} />
    <Perso x={790} echelle={0.55} gris a={w(117)} />
    <Fleche x1={430} y1={1050} x2={640} y2={1050} a={w(119)} d={0.5} courbe={50} couleur="#AEB6C0" opacity={0.8} />
  </Plan>
);

// « Enregistre cette vidéo, et repère l'endroit où cinquante personnes passent le ventre vide chaque matin. »
const S10: React.FC = () => {
  const t = useT();
  const fin = w(126) - 0.2;
  return (
    <Plan debut={K[9]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(122)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={60} hauteur={70} opacity={sortie(t, fin)}>
        <Apparait a={w(122) + 0.1}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{filter: halo(C.bleu)}}>
            <path d="M25 12 L85 50 L25 88 Z" fill={C.bleu} fillOpacity={0.9} />
          </svg>
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(124)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      <ObjetAir x={540} y={1260} l={90} h={120} a={w(127)} nom="pin" couleur="bleu" epaisseur={5} remplissage={0.25} />
      {Array.from({length: 10}).map((_, i) => (
        <ObjetAir key={i} x={140 + (i % 5) * 200} y={i < 5 ? 960 : 1420} l={60} h={70} a={w(129) + i * 0.06} nom="personne" couleur={C.gris} epaisseur={3} remplissage={0.05} />
      ))}
      <Etiquette x={540} y={1150} texte="× 50" couleur="bleu" taille={50} a={w(130)} />
      <ObjetAir x={900} y={820} l={100} h={100} a={w(135)} nom="soleil" couleur="or" epaisseur={4} remplissage={0.1} />
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(9), 'clic-doux'],
  [w(18), 'pop-leger'],
  [w(20), 'pop-leger'],
  [w(33), 'pop-leger'],
  [w(35), 'pop-leger'],
  [w(37), 'pop-leger'],
  [w(51), 'piece'],
  [w(64), 'piece'],
  [w(74), 'pop-leger'],
  [w(107), 'piece'],
  [w(114), 'pop-leger'],
  [w(124), 'clic-doux'],
];

export const Finance15: React.FC = () => (
  <>
    <CadreVideo
      scenes={
        <>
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
        </>
      }
      texte={<TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />}
      dessus={<FonduNoir coupes={K.slice(1)} finNoir={FIN_SCENE} />}
    />
    <BandeSon voix="voix/finance-15.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
