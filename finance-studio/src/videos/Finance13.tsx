import React from 'react';
import {interpolate} from 'remotion';
import MOTS_JSON from '../donnees/finance-13-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir, Plan} from '../composants/FonduNoir';
import {Apparait, Etiquette, PieceQuiTombe, prog, sortie, useT} from '../composants/anim';
import {CadreVideo} from '../composants/Video';
import {BandeSon} from '../composants/Sons';
import {Fleche} from '../composants/Fleche';
import {ObjetAir, ObjetSol, Perso} from '../composants/raccourcis';
import {C, halo, SOL_Y} from '../style';

// Script 13 — La chambre en trop
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const PHRASES: Phrase[] = [
  {debut: 0, couleurs: {salaire: 'or'}},
  {debut: 10, couleurs: {chambre: 'or', damis: 'or'}},
  {debut: 15, couleurs: {deux: 'bleu', fois: 'bleu'}},
  {debut: 33},
  {debut: 46, couleurs: {trois: 'or', '48': 'or', six: 'or', '51': 'or', euros: 'or'}},
  {debut: 58, couleurs: {trois: 'or', '63': 'or', '64': 'or', '65': 'or', sept: 'or', '68': 'or', '69': 'or', '70': 'or', euros: 'or'}},
  {debut: 72, couleurs: {deja: 'vert'}},
  {debut: 79, couleurs: {semaine: 'bleu', absent: 'attenue'}},
  {debut: 94},
  {debut: 101, couleurs: {contrat: 'vert', caution: 'vert', regles: 'vert'}},
  {debut: 112, couleurs: {probleme: 'rouge'}},
  {debut: 117, couleurs: {cote: 'vert'}},
  {debut: 127, couleurs: {business: 'or'}},
  {debut: 137, couleurs: {video: 'or', yeux: 'or'}},
];

const coupe = (i: number, avant = 0.35) => +(w(i) - avant).toFixed(2);
const K = [0, coupe(33), coupe(58), coupe(79), coupe(101), coupe(117), coupe(137)];
const FIN_VOIX = 49.06;
const FIN_SCENE = 49.35;
export const DUREE_F13 = FIN_SCENE + 1.2;

/** Plan d'appartement vu de haut ; la chambre d'amis (en haut à droite) s'allume en or. */
const PlanAppart: React.FC<{x: number; y: number; a: number; or: number; echelle?: number}> = ({x, y, a, or, echelle = 1}) => {
  const t = useT();
  const L = 700 * echelle;
  const H = 480 * echelle;
  const p = prog(t, a, 0.8);
  const gauche = x - L / 2;
  const haut = y - H / 2;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {/* la chambre d'amis */}
      <rect x={gauche + L * 0.53} y={haut} width={L * 0.47} height={H * 0.5} fill={C.or} opacity={0.14 * or} />
      <g fill="none" stroke={C.blanc} strokeWidth={4} strokeLinecap="round" style={{filter: halo(C.blanc, 0.5)}} opacity={Math.min(1, p * 1.5)}>
        <rect x={gauche} y={haut} width={L} height={H} rx={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d={`M ${gauche + L * 0.53} ${haut} V ${haut + H * 0.38} M ${gauche + L * 0.53} ${haut + H * 0.62} V ${haut + H}`} opacity={0.7} />
        <path d={`M ${gauche + L * 0.53} ${haut + H * 0.5} H ${gauche + L * 0.7} M ${gauche + L * 0.86} ${haut + H * 0.5} H ${gauche + L}`} opacity={0.7} />
        <path d={`M ${gauche} ${haut + H * 0.62} H ${gauche + L * 0.25}`} opacity={0.5} />
      </g>
      <rect
        x={gauche + L * 0.53}
        y={haut}
        width={L * 0.47}
        height={H * 0.5}
        fill="none"
        stroke={C.or}
        strokeWidth={5}
        opacity={or}
        style={{filter: halo(C.or, 0.8)}}
      />
    </svg>
  );
};

