import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/financechristmas-01-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, PieceQuiTombe, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {BadgeJour, CalendrierAvent, Flocons, HookPlein} from '../composants/Noel';
import {C, halo, SOL_Y} from '../style';

// Édition Christmas — financechristmas#1 : le calendrier de l'Avent de l'argent (1er décembre)
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Le hook (« 31 JOURS. 31 VIDÉOS. POUR QUE JANVIER NE TE RUINE PAS. ») remplace l'affichage
// des mots 0 à 18 ; le mot à mot reprend avec « Bienvenue » (mot 19).
const HOOK: Array<Array<[string, string?]>> = [
  [['31', 'or'], ['JOURS.']],
  [['31', 'or'], ['VIDÉOS.']],
  [['POUR'], ['QUE'], ['JANVIER']],
  [['NE'], ['TE'], ['RUINE', 'rouge'], ['PAS.']],
];

const PHRASES: Phrase[] = [
  {debut: 19, couleurs: {lavent: 'or', largent: 'or'}},
  {debut: 27, couleurs: {case: 'or'}},
  {debut: 36, couleurs: {business: 'vert', piege: 'rouge'}},
  {debut: 54, couleurs: {chocolat: 'attenue'}},
  {debut: 61, couleurs: {economiser: 'vert'}},
  {debut: 74, couleurs: {decembre: 'or'}},
  {debut: 77, couleurs: {vite: 'rouge'}},
  {debut: 88},
  {debut: 96, couleurs: {noel: 'or'}},
  {debut: 109, couleurs: {premier: 'bleu', janvier: 'bleu'}},
  {debut: 123, couleurs: {argent: 'rouge'}},
  {debut: 130, couleurs: {action: 'or'}},
  {debut: 137, couleurs: {chiffre: 'or'}},
  {debut: 148, couleurs: {maximum: 'or'}},
  {debut: 160},
  {debut: 167, couleurs: {prison: 'attenue'}},
  {debut: 173, couleurs: {boussole: 'or'}},
  {debut: 176},
  {debut: 187, couleurs: {janvier: 'rouge'}},
  {debut: 202},
  {debut: 213, couleurs: {lagrandir: 'vert'}},
  {debut: 227},
  {debut: 240, couleurs: {riche: 'vert'}},
  {debut: 257, couleurs: {chiffre: 'or'}},
  {debut: 274, couleurs: {deux: 'or'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(54), coupe(74), coupe(109), coupe(130), coupe(167), coupe(202), coupe(240), coupe(257)];
const FIN_VOIX = 83.93;
const FIN_SCENE = 84.2;
export const DUREE_FC01 = FIN_SCENE + 1.2;
const FIN_HOOK = w(19) - 0.05;

/* ---------- Scènes ---------- */

// Hook + « Bienvenue dans le calendrier de l'Avent de l'argent. Chaque jour de décembre, une case
//   s'ouvre ici : un business de Noël que tu peux lancer cette semaine, ou un piège à éviter avant les fêtes. »
const S1: React.FC = () => {
  return (
    <Plan debut={K[0]} fin={K[1]} fondu={0.01}>
      {/* le premier plan bouge déjà : le calendrier entre et la case 1 s'ouvre */}
      <CalendrierAvent
        x={620}
        largeur={600}
        a={0}
        ouverture={(i, tt) => (i === 0 ? prog(tt, 0.3, 0.7) : 0)}
        allumees={(i, tt) => (i === 1 ? prog(tt, w(32), 0.4) * 0.6 : 0)}
      />
      <Perso x={170} echelle={0.85} cles={[[0, 'debout'], [w(21), 'pointeDroite'], [w(37), 'presenteDroite']]} />
      <ObjetAir x={240} y={760} l={130} h={130} a={w(37)} nom="cadeau" couleur="or" epaisseur={4} remplissage={0.12} />
      <ObjetAir x={900} y={760} l={130} h={120} a={w(48)} nom="alerte" couleur="rouge" epaisseur={4} remplissage={0.1} />
    </Plan>
  );
};

// « Pas de chocolat dans les cases, désolé. Mais avec ce que tu vas économiser, tu pourras t'acheter la boîte entière. »
const S2: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[1]} fin={K[2]}>
      <ObjetAir x={300} y={1100} l={200} h={200} a={K[1] + 0.1} nom="chocolat" couleur="#AEB6C0" epaisseur={4} remplissage={0.04} intensite={0.4} />
      <Flottant x={300} y={1100} largeur={240} hauteur={240}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(57), 0.45)} />
      </Flottant>
      <ObjetSol x={300} l={220} h={190} a={w(63)} nom="tirelire" couleur="vert" epaisseur={5} remplissage={0.1} />
      {[0, 1, 2].map((i) => (
        <PieceQuiTombe key={i} x={290 + i * 20} a={w(66) + i * 0.3} y0={1150} yFin={SOL_Y - 170} taille={42} duree={0.5} />
      ))}
      <ObjetSol x={760} l={300} h={260} a={w(71)} nom="cadeau" couleur="or" epaisseur={5} remplissage={0.12} carre={false} />
      <ObjetAir x={760} y={1130} l={130} h={110} a={w(72)} nom="ruban" couleur="or" epaisseur={4} remplissage={0.15} />
    </Plan>
  );
};

