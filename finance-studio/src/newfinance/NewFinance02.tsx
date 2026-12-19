import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-02-mots.json';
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

// New Finance #2 — L'argent oublié à ton nom (Ciclade). Format 2,5D : une seule scène en profondeur,
// la caméra avance à travers les couches d'une idée à l'autre.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF02 = FIN_SCENE + 1.0;
const FIN_HOOK = w(17) - 0.1;

const HOOK: MorceauHook[][] = [
  [{t: 'IL Y A PEUT-ÊTRE'}],
  [{t: "DE L'ARGENT", c: 'or', k: 1.4}],
  [{t: 'À TON NOM.'}],
  [{t: 'ET TU NE LE SAIS PAS.'}],
];

const PHRASES: Phrase[] = [
  {debut: 17, couleurs: {livret: 'or'}},
  {debut: 25, couleurs: {banque: 'bleu'}},
  {debut: 34, couleurs: {assurancevie: 'or'}},
  {debut: 40, couleurs: {annees: 'gris'}},
  {debut: 50, couleurs: {toujours: 'rouge'}},
  {debut: 58, couleurs: {caisse: 'bleu', depots: 'bleu'}},
  {debut: 69, couleurs: {largent: 'or'}},
  {debut: 76, couleurs: {lettre: 'rouge'}},
  {debut: 88, couleurs: {gratuit: 'vert'}},
  {debut: 96, couleurs: {ciclade: 'bleu', '97': 'bleu', '99': 'bleu'}},
  {debut: 100, couleurs: {nom: 'bleu', naissance: 'bleu'}},
  {debut: 108, couleurs: {sommes: 'or'}},
  {debut: 120, couleurs: {heritier: 'bleu'}},
  {debut: 132, couleurs: {gratuite: 'vert'}},
  {debut: 138, couleurs: {payer: 'rouge'}},
  {debut: 151, couleurs: {arnaque: 'rouge'}},
  {debut: 154, couleurs: {cinq: 'or', minutes: 'or'}},
  {debut: 158, couleurs: {rien: 'gris'}},
  {debut: 164, couleurs: {largent: 'or', livret: 'or'}},
  {debut: 176, couleurs: {soir: 'or'}},
  {debut: 181, couleurs: {parents: 'or'}},
];

/* ---------- Trajet de la caméra (z = profondeur, x = glissement latéral) ---------- */
const XE = 1500; // allée de l'enveloppe et de la recherche
const XA = 3100; // panneau « arnaque »
const XT = 4700; // tirelire retrouvée
const CAMERA: CleCamera[] = [
  {t: 0, z: 0},
  {t: 3.5, z: 70},
  {t: 5.0, z: -760}, // recule : le livret, la banque, l'assurance-vie apparaissent
  {t: 15.3, z: -640, x: 60},
  {t: 19.2, z: 4150, x: 0}, // traverse les archives jusqu'au coffre
  {t: w(76) - 0.3, z: 4230, x: 0},
  {t: w(78), z: 4300, x: XE}, // glisse vers l'enveloppe
  {t: w(88) - 0.2, z: 4380, x: XE},
  {t: w(92), z: 6900, x: XE}, // avance jusqu'à la barre de recherche
  {t: w(132) - 0.4, z: 7050, x: XE},
  {t: w(136), z: 8950, x: XA}, // le panneau rouge
  {t: w(154) - 0.4, z: 9050, x: XA},
  {t: w(158), z: 10950, x: XT}, // la tirelire retrouvée
  {t: w(176) - 0.2, z: 11100, x: XT},
  {t: FIN_SCENE, z: 10650, x: XT}, // recule : toi et tes parents
];

/* ---------- Objets ---------- */

const Icone: React.FC<{nom: NomIcone; couleur?: string; remplissage?: number; epaisseur?: number; trace?: number; intensite?: number}> = (p) => (
  <IconeNeon epaisseur={4} remplissage={0.08} {...p} carre={false} />
);

