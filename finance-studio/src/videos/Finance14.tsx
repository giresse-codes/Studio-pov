import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/finance-14-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {Fleche} from '../composants/Fleche';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {C, halo} from '../style';

// Script 14 — Vendre son temps plus cher
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const PHRASES: Phrase[] = [
  {debut: 0, couleurs: {meme: 'bleu'}},
  {debut: 7, couleurs: {dix: 'attenue', euros: 'attenue'}},
  {debut: 13, couleurs: {cinquante: 'or'}},
  {debut: 15, couleurs: {competence: 'attenue'}},
  {debut: 21, couleurs: {qui: 'bleu'}},
  {debut: 27, couleurs: {fixe: 'attenue'}},
  {debut: 35, couleurs: {internationale: 'bleu'}},
  {debut: 44, couleurs: {client: 'or', pays: 'attenue'}},
  {debut: 55},
  {debut: 60},
  {debut: 63, couleurs: {facture: 'or'}},
  {debut: 67, couleurs: {plus: 'or'}},
  {debut: 79, couleurs: {distance: 'bleu'}},
  {debut: 93},
  {debut: 101, couleurs: {cinq: 'or', avis: 'or'}},
  {debut: 115, couleurs: {montes: 'vert', prix: 'vert'}},
  {debut: 123, couleurs: {choisis: 'vert'}},
  {debut: 129, couleurs: {video: 'or', bon: 'attenue', marche: 'attenue'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(15), coupe(27), coupe(35), coupe(55), coupe(67), coupe(79), coupe(93), coupe(115), coupe(129)];
const FIN_VOIX = 50.4;
const FIN_SCENE = 50.7;
export const DUREE_F14 = FIN_SCENE + 1.2;

const Croix: React.FC<{x: number; y: number; taille: number; a: number}> = ({x, y, taille, a}) => {
  const t = useT();
  return (
    <Flottant x={x} y={y} largeur={taille} hauteur={taille}>
      <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, a, 0.45)} />
    </Flottant>
  );
};

/* ---------- Scènes ---------- */

// « Deux personnes font exactement le même travail. L'une gagne dix euros de l'heure. L'autre cinquante. »
const S1: React.FC = () => (
  <Plan debut={K[0]} fin={K[1]}>
    <Perso x={240} echelle={0.85} gris cles={[[0, 'debout'], [w(2), 'pointeDroite']]} a={w(0)} />
    <ObjetAir x={420} y={1180} l={150} h={125} a={w(3)} nom="ordinateur" epaisseur={4} remplissage={0.06} />
    <Perso x={700} echelle={0.85} gris cles={[[0, 'debout'], [w(2), 'pointeDroite']]} a={w(1)} />
    <ObjetAir x={880} y={1180} l={150} h={125} a={w(3)} nom="ordinateur" epaisseur={4} remplissage={0.06} />
    <Etiquette x={300} y={880} texte="10 €/H" taille={52} a={w(9)} style={{color: '#AEB6C0'}} />
    <Etiquette x={760} y={880} texte="50 €/H" couleur="or" taille={60} a={w(14)} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35}}>
      <path d="M 540 820 V 1480" stroke="#AEB6C0" strokeWidth={2} />
    </svg>
  </Plan>
);

// « La différence n'est pas la compétence. C'est à qui elles la vendent. »
const S2: React.FC = () => (
  <Plan debut={K[1]} fin={K[2]}>
    <ObjetAir x={270} y={1000} l={190} h={160} a={K[1] + 0.1} nom="ordinateur" epaisseur={4} remplissage={0.06} />
    <ObjetAir x={810} y={1000} l={190} h={160} a={K[1] + 0.1} nom="ordinateur" epaisseur={4} remplissage={0.06} />
    <ObjetAir x={270} y={850} l={80} h={60} a={w(20)} nom="coche" couleur="vert" epaisseur={6} />
    <ObjetAir x={810} y={850} l={80} h={60} a={w(20)} nom="coche" couleur="vert" epaisseur={6} />
    <ObjetAir x={270} y={1290} l={90} h={100} a={w(23)} nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.08} />
    <ObjetAir x={810} y={1300} l={190} h={190} a={w(24)} nom="globe" couleur="bleu" epaisseur={4} remplissage={0.08} />
  </Plan>
);