// « Pourquoi décembre ? Parce que c'est le mois où l'argent part le plus vite. Les cadeaux, le repas,
//   les tenues, les trajets, et toutes ces petites dépenses qu'on fait « parce que c'est Noël ». »
const S3: React.FC = () => {
  const t = useT();
  const depenses: Array<{nom: NomIcone; i: number}> = [
    {nom: 'cadeau', i: 89},
    {nom: 'couverts', i: 91},
    {nom: 'tshirt', i: 93},
    {nom: 'train', i: 95},
  ];
  const xs = [170, 400, 640, 880];
  return (
    <Plan debut={K[2]} fin={K[3]}>
      <ObjetAir x={540} y={880} l={200} h={190} a={w(75)} nom="calendrier" couleur="or" epaisseur={4} remplissage={0.06} />
      <Etiquette x={540} y={1050} texte="DÉCEMBRE" couleur="or" taille={34} a={w(75)} />
      {depenses.map((d, k) => {
        const envol = prog(t, w(d.i) + 0.5, 1.6);
        return (
          <React.Fragment key={k}>
            <Flottant x={xs[k]} y={1330 - envol * 260} largeur={120} hauteur={120} opacity={prog(t, w(d.i), 0.3) * (1 - envol * 0.9)}>
              <IconeNeon nom={d.nom} epaisseur={4} remplissage={0.06} carre={d.nom === 'tshirt' ? true : undefined} />
            </Flottant>
            <Flottant x={xs[k] + 50} y={1260 - envol * 260} largeur={40} hauteur={40} opacity={prog(t, w(d.i) + 0.3, 0.3) * (1 - envol * 0.9)}>
              <IconeNeon nom="piece" couleur="or" epaisseur={3} />
            </Flottant>
          </React.Fragment>
        );
      })}
      <ObjetAir x={540} y={1250} l={110} h={110} a={w(99)} nom="sapin" couleur="or" epaisseur={4} remplissage={0.1} />
    </Plan>
  );
};

// « Et le premier janvier, tout le monde se réveille avec la même question : mais où est passé mon argent ? »
const S4: React.FC = () => (
  <Plan debut={K[3]} fin={K[4]}>
    <ObjetAir x={720} y={1000} l={240} h={230} a={w(110)} nom="calendrier" couleur="bleu" epaisseur={5} remplissage={0.06} />
    <Etiquette x={720} y={1190} texte="1ER JANVIER" couleur="bleu" taille={34} a={w(111)} />
    <Perso x={260} cles={[[0, 'debout'], [w(117), 'mainsTete']]} a={w(113)} />
    <ObjetSol x={720} l={190} h={150} a={w(126)} nom="portefeuille" couleur="#AEB6C0" epaisseur={4} remplissage={0.03} intensite={0.4} />
    <Etiquette x={880} y={1420} texte="?" couleur="rouge" taille={90} a={w(127)} />
  </Plan>
);

