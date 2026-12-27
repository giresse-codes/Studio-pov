import React from 'react';
import * as THREE from 'three';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CercleCraie, CRAIE, FlecheCraie, MotCraie, Trait} from '../../Craie';
import {LARGEUR_CAR, TexteCraie} from '../../TexteCraie';
import {L} from './reperes';

/*
 * cours#5 — Les liens.
 * Ouverture : une toile de pages reliées couvre tout le tableau, puis « <a> » au centre.
 * Colonne de gauche : le code (lien interne, puis lien externe avec target), la règle de l'attribut
 * et, en bas, l'exercice (index.html <-> contact.html).
 * Colonne de droite : la fenêtre de navigateur (lien cliqué, page Contact, 2e onglet), puis le conseil
 * « cliquez ici » barré / « voir mes projets » coché.
 * Coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2.
 */

const TAILLE = 0.095;
const CAR = TAILLE * LARGEUR_CAR;
const X0 = -1.42;
const Y = [0.95, 0.76, 0.57, 0.08, -0.11, -0.3, -0.49];

type Ligne = {code: string; y: number; debut: number; duree?: number};

export const LIGNES: Ligne[] = [
  {code: '<a href="contact.html">', y: Y[0], debut: L.a, duree: Math.max(30, L.adresse + 6 - L.a)},
  {code: '  Me contacter', y: Y[1], debut: L.texte},
  {code: '</a>', y: Y[2], debut: L.fermeture},
  {code: '<a href="https://wikipedia.org"', y: Y[3], debut: L.autreSite, duree: Math.max(30, L.https + 6 - L.autreSite)},
  {code: '   target="_blank">', y: Y[4], debut: L.target, duree: Math.max(20, L.blank + 6 - L.target)},
  {code: '  Wikipédia', y: Y[5], debut: L.https + 12},
  {code: '</a>', y: Y[6], debut: L.https + 26},
];

export const dureeLigne = (l: Ligne) => l.duree ?? Math.max(8, Math.round(l.code.trim().length * 1.3));

const nbVisibles = (f: number, l: Ligne) => {
  const indent = l.code.length - l.code.trimStart().length;
  const n = Math.floor(cles(f, [[l.debut, 0], [l.debut + dureeLigne(l), l.code.length - indent]], Easing.linear));
  return n <= 0 ? 0 : indent + n;
};

