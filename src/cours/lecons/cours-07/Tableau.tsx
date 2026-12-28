import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from '../../Salle';
import {cles, rebond} from '../../anim3d';
import {CRAIE, RectCraie, Trait} from '../../Craie';
import {LARGEUR_CAR, TexteCraie} from '../../TexteCraie';
import {L} from './reperes';

/*
 * cours#7 — Les listes.
 * Ouverture : un menu de site (Accueil, Projets, Contact) qui se déplie à la verticale en liste à puces.
 * Colonne de gauche : la liste ul (puces) puis la liste ol (numéros), écrites au fil de la voix.
 * Colonne de droite : la boîte ul et ses objets li, la liste imbriquée (sous-menu), le menu = une liste de liens
 * que le CSS remet à l'horizontale, puis la fenêtre de navigateur avec le résultat (puces et numéros).
 * Coordonnées locales du tableau : x -1.5..1.5, y -1.2..1.2.
 */

const TAILLE = 0.095;
const CAR = TAILLE * LARGEUR_CAR;
const X0 = -1.38;
const PAS = 0.17;
const yL = (i: number) => 1.0 - i * PAS;
const x = (i: number) => X0 + i * CAR;

/** Lignes de code écrites chacune au moment où la voix en parle */
type Ligne = {texte: string; ligne: number; debut: number; duree?: number};
export const LIGNES: Ligne[] = [
  {texte: '<ul>', ligne: 0, debut: L.ul, duree: 8},
  {texte: '  <li>HTML</li>', ligne: 1, debut: L.ingredients, duree: 14},
  {texte: '  <li>CSS</li>', ligne: 2, debut: L.competences, duree: 13},
  {texte: '  <li>JavaScript</li>', ligne: 3, debut: L.liens, duree: 19},
  {texte: '</ul>', ligne: 4, debut: L.menu + 10, duree: 6},
  {texte: '<ol>', ligne: 6, debut: L.ol, duree: 8},
  {texte: '  <li>Moudre le café</li>', ligne: 7, debut: L.etapes, duree: 22},
  {texte: "  <li>Verser l'eau chaude</li>", ligne: 8, debut: L.classement - 6, duree: 24},
  {texte: '  <li>Boire</li>', ligne: 9, debut: L.tutoriel + 12, duree: 12},
  {texte: '</ol>', ligne: 10, debut: L.dans, duree: 6},
];
export const dureeLigne = (l: Ligne) => l.duree ?? Math.max(8, Math.round(l.texte.trim().length * 1.1));

/** Texte écrit caractère par caractère, balises en jaune (ou `couleurBalise`), contenu en blanc */
const CodeCraie: React.FC<{texte: string; px: number; y: number; taille: number; debut: number; duree: number; couleurBalise?: string; opacite?: number}> = ({
  texte,
  px,
  y,
  taille,
  debut,
  duree,
  couleurBalise = CRAIE.jaune,
  opacite = 1,
}) => {
  const f = useCurrentFrame();
  const indent = texte.length - texte.trimStart().length;
  const n = Math.floor(cles(f, [[debut, 0], [debut + duree, texte.length - indent]], Easing.linear));
  if (n <= 0 || opacite <= 0) return null;
  const visibles = indent + n;
  const c = taille * LARGEUR_CAR;
  const segments = texte.split(/(<\/?[a-z]+>)/).filter((s) => s.length > 0);
  let depart = 0;
  return (
    <>
      {segments.map((seg, i) => {
        const de = depart;
        depart += seg.length;
        if (seg.trim() === '') return null;
        return (
          <TexteCraie
            key={i}
            texte={seg}
            position={[px + de * c, y, 0.006]}
            taille={taille}
            couleur={seg.startsWith('<') ? couleurBalise : CRAIE.blanc}
            visibles={Math.max(0, Math.min(seg.length, visibles - de))}
            opacite={opacite}
          />
        );
      })}
    </>
  );
};

