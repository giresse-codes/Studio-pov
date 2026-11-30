import React from 'react';
import {interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/finance-12-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {Fleche} from '../composants/Fleche';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {C, halo, SOL_Y} from '../style';

// Script 12 — L'impression à la demande
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const PHRASES: Phrase[] = [
  {debut: 0, couleurs: {jamais: 'rouge'}},
  {debut: 10, couleurs: {limpression: 'bleu'}},
  {debut: 14, couleurs: {design: 'bleu'}},
  {debut: 24, couleurs: {imprime: 'bleu', expedie: 'bleu'}},
  {debut: 37, couleurs: {'37': 'vert', '39': 'vert'}},
  {debut: 41, couleurs: {vingtcinq: 'or', euros: 'or', quinze: 'attenue'}},
  {debut: 53, couleurs: {dix: 'vert', euros: 'vert'}},
  {debut: 62, couleurs: {idee: 'or'}},
  {debut: 70, couleurs: {seul: 'rose'}},
  {debut: 81, couleurs: {niche: 'vert'}},
  {debut: 87, couleurs: {tout: 'attenue', monde: 'attenue'}},
  {debut: 94},
  {debut: 108, couleurs: {cinquante: 'bleu', vendent: 'vert'}},
  {debut: 124, couleurs: {lia: 'bleu', soiree: 'bleu'}},
  {debut: 139, couleurs: {video: 'or', communautes: 'bleu'}},
  {debut: 150, couleurs: {marche: 'or'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(10), coupe(14), coupe(37), coupe(41), coupe(62), coupe(81), coupe(108), coupe(124), coupe(139)];
const FIN_VOIX = 47.98;
const FIN_SCENE = 48.3;
export const DUREE_F12 = FIN_SCENE + 1.2;

/** T-shirt néon avec un motif sur la poitrine. */
const TShirt: React.FC<{x: number; y: number; taille: number; a: number; motif?: NomIcone; couleurMotif?: string; aMotif?: number; couleur?: string; texte?: string}> = ({
  x,
  y,
  taille,
  a,
  motif,
  couleurMotif = 'bleu',
  aMotif,
  couleur = 'blanc',
  texte,
}) => {
  const t = useT();
  const am = aMotif ?? a + 0.2;
  return (
    <>
      <Flottant x={x} y={y} largeur={taille} hauteur={taille}>
        <Apparait a={a}>
          <IconeNeon nom="tshirt" couleur={couleur} epaisseur={Math.max(3, taille / 50)} remplissage={0.06} carre />
        </Apparait>
      </Flottant>
      {motif && (
        <Flottant x={x} y={y + taille * 0.08} largeur={taille * 0.32} hauteur={taille * 0.32}>
          <IconeNeon nom={motif} couleur={couleurMotif} epaisseur={Math.max(2.5, taille / 70)} remplissage={0.2} trace={prog(t, am, 0.6)} carre />
        </Flottant>
      )}
      {texte && (
        <div style={{opacity: prog(t, am, 0.3)}}>
          <Etiquette x={x} y={y + taille * 0.2} texte={texte} couleur={couleurMotif} taille={Math.round(taille * 0.2)} a={am} />
        </div>
      )}
    </>
  );
};

const Croix: React.FC<{x: number; y: number; taille: number; a: number}> = ({x, y, taille, a}) => {
  const t = useT();
  return (
    <Flottant x={x} y={y} largeur={taille} hauteur={taille}>
      <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, a, 0.45)} />
    </Flottant>
  );
};

/* ---------- Scènes ---------- */

// « Tu peux vendre des t-shirts sans jamais toucher un t-shirt. »
const S1: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[0]} fin={K[1]}>
      <Perso x={230} cles={[[0, 'debout'], [w(6), 'pointeDroite']]} />
      <TShirt x={760} y={1180} taille={280} a={w(3)} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: prog(t, w(6), 0.3)}}>
        <path d="M 440 1180 H 600" stroke="#AEB6C0" strokeWidth={4} strokeDasharray="12 12" />
      </svg>
      <Croix x={520} y={1180} taille={110} a={w(7)} />
    </Plan>
  );
};