/** Ligne de code : balises en jaune, nom d'attribut en bleu, valeur en blanc, texte du lien en blanc */
const LigneCode: React.FC<{code: string; y: number; visibles: number}> = ({code, y, visibles}) => {
  // découpe : <a, espace, href, =, "valeur", >, texte, </a>
  const segments = code.split(/(<\/?a|>|[a-z]+(?==)|=|"[^"]*")/).filter((s) => s && s.length > 0);
  let depart = 0;
  return (
    <>
      {segments.map((seg, i) => {
        const de = depart;
        depart += seg.length;
        if (seg.trim() === '') return null;
        const couleur = seg.startsWith('<') || seg === '>' ? CRAIE.jaune : /^[a-z]+$/.test(seg) && code[de + seg.length] === '=' ? CRAIE.bleu : CRAIE.blanc;
        return (
          <TexteCraie
            key={i}
            texte={seg}
            position={[X0 + de * CAR, y, 0.006]}
            taille={TAILLE}
            couleur={couleur}
            visibles={Math.max(0, Math.min(seg.length, visibles - de))}
          />
        );
      })}
    </>
  );
};

/** Texte de craie aligné à gauche, écrit caractère par caractère */
const TexteG: React.FC<{texte: string; x: number; y: number; taille: number; debut: number; duree?: number; couleur?: string; opacite?: number}> = ({
  texte,
  x,
  y,
  taille,
  debut,
  duree: d = Math.max(8, texte.length * 1.2),
  couleur = CRAIE.blanc,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const n = Math.floor(cles(f, [[debut, 0], [debut + d, texte.length]], Easing.linear));
  if (n <= 0 || opacite <= 0) return null;
  return <TexteCraie texte={texte} position={[x, y, 0.006]} taille={taille} couleur={couleur} visibles={n} opacite={opacite} />;
};

/** Cadre de craie (4 côtés tracés à la suite), avec opacité */
const Cadre: React.FC<{c: [number, number]; w: number; h: number; debut: number; duree: number; couleur?: string; ep?: number; opacite?: number}> = ({
  c,
  w,
  h,
  debut,
  duree,
  couleur = CRAIE.blanc,
  ep = 0.014,
  opacite = 1,
}) => {
  const [x, y] = c;
  const p: [number, number][] = [
    [x - w / 2, y + h / 2],
    [x + w / 2, y + h / 2],
    [x + w / 2, y - h / 2],
    [x - w / 2, y - h / 2],
  ];
  return (
    <>
      {p.map((a, i) => (
        <Trait key={i} a={a} b={p[(i + 1) % 4]} debut={debut + (i * duree) / 4} duree={duree / 4} couleur={couleur} ep={ep} opacite={opacite} />
      ))}
    </>
  );
};

/* ---------- Ouverture : la toile de pages ---------- */

const PAGES: [number, number][] = [
  [-1.15, 0.8],
  [-0.15, 0.92],
  [0.95, 0.78],
  [-1.2, -0.05],
  [1.15, -0.1],
  [-0.75, -0.85],
  [0.55, -0.88],
];
const ARETES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [2, 4],
  [3, 5],
  [4, 6],
  [5, 6],
  [1, 4],
  [0, 6],
  [3, 2],
];

const Toile: React.FC = () => {
  const f = useCurrentFrame();
  const op = cles(f, [[L.commeCa - 2, 1], [L.commeCa + 10, 0]]);
  if (op <= 0) return null;
  const jaune = cles(f, [[L.liens - 2, 0], [L.liens + 6, 1]]);
  const pas = Math.max(4, Math.floor((L.liens - L.toile) / ARETES.length));
  return (
    <group>
      {ARETES.map(([a, b], i) => (
        <group key={i}>
          <Trait a={PAGES[a]} b={PAGES[b]} debut={L.toile + i * pas} duree={10} ep={0.012} opacite={op * (1 - jaune)} />
          {jaune > 0 && <Trait a={PAGES[a]} b={PAGES[b]} debut={0} duree={1} ep={0.016} couleur={CRAIE.jaune} opacite={op * jaune} />}
        </group>
      ))}
      {/* « La balise a » : au centre de la toile, reliée à toutes les pages */}
      {PAGES.map((p, i) => (
        <Trait key={`c${i}`} a={[0, 0.02]} b={p} debut={L.baliseA + 4 + i * 2} duree={8} ep={0.012} couleur={CRAIE.rose} opacite={op} />
      ))}
      {PAGES.map((p, i) => (
        <group key={`p${i}`}>
          <mesh position={[p[0], p[1], 0.01]} scale={Math.max(0.001, rebond(f, 6 + i * 9, 12))}>
            <boxGeometry args={[0.3, 0.36, 0.01]} />
            <meshBasicMaterial color="#e9e6da" transparent opacity={0.95 * op} />
          </mesh>
          {f >= 6 + i * 9 &&
            [0.09, 0.0, -0.07].map((dy, k) => (
              <mesh key={k} position={[p[0] - (k === 0 ? 0.03 : 0), p[1] + dy, 0.017]}>
                <boxGeometry args={[k === 0 ? 0.16 : 0.22, k === 0 ? 0.04 : 0.022, 0.004]} />
                <meshBasicMaterial color={k === 0 ? '#3d405b' : '#9a9cb0'} transparent opacity={op} />
              </mesh>
            ))}
        </group>
      ))}
      {f >= L.baliseA && (
        <group position={[0, 0.02, 0.02]} scale={Math.max(0.001, rebond(f, L.baliseA, 11))}>
          <mesh>
            <circleGeometry args={[0.24, 32]} />
            <meshBasicMaterial color="#2f4a3a" transparent opacity={op} />
          </mesh>
          <TexteCraie texte="<a>" position={[0, 0, 0.01]} taille={0.2} couleur={CRAIE.jaune} ancre="center" opacite={op} />
        </group>
      )}
      <CercleCraie c={[0, 0.02]} r={0.25} debut={L.baliseA + 6} duree={10} couleur={CRAIE.jaune} ep={0.016} opacite={op} />
    </group>
  );
};

/* ---------- La fenêtre de navigateur ---------- */

const FEN = {x: 0.97, y: 0.5, w: 0.98, h: 0.85};

const formeCurseur = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, -0.1);
  s.lineTo(0.025, -0.075);
  s.lineTo(0.045, -0.115);
  s.lineTo(0.062, -0.106);
  s.lineTo(0.042, -0.068);
  s.lineTo(0.075, -0.066);
  s.lineTo(0, 0);
  return s;
})();