const CaseCochee: React.FC<{x: number; y: number; texte: string; a: number; aCoche: number}> = ({x, y, texte, a, aCoche}) => {
  const t = useT();
  const o = prog(t, a, 0.3);
  return (
    <>
      <div style={{position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 10, border: `4px solid ${C.blanc}`, filter: halo(C.blanc, 0.5), opacity: o}} />
      <Flottant x={x} y={y - 4} largeur={56} hauteur={46}>
        <IconeNeon nom="coche" couleur="vert" epaisseur={6} trace={prog(t, aCoche, 0.35)} />
      </Flottant>
      <div style={{position: 'absolute', left: x + 60, top: y - 24, opacity: o, fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 40, letterSpacing: '0.14em', color: C.texte}}>{texte}</div>
    </>
  );
};

/* ---------- Scènes ---------- */

// « Tu as peut-être un salaire qui dort dans ton appartement. Il s'appelle la chambre d'amis.
//   Celle où tes amis viennent deux fois par an, et où le linge sèche le reste du temps. »
const S1: React.FC = () => {
  const t = useT();
  const or = prog(t, w(13), 0.6);
  // pièce : x 560..890 environ, y 910..1150
  return (
    <Plan debut={K[0]} fin={K[1]}>
      <PlanAppart x={540} y={1150} a={0.1} or={or} />
      <ObjetAir x={725} y={1030} l={130} h={72} a={w(4)} nom="billet" couleur="or" epaisseur={4} remplissage={0.12} disparait={w(13)} />
      <ObjetAir x={690} y={1030} l={150} h={110} a={w(14)} nom="lit" couleur="or" epaisseur={4} remplissage={0.1} />
      <Etiquette x={540} y={1470} texte="2 FOIS / AN" couleur="bleu" taille={40} a={w(20)} />
      {[0, 1].map((i) => (
        <ObjetAir key={i} x={810 + i * 50} y={1000 + i * 40} l={60} h={60} a={w(27) + i * 0.2} nom="tshirt" couleur="#AEB6C0" epaisseur={3} remplissage={0.05} intensite={0.4} carre />
      ))}
    </Plan>
  );
};

// « Une chambre louée à un étudiant, un stagiaire ou un travailleur de passage, c'est trois cents à six cents euros par mois selon la ville. »
const S2: React.FC = () => {
  const items: Array<{nom: NomIcone; i: number}> = [
    {nom: 'livre', i: 38},
    {nom: 'contrat', i: 40},
    {nom: 'carton', i: 43},
  ];
  return (
    <Plan debut={K[1]} fin={K[2]}>
      <ObjetSol x={250} l={280} h={200} a={w(34)} nom="lit" couleur="or" epaisseur={5} remplissage={0.1} />
      {items.map((it, k) => (
        <React.Fragment key={k}>
          <Perso x={580 + k * 170} echelle={0.6} gris a={w(it.i)} />
          <ObjetAir x={580 + k * 170} y={1000} l={70} h={70} a={w(it.i) + 0.15} nom={it.nom} epaisseur={3} remplissage={0.06} carre />
        </React.Fragment>
      ))}
      <Etiquette x={540} y={860} texte="300-600 € / MOIS" couleur="or" taille={46} a={w(47)} style={{letterSpacing: '0.06em'}} />
    </Plan>
  );
};