// « L'impression à la demande. »
const S2: React.FC = () => (
  <Plan debut={K[1]} fin={K[2]}>
    <TShirt x={540} y={1180} taille={400} a={K[1] + 0.1} motif="eclair" aMotif={w(11)} />
  </Plan>
);

// « Tu crées un design, tu le mets sur une plateforme, et quand quelqu'un commande, le t-shirt est imprimé et expédié par la plateforme. »
const S3: React.FC = () => {
  const xs = [150, 400, 660, 920];
  const y = 1260;
  return (
    <Plan debut={K[2]} fin={K[3]}>
      <ObjetAir x={xs[0]} y={y} l={170} h={140} a={w(15)} nom="ordinateur" epaisseur={4} remplissage={0.06} />
      <ObjetAir x={xs[0]} y={y - 20} l={50} h={50} a={w(17)} nom="eclair" couleur="bleu" epaisseur={3} remplissage={0.2} />
      <Fleche x1={xs[0] + 100} y1={y} x2={xs[1] - 90} y2={y} a={w(20)} d={0.4} />
      <ObjetAir x={xs[1]} y={y} l={150} h={150} a={w(23)} nom="globe" couleur="bleu" epaisseur={4} remplissage={0.08} />
      <ObjetAir x={xs[1]} y={y - 200} l={80} h={90} a={w(26)} nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.1} />
      <ObjetAir x={xs[1] + 70} y={y - 230} l={50} h={50} a={w(27)} nom="coche" couleur="vert" epaisseur={6} />
      <Fleche x1={xs[1] + 90} y1={y} x2={xs[2] - 90} y2={y} a={w(29)} d={0.4} />
      <ObjetAir x={xs[2]} y={y} l={160} h={150} a={w(31)} nom="imprimante" epaisseur={4} remplissage={0.06} />
      <Fleche x1={xs[2] + 90} y1={y} x2={xs[3] - 80} y2={y} a={w(32)} d={0.4} />
      <ObjetAir x={xs[3]} y={y} l={140} h={140} a={w(33)} nom="carton" epaisseur={4} remplissage={0.06} carre />
    </Plan>
  );
};

// « Zéro stock, zéro avance. »
const S4: React.FC = () => (
  <Plan debut={K[3]} fin={K[4]}>
    <ObjetSol x={330} l={220} h={220} a={w(37)} nom="carton" epaisseur={5} remplissage={0.06} carre />
    <Croix x={330} y={SOL_Y - 110} taille={250} a={w(38)} />
    <ObjetAir x={760} y={1280} l={240} h={130} a={w(39)} nom="billet" epaisseur={5} remplissage={0.06} />
    <Croix x={760} y={1280} taille={220} a={w(40)} />
    <Etiquette x={330} y={1180} texte="0" couleur="vert" taille={60} a={w(38)} />
    <Etiquette x={760} y={1150} texte="0 €" couleur="vert" taille={60} a={w(40)} />
  </Plan>
);