const Onglet: React.FC<{x: number; texte: string; actif: boolean; s?: number; halo?: number}> = ({x, texte, actif, s = 1, halo = 0}) => (
  <group position={[x, FEN.h / 2 - 0.06, 0.016]} scale={[s, s, s]}>
    <mesh>
      <boxGeometry args={[0.38, 0.085, 0.01]} />
      <Mat c={actif ? '#fffdf7' : '#c4cad4'} />
    </mesh>
    {halo > 0 && (
      <mesh position={[0, 0, -0.002]}>
        <boxGeometry args={[0.44, 0.13, 0.008]} />
        <meshBasicMaterial color={CRAIE.jaune} transparent opacity={halo} />
      </mesh>
    )}
    <TexteCraie texte={texte} position={[0, 0, 0.012]} taille={0.045} couleur="#22223b" ancre="center" />
  </group>
);

const Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, L.commeCa + 6, 12));
  const xg = -FEN.w / 2 + 0.07;
  const pop = (d: number) => Math.max(0.001, rebond(f, d, 11));
  const clic = L.contact;
  const surContact = f >= clic + 5;
  const onglet2 = L.blank + 4;
  const surWiki = f >= onglet2 && f < L.visiteur;
  // le lien « Me contacter » et le curseur
  const lien = {x: xg, y: 0.02};
  const lienL = 12 * 0.07 * LARGEUR_CAR;
  const cur = {
    x: cles(f, [[L.autrePage, 0.35], [clic - 4, lien.x + lienL * 0.6]]),
    y: cles(f, [[L.autrePage, -0.3], [clic - 4, lien.y - 0.01]]),
  };
  const curVisible = f >= L.autrePage && f < clic + 24;
  const curScale = 1 - 0.25 * cles(f, [[clic - 1, 0], [clic + 1, 1], [clic + 4, 0]]);
  const halo = cles(f, [[L.visiteur, 0], [L.visiteur + 6, 0.9], [L.conseil - 6, 0.9], [L.conseil, 0]]) * (0.6 + 0.4 * Math.sin(f * 0.3));
  return (
    <group position={[FEN.x, FEN.y, 0.03]} scale={[s, s, s]}>
      <mesh castShadow>
        <boxGeometry args={[FEN.w, FEN.h, 0.02]} />
        <Mat c="#fffdf7" />
      </mesh>
      <mesh position={[0, FEN.h / 2 - 0.06, 0.012]}>
        <boxGeometry args={[FEN.w, 0.12, 0.01]} />
        <Mat c="#d9dee6" />
      </mesh>
      {['#e07a5f', '#f2b134', '#81b29a'].map((c, i) => (
        <mesh key={c} position={[-FEN.w / 2 + 0.05 + i * 0.045, FEN.h / 2 - 0.06, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.01, 8]} />
          <Mat c={c} />
        </mesh>
      ))}
      <Onglet x={-0.11} texte={surContact ? 'Contact' : 'Accueil'} actif={!surWiki} halo={halo} />
      {f >= onglet2 && <Onglet x={0.29} texte="Wikipédia" actif={surWiki} s={pop(onglet2)} />}

      {/* contenu de la page */}
      {surWiki ? (
        <group position={[0, -0.05, 0.02]}>
          <TexteCraie texte="W" position={[0, 0.12, 0]} taille={0.2} couleur="#22223b" ancre="center" />
          <TexteCraie texte="Wikipédia" position={[0, -0.06, 0]} taille={0.075} couleur="#33354f" ancre="center" />
          <TexteCraie texte="(nouvel onglet)" position={[0, -0.19, 0]} taille={0.045} couleur="#6c6f85" ancre="center" />
        </group>
      ) : surContact ? (
        <group position={[xg, 0, 0.02]} scale={[pop(clic + 5), pop(clic + 5), 1]}>
          <TexteCraie texte="Contact" position={[0, 0.2, 0]} taille={0.12} couleur="#22223b" />
          <TexteCraie texte="Écris-moi un message !" position={[0, 0.02, 0]} taille={0.048} couleur="#4a4e69" />
          <mesh position={[0.38, -0.14, 0]}>
            <boxGeometry args={[0.76, 0.1, 0.004]} />
            <meshBasicMaterial color="#e3e6ec" />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0, 0.02]}>
          <TexteCraie texte="Accueil" position={[xg, 0.2, 0]} taille={0.12} couleur="#22223b" />
          {f >= L.texte + 10 && (
            <group position={[lien.x, lien.y, 0]} scale={[pop(L.texte + 10), pop(L.texte + 10), 1]}>
              <TexteCraie texte="Me contacter" position={[0, 0, 0]} taille={0.07} couleur="#2f6fd6" />
              <mesh position={[lienL / 2, -0.045, 0]}>
                <boxGeometry args={[lienL, 0.008, 0.004]} />
                <meshBasicMaterial color="#2f6fd6" />
              </mesh>
            </group>
          )}
        </group>
      )}

      {curVisible && (
        <mesh position={[cur.x, cur.y, 0.03]} scale={[curScale, curScale, 1]}>
          <shapeGeometry args={[formeCurseur]} />
          <meshBasicMaterial color="#22223b" />
        </mesh>
      )}
    </group>
  );
};