// « Sur un an, c'est trois mille six cents à sept mille deux cents euros, pour un espace que tu payais déjà. »
const S3: React.FC = () => {
  const t = useT();
  return (
    <Plan debut={K[2]} fin={K[3]}>
      <Etiquette x={540} y={860} texte="12 MOIS" couleur="bleu" taille={36} a={w(59)} />
      {Array.from({length: 12}).map((_, i) => {
        const on = prog(t, w(60) + i * 0.12, 0.25);
        return (
          <Flottant key={i} x={180 + (i % 6) * 144} y={960 + Math.floor(i / 6) * 120} largeur={70} hauteur={70}>
            <div style={{position: 'absolute', inset: 0, opacity: 0.4 * (1 - on)}}>
              <IconeNeon nom="piece" couleur="#AEB6C0" epaisseur={3} remplissage={0} intensite={0.2} />
            </div>
            <div style={{position: 'absolute', inset: 0, opacity: on}}>
              <IconeNeon nom="piece" couleur="or" epaisseur={3} />
            </div>
          </Flottant>
        );
      })}
      <Etiquette x={540} y={1230} texte="3 600 – 7 200 € / AN" couleur="or" taille={44} a={w(62)} style={{letterSpacing: '0.04em'}} />
      <ObjetSol x={540} l={220} h={180} a={w(74)} nom="maison" epaisseur={5} remplissage={0.06} />
      <ObjetAir x={680} y={1300} l={90} h={70} a={w(78)} nom="coche" couleur="vert" epaisseur={7} />
    </Plan>
  );
};

// « Le meilleur locataire, c'est celui qui est là en semaine et absent le week-end : le stagiaire, le consultant, l'infirmier en rotation. »
const S4: React.FC = () => {
  const t = useT();
  const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const icones: NomIcone[] = ['livre', 'ordinateur', 'hopital'];
  return (
    <Plan debut={K[3]} fin={K[4]}>
      {jours.map((j, i) => {
        const semaine = i < 5;
        const on = semaine ? prog(t, w(87) + i * 0.1, 0.3) : prog(t, w(90), 0.3);
        const c = semaine ? C.bleu : '#AEB6C0';
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: 115 + i * 125,
                top: 860,
                width: 100,
                height: 100,
                borderRadius: 14,
                border: `4px solid ${c}`,
                background: semaine ? `${C.bleu}33` : 'transparent',
                boxShadow: semaine ? `0 0 14px ${C.bleu}66` : 'none',
                opacity: on * (semaine ? 1 : 0.6),
              }}
            />
            <Etiquette x={165 + i * 125} y={930} texte={j} taille={36} a={semaine ? w(87) + i * 0.1 : w(90)} style={{color: c}} />
          </React.Fragment>
        );
      })}
      <Etiquette x={420} y={1040} texte="OCCUPÉ" couleur="bleu" taille={30} a={w(88)} />
      <Etiquette x={865} y={1040} texte="LIBRE" taille={30} a={w(92)} style={{color: '#AEB6C0'}} />
      {[0, 1, 2].map((k) => (
        <React.Fragment key={k}>
          <Perso x={250 + k * 290} echelle={0.48} gris a={[w(95), w(97), w(98)][k]} />
          <ObjetAir x={250 + k * 290} y={1110} l={70} h={66} a={[w(95), w(97), w(98)][k] + 0.15} nom={icones[k]} epaisseur={3} remplissage={0.06} carre />
        </React.Fragment>
      ))}
    </Plan>
  );
};

// « Un contrat clair, une caution, et des règles écrites avant l'arrivée, pas après le premier problème. »
const S5: React.FC = () => (
  <Plan debut={K[4]} fin={K[5]}>
    <ObjetAir x={190} y={1150} l={200} h={260} a={w(102)} nom="contrat" epaisseur={5} remplissage={0.06} />
    <CaseCochee x={420} y={960} texte="CONTRAT" a={w(102)} aCoche={w(103)} />
    <CaseCochee x={420} y={1120} texte="CAUTION" a={w(105)} aCoche={w(105) + 0.3} />
    <CaseCochee x={420} y={1280} texte="RÈGLES" a={w(108)} aCoche={w(111)} />
    <ObjetAir x={880} y={1430} l={80} h={74} a={w(115)} nom="alerte" couleur="rouge" epaisseur={4} remplissage={0.1} disparait={w(116) + 0.6} />
  </Plan>
);