/** Texte de craie aligné à gauche, écrit caractère par caractère */
const TexteG: React.FC<{texte: string; x: number; y: number; taille: number; debut: number; duree?: number; couleur?: string; opacite?: number}> = ({
  texte,
  x: px,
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
  return <TexteCraie texte={texte} position={[px, y, 0.006]} taille={taille} couleur={couleur} visibles={n} opacite={opacite} />;
};

const Point: React.FC<{p: [number, number]; r: number; couleur?: string; opacite?: number}> = ({p, r, couleur = CRAIE.blanc, opacite = 1}) =>
  opacite <= 0 ? null : (
    <mesh position={[p[0], p[1], 0.008]}>
      <circleGeometry args={[r, 16]} />
      <meshBasicMaterial color={couleur} transparent opacity={0.93 * opacite} />
    </mesh>
  );

/* ---------- Le menu de site : horizontal (p = 0) ou déplié en liste à puces (p = 1) ---------- */

const MOTS_MENU = ['Accueil', 'Projets', 'Contact'];

const Menu: React.FC<{
  cx: number;
  y: number;
  taille: number;
  gap: number;
  pasV: number;
  p: number;
  puces: number;
  debut: number;
  cadre?: number;
  liens?: number;
  liensDebut?: number;
  opacite?: number;
}> = ({cx, y, taille, gap, pasV, p, puces, debut, cadre = 0, liens = 0, liensDebut = 0, opacite = 1}) => {
  if (opacite <= 0) return null;
  const lMot = 7 * taille * LARGEUR_CAR;
  const total = 3 * lMot + 2 * gap;
  const e = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, p)));
  return (
    <group>
      {MOTS_MENU.map((m, i) => {
        const xh = cx - total / 2 + i * (lMot + gap);
        const xv = cx - lMot / 2 + taille * 0.4;
        const yv = y + (1 - i) * pasV;
        const px = xh + (xv - xh) * e;
        const py = y + (yv - y) * e;
        return (
          <group key={m}>
            <TexteG texte={m} x={px} y={py} taille={taille} debut={debut + i * 6} duree={6} opacite={opacite} />
            <Point p={[px - taille * 0.55, py]} r={taille * 0.13} opacite={puces * opacite} />
            {liens > 0 && (
              <Trait a={[px, py - taille * 0.55]} b={[px + lMot, py - taille * 0.55]} debut={liensDebut + i * 4} duree={5} couleur={CRAIE.bleu} ep={taille * 0.16} opacite={liens * opacite} />
            )}
          </group>
        );
      })}
      {cadre > 0 && (
        <group>
          {(
            [
              [
                [cx - total / 2 - 0.12, y + taille * 1.2],
                [cx + total / 2 + 0.12, y + taille * 1.2],
              ],
              [
                [cx + total / 2 + 0.12, y + taille * 1.2],
                [cx + total / 2 + 0.12, y - taille * 1.2],
              ],
              [
                [cx + total / 2 + 0.12, y - taille * 1.2],
                [cx - total / 2 - 0.12, y - taille * 1.2],
              ],
              [
                [cx - total / 2 - 0.12, y - taille * 1.2],
                [cx - total / 2 - 0.12, y + taille * 1.2],
              ],
            ] as [number, number][][]
          ).map(([a, b], i) => (
            <Trait key={i} a={a} b={b} debut={debut - 12 + i * 3} duree={3} ep={0.016} opacite={cadre * opacite} />
          ))}
        </group>
      )}
    </group>
  );
};

/** Ouverture : le menu en haut d'un site, qui se déplie en liste à puces */
const MenuOuverture: React.FC = () => {
  const f = useCurrentFrame();
  const p = cles(f, [[L.liste - 2, 0], [L.liste + 22, 1]]);
  const puces = cles(f, [[L.liste + 14, 0], [L.liste + 22, 1]]);
  const cadre = cles(f, [[L.liste - 2, 1], [L.liste + 10, 0]]);
  const op = cles(f, [[L.ul - 22, 1], [L.ul - 10, 0]]);
  return <Menu cx={0} y={0.4} taille={0.12} gap={0.2} pasV={0.26} p={p} puces={puces} debut={14} cadre={cadre} opacite={op} />;
};