// « Un graphiste salarié gagne un tarif horaire fixe. »
const S3: React.FC = () => (
  <Plan debut={K[2]} fin={K[3]}>
    <Perso x={250} cles={[[0, 'debout']]} />
    <ObjetAir x={450} y={1220} l={150} h={125} a={w(28)} nom="ordinateur" epaisseur={4} remplissage={0.06} />
    <ObjetAir x={770} y={1150} l={210} h={210} a={w(32)} nom="horloge" epaisseur={4} remplissage={0.05} aiguille={90} />
    <ObjetAir x={880} y={1040} l={80} h={90} a={w(34)} nom="cadenas" couleur="#AEB6C0" epaisseur={4} remplissage={0.06} />
    <Etiquette x={770} y={1340} texte="10 €/H" taille={44} a={w(33)} style={{color: '#AEB6C0'}} />
  </Plan>
);

// « Le même graphiste en freelance, sur une plateforme internationale, facture au prix du client, pas au prix de son pays. »
const S4: React.FC = () => {
  const clients = [
    {x: 180, y: 900},
    {x: 900, y: 900},
    {x: 900, y: 1380},
  ];
  return (
    <Plan debut={K[3]} fin={K[4]}>
      <ObjetAir x={540} y={1140} l={260} h={260} a={w(42)} nom="globe" couleur="bleu" epaisseur={5} remplissage={0.08} />
      <Perso x={190} echelle={0.6} cles={[[0, 'debout'], [w(39), 'presenteDroite']]} a={w(36)} />
      {clients.map((c, i) => (
        <React.Fragment key={i}>
          <Fleche x1={540 + (c.x - 540) * 0.32} y1={1140 + (c.y - 1140) * 0.32} x2={540 + (c.x - 540) * 0.78} y2={1140 + (c.y - 1140) * 0.78} a={w(43) + i * 0.2} d={0.4} couleur="bleu" />
          {i > 0 && <ObjetAir x={c.x} y={c.y} l={80} h={90} a={w(44) + i * 0.15} nom="personne" couleur="or" epaisseur={4} remplissage={0.12} />}
        </React.Fragment>
      ))}
      <Etiquette x={900} y={1520} texte="PRIX CLIENT" couleur="or" taille={30} a={w(46)} />
      <ObjetAir x={180} y={900} l={150} h={130} a={w(51)} nom="maison" couleur="#AEB6C0" epaisseur={4} remplissage={0.03} intensite={0.4} />
      <Croix x={180} y={900} taille={170} a={w(53)} />
    </Plan>
  );
};

// « Le logiciel est le même. Le café aussi. Seule la facture change. »
const S5: React.FC = () => (
  <Plan debut={K[4]} fin={K[5]}>
    {[270, 810].map((x, i) => (
      <React.Fragment key={x}>
        <ObjetAir x={x} y={880} l={160} h={135} a={w(56)} nom="ordinateur" epaisseur={4} remplissage={0.06} />
        <ObjetAir x={x} y={1100} l={110} h={110} a={w(61)} nom="tasse" epaisseur={4} remplissage={0.06} />
        <ObjetAir x={x} y={1330} l={150} h={190} a={w(65)} nom="contrat" couleur={i ? 'or' : '#AEB6C0'} epaisseur={4} remplissage={i ? 0.1 : 0.03} intensite={i ? 1 : 0.4} />
        <Etiquette x={x} y={1500} texte={i ? '50 €/H' : '10 €/H'} couleur={i ? 'or' : 'blanc'} taille={40} a={w(66)} style={i ? undefined : {color: '#AEB6C0'}} />
      </React.Fragment>
    ))}
  </Plan>
);