// « Un t-shirt se vend vingt-cinq euros, la plateforme en garde environ quinze. Dix euros de marge pour toi, sans rien expédier. »
const S5: React.FC = () => {
  const t = useT();
  const X0 = 400;
  const L = 560;
  const p = prog(t, w(45), 0.6);
  const pPlat = prog(t, w(52), 0.5);
  const pToi = prog(t, w(53), 0.5);
  return (
    <Plan debut={K[4]} fin={K[5]}>
      <TShirt x={220} y={1200} taille={280} a={K[4] + 0.1} motif="eclair" />
      <Etiquette x={X0 + L / 2} y={1060} texte="25 €" couleur="or" taille={52} a={w(45)} />
      <div style={{position: 'absolute', left: X0, top: 1110, width: L * p, height: 60, borderRadius: 12, border: `4px solid ${C.or}`, filter: halo(C.or, 0.5), opacity: p > 0 ? 1 : 0}} />
      <div style={{position: 'absolute', left: X0 + 10, top: 1120, width: (L * 0.6 - 16) * pPlat, height: 40, borderRadius: 8, background: '#AEB6C055', border: '2px solid #AEB6C0'}} />
      <div style={{position: 'absolute', left: X0 + L * 0.6, top: 1120, width: (L * 0.4 - 10) * pToi, height: 40, borderRadius: 8, background: `${C.vert}55`, border: `2px solid ${C.vert}`, filter: halo(C.vert, 0.6)}} />
      <Etiquette x={X0 + L * 0.3} y={1250} texte="15 € PLATEFORME" taille={26} a={w(52)} style={{color: '#AEB6C0'}} />
      <Etiquette x={X0 + L * 0.8} y={1250} texte="10 € TOI" couleur="vert" taille={30} a={w(53)} />
      <ObjetAir x={X0 + L * 0.8} y={1400} l={90} h={90} a={w(60)} nom="carton" couleur="#AEB6C0" epaisseur={3} remplissage={0.03} intensite={0.4} carre />
      <Croix x={X0 + L * 0.8} y={1400} taille={120} a={w(61)} />
    </Plan>
  );
};

// « Ton seul travail, c'est d'avoir une idée drôle. Et de ne pas être le seul à la trouver drôle. »
const S6: React.FC = () => (
  <Plan debut={K[5]} fin={K[6]}>
    <Perso x={250} cles={[[0, 'debout'], [w(68), 'brasLeves']]} />
    <ObjetAir x={250} y={700} l={110} h={130} a={w(67)} nom="ampoule" couleur="or" epaisseur={5} remplissage={0.15} carre />
    {[0, 1, 2].map((i) => (
      <React.Fragment key={i}>
        <Perso x={620 + i * 150} echelle={0.6} gris a={w(74) + i * 0.2} />
        <ObjetAir x={620 + i * 150} y={1000} l={60} h={54} a={w(80) + i * 0.15} nom="coeur" couleur="rose" epaisseur={3} />
      </React.Fragment>
    ))}
  </Plan>
);

// « La clé, c'est la niche : pas des t-shirts pour tout le monde, mais pour les profs de maths, les fans de pêche, les infirmières de nuit. »
const S7: React.FC = () => {
  const t = useT();
  const bascule = w(94) - 0.2;
  return (
    <Plan debut={K[6]} fin={K[7]}>
      <ObjetAir x={540} y={830} l={130} h={130} a={w(85)} nom="cible" couleur="vert" epaisseur={5} remplissage={0.08} />
      <div style={{position: 'absolute', inset: 0, opacity: sortie(t, bascule)}}>
        {Array.from({length: 12}).map((_, i) => (
          <ObjetAir key={i} x={200 + (i % 6) * 136} y={1150 + Math.floor(i / 6) * 150} l={70} h={80} a={w(90) + i * 0.03} nom="personne" couleur="#AEB6C0" epaisseur={3} remplissage={0} intensite={0.3} />
        ))}
        <Croix x={540} y={1225} taille={300} a={w(93)} />
      </div>
      <TShirt x={220} y={1250} taille={250} a={w(97)} texte="π" couleurMotif="bleu" aMotif={w(99)} />
      <TShirt x={540} y={1250} taille={250} a={w(101)} motif="poisson" couleurMotif="bleu" aMotif={w(103)} />
      <TShirt x={860} y={1250} taille={250} a={w(105)} motif="hopital" couleurMotif="bleu" aMotif={w(106)} />
    </Plan>
  );
};

