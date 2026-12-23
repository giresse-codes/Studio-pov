import '@fontsource/jetbrains-mono/800.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate} from 'remotion';
import MOTS_JSON from '../donnees/newfinance-03-mots.json';
import {IconeNeon, NomIcone} from '../composants/IconeNeon';
import {Flottant, Vignette} from '../composants/Scene';
import {TexteMotAMot, Mot, Phrase} from '../composants/TexteMotAMot';
import {FonduNoir} from '../composants/FonduNoir';
import {Apparait, entree, Etiquette, prog, useT} from '../composants/anim';
import {BandeSon} from '../composants/Sons';
import {C, SOL_Y} from '../style';
import {Cadrage, Carte, EcranPlein, FondFaceCam, HookGrand, MentionChiffres, MorceauHook, Presentateur, TexteNeon} from './FaceCam';
import {Calendrier, Evenement} from './Calendrier';

// New Finance #3 — Le compte dans le rouge vers le 18. Format FACE CAMÉRA.
const MOTS = MOTS_JSON as Mot[];
const w = (i: number) => MOTS[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FIN_VOIX = MOTS[MOTS.length - 1].e;
const FIN_SCENE = +(FIN_VOIX + 0.4).toFixed(2);
export const DUREE_NF03 = FIN_SCENE + 1.0;
const FIN_HOOK = w(20) - 0.08;

// Hook en grand : « DANS LE ROUGE / VERS LE 18 ? / TON PROBLÈME, / C'EST TON CALENDRIER. » (18 en or, 1,4×).
const HOOK: MorceauHook[][] = [
  [{t: 'DANS LE'}, {t: 'ROUGE', c: 'rouge'}],
  [{t: 'VERS LE'}, {t: '18', c: 'or', k: 1.4}, {t: '?'}],
  [{t: 'TON PROBLÈME,'}],
  [{t: "C'EST TON"}, {t: 'CALENDRIER.', c: 'bleu'}],
];

const PHRASES: Phrase[] = [
  {debut: 20, couleurs: {'23': 'rouge', '26': 'rouge'}},
  {debut: 29, couleurs: {'35': 'rouge'}},
  {debut: 36, couleurs: {'38': 'or', '42': 'rouge', '43': 'rouge', '44': 'rouge'}},
  {debut: 45},
  {debut: 51, couleurs: {'52': 'vert', '55': 'vert', '58': 'vert'}},
  {debut: 59},
  {debut: 65, couleurs: {'71': 'rouge'}},
  {debut: 73, couleurs: {'75': 'or', '79': 'or', '82': 'or', '86': 'or'}},
  {debut: 87, couleurs: {'89': 'vert'}},
  {debut: 94, couleurs: {'96': 'rouge', '98': 'rouge'}},
  {debut: 103, couleurs: {'106': 'vert', '112': 'vert'}},
  {debut: 113, couleurs: {'121': 'bleu'}},
  {debut: 123},
  {debut: 127, couleurs: {'132': 'bleu', '133': 'bleu', '138': 'bleu'}},
  {debut: 139, couleurs: {'142': 'vert', '151': 'or'}},
  {debut: 152, couleurs: {'158': 'vert'}},
  {debut: 164, couleurs: {'166': 'vert'}},
  {debut: 167, couleurs: {'168': 'or'}},
  {debut: 176, couleurs: {'177': 'vert', '187': 'vert'}},
  {debut: 188, couleurs: {'189': 'rouge', '194': 'rouge'}},
  {debut: 197, couleurs: {'205': 'rouge'}},
];

/* ---------- Cadrage du présentateur (un changement au moins toutes les 4 s) ---------- */
const PUNCH = 1.12;
const LARGE = 0.9;
const DECALE = -190; // carte à droite
const DECALE_G = 190; // carte à gauche
const CADRAGE: Cadrage[] = [
  {t: -1, s: 1},
  {t: 0, s: PUNCH}, // punch-in dès la première image
  {t: 2.9, s: 1},
  {t: w(17) - 0.2, s: 1, x: DECALE}, // carte calendrier
  {t: w(20) - 0.2, s: LARGE}, // écran 1 sur 4
  {t: w(29) - 0.2, s: 1, x: DECALE}, // carte « le 18 »
  {t: w(36) - 0.2, s: 1.05, x: DECALE}, // carte 25-34 ans
  {t: w(45) - 0.1, s: PUNCH}, // « Regarde ce qui se passe »
  {t: w(51) - 0.2, s: 1}, // écran calendrier
  {t: w(65) - 0.2, s: 1, x: DECALE}, // carte prélèvements éparpillés
  {t: w(76), s: 1.06, x: DECALE},
  {t: w(87) - 0.2, s: LARGE}, // écran courbe du solde
  {t: w(103) - 0.2, s: 1}, // écran regroupement
  {t: w(113) - 0.2, s: 1, x: DECALE}, // carte fournisseurs
  {t: w(122), s: 1.06, x: DECALE},
  {t: w(127) - 0.2, s: 1, x: DECALE_G}, // carte espace client (à gauche)
  {t: w(139) - 0.2, s: 1, x: DECALE}, // carte calendrier vert
  {t: w(152) - 0.2, s: LARGE}, // écran solde vert
  {t: w(167) - 0.2, s: 1, x: DECALE}, // checklist
  {t: w(178), s: 1.06, x: DECALE},
  {t: w(188) - 0.2, s: 1.04, x: DECALE_G}, // carte agios (à gauche)
  {t: w(197) - 0.2, s: 1, x: DECALE}, // carte téléphone
];

/* ---------- Calendrier : prélèvements ---------- */
const PAIE = 1;
const LENDEMAIN = 2;
const PRELEVEMENTS: Array<{jour: number; icone: NomIcone; mot: number}> = [
  {jour: 10, icone: 'ampoule', mot: 73},
  {jour: 15, icone: 'telephone', mot: 77},
  {jour: 20, icone: 'maison', mot: 80},
  {jour: 25, icone: 'voiture', mot: 84},
];

/** Prélèvements posés à leur date ; `regroupe` = instant où ils glissent sur le lendemain de la paie. */
const evenementsPrelevements = (a: number | 'deja', regroupe?: number): Evenement[] => [
  {jour: PAIE, icone: 'billet', couleur: 'vert', a: -10},
  {jour: LENDEMAIN, icone: 'immeuble', a: -10},
  ...PRELEVEMENTS.map((p, i) => ({
    jour: p.jour,
    icone: p.icone,
    a: a === 'deja' ? -10 : w(p.mot) + a,
    glisse: regroupe !== undefined ? ([regroupe + i * 0.15, regroupe + i * 0.15 + 0.8, LENDEMAIN, i + 1] as [number, number, number, number]) : undefined,
  })),
];

/* ---------- Courbe du solde ---------- */
type Point = [number, number];
const echantillonner = (f: (j: number) => number): Point[] => {
  const pts: Point[] = [];
  for (let j = 1; j <= 30.001; j += 0.1) pts.push([j, f(j)]);
  return pts;
};
// Sans regroupement : loyer le 2, dépenses libres les deux premières semaines, puis prélèvements le 10, 15, 20, 25.
const soldeEparpille = (j: number) => {
  let v = 100;
  if (j >= 2) v -= 30;
  v -= 4 * Math.min(Math.max(j - 2, 0), 12) + 2 * Math.max(j - 14, 0);
  if (j >= 10) v -= 8;
  if (j >= 15) v -= 6;
  if (j >= 20) v -= 7;
  if (j >= 25) v -= 10;
  return v;
};
// Regroupé : tout part le 2, ensuite il reste ce qu'on peut vraiment dépenser.
const soldeRegroupe = (j: number) => {
  let v = 100;
  if (j >= 2) v -= 61;
  v -= 1.2 * Math.max(j - 2, 0);
  return v;
};

const CourbeSolde: React.FC<{a: number; d: number; f: (j: number) => number; marque?: {jour: number; texte: string; couleur: string; a: number}}> = ({a, d, f, marque}) => {
  const t = useT();
  const L = 860;
  const Hc = 520;
  const x = (j: number) => ((j - 1) / 29) * L;
  const y = (v: number) => Hc - ((v + 50) / 150) * Hc;
  const pts = echantillonner(f);
  const k = interpolate(t, [a, a + d], [0, 1], clamp);
  const nb = Math.max(2, Math.round(pts.length * k));
  const vus = pts.slice(0, nb);
  // segments colorés : vert au-dessus de zéro, rouge en dessous
  const segs: {c: string; p: Point[]}[] = [];
  for (const p of vus) {
    const c = p[1] >= 0 ? C.vert : C.rouge;
    const dernier = segs[segs.length - 1];
    if (!dernier || dernier.c !== c) segs.push({c, p: dernier ? [dernier.p[dernier.p.length - 1], p] : [p]});
    else dernier.p.push(p);
  }
  const chemin = (p: Point[]) => p.map(([j, v], i) => `${i ? 'L' : 'M'}${x(j).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const opM = marque ? interpolate(t, [marque.a, marque.a + 0.35], [0, 1], clamp) : 0;
  return (
    <div style={{position: 'absolute', left: (1080 - L) / 2, top: 760, width: L, height: Hc + 80}}>
      <svg width={L} height={Hc} style={{overflow: 'visible'}}>
        <line x1={0} x2={L} y1={y(0)} y2={y(0)} stroke={C.gris} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="10 10" />
        {[1, 10, 15, 20, 25, 30].map((j) => (
          <line key={j} x1={x(j)} x2={x(j)} y1={y(0) - 8} y2={y(0) + 8} stroke={C.gris} strokeOpacity={0.5} strokeWidth={2} />
        ))}
        {segs.map((s, i) => (
          <path key={i} d={chemin(s.p)} fill="none" stroke={s.c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 8px ${s.c}aa)`}} />
        ))}
        {marque && (
          <g opacity={opM}>
            <circle cx={x(marque.jour)} cy={y(f(marque.jour))} r={14} fill="none" stroke={marque.couleur} strokeWidth={4} style={{filter: `drop-shadow(0 0 8px ${marque.couleur})`}} />
          </g>
        )}
      </svg>
      {[1, 10, 15, 20, 25, 30].map((j) => (
        <div key={j} style={{position: 'absolute', left: x(j) - 40, width: 80, top: y(0) + 16, textAlign: 'center', fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 24, color: C.attenue}}>
          {j}
        </div>
      ))}
      <div style={{position: 'absolute', left: -10, top: y(0) - 44, fontFamily: '"JetBrains Mono", monospace', fontWeight: 800, fontSize: 22, color: C.attenue, letterSpacing: '0.12em'}}>
        0 €
      </div>
      {marque && (
        <div style={{position: 'absolute', left: x(marque.jour) - 120, width: 240, top: y(f(marque.jour)) - 80, textAlign: 'center', opacity: opM}}>
          <TexteNeon couleur={marque.couleur} taille={40}>
            {marque.texte}
          </TexteNeon>
        </div>
      )}
    </div>
  );
};