/** Apparition douce (fondu + léger glissement) d'un contenu à l'instant a. */
const Entre: React.FC<{a: number; children: React.ReactNode; d?: number}> = ({a, children, d = 0.45}) => {
  const t = useT();
  const k = interpolate(t, [a, a + d], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{width: '100%', height: '100%', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>{children}</div>;
};

/** Vieille tirelire couverte de poussière ; `nettoyee` (0 → 1) fait tomber la poussière et allume l'or. */
const TirelirePoussiere: React.FC<{nettoyee?: number}> = ({nettoyee = 0}) => {
  const t = useT();
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - nettoyee}}>
        <IconeNeon nom="tirelire" couleur="#B9C0C8" epaisseur={4} remplissage={0.06} intensite={0.55} carre={false} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: nettoyee}}>
        <IconeNeon nom="tirelire" couleur="or" epaisseur={4} remplissage={0.14} carre={false} />
      </div>
      {/* couche de poussière : petits grains gris posés sur le dos */}
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {Array.from({length: 34}).map((_, i) => {
          const x = 18 + random(`pd${i}`) * 64;
          const y0 = 22 + random(`py${i}`) * 14;
          const chute = nettoyee * (60 + random(`pc${i}`) * 50);
          return <circle key={i} cx={x + Math.sin(i + t) * nettoyee * 3} cy={y0 + chute} r={0.7 + random(`pr${i}`) * 0.9} fill="#8C949E" opacity={(0.65 - 0.65 * nettoyee) * (0.5 + random(`po${i}`) * 0.5)} />;
        })}
      </svg>
    </div>
  );
};

/** Coffre bleu « CAISSE DES DÉPÔTS ». */
const Coffre: React.FC<{or: number}> = ({or}) => (
  <svg viewBox="0 0 200 180" width="100%" height="100%" style={{overflow: 'visible', filter: halo(C.bleu, 0.7)}}>
    <rect x={6} y={6} width={188} height={160} rx={14} fill={C.bleu} fillOpacity={0.07} stroke={C.bleu} strokeWidth={5} />
    <rect x={22} y={22} width={156} height={128} rx={8} fill="none" stroke={C.bleu} strokeWidth={3} strokeOpacity={0.6} />
    <circle cx={100} cy={86} r={30} fill={C.or} fillOpacity={0.12 * or} stroke={C.bleu} strokeWidth={4} />
    <path d="M100 60 V112 M74 86 H126 M82 68 L118 104 M118 68 L82 104" stroke={C.bleu} strokeWidth={3} strokeOpacity={0.7} />
    <circle cx={100} cy={86} r={8} fill={C.bleu} />
    <path d="M30 166 V176 M170 166 V176" stroke={C.bleu} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** Barre de recherche néon ; le texte s'écrit lettre par lettre. */
const BarreRecherche: React.FC<{texte: string; n: number; focus: number}> = ({texte, n, focus}) => {
  const t = useT();
  const curseur = Math.floor(t * 2) % 2 === 0;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 60,
        border: `4px solid ${focus > 0.5 ? C.bleu : C.blanc}`,
        background: 'rgba(8,12,20,0.85)',
        boxShadow: `0 0 22px ${focus > 0.5 ? C.bleu : C.blanc}66`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 36px',
        gap: 26,
      }}
    >
      <svg viewBox="0 0 40 40" width={56} height={56} style={{flex: 'none', filter: halo(C.bleu, 0.6)}}>
        <circle cx={17} cy={17} r={11} fill="none" stroke={C.bleu} strokeWidth={4} />
        <path d="M25 25 L36 36" stroke={C.bleu} strokeWidth={4} strokeLinecap="round" />
      </svg>
      <TexteNeon couleur={n > 0 ? 'bleu' : 'gris'} taille={58} style={{letterSpacing: '0.1em'}}>
        {n > 0 ? texte.slice(0, n) : ''}
        <span style={{opacity: curseur && n < texte.length ? 1 : 0}}>_</span>
      </TexteNeon>
    </div>
  );
};

/** Champ de formulaire (NOM, DATE…) qui se remplit. */
const Champ: React.FC<{label: string; a: number}> = ({label, a}) => {
  const t = useT();
  const k = prog(t, a, 0.6);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, height: 80}}>
      <TexteNeon couleur="gris" taille={30} style={{width: 150}}>
        {label}
      </TexteNeon>
      <div style={{flex: 1, height: 62, borderRadius: 14, border: `3px solid ${k > 0 ? C.bleu : C.gris}`, display: 'flex', alignItems: 'center', paddingLeft: 18, boxShadow: k > 0 ? `0 0 12px ${C.bleu}55` : undefined}}>
        <TexteNeon taille={30} couleur="blanc" style={{letterSpacing: '0.3em'}}>
          {'••••••••'.slice(0, Math.round(k * 8))}
        </TexteNeon>
      </div>
    </div>
  );
};