// « Et cet argent-là, si tu le mets intégralement de côté, finance le business de cette chaîne qui t'intéresse le plus. »
const S6: React.FC = () => {
  const t = useT();
  const biz: NomIcone[] = ['machineALaver', 'congelateur', 'enceinte', 'distributeur'];
  return (
    <Plan debut={K[5]} fin={K[6]}>
      <ObjetSol x={230} l={260} h={220} a={w(118)} nom="tirelire" couleur="vert" epaisseur={5} remplissage={0.1} />
      {[0, 1, 2].map((i) => (
        <PieceQuiTombe key={i} x={220 + (i % 2) * 30} a={w(123) + i * 0.3} y0={900} yFin={SOL_Y - 190} taille={46} duree={0.5} />
      ))}
      <Fleche x1={380} y1={1250} x2={480} y2={1250} a={w(127)} d={0.4} couleur="vert" />
      {biz.map((b, i) => {
        const x = 590 + (i % 2) * 240;
        const y = 1060 + Math.floor(i / 2) * 260;
        const elu = i === 2 ? prog(t, w(134), 0.4) : 0;
        return (
          <Flottant key={i} x={x} y={y} largeur={140} hauteur={180}>
            <Apparait a={w(129) + i * 0.15}>
              <div style={{position: 'absolute', inset: 0, opacity: 1 - elu}}>
                <IconeNeon nom={b} epaisseur={4} remplissage={0.04} intensite={0.6} />
              </div>
              <div style={{position: 'absolute', inset: 0, opacity: elu}}>
                <IconeNeon nom={b} couleur="or" epaisseur={5} remplissage={0.12} />
              </div>
            </Apparait>
          </Flottant>
        );
      })}
    </Plan>
  );
};

// « Enregistre cette vidéo, et va regarder cette pièce avec d'autres yeux. »
const S7: React.FC = () => {
  const t = useT();
  const fin = w(140) - 0.2;
  const or = prog(t, w(144), 0.6);
  return (
    <Plan debut={K[6]} fin={FIN_SCENE}>
      <Flottant x={540} y={1150} largeur={180} hauteur={260} opacity={sortie(t, fin)}>
        <Apparait a={w(137)}>
          <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
        </Apparait>
      </Flottant>
      <Flottant x={540} y={1150} largeur={60} hauteur={70} opacity={sortie(t, fin)}>
        <Apparait a={w(137) + 0.1}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{filter: halo(C.bleu)}}>
            <path d="M25 12 L85 50 L25 88 Z" fill={C.bleu} fillOpacity={0.9} />
          </svg>
        </Apparait>
      </Flottant>
      <Flottant x={602} y={1040} largeur={56} hauteur={84} opacity={sortie(t, fin)}>
        <Apparait a={w(139)}>
          <IconeNeon nom="favori" couleur="or" epaisseur={5} remplissage={0.3} />
        </Apparait>
      </Flottant>
      <div style={{position: 'absolute', inset: 0, opacity: prog(t, w(141), 0.4)}}>
        <PlanAppart x={600} y={1080} a={w(141)} or={or} echelle={0.8} />
      </div>
      <Perso x={180} echelle={0.7} cles={[[0, 'debout'], [w(143), 'pointeDroite']]} a={w(141)} />
    </Plan>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(4), 'piece'],
  [w(13), 'pop-leger'],
  [w(27), 'pop-leger'],
  [w(47), 'piece'],
  [w(62), 'piece'],
  [w(78), 'pop-leger'],
  [w(103), 'clic-doux'],
  [w(105), 'clic-doux'],
  [w(111), 'clic-doux'],
  [w(123), 'piece'],
  [w(134), 'pop-leger'],
  [w(139), 'clic-doux'],
  [w(144), 'pop-leger'],
];

export const Finance13: React.FC = () => (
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
        </>
      }
      texte={<TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />}
      dessus={<FonduNoir coupes={K.slice(1)} finNoir={FIN_SCENE} />}
    />
    <BandeSon voix="voix/finance-13.mp3" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
  </>
);