/** Le secret des menus : une liste de liens, que le CSS remet à l'horizontale sans puces */
const MenuLiens: React.FC = () => {
  const f = useCurrentFrame();
  if (f < L.secret) return null;
  const p = cles(f, [[L.horizontale - 4, 1], [L.horizontale + 20, 0]]);
  const puces = cles(f, [[L.secret + 14, 0], [L.secret + 20, 1], [L.puces - 2, 1], [L.puces + 10, 0]]);
  return <Menu cx={0.97} y={-0.66} taille={0.062} gap={0.08} pasV={0.12} p={p} puces={puces} debut={L.secret} liens={1} liensDebut={L.liens2} />;
};

/* ---------- La boîte ul et ses objets li ---------- */

const BOITE = {g: 0.62, d: 1.3, bas: 0.42, haut: 0.84};

const Boite: React.FC<{op: number}> = ({op}) => {
  const f = useCurrentFrame();
  if (op <= 0 || f < L.boite - 2) return null;
  return (
    <group>
      <Trait a={[BOITE.g, BOITE.haut]} b={[BOITE.g, BOITE.bas]} debut={L.boite - 2} duree={5} ep={0.02} opacite={op} />
      <Trait a={[BOITE.g, BOITE.bas]} b={[BOITE.d, BOITE.bas]} debut={L.boite + 3} duree={6} ep={0.02} opacite={op} />
      <Trait a={[BOITE.d, BOITE.bas]} b={[BOITE.d, BOITE.haut]} debut={L.boite + 9} duree={5} ep={0.02} opacite={op} />
      <TexteG texte="<ul>" x={BOITE.g + 0.2} y={BOITE.bas - 0.1} taille={0.075} debut={L.boite + 12} duree={5} couleur={CRAIE.jaune} opacite={op} />
      <TexteG texte="= la boîte" x={BOITE.g + 0.39} y={BOITE.bas - 0.1} taille={0.055} debut={L.boite + 16} couleur={CRAIE.jaune} opacite={op} />
      {[0, 1, 2].map((i) => {
        const debut = L.lesLi + i * 6;
        if (f < debut) return null;
        const chute = cles(f, [[debut, 0.42], [debut + 9, 0]], Easing.out(Easing.quad));
        const cxo = BOITE.g + 0.14 + i * 0.2;
        const cyo = BOITE.bas + 0.1 + chute;
        return (
          <group key={i} position={[cxo, cyo, 0]}>
            <mesh position={[0, 0, 0.004]}>
              <boxGeometry args={[0.16, 0.15, 0.003]} />
              <meshBasicMaterial color={[CRAIE.bleu, CRAIE.rose, CRAIE.orange][i]} transparent opacity={0.35 * op} />
            </mesh>
            <RectCraie c={[0, 0]} w={0.16} h={0.15} debut={debut} duree={2} ep={0.012} couleur={[CRAIE.bleu, CRAIE.rose, CRAIE.orange][i]} />
            <TexteCraie texte="li" position={[0, 0, 0.01]} taille={0.06} couleur={CRAIE.blanc} ancre="center" opacite={op} />
          </group>
        );
      })}
      <TexteG texte="<li> = les objets" x={BOITE.g + 0.02} y={BOITE.haut + 0.1} taille={0.055} debut={L.lesLi + 4} couleur={CRAIE.blanc} opacite={op} />
    </group>
  );
};

/* ---------- La liste imbriquée (sous-menu) ---------- */