// « Cinquante designs, et certains vendent tous les mois pendant des années, sans que tu y touches. »
const S8: React.FC = () => {
  const t = useT();
  const vendeurs = new Set([3, 11, 17, 24, 30, 38, 45]);
  return (
    <Plan debut={K[7]} fin={K[8]}>
      {Array.from({length: 50}).map((_, i) => {
        const c = i % 10;
        const l = Math.floor(i / 10);
        const vu = prog(t, w(108) + i * 0.015, 0.25);
        let on = 0;
        if (vendeurs.has(i) && t > w(112)) {
          const ph = (t - w(112)) * 1.3 + random(`v${i}`) * 3;
          on = Math.max(0, Math.sin(ph * Math.PI));
        }
        return (
          <Flottant key={i} x={135 + c * 90} y={900 + l * 110} largeur={70} hauteur={70}>
            <div style={{position: 'absolute', inset: 0, opacity: vu * (1 - on) * 0.6}}>
              <IconeNeon nom="tshirt" couleur="#AEB6C0" epaisseur={2.5} remplissage={0} intensite={0.2} carre />
            </div>
            <div style={{position: 'absolute', inset: 0, opacity: on}}>
              <IconeNeon nom="tshirt" couleur="vert" epaisseur={3} remplissage={0.2} carre />
            </div>
          </Flottant>
        );
      })}
      <Etiquette x={540} y={1530} texte="VENDU" couleur="vert" taille={40} a={w(112)} style={{letterSpacing: '0.2em'}} />
    </Plan>
  );
};

// « Et comme c'est de la création, l'IA te fait les premiers designs en une soirée. »
const S9: React.FC = () => {
  const motifs: NomIcone[] = ['eclair', 'poisson', 'coeur', 'cible'];
  return (
    <Plan debut={K[8]} fin={K[9]}>
      <ObjetAir x={260} y={1180} l={300} h={250} a={K[8] + 0.1} nom="ordinateur" epaisseur={5} remplissage={0.06} />
      <Etiquette x={260} y={1150} texte="IA" couleur="bleu" taille={60} a={w(130)} />
      {motifs.map((m, i) => (
        <TShirt key={i} x={560 + (i % 2) * 230} y={1020 + Math.floor(i / 2) * 260} taille={190} a={w(134) + i * 0.25} motif={m} couleurMotif="bleu" />
      ))}
    </Plan>
  );
};

// « Enregistre cette vidéo et écris trois communautés dont tu fais partie. Chacune est un marché. »
const S10: React.FC = () => {
  const t = useT();
  const fin = w(143) - 0.2;
  return (
    <Plan debut={K[9]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(139)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={60} hauteur={70} opacity={sortie(t, fin)}>
        <Apparait a={w(139) + 0.1}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{filter: halo(C.bleu)}}>
            <path d="M25 12 L85 50 L25 88 Z" fill={C.bleu} fillOpacity={0.9} />
          </svg>
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(141)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <ObjetAir x={220 + i * 320} y={1250} l={200} h={190} a={w(144) + i * 0.3} nom="reseau" couleur="bleu" epaisseur={4} remplissage={0.15} />
          <ObjetAir x={220 + i * 320} y={1030} l={70} h={70} a={w(152) + i * 0.15} nom="piece" couleur="or" epaisseur={3} />
        </React.Fragment>
      ))}
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(7), 'clic-doux'],
  [w(11), 'pop-leger'],
  [w(23), 'pop-leger'],
  [w(27), 'pop-leger'],
  [w(31), 'clic-doux'],
  [w(33), 'pop-leger'],
  [w(38), 'clic-doux'],
  [w(40), 'clic-doux'],
  [w(45), 'piece'],
  [w(53), 'piece'],
  [w(67), 'pop-leger'],
  [w(85), 'pop-leger'],
  [w(112), 'piece'],
  [w(134), 'pop-leger'],
  [w(141), 'clic-doux'],
  [w(152), 'piece'],
];

export const Finance12: React.FC = () => (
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
    <BandeSon voix="voix/finance-12.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