/** Panneau rouge « PAYANT = ARNAQUE ». */
const Panneau: React.FC = () => (
  <div style={{position: 'relative', width: '100%', height: '100%'}}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: '62%',
        border: `5px solid ${C.rouge}`,
        borderRadius: 18,
        background: `${C.rouge}12`,
        boxShadow: `0 0 26px ${C.rouge}77`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <TexteNeon couleur="rouge" taille={54}>
        PAYANT
      </TexteNeon>
      <TexteNeon couleur="rouge" taille={54}>
        = ARNAQUE
      </TexteNeon>
    </div>
    <div style={{position: 'absolute', left: '50%', top: '62%', bottom: 0, width: 8, marginLeft: -4, background: C.rouge, opacity: 0.7, boxShadow: `0 0 12px ${C.rouge}`}} />
  </div>
);

/** Petite pièce d'or qui jaillit de la tirelire. */
const PieceJaillit: React.FC<{a: number; i: number; x: number; z: number}> = ({a, i, x, z}) => {
  const t = useT();
  if (t < a) return null;
  const k = Math.min(1, (t - a) / 1.1);
  const ang = -Math.PI / 2 + (random(`pj${i}`) - 0.5) * 1.6;
  const v = 420 + random(`pv${i}`) * 220;
  const dx = Math.cos(ang) * v * k;
  const dy = Math.sin(ang) * v * k + 520 * k * k;
  const y = Math.min(0, -260 + dy);
  return (
    <Couche x={x + dx} y={y} z={z - 40 - i * 6} largeur={56} hauteur={56} reflet={0}>
      <IconeNeon nom="piece" couleur="or" epaisseur={3} remplissage={0.2} />
    </Couche>
  );
};

/* ---------- Composition ---------- */