// « La règle : vends tes compétences là où elles valent le plus. »
const S6: React.FC = () => (
  <Plan debut={K[5]} fin={K[6]}>
    <Perso x={230} cles={[[0, 'debout'], [w(70), 'pointeDroite']]} />
    <ObjetAir x={720} y={1150} l={280} h={280} a={w(72)} nom="globe" couleur="bleu" epaisseur={5} remplissage={0.08} />
    <ObjetAir x={830} y={1010} l={70} h={95} a={w(76)} nom="pin" couleur="or" epaisseur={4} remplissage={0.3} />
    <Etiquette x={830} y={920} texte="€€€" couleur="or" taille={40} a={w(77)} />
  </Plan>
);

// « Montage vidéo, rédaction, code, traduction, design, voix off : tout se vend à distance. »
const S7: React.FC = () => {
  const items: Array<{nom?: NomIcone; texte?: string; i: number}> = [
    {nom: 'video', i: 79},
    {nom: 'contrat', i: 81},
    {texte: '</>', i: 82},
    {nom: 'bulle', i: 83},
    {nom: 'tshirt', i: 84},
    {nom: 'micro', i: 85},
  ];
  return (
    <Plan debut={K[6]} fin={K[7]}>
      {items.map((it, k) => {
        const x = 240 + (k % 3) * 300;
        const y = 900 + Math.floor(k / 3) * 240;
        return it.nom ? (
          <ObjetAir key={k} x={x} y={y} l={150} h={140} a={w(it.i)} nom={it.nom} epaisseur={4} remplissage={0.06} carre={it.nom === 'tshirt' ? true : undefined} />
        ) : (
          <Etiquette key={k} x={x} y={y + 30} texte={it.texte!} couleur="bleu" taille={70} a={w(it.i)} />
        );
      })}
      <ObjetAir x={540} y={1390} l={150} h={150} a={w(90)} nom="globe" couleur="bleu" epaisseur={4} remplissage={0.08} />
    </Plan>
  );
};

// « Commence par un profil, trois exemples de travail, et un prix légèrement en dessous du marché pour obtenir les cinq premiers avis. »
const S8: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[7]} fin={K[8]}>
      {/* le profil */}
      <Flottant x={230} y={1000} largeur={240} hauteur={300}>
        <Apparait a={w(95)}>
          <div style={{position: 'absolute', inset: 0, border: `4px solid ${C.blanc}`, borderRadius: 16, filter: halo(C.blanc, 0.5), background: 'rgba(242,245,248,0.04)'}} />
          <div style={{position: 'absolute', left: 60, top: 30, width: 120, height: 130}}>
            <IconeNeon nom="personne" epaisseur={4} remplissage={0.08} />
          </div>
          <div style={{position: 'absolute', left: 40, right: 40, top: 200, height: 5, borderRadius: 3, background: '#AEB6C0', opacity: 0.7}} />
          <div style={{position: 'absolute', left: 40, right: 90, top: 230, height: 5, borderRadius: 3, background: '#AEB6C0', opacity: 0.5}} />
        </Apparait>
      </Flottant>
      {/* trois exemples */}
      {[0, 1, 2].map((i) => (
        <Flottant key={i} x={520 + i * 175} y={940} largeur={140} hauteur={110}>
          <Apparait a={w(97) + i * 0.2}>
            <div style={{width: '100%', height: '100%', border: `4px solid ${C.bleu}`, borderRadius: 10, background: `${C.bleu}18`, filter: halo(C.bleu, 0.5)}} />
          </Apparait>
        </Flottant>
      ))}
      <ObjetAir x={600} y={1200} l={240} h={130} a={w(103)} nom="etiquette" couleur="or" epaisseur={5} remplissage={0.1} />
      <ObjetAir x={770} y={1200} l={40} h={90} a={w(106)} nom="flecheBas" couleur="or" epaisseur={5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Flottant key={i} x={360 + i * 90} y={1400} largeur={70} hauteur={70}>
          <IconeNeon nom="etoile" couleur="or" epaisseur={3} trace={prog(t, w(112) + i * 0.15, 0.3)} />
        </Flottant>
      ))}
    </Plan>
  );
};

