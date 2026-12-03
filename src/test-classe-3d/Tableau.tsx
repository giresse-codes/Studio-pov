import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {Mat, SALLE} from './Salle';
import {LARGEUR_CAR, TexteCraie} from './TexteCraie';
import {cles, rebond, T} from './timing';

/* Le contenu du tableau : 3 lignes de HTML écrites à la craie, puis le petit « résultat ». */

const TAILLE = 0.17;
const X0 = -1.35;
const JAUNE = '#ffd479';
const BLANC = '#f5f3ea';

// chaque ligne = segments colorés (balises en jaune, contenu en blanc), placés au caractère près (police monospace)
const LIGNES: {code: string; segments: string[]; debut: number; y: number}[] = [
  {code: '<h1>Bonjour</h1>', segments: ['<h1>', 'Bonjour', '</h1>'], debut: T.ligne1, y: 0.85},
  {code: '<p>Je code !</p>', segments: ['<p>', 'Je code !', '</p>'], debut: T.ligne2, y: 0.5},
  {code: '<button>OK</button>', segments: ['<button>', 'OK', '</button>'], debut: T.ligne3, y: 0.15},
];

const nbVisibles = (f: number, debut: number, total: number) =>
  Math.floor(cles(f, [[debut, 0], [debut + T.dureeLigne, total]], Easing.linear));

/** Petit rendu « navigateur » qui apparaît à côté du code */
const Resultat: React.FC = () => {
  const f = useCurrentFrame();
  const s = Math.max(0.001, rebond(f, T.resultat, 11));
  const bouton = 1 + 0.05 * Math.sin(f * 0.25) * (f > T.resultat + 20 ? 1 : 0);
  return (
    <group position={[0.72, -0.55, 0.03]} scale={[s, s, s]}>
      {/* page blanche + barre du navigateur */}
      <mesh castShadow>
        <boxGeometry args={[1.3, 0.98, 0.02]} />
        <Mat c="#fffdf7" />
      </mesh>
      <mesh position={[0, 0.42, 0.012]}>
        <boxGeometry args={[1.3, 0.14, 0.01]} />
        <Mat c="#d9dee6" />
      </mesh>
      {['#e07a5f', '#f2b134', '#81b29a'].map((c, i) => (
        <mesh key={c} position={[-0.56 + i * 0.07, 0.42, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.01, 8]} />
          <Mat c={c} />
        </mesh>
      ))}
      <TexteCraie texte="Bonjour" position={[0, 0.17, 0.02]} taille={0.2} couleur="#22223b" ancre="center" />
      <TexteCraie texte="Je code !" position={[0, -0.06, 0.02]} taille={0.1} couleur="#4a4e69" ancre="center" />
      <group position={[0, -0.27, 0.02]} scale={[bouton, bouton, 1]}>
        <mesh>
          <boxGeometry args={[0.36, 0.14, 0.02]} />
          <Mat c="#5b8def" />
        </mesh>
        <TexteCraie texte="OK" position={[0, 0, 0.015]} taille={0.09} couleur="#ffffff" ancre="center" />
      </group>
    </group>
  );
};

export const ContenuTableau: React.FC = () => {
  const f = useCurrentFrame();
  const {tableau: B} = SALLE;
  // curseur de craie : au bout de la ligne en cours d'écriture
  const enCours = LIGNES.find((l) => f >= l.debut - 4 && f < l.debut + T.dureeLigne + 6);
  const vis = enCours ? nbVisibles(f, enCours.debut, enCours.code.length) : 0;
  const clignote = Math.floor(f / 8) % 2 === 0;
  const fleche = cles(f, [[T.resultat - 8, 0], [T.resultat + 6, 1]]);
  return (
    <group position={[B.x, B.y, B.z + 0.02]}>
      {LIGNES.map((l) => {
        const vis = nbVisibles(f, l.debut, l.code.length);
        let depart = 0;
        return l.segments.map((seg, i) => {
          const de = depart;
          depart += seg.length;
          return (
            <TexteCraie
              key={`${l.code}-${i}`}
              texte={seg}
              position={[X0 + de * TAILLE * LARGEUR_CAR, l.y, 0]}
              taille={TAILLE}
              couleur={i === 1 ? BLANC : JAUNE}
              visibles={Math.max(0, Math.min(seg.length, vis - de))}
            />
          );
        });
      })}
      {enCours && clignote && (
        <mesh position={[X0 + vis * TAILLE * LARGEUR_CAR + 0.03, enCours.y, 0.005]}>
          <boxGeometry args={[0.025, 0.2, 0.005]} />
          <meshBasicMaterial color={BLANC} />
        </mesh>
      )}
      <TexteCraie texte="résultat" position={[X0, -0.55, 0]} taille={0.13} couleur={BLANC} visibles={Math.floor(fleche * 8)} />
      {/* flèche à la craie vers le rendu */}
      <group position={[-0.2, -0.55, 0.004]} scale={[Math.max(0.001, fleche), 1, 1]}>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.18, 0.025, 0.004]} />
          <meshBasicMaterial color={BLANC} />
        </mesh>
        {[1, -1].map((c) => (
          <mesh key={c} position={[0.13, c * 0.028, 0]} rotation={[0, 0, -c * 0.7]}>
            <boxGeometry args={[0.09, 0.025, 0.004]} />
            <meshBasicMaterial color={BLANC} />
          </mesh>
        ))}
      </group>
      <Resultat />
    </group>
  );
};