const Monde: React.FC = () => {
  const t = useT();
  // la tirelire tombe au premier plan dès la première image et se pose
  const chute = interpolate(t, [0, 0.9], [-200, 0], {...clamp, easing: Easing.out(Easing.quad)});
  // …et arrive vers la caméra (de loin au premier plan)
  const zTirelire = interpolate(t, [0, 1.1], [820, 500], {...clamp, easing: Easing.out(Easing.cubic)});
  const rebond = interpolate(t, [0.9, 1.15, 1.4], [0, -26, 0], clamp);
  const typed = Math.round(interpolate(t, [w(96) - 0.1, w(99) + 0.3], [0, 10], clamp));
  const formulaire = prog(t, w(100) - 0.3, 0.5);
  const nettoyee = prog(t, w(167), 1.2);
  const sortieA = 1 - prog(t, w(154) - 0.6, 0.5);
  const archives: Array<{x: number; y: number; z: number; nom: NomIcone}> = [];
  for (let k = 0; k < 6; k++) {
    archives.push({x: -520, y: 0, z: 1500 + k * 420, nom: k % 2 ? 'contrat' : 'carton'});
    archives.push({x: 520, y: 0, z: 1700 + k * 420, nom: k % 2 ? 'carton' : 'contrat'});
    archives.push({x: -520, y: -340, z: 1500 + k * 420, nom: 'contrat'});
    archives.push({x: 520, y: -340, z: 1700 + k * 420, nom: 'carton'});
  }
  return (
    <>
      {/* 1. La vieille tirelire, en gros plan */}
      <Couche x={0} y={chute + rebond} z={zTirelire} largeur={500} hauteur={440} reflet={chute > -10 ? 0.25 : 0}>
        <TirelirePoussiere />
      </Couche>
      <Particules n={26} z0={380} z1={1100} x0={-500} x1={500} graine="hook" opacite={0.55} />

      {/* 2. Les comptes oubliés (révélés quand la caméra recule) */}
      <Couche x={-470} z={620} largeur={190} hauteur={160}>
        <Entre a={w(18)}>
          <Icone nom="livre" couleur="or" />
        </Entre>
      </Couche>
      <Couche x={-470} y={-210} z={620} largeur={260} hauteur={60} reflet={0}>
        <Entre a={w(23)}>
          <TexteNeon couleur="gris" taille={34} style={{textAlign: 'center'}}>
            1998
          </TexteNeon>
        </Entre>
      </Couche>
      <Couche x={470} z={760} largeur={200} hauteur={190}>
        <Entre a={w(29)}>
          <Icone nom="banque" couleur="bleu" />
        </Entre>
      </Couche>
      <Couche x={470} y={-230} z={760} largeur={90} hauteur={90} reflet={0} opacity={t > w(33) ? 1 : 0}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(33), 0.4)} />
      </Couche>
      <Couche x={-60} z={1150} largeur={170} hauteur={200}>
        <Entre a={w(35)}>
          <Icone nom="contrat" />
        </Entre>
      </Couche>
      <Couche x={130} z={1150} largeur={110} hauteur={150}>
        <Entre a={w(38)}>
          <Icone nom="personne" couleur={C.gris} intensite={0.6} />
        </Entre>
      </Couche>
      {/* les années passent : horloge qui tourne vite au-dessus */}
      <Couche x={0} y={-560} z={900} largeur={150} hauteur={150} reflet={0}>
        <Entre a={w(46)}>
          <IconeNeon nom="horloge" epaisseur={4} remplissage={0.05} aiguille={(t - w(46)) * 720} />
        </Entre>
      </Couche>
      <Particules n={40} z0={300} z1={1300} x0={-700} x1={700} graine="annees" opacite={interpolate(t, [w(46), w(49)], [0.15, 0.6], clamp)} />

      {/* 3. Les archives (tiroirs, dossiers) que la caméra traverse */}
      {archives.map((a, i) => (
        <Couche key={i} x={a.x} y={a.y} z={a.z} largeur={220} hauteur={200} reflet={a.y === 0 ? 0.2 : 0} opacity={prog(t, w(58) - 0.6, 0.6)}>
          <IconeNeon nom={a.nom} epaisseur={4} remplissage={0.04} intensite={0.5} carre={false} />
        </Couche>
      ))}

      {/* 4. Le coffre de la Caisse des dépôts */}
      <Couche x={0} z={5000} largeur={420} hauteur={380}>
        <Coffre or={prog(t, w(71), 0.8)} />
      </Couche>
      <Couche x={0} y={-430} z={5000} largeur={760} hauteur={60} reflet={0}>
        <Entre a={w(62)}>
          <TexteNeon couleur="bleu" taille={44} style={{textAlign: 'center'}}>
            CAISSE DES DÉPÔTS
          </TexteNeon>
        </Entre>
      </Couche>
      {[0, 1, 2, 3, 4].map((i) => (
        <Couche key={i} x={-120 + i * 60} y={-60 - (i % 2) * 40} z={4980} largeur={44} hauteur={44} reflet={0} opacity={prog(t, w(71) + i * 0.12, 0.4)}>
          <IconeNeon nom="piece" couleur="or" epaisseur={3} remplissage={0.2} />
        </Couche>
      ))}
      <Couche x={300} y={-260} z={4950} largeur={110} hauteur={110} reflet={0}>
        <Entre a={w(73)}>
          <IconeNeon nom="horloge" couleur="gris" epaisseur={4} intensite={0.6} aiguille={(t - w(73)) * 300} />
        </Entre>
      </Couche>

      {/* 5. La lettre qui n'arrive jamais */}
      <Couche x={XE} z={5150} largeur={300} hauteur={210}>
        <Entre a={w(77)}>
          <Icone nom="enveloppe" />
        </Entre>
      </Couche>
      <Couche x={XE} y={-40} z={5140} largeur={240} hauteur={240} reflet={0} opacity={t > w(84) ? 1 : 0}>
        <IconeNeon nom="croix" couleur="rouge" epaisseur={6} trace={prog(t, w(84), 0.5)} />
      </Couche>

      {/* 6. La recherche CICLADE.FR, puis le formulaire */}
      <Couche x={XE} y={-430} z={7900} largeur={860} hauteur={130} reflet={0}>
        <Entre a={w(90)}>
          <BarreRecherche texte="CICLADE.FR" n={typed} focus={prog(t, w(96) - 0.2, 0.3)} />
        </Entre>
      </Couche>
      <Couche x={XE + 300} y={-600} z={7900} largeur={240} hauteur={60} reflet={0}>
        <Entre a={w(94)}>
          <div style={{border: `3px solid ${C.vert}`, borderRadius: 30, padding: '6px 20px', textAlign: 'center', boxShadow: `0 0 14px ${C.vert}55`}}>
            <TexteNeon couleur="vert" taille={32}>
              GRATUIT
            </TexteNeon>
          </div>
        </Entre>
      </Couche>
      <Couche x={XE} y={-110} z={7900} largeur={760} hauteur={260} reflet={0} opacity={formulaire}>
        <div style={{padding: '10px 30px', borderRadius: 20, border: `3px solid ${C.blanc}55`, background: 'rgba(8,12,20,0.8)'}}>
          <Champ label="NOM" a={w(102)} />
          <Champ label="NÉ(E) LE" a={w(105)} />
          <div style={{height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(t, w(116), 0.4)}}>
            <TexteNeon couleur="or" taille={32}>
              SOMMES À TON NOM ?
            </TexteNeon>
          </div>
        </div>
      </Couche>
      <Couche x={XE - 560} z={8100} largeur={260} hauteur={300}>
        <Entre a={w(120)}>
          <Bonhomme cles={[[0, 'debout'], [w(123), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      <Couche x={XE + 560} z={8100} largeur={160} hauteur={220}>
        <Entre a={w(125)}>
          <Icone nom="personne" couleur={C.gris} intensite={0.5} />
        </Entre>
      </Couche>

      {/* 7. Le panneau : payant = arnaque */}
      <Couche x={XA + 260} z={9900} largeur={460} hauteur={420} opacity={sortieA}>
        <Entre a={w(146)}>
          <Panneau />
        </Entre>
      </Couche>
      <Couche x={XA - 300} z={9950} largeur={300} hauteur={190} opacity={sortieA}>
        <Entre a={w(144)}>
          <Icone nom="carteBancaire" couleur="rouge" remplissage={0.06} />
        </Entre>
      </Couche>
      <Couche x={XA - 200} y={-470} z={9940} largeur={520} hauteur={100} reflet={0} opacity={sortieA}>
        <Entre a={w(132)}>
          <div style={{border: `4px solid ${C.vert}`, borderRadius: 50, padding: '14px 0', textAlign: 'center', boxShadow: `0 0 18px ${C.vert}66`}}>
            <TexteNeon couleur="vert" taille={44}>
              RECHERCHE GRATUITE
            </TexteNeon>
          </div>
        </Entre>
      </Couche>

      {/* 8. 5 minutes ; au pire rien ; au mieux la tirelire oubliée */}
      <Couche x={XT - 330} y={-520} z={11800} largeur={170} hauteur={170} reflet={0}>
        <Entre a={w(155)}>
          <IconeNeon nom="horloge" couleur="or" epaisseur={4} remplissage={0.06} aiguille={prog(t, w(155), 1.2) * 30} />
        </Entre>
      </Couche>
      <Couche x={XT - 330} y={-380} z={11800} largeur={260} hauteur={60} reflet={0}>
        <Entre a={w(156)}>
          <TexteNeon couleur="or" taille={40} style={{textAlign: 'center'}}>
            5 MIN
          </TexteNeon>
        </Entre>
      </Couche>
      <Couche x={XT + 430} y={-420} z={11800} largeur={220} hauteur={70} reflet={0} opacity={1 - prog(t, w(164), 0.4)}>
        <Entre a={w(159)}>
          <TexteNeon couleur="gris" taille={40} style={{textAlign: 'center'}}>
            0 RÉSULTAT
          </TexteNeon>
        </Entre>
      </Couche>
      <Couche x={XT} z={11900} largeur={460} hauteur={400} opacity={prog(t, w(152), 0.8)}>
        <TirelirePoussiere nettoyee={nettoyee} />
      </Couche>
      {Array.from({length: 12}).map((_, i) => (
        <PieceJaillit key={i} a={w(168) + 0.3 + i * 0.07} i={i} x={XT} z={11900} />
      ))}
      <Couche x={XT + 430} y={-430} z={11800} largeur={240} hauteur={90} reflet={0}>
        <Entre a={w(170)}>
          <TexteNeon couleur="vert" taille={56} style={{textAlign: 'center'}}>
            + €
          </TexteNeon>
        </Entre>
      </Couche>

      {/* 9. Toi et tes parents */}
      <Couche x={XT - 640} z={12000} largeur={240} hauteur={280}>
        <Entre a={w(176)}>
          <Bonhomme cles={[[0, 'debout'], [w(178), 'pointeDroite']]} couleur={C.blanc} />
        </Entre>
      </Couche>
      {[0, 1].map((i) => (
        <Couche key={i} x={XT + 560 + i * 170} z={12000} largeur={150} hauteur={210}>
          <Entre a={w(184) + i * 0.2}>
            <Icone nom="personne" couleur={C.gris} intensite={0.5} />
          </Entre>
        </Couche>
      ))}
    </>
  );
};

export const NewFinance02: React.FC = () => {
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
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={64} interligne={1.12} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-02.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [0.85, 'pop-leger'],
  [w(33), 'clic-doux'],
  [w(71), 'piece'],
  [w(84), 'clic-doux'],
  [w(96), 'clic-doux'],
  [w(146), 'clic-doux'],
  [w(168) + 0.3, 'piece'],
];