// « Alors aujourd'hui, première case, une seule action. Prends ton téléphone, ouvre tes notes, et écris un chiffre :
//   le montant maximum que tu acceptes de dépenser pour toutes les fêtes. Tout compris : cadeaux, nourriture, sorties, transport. »
const S5: React.FC = () => {
  const t = useT();
  const chiffre = '500';
  const n = Math.floor(interpolate(t, [w(149), w(159)], [0, chiffre.length + 0.99], clamp));
  const ecrit = t < w(149) ? '___' : chiffre.slice(0, n) + '___'.slice(Math.min(3, n));
  const autour: Array<{nom: NomIcone; i: number; x: number; y: number}> = [
    {nom: 'cadeau', i: 163, x: 200, y: 950},
    {nom: 'couverts', i: 164, x: 880, y: 950},
    {nom: 'verre', i: 165, x: 200, y: 1330},
    {nom: 'train', i: 166, x: 880, y: 1330},
  ];
  return (
    <Plan debut={K[4]} fin={K[5]}>
      <Flottant x={540} y={790} largeur={90} hauteur={90}>
        <Apparait a={w(132)}>
          <div style={{width: '100%', height: '100%', border: `4px solid ${C.or}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 44, color: C.or, filter: halo(C.or, 0.7), background: `${C.or}22`}}>1</div>
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={440} hauteur={560}>
        <Apparait a={w(138)}>
          <IconeNeon nom="telephone" epaisseur={6} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <div style={{position: 'absolute', left: 430, top: 1010, width: 220, opacity: prog(t, w(141), 0.3), fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, color: C.texte, textAlign: 'center'}}>
        <div style={{fontSize: 22, letterSpacing: '0.08em', color: '#AEB6C0'}}>MAX FÊTES</div>
        <div style={{fontSize: 42, marginTop: 18, color: C.or, textShadow: `0 0 10px ${C.or}88`}}>{ecrit} €</div>
      </div>
      {autour.map((a, k) => (
        <ObjetAir key={k} x={a.x} y={a.y} l={120} h={120} a={w(a.i)} nom={a.nom} epaisseur={4} remplissage={0.06} />
      ))}
    </Plan>
  );
};

// « Ce chiffre n'est pas une prison. C'est une boussole. Chaque fois qu'un achat se présente, tu regardes ce qu'il reste,
//   et tu décides en connaissance de cause, au lieu de découvrir le total en janvier. »
const S6: React.FC = () => {
  const t = useT();
  const achats = [w(179), w(186), w(197)];
  const niveau = interpolate(t, [achats[0], achats[0] + 0.5, achats[1], achats[1] + 0.5, achats[2], achats[2] + 0.5], [1, 0.82, 0.82, 0.64, 0.64, 0.46], clamp);
  return (
    <Plan debut={K[5]} fin={K[6]}>
      <div style={{position: 'absolute', inset: 0, opacity: sortie(t, w(176) - 0.3)}}>
        <ObjetAir x={320} y={1120} l={200} h={220} a={w(170)} nom="cadenas" couleur="#AEB6C0" epaisseur={4} remplissage={0.04} intensite={0.4} />
        <Flottant x={320} y={1120} largeur={250} hauteur={250}>
          <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(172), 0.45)} />
        </Flottant>
        <ObjetAir x={760} y={1120} l={280} h={280} a={w(175)} nom="boussole" couleur="or" epaisseur={5} remplissage={0.1} />
      </div>
      {/* la jauge du budget baisse doucement à chaque achat */}
      <div style={{opacity: prog(t, w(176), 0.4)}}>
        <ObjetAir x={170} y={830} l={110} h={110} a={w(176)} nom="boussole" couleur="or" epaisseur={4} remplissage={0.1} />
        <div style={{position: 'absolute', left: 280, top: 806, width: 680, height: 50, borderRadius: 25, border: `4px solid ${C.blanc}`, filter: halo(C.blanc, 0.5)}} />
        <div style={{position: 'absolute', left: 288, top: 814, width: 664 * niveau, height: 34, borderRadius: 17, background: C.or, filter: halo(C.or)}} />
      </div>
      {achats.map((a, k) => (
        <ObjetAir key={k} x={260 + k * 280} y={1200} l={130} h={130} a={a} nom={(['tshirt', 'cadeau', 'verre'] as NomIcone[])[k]} epaisseur={4} remplissage={0.06} carre={k === 0 ? true : undefined} />
      ))}
      <ObjetAir x={540} y={1420} l={110} h={80} a={w(189)} nom="coche" couleur="vert" epaisseur={7} />
    </Plan>
  );
};

// « Et si ce chiffre te semble trop petit, bonne nouvelle : dans les prochaines cases, je te montre des business de Noël
//   qui peuvent l'agrandir. Emballer des cadeaux, jouer le Père Noël, vendre des gâteaux, et bien d'autres. »
const S7: React.FC = () => {
  const t = useT();
  const niveau = interpolate(t, [w(205), w(207) + 0.4, w(225), w(226) + 0.8], [0.46, 0.46, 0.46, 0.85], clamp);
  return (
    <Plan debut={K[6]} fin={K[7]}>
      <div style={{position: 'absolute', left: 200, top: 806, width: 680, height: 50, borderRadius: 25, border: `4px solid ${C.blanc}`, filter: halo(C.blanc, 0.5), opacity: prog(t, K[6] + 0.1, 0.4)}} />
      <div style={{position: 'absolute', left: 208, top: 814, width: 664 * niveau, height: 34, borderRadius: 17, background: niveau > 0.5 ? C.vert : C.or, filter: halo(niveau > 0.5 ? C.vert : C.or), opacity: prog(t, K[6] + 0.1, 0.4)}} />
      <ObjetAir x={920} y={760} l={36} h={90} a={w(226)} nom="flecheHaut" couleur="vert" epaisseur={5} />
      <ObjetSol x={220} l={230} h={210} a={w(227)} nom="cadeau" couleur="or" epaisseur={5} remplissage={0.1} carre={false} />
      <ObjetAir x={220} y={1260} l={110} h={95} a={w(228)} nom="ruban" couleur="or" epaisseur={4} remplissage={0.15} />
      <ObjetSol x={540} l={220} h={170} a={w(232)} nom="bonnet" epaisseur={5} remplissage={0.08} />
      <ObjetSol x={860} l={200} h={180} a={w(234)} nom="gateau" couleur="or" epaisseur={5} remplissage={0.1} />
    </Plan>
  );
};

// « Trente et une cases, trente et un jours pour finir l'année plus riche qu'au début du mois. »
const S8: React.FC = () => (
  <Plan debut={K[7]} fin={K[8]}>
    <CalendrierAvent x={540} largeur={640} a={K[7] + 0.05} ouverture={(i) => (i === 0 ? 1 : 0)} allumees={(i, tt) => prog(tt, w(240) + i * 0.08, 0.25)} />
    <ObjetAir x={960} y={860} l={40} h={110} a={w(252)} nom="flecheHaut" couleur="vert" epaisseur={6} />
  </Plan>
);

// « Abonne-toi pour ne rater aucune case, et écris ton chiffre en commentaire si tu as le courage.
//   Demain, case numéro deux : un métier qui n'existe qu'en décembre. »
const S9: React.FC = () => (
  <Plan debut={K[8]} fin={FIN_SCENE}>
    <CalendrierAvent x={620} largeur={600} a={K[8] + 0.05} ouverture={(i) => (i === 0 ? 1 : 0)} scintille={1} />
    <Perso x={170} echelle={0.85} cles={[[0, 'debout'], [w(275), 'pointeDroite']]} />
    <ObjetAir x={250} y={780} l={180} h={140} a={w(264)} nom="bulle" epaisseur={4} remplissage={0.06} />
    <Etiquette x={250} y={790} texte="… €" couleur="or" taille={40} a={w(266)} />
    <ObjetAir x={880} y={780} l={110} h={110} a={w(280)} nom="sapin" couleur="or" epaisseur={4} remplissage={0.1} />
  </Plan>
);

const EFFETS: Array<[number, string]> = [
  [0.3, 'pop-leger'],
  [w(37), 'pop-leger'],
  [w(48), 'clic-doux'],
  [w(57), 'clic-doux'],
  [w(66), 'piece'],
  [w(89), 'piece'],
  [w(91), 'piece'],
  [w(93), 'piece'],
  [w(95), 'piece'],
  [w(132), 'pop-leger'],
  [w(149), 'clic-doux'],
  [w(175), 'pop-leger'],
  [w(226), 'piece'],
  [w(240), 'pop-leger'],
  [w(276), 'pop-leger'],
];

export const FinanceChristmas01: React.FC = () => (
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
          <BadgeJour jour={1} />
        </>
      }
      dessus={<FonduNoir coupes={K.slice(1)} finNoir={FIN_SCENE} />}
    />
    <BandeSon voix="voix/financechristmas-01.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