/* ---------- Petits éléments ---------- */

const Silhouettes: React.FC<{n: number; rouges: number[]; a: number; aRouge: number; largeur: number; taille: number}> = ({n, rouges, a, aRouge, largeur, taille}) => {
  const t = useT();
  return (
    <div style={{display: 'flex', justifyContent: 'center', gap: largeur, alignItems: 'flex-end'}}>
      {Array.from({length: n}).map((_, i) => {
        const r = rouges.includes(i) ? prog(t, aRouge, 0.35) : 0;
        const e = entree(t, a + i * 0.08, 0.4, 12);
        return (
          <div key={i} style={{position: 'relative', width: taille * 0.5, height: taille, opacity: e.opacity, transform: e.transform}}>
            <div style={{position: 'absolute', inset: 0, opacity: 1 - r}}>
              <IconeNeon nom="personne" couleur={C.gris} epaisseur={4} remplissage={0.04} intensite={0.5} carre={false} />
            </div>
            <div style={{position: 'absolute', inset: 0, opacity: r}}>
              <IconeNeon nom="personne" couleur="rouge" epaisseur={4} remplissage={0.12} carre={false} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Ligne: React.FC<{a: number; icone: NomIcone; couleur?: string; children: React.ReactNode}> = ({a, icone, couleur = 'blanc', children}) => {
  const t = useT();
  const e = entree(t, a, 0.4, 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: e.opacity, transform: e.transform, height: 80}}>
      <div style={{width: 60, height: 60, flex: 'none'}}>
        <IconeNeon nom={icone} couleur={couleur} epaisseur={4} remplissage={0.1} />
      </div>
      <TexteNeon couleur={couleur} taille={28}>
        {children}
      </TexteNeon>
    </div>
  );
};

const Coche: React.FC<{a: number; children: React.ReactNode}> = ({a, children}) => {
  const t = useT();
  const k = prog(t, a, 0.4);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 92, opacity: 0.35 + 0.65 * k}}>
      <div style={{width: 54, height: 54, flex: 'none', border: `3px solid ${k > 0.5 ? C.vert : C.gris}`, borderRadius: 12, padding: 6, boxShadow: k > 0.5 ? `0 0 12px ${C.vert}66` : undefined}}>
        <IconeNeon nom="coche" couleur="vert" epaisseur={7} trace={k} />
      </div>
      <TexteNeon couleur={k > 0.5 ? 'blanc' : 'gris'} taille={26}>
        {children}
      </TexteNeon>
    </div>
  );
};

/** Calendrier dans une carte (390 px de large). */
const CarteCalendrier: React.FC<{children: React.ReactNode; haut?: number}> = ({children, haut = 40}) => (
  <div style={{position: 'absolute', left: 17, top: haut}}>{children}</div>
);

/* ---------- Écrans entiers ---------- */

// « Un Français sur quatre est à découvert chaque mois. »
const EcranUnSurQuatre: React.FC = () => (
  <EcranPlein debut={w(20) - 0.2} fin={w(29) - 0.1}>
    <Flottant x={540} y={SOL_Y - 150} largeur={760} hauteur={300}>
      <Silhouettes n={4} rouges={[1]} a={w(20)} aRouge={w(26)} largeur={70} taille={300} />
    </Flottant>
    <Etiquette x={540} y={880} texte="1 SUR 4" couleur="rouge" taille={84} a={w(23)} />
  </EcranPlein>
);

// « Ton salaire arrive le 1er, ou le 28. Le loyer part tout de suite. »
const EcranCalendrierPaie: React.FC = () => (
  <EcranPlein debut={w(51) - 0.2} fin={w(65) - 0.1}>
    <div style={{position: 'absolute', left: 90, top: 600}}>
      <Calendrier
        largeur={900}
        titre="CE MOIS-CI"
        jours={[
          {jour: PAIE, couleur: 'vert', a: w(55)},
          {jour: 28, couleur: 'vert', a: w(58)},
        ]}
        evenements={[
          {jour: PAIE, icone: 'billet', couleur: 'vert', a: w(53)},
          {jour: LENDEMAIN, icone: 'immeuble', a: w(60)},
        ]}
      />
    </div>
  </EcranPlein>
);

// « Tu dépenses librement les deux premières semaines… et les prélèvements te tombent dessus à la fin. »
const EcranSoldeRouge: React.FC = () => (
  <EcranPlein debut={w(87) - 0.2} fin={w(103) - 0.1}>
    <CourbeSolde a={w(87)} d={w(102) - w(87)} f={soldeEparpille} marque={{jour: 17.6, texte: 'LE 18', couleur: C.rouge, a: w(97)}} />
  </EcranPlein>
);

// « La solution : regrouper tes prélèvements juste après ta paie. »
const EcranRegroupement: React.FC = () => {
  const t = useT();
  const kCoche = prog(t, w(111), 0.45);
  return (
    <EcranPlein debut={w(103) - 0.2} fin={w(113) - 0.1}>
      <div style={{position: 'absolute', left: 90, top: 820}}>
        <Calendrier
          largeur={900}
          pas={0.5}
          jours={[
            {jour: PAIE, couleur: 'vert', a: -10},
            {jour: LENDEMAIN, couleur: 'vert', a: w(111)},
          ]}
          evenements={evenementsPrelevements('deja', w(106))}
        />
      </div>
      <div style={{position: 'absolute', left: 372, top: 690, width: 90, height: 90, opacity: kCoche}}>
        <IconeNeon nom="coche" couleur="vert" epaisseur={8} trace={kCoche} />
      </div>
    </EcranPlein>
  );
};

// « …ce que tu peux dépenser jusqu'à la fin du mois. Plus de surprise. »
const EcranSoldeVert: React.FC = () => (
  <EcranPlein debut={w(152) - 0.2} fin={w(167) - 0.1}>
    <CourbeSolde a={w(152)} d={w(163) - w(152)} f={soldeRegroupe} marque={{jour: 30, texte: 'LE 30', couleur: C.vert, a: w(161)}} />
  </EcranPlein>
);

/* ---------- Composition ---------- */

export const NewFinance03: React.FC = () => {
  const [h] = useState(() => delayRender('police'));
  useEffect(() => {
    document.fonts.load('800 35px "JetBrains Mono"').then(() => continueRender(h));
  }, [h]);
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#05070B', overflow: 'hidden'}}>
      <FondFaceCam />
      <Presentateur cles={CADRAGE} />

      {/* « C'est ton calendrier. » : le 18 devient rouge */}
      <Carte debut={w(17) - 0.1} fin={w(20) - 0.1} couleur="bleu" hauteur={440} largeur={500}>
        <CarteCalendrier>
          <Calendrier largeur={460} titre="CE MOIS-CI" jours={[{jour: 18, couleur: 'rouge', a: w(19)}]} />
        </CarteCalendrier>
      </Carte>

      {/* « Et en moyenne, ça commence le 18. » */}
      <Carte debut={w(29) - 0.1} fin={w(36) - 0.15} couleur="rouge" hauteur={440} largeur={500}>
        <CarteCalendrier>
          <Calendrier largeur={460} titre="EN MOYENNE" jours={[{jour: 18, couleur: 'rouge', a: w(35)}]} />
        </CarteCalendrier>
      </Carte>

      {/* « Chez les 25-34 ans, c'est presque un sur deux. » */}
      <Carte debut={w(36) - 0.1} fin={w(45) - 0.2} couleur="rouge" hauteur={420}>
        <div style={{padding: '34px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <TexteNeon couleur="or" taille={40}>
            25-34 ANS
          </TexteNeon>
          <Silhouettes n={2} rouges={[1]} a={w(37)} aRouge={w(42)} largeur={60} taille={170} />
          <TexteNeon couleur="rouge" taille={44} style={{opacity: prog(t, w(42), 0.35)}}>
            1 SUR 2
          </TexteNeon>
        </div>
      </Carte>

      {/* « Tout le reste est éparpillé : l'électricité le 10, le téléphone le 15… » */}
      <Carte debut={w(65) - 0.1} fin={w(87) - 0.15} hauteur={440} largeur={500}>
        <CarteCalendrier>
          <Calendrier
            largeur={460}
            titre="ÉPARPILLÉ"
            jours={PRELEVEMENTS.map((p) => ({jour: p.jour, couleur: 'or', a: w(p.mot) + 0.6}))}
            evenements={evenementsPrelevements(0)}
          />
        </CarteCalendrier>
      </Carte>

      {/* « Électricité, téléphone, assurance, box. » */}
      <Carte debut={w(113) - 0.1} fin={w(127) - 0.15} couleur="bleu" hauteur={430}>
        <div style={{padding: '26px 30px'}}>
          <TexteNeon couleur="bleu" taille={24} style={{marginBottom: 8}}>
            TU CHOISIS LA DATE
          </TexteNeon>
          <Ligne a={w(123)} icone="ampoule">
            Électricité
          </Ligne>
          <Ligne a={w(124)} icone="telephone">
            Téléphone
          </Ligne>
          <Ligne a={w(125)} icone="maison">
            Assurance
          </Ligne>
          <Ligne a={w(126)} icone="reseau">
            Box
          </Ligne>
        </div>
      </Carte>

      {/* « Ça se change dans ton espace client, ou avec un simple appel. » (à gauche) */}
      <Carte debut={w(127) - 0.1} fin={w(139) - 0.15} cote="gauche" couleur="bleu" hauteur={420}>
        <div style={{padding: '30px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
          <Apparait a={w(131)}>
            <div style={{width: 120, height: 100, margin: '0 auto'}}>
              <IconeNeon nom="ordinateur" couleur="bleu" epaisseur={5} remplissage={0.08} />
            </div>
            <TexteNeon couleur="bleu" taille={26} style={{textAlign: 'center', marginTop: 8}}>
              ESPACE CLIENT
            </TexteNeon>
          </Apparait>
          <Apparait a={w(134)}>
            <TexteNeon couleur="gris" taille={24}>
              OU
            </TexteNeon>
          </Apparait>
          <Apparait a={w(137)}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 60, height: 80}}>
                <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
              </div>
              <TexteNeon taille={26}>1 APPEL</TexteNeon>
            </div>
          </Apparait>
        </div>
      </Carte>

      {/* « Ce qui reste sur ton compte après le 5… » : tout est sur le 2, le reste du mois devient vert */}
      <Carte debut={w(139) - 0.1} fin={w(152) - 0.15} couleur="vert" hauteur={510} largeur={500} y={940}>
        <CarteCalendrier haut={120}>
          <Calendrier
            largeur={460}
            pas={0.3}
            jours={[
              {jour: LENDEMAIN, couleur: 'vert', a: -10},
              ...Array.from({length: 25}).map((_, i) => ({jour: 6 + i, couleur: 'vert', a: w(149) + i * 0.035})),
            ]}
            evenements={evenementsPrelevements('deja', -10)}
          />
        </CarteCalendrier>
      </Carte>

      {/* Checklist « Ce soir » */}
      <Carte debut={w(167) - 0.1} fin={w(188) - 0.15} couleur="vert" hauteur={380} largeur={450}>
        <div style={{padding: '34px 26px'}}>
          <TexteNeon taille={24} couleur="or" style={{marginBottom: 10}}>
            CE SOIR
          </TexteNeon>
          <Coche a={w(172)}>Liste + dates</Coche>
          <Coche a={w(178)}>Déplace tout</Coche>
          <Coche a={w(184)}>Lendemain paie</Coche>
        </div>
      </Carte>

      {/* « Un découvert de moins, c'est des agios en moins. » (à gauche) */}
      <Carte debut={w(188) - 0.1} fin={w(197) - 0.2} cote="gauche" couleur="vert" hauteur={260} largeur={380} y={1040}>
        <div style={{padding: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
          <div style={{position: 'relative'}}>
            <TexteNeon couleur="rouge" taille={52}>
              AGIOS
            </TexteNeon>
            <div style={{position: 'absolute', left: -10, top: '50%', height: 5, borderRadius: 3, background: C.rouge, boxShadow: `0 0 10px ${C.rouge}`, width: `${(100 + 10) * prog(t, w(194) + 0.1, 0.4)}%`}} />
          </div>
          <TexteNeon couleur="vert" taille={30} style={{opacity: prog(t, w(195), 0.35)}}>
            EN MOINS
          </TexteNeon>
        </div>
      </Carte>

      <Carte debut={w(197)} fin={FIN_SCENE} couleur="or" hauteur={260} largeur={340}>
        <div style={{padding: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{width: 110, height: 150}}>
            <IconeNeon nom="telephone" epaisseur={5} remplissage={0.06} />
          </div>
          <TexteNeon couleur="or" taille={26}>
            À ENVOYER
          </TexteNeon>
        </div>
      </Carte>

      {/* Écrans entiers */}
      <EcranUnSurQuatre />
      <EcranCalendrierPaie />
      <EcranSoldeRouge />
      <EcranRegroupement />
      <EcranSoldeVert />

      <Vignette />
      <HookGrand lignes={HOOK} fin={FIN_HOOK} taille={66} interligne={1.12} />
      <TexteMotAMot mots={MOTS} phrases={PHRASES} fin={FIN_SCENE} />
      <MentionChiffres fin={FIN_SCENE} />
      <FonduNoir coupes={[]} finNoir={FIN_SCENE} ouverture={false} />
      <BandeSon voix="voix/newfinance-03.wav" mots={MOTS} effets={EFFETS} fin={FIN_VOIX + 1} />
    </AbsoluteFill>
  );
};

const EFFETS: Array<[number, string]> = [
  [w(19), 'clic-doux'],
  [w(26), 'pop-leger'],
  [w(53), 'piece'],
  [w(73), 'pop-leger'],
  [w(77), 'pop-leger'],
  [w(80), 'pop-leger'],
  [w(84), 'pop-leger'],
  [w(106), 'clic-doux'],
  [w(111), 'pop-leger'],
  [w(172), 'clic-doux'],
  [w(178), 'clic-doux'],
  [w(184), 'clic-doux'],
];