const T_IMB = 0.068;
const C_IMB = T_IMB * LARGEUR_CAR;
const X_IMB = 0.5;
const IMBRIQUEE: {texte: string; y: number; debut: number; duree: number; rose?: boolean}[] = [
  {texte: '<li>Projets', y: 0.14, debut: L.mets, duree: 10},
  {texte: '  <ul>', y: 0.02, debut: L.ul2, duree: 6, rose: true},
  {texte: '    <li>Jeu</li>', y: -0.1, debut: L.interieur, duree: 12},
  {texte: '  </ul>', y: -0.22, debut: L.li2 - 4, duree: 6, rose: true},
  {texte: '</li>', y: -0.34, debut: L.li2 + 4, duree: 5},
];

const Imbriquee: React.FC<{op: number}> = ({op}) => (
  <group>
    {IMBRIQUEE.map((l) => (
      <CodeCraie key={l.texte} texte={l.texte} px={X_IMB} y={l.y} taille={T_IMB} debut={l.debut} duree={l.duree} couleurBalise={l.rose ? CRAIE.rose : CRAIE.jaune} opacite={op} />
    ))}
    {/* la nouvelle liste, rangée à l'intérieur du li */}
    <Trait a={[X_IMB + 1.3 * C_IMB, 0.08]} b={[X_IMB + 1.3 * C_IMB, -0.28]} debut={L.interieur + 10} duree={6} couleur={CRAIE.rose} ep={0.012} opacite={op} />
    <TexteG texte="sous-menu" x={X_IMB + 7.5 * C_IMB} y={0.02} taille={0.06} debut={L.sousMenus} couleur={CRAIE.rose} opacite={op} />
  </group>
);

/* ---------- La fenêtre de navigateur : le résultat ---------- */

const FEN = {x: 0.97, y: 0.42, w: 1.0, h: 1.02};
const SOMBRE = '#22223b';

const Navigateur: React.FC = () => {
  const f = useCurrentFrame();
  if (f < L.regarde - 2) return null;
  const s = Math.max(0.001, rebond(f, L.regarde - 2, 12));
  const t = 0.052;
  const gx = -FEN.w / 2 + 0.1;
  const puces = ['HTML', 'CSS', 'JavaScript'];
  const etapes = ['Moudre le café', "Verser l'eau chaude", 'Boire'];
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
      <mesh position={[0.02, FEN.h / 2 - 0.06, 0.016]}>
        <boxGeometry args={[0.38, 0.085, 0.01]} />
        <Mat c="#fffdf7" />
      </mesh>
      <TexteCraie texte="Mon site" position={[0.02, FEN.h / 2 - 0.06, 0.03]} taille={0.045} couleur={SOMBRE} ancre="center" />

      {puces.map((p, i) => {
        const op = cles(f, [[L.competences2 + i * 5, 0], [L.competences2 + i * 5 + 5, 1]]);
        if (op <= 0) return null;
        const y = 0.24 - i * 0.1;
        return (
          <group key={p}>
            <mesh position={[gx, y, 0.03]}>
              <circleGeometry args={[0.014, 14]} />
              <meshBasicMaterial color={SOMBRE} transparent opacity={op} />
            </mesh>
            <TexteCraie texte={p} position={[gx + 0.05, y, 0.03]} taille={t} couleur={SOMBRE} opacite={op} />
          </group>
        );
      })}
      {etapes.map((p, i) => {
        const op = cles(f, [[L.etapes2 + i * 6, 0], [L.etapes2 + i * 6 + 5, 1]]);
        if (op <= 0) return null;
        const y = -0.1 - i * 0.1;
        return (
          <group key={p}>
            <TexteCraie texte={`${i + 1}.`} position={[gx - 0.03, y, 0.03]} taille={t} couleur={SOMBRE} opacite={op} />
            <TexteCraie texte={p} position={[gx + 0.05, y, 0.03]} taille={t} couleur={SOMBRE} opacite={op} />
          </group>
        );
      })}
    </group>
  );
};