/* ---------- Conseil : texte du lien ---------- */

const Conseil: React.FC = () => {
  const x = 0.42;
  const ciL = 13 * 0.085 * LARGEUR_CAR;
  return (
    <group>
      <TexteG texte="texte du lien :" x={x} y={-0.22} taille={0.07} debut={L.dire} couleur={CRAIE.bleu} />
      <TexteG texte='"cliquez ici"' x={x + 0.05} y={-0.45} taille={0.085} debut={L.cliquez} duree={10} />
      <Trait a={[x, -0.5]} b={[x + 0.1 + ciL, -0.4]} debut={L.cliquez + 14} duree={7} couleur={CRAIE.rose} ep={0.03} />
      <TexteG texte='"voir mes projets"' x={x} y={-0.68} taille={0.064} debut={L.voir} duree={12} couleur={CRAIE.jaune} />
      {/* coche */}
      <Trait a={[x + 0.36, -0.86]} b={[x + 0.44, -0.94]} debut={L.clair} duree={5} couleur="#9fe0a0" ep={0.03} />
      <Trait a={[x + 0.44, -0.94]} b={[x + 0.62, -0.78]} debut={L.clair + 5} duree={6} couleur="#9fe0a0" ep={0.03} />
      <TexteG texte="+ Google" x={x + 0.66} y={-0.88} taille={0.06} debut={L.google} couleur="#9fe0a0" />
    </group>
  );
};

/* ---------- Tableau complet ---------- */