// « Après les cinq avis, tu montes ton prix. Après vingt, tu choisis tes clients. »
const S9: React.FC = () => {
  const t = useT();
  const X0 = 140;
  const L = 800;
  const avis = interpolate(t, [K[8] + 0.2, w(117) + 0.3, w(123), w(124) + 0.6], [0, 5, 5, 20], clamp);
  const prix = avis < 5 ? 30 : avis < 20 ? 40 : 50;
  return (
    <Plan debut={K[8]} fin={K[9]}>
      <Etiquette x={540} y={830} texte={`${prix} €/H`} couleur={avis >= 5 ? 'vert' : 'or'} taille={64} a={K[8] + 0.1} />
      <div style={{position: 'absolute', left: X0, top: 960, width: L, height: 44, borderRadius: 22, border: `4px solid ${C.blanc}`, filter: halo(C.blanc, 0.5), opacity: prog(t, K[8] + 0.1, 0.4)}} />
      <div style={{position: 'absolute', left: X0 + 8, top: 968, width: Math.max(0, (L - 16) * (avis / 20)), height: 28, borderRadius: 14, background: C.or, filter: halo(C.or), opacity: avis > 0 ? 1 : 0}} />
      {[5, 20].map((v) => (
        <React.Fragment key={v}>
          <div style={{position: 'absolute', left: X0 + (L * v) / 20 - 2, top: 940, width: 4, height: 84, background: '#AEB6C0', opacity: prog(t, K[8] + 0.2, 0.4)}} />
          <Etiquette x={Math.min(X0 + (L * v) / 20, 880)} y={1080} texte={`${v} AVIS`} taille={30} a={K[8] + 0.2} style={{color: '#AEB6C0'}} />
        </React.Fragment>
      ))}
      <ObjetAir x={780} y={800} l={40} h={90} a={w(120)} nom="flecheHaut" couleur="vert" epaisseur={5} />
      {[0, 1, 2].map((i) => (
        <ObjetAir key={i} x={300 + i * 240} y={1330} l={100} h={110} a={w(126) + i * 0.15} nom="personne" couleur={i === 1 ? 'vert' : '#AEB6C0'} epaisseur={4} remplissage={i === 1 ? 0.15 : 0.03} intensite={i === 1 ? 1 : 0.4} />
      ))}
      <ObjetAir x={540} y={1200} l={70} h={55} a={w(127)} nom="coche" couleur="vert" epaisseur={6} />
    </Plan>
  );
};

// « Enregistre cette vidéo et écris la compétence que tu vends déjà trop bon marché. »
const S10: React.FC = () => {
  const t = useT();
  const fin = w(133) - 0.2;
  return (
    <Plan debut={K[9]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(129)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={60} hauteur={70} opacity={sortie(t, fin)}>
        <Apparait a={w(129) + 0.1}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{filter: halo(C.bleu)}}>
            <path d="M25 12 L85 50 L25 88 Z" fill={C.bleu} fillOpacity={0.9} />
          </svg>
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(131)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      <Perso x={230} echelle={0.8} cles={[[0, 'debout'], [w(135), 'reflechit']]} a={w(133)} />
      <ObjetAir x={700} y={1200} l={280} h={160} a={w(135)} nom="etiquette" couleur="#AEB6C0" epaisseur={5} remplissage={0.04} intensite={0.4} />
      <Etiquette x={660} y={1222} texte="10 €/H" taille={40} a={w(135)} style={{color: '#AEB6C0'}} />
      <ObjetAir x={900} y={1180} l={40} h={110} a={w(140)} nom="flecheHaut" couleur="vert" epaisseur={6} />
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(9), 'piece'],
  [w(14), 'piece'],
  [w(20), 'pop-leger'],
  [w(24), 'pop-leger'],
  [w(46), 'piece'],
  [w(53), 'clic-doux'],
  [w(65), 'piece'],
  [w(79), 'pop-leger'],
  [w(112), 'pop-leger'],
  [w(120), 'piece'],
  [w(127), 'pop-leger'],
  [w(131), 'clic-doux'],
];

export const Finance14: React.FC = () => (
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
    <BandeSon voix="voix/finance-14.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