/* ---------- Tableau complet ---------- */

export const Listes: React.FC = () => {
  const f = useCurrentFrame();
  const B = SALLE.tableau;
  const enCours = LIGNES.findIndex((l) => f >= l.debut - 2 && f < l.debut + dureeLigne(l) + 6);
  const clignote = Math.floor(f / 8) % 2 === 0;
  let curseur: [number, number] | null = null;
  if (enCours >= 0) {
    const l = LIGNES[enCours];
    const indent = l.texte.length - l.texte.trimStart().length;
    const n = Math.floor(cles(f, [[l.debut, 0], [l.debut + dureeLigne(l), l.texte.length - indent]], Easing.linear));
    curseur = [x(indent + Math.max(0, n)) + 0.02, yL(l.ligne)];
  }
  // la boîte et la liste imbriquée laissent la place à la fenêtre de résultat
  const opDroite = cles(f, [[L.regarde - 10, 1], [L.regarde - 2, 0]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      <MenuOuverture />

      {LIGNES.map((l, i) => (
        <CodeCraie key={i} texte={l.texte} px={X0} y={yL(l.ligne)} taille={TAILLE} debut={l.debut} duree={dureeLigne(l)} />
      ))}
      {curseur && clignote && (
        <mesh position={[curseur[0], curseur[1], 0.008]}>
          <boxGeometry args={[0.016, TAILLE * 1.2, 0.004]} />
          <meshBasicMaterial color={CRAIE.blanc} />
        </mesh>
      )}

      {/* les puces de la ul, les numéros de la ol, dans la marge */}
      {[1, 2, 3].map((i) => (
        <Point key={i} p={[x(0.6), yL(i)]} r={0.022} couleur={CRAIE.rose} opacite={cles(f, [[LIGNES[i].debut - 2, 0], [LIGNES[i].debut + 2, 1]])} />
      ))}
      {[7, 8, 9].map((ligne, k) => (
        <TexteG key={ligne} texte={`${k + 1}`} x={x(0.2)} y={yL(ligne)} taille={0.085} debut={LIGNES[6 + k].debut - 2} duree={2} couleur={CRAIE.rose} />
      ))}

      {/* unordered list / ordered list */}
      <TexteG texte="unordered list" x={x(5.5)} y={yL(0)} taille={0.068} debut={L.unordered} duree={14} couleur={CRAIE.bleu} />
      <TexteG texte="= puces" x={x(5.5) + 15 * 0.068 * LARGEUR_CAR} y={yL(0)} taille={0.068} debut={L.unordered + 20} duree={7} couleur={CRAIE.rose} />
      <TexteG texte="ordered list" x={x(5.5)} y={yL(6)} taille={0.068} debut={L.ordered} duree={12} couleur={CRAIE.bleu} />
      <TexteG texte="= numéros" x={x(5.5) + 13 * 0.068 * LARGEUR_CAR} y={yL(6)} taille={0.068} debut={L.compte} duree={8} couleur={CRAIE.rose} />

      {/* « chaque élément est dans une balise li » : les li soulignés */}
      {[1, 2, 3, 7, 8, 9].map((ligne, k) => (
        <Trait key={ligne} a={[x(2), yL(ligne) - 0.07]} b={[x(6), yL(ligne) - 0.07]} debut={L.li + k * 3} duree={4} couleur={CRAIE.rose} ep={0.016} />
      ))}
      <TexteG texte="list item" x={x(17)} y={yL(1)} taille={0.068} debut={L.item - 2} duree={10} couleur={CRAIE.bleu} />

      <Boite op={opDroite} />
      <Imbriquee op={opDroite} />
      <MenuLiens />
      {f >= L.css && (
        <TexteG texte="+ CSS" x={0.5} y={-0.5} taille={0.065} debut={L.css} duree={5} couleur={CRAIE.jaune} />
      )}

      <Navigateur />
    </group>
  );
};