export const Liens: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const enCours = LIGNES.findIndex((l) => f >= l.debut - 2 && f < l.debut + dureeLigne(l) + 6);
  const visEnCours = enCours >= 0 ? nbVisibles(f, LIGNES[enCours]) : 0;
  const clignote = Math.floor(f / 8) % 2 === 0;
  // le « > » provisoire de la ligne Wikipédia s'efface quand target arrive à la ligne suivante
  const chevron = cles(f, [[L.target - 4, 1], [L.target + 4, 0]]);
  const l3 = LIGNES[3];
  const x = (i: number) => X0 + i * CAR;
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      <Toile />

      {LIGNES.map((l, i) => (
        <LigneCode key={i} code={l.code} y={l.y} visibles={nbVisibles(f, l)} />
      ))}
      {chevron > 0 && f >= l3.debut + dureeLigne(l3) && (
        <TexteCraie texte=">" position={[x(l3.code.length), l3.y, 0.006]} taille={TAILLE} couleur={CRAIE.jaune} opacite={chevron} />
      )}
      {enCours >= 0 && clignote && (
        <mesh position={[X0 + visEnCours * CAR + 0.02, LIGNES[enCours].y, 0.008]}>
          <boxGeometry args={[0.016, TAILLE * 1.2, 0.004]} />
          <meshBasicMaterial color={CRAIE.blanc} />
        </mesh>
      )}

      {/* href="contact.html" entouré, légendé « L'ADRESSE » */}
      <Cadre c={[(x(3) + x(22)) / 2, Y[0]]} w={x(22) - x(3) + 0.04} h={0.15} debut={L.adresse} duree={12} couleur={CRAIE.rose} ep={0.012} />
      <TexteG texte="L'ADRESSE" x={-0.5} y={0.7} taille={0.072} debut={L.adresse + 10} couleur={CRAIE.rose} />
      <FlecheCraie a={[-0.32, 0.76]} b={[-0.46, 0.865]} debut={L.adresse + 16} duree={8} couleur={CRAIE.rose} ep={0.018} />

      {/* un attribut : nom="valeur" */}
      <TexteG texte="attribut :" x={-1.4} y={0.33} taille={0.075} debut={L.unAttribut} />
      <TexteG texte="nom" x={-1.4 + 11 * 0.045} y={0.33} taille={0.075} debut={L.nom} couleur={CRAIE.bleu} />
      <TexteG texte="=" x={-1.4 + 14 * 0.045} y={0.33} taille={0.075} debut={L.egal} couleur={CRAIE.blanc} />
      <TexteG texte='"valeur"' x={-1.4 + 15 * 0.045} y={0.33} taille={0.075} debut={L.valeur} couleur={CRAIE.orange} />
      <Trait a={[-1.4, 0.25]} b={[-1.4 + 23 * 0.045, 0.25]} debut={L.guillemets + 6} duree={8} couleur={CRAIE.blanc} ep={0.01} />

      {/* https (autre site) et contact.html (ta page) soulignés */}
      <Trait a={[x(9), Y[3] - 0.07]} b={[x(14), Y[3] - 0.07]} debut={L.https} duree={8} couleur={CRAIE.rose} ep={0.02} />
      <TexteG texte="autre site" x={x(14) + 0.02} y={Y[3] + 0.13} taille={0.055} debut={L.https + 4} couleur={CRAIE.rose} />
      <Trait a={[x(9), Y[0] - 0.07]} b={[x(21), Y[0] - 0.07]} debut={L.fichier} duree={8} couleur={CRAIE.bleu} ep={0.02} />
      <TexteG texte="ta page" x={x(23) + 0.04} y={Y[0]} taille={0.055} debut={L.fichier + 6} couleur={CRAIE.bleu} />

      {/* target="_blank" entouré */}
      <Cadre c={[(x(3) + x(18)) / 2, Y[4]]} w={x(18) - x(3) + 0.04} h={0.15} debut={L.underscore} duree={12} couleur={CRAIE.jaune} ep={0.012} />
      <TexteG texte="nouvel onglet" x={x(19) + 0.06} y={Y[4]} taille={0.055} debut={L.blank + 4} couleur={CRAIE.jaune} />

      {/* exercice : relie index.html et contact.html */}
      <Cadre c={[-1.07, -0.82]} w={0.56} h={0.2} debut={L.cree} duree={10} />
      <MotCraie texte="index.html" cx={-1.07} y={-0.82} taille={0.062} debut={L.cree + 6} duree={10} />
      <Cadre c={[-0.12, -0.82]} w={0.66} h={0.2} debut={L.cree + 10} duree={10} />
      <MotCraie texte="contact.html" cx={-0.12} y={-0.82} taille={0.062} debut={L.cree + 16} duree={12} />
      <FlecheCraie a={[-0.78, -0.79]} b={[-0.46, -0.79]} debut={L.relie} duree={8} couleur={CRAIE.jaune} ep={0.016} />
      <FlecheCraie a={[-0.46, -0.86]} b={[-0.78, -0.86]} debut={L.relie + 8} duree={8} couleur={CRAIE.jaune} ep={0.016} />

      <Navigateur />
      <Conseil />
    </group>
  );
};
