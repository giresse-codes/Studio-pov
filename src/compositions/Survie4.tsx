import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Plan} from '../camera/Camera';
import {PLAGE, Plage, SURFACE_MER} from '../decors/Plage';
import {clamp, prog} from '../lib/anim';
import {Ambiance, Effet, MIX, Musique, Voix} from '../lib/sons';
import {C} from '../lib/theme';
import {creerTiming, DonneesVoix} from '../lib/timing';
import {clignement, debout, Expression, Pose, Toi} from '../personnages';
import {
  CarteAbonne, CarteJeu, CarteOuverture, EcranChoix, Etiquette, HUD, SchemaBaine, SchemaDeuxChoix, SchemaTapis, SousTitres, TexteHook, valeurAnimee,
} from '../ui';
import donnees from '../../videos/survie-4/mots.json';

/** #survie 4 — « Le courant t'emporte au large » (ton grave, aucun humour) */
const AJOUT = 90; // 0,7 s de silence à la [pause] : on ajoute 3 s pour le compte à rebours
const T = creerTiming(donnees as DonneesVoix, {
  ajout: AJOUT,
  cles: ['plage.', 'pied.', 'fort.', "s'éloigne.", 'brûlent.', 'sable.', 'lutter ?', 'quoi ?', 'baine,', "d'arrachement :", 'large.', 'tapis', 'roulant',
    "l'épuisement", 'noie.', 'fond.', 'faiblit.', 'planche,', 'respire,', 'parallèlement', 'côté.', 'étroit.', 'vagues', 'bras', 'sauveteurs.', 'drapeaux,',
    'surveillées.', 'serpent.'],
});
export const DUREE_SURVIE_4 = T.fin + 60;

const P = T.phrase;
const M = T.mot;
const REVELATION = P(6).d;
const SOMBRE = '#0b0d1f';
const X_NAGE = 1560;

export const Survie4: React.FC = () => {
  const f = useCurrentFrame();

  // ---------------- la plage qui s'éloigne ----------------
  const recul = f < P(1).d
    ? interpolate(f, [0, P(1).d], [0.1, 0.5], clamp)
    : valeurAnimee(f, [[0, 0], [M(1, 'loin.'), 0.15], [P(2).d, 0.2], [M(2, "s'éloigne."), 0.55], [P(4).d, 0.65], [M(9, 'vagues'), 0.3], [P(11).d, 0]], 40);

  // ---------------- Toi ----------------
  const brasse = Math.sin(f / 4);
  const brasseVite = Math.sin(f / 2.5);
  const nage = (v: number, vite: boolean): Pose => {
    const b = vite ? brasseVite : brasse;
    return {...debout(f), epauleAv: 160 + b * 30, coudeAv: 10, epauleAr: 150 - b * 30, coudeAr: 10, hancheAv: b * 25 * v, hancheAr: -b * 25 * v};
  };
  type Etat = 'nage' | 'debout' | 'planche' | 'plage';
  let etat: Etat = 'nage';
  let pose: Pose = nage(1, false);
  let expr: Expression = 'concentre';
  let sensToi: 1 | -1 = -1;
  if (f < P(1).d) { pose = nage(1, true); expr = 'panique'; }
  else if (f < M(1, 'pied.')) { pose = nage(1, false); sensToi = 1; expr = 'neutre'; }
  else if (f < P(2).d) { etat = 'debout'; pose = {...debout(f), epauleAv: 45 + brasse * 20, coudeAv: 50, epauleAr: 35 - brasse * 20, coudeAr: 50}; expr = 'surpris'; }
  else if (f < REVELATION) { pose = nage(1, true); expr = f < M(2, "s'éloigne.") ? 'concentre' : 'panique'; }
  else if (f < M(8, 'planche,')) { etat = 'debout'; pose = {...debout(f), epauleAv: 45 + brasse * 15, coudeAv: 50, epauleAr: 35 - brasse * 15, coudeAr: 50}; expr = 'concentre'; }
  else if (f < P(9).d) { etat = 'planche'; pose = {...debout(f), epauleAv: 6, coudeAv: 0, epauleAr: -6, coudeAr: 0, y: 0}; expr = 'soulage'; }
  else if (f < P(10).d) { pose = nage(1, false); sensToi = 1; expr = 'concentre'; }
  else if (f < P(11).d) { etat = 'debout'; pose = {...debout(f), epauleAv: 170 + Math.sin(f / 4) * 14, coudeAv: -20, epauleAr: 60 - brasse * 15, coudeAr: 40}; expr = 'concentre'; }
  else { etat = 'plage'; pose = debout(f); expr = 'soulage'; sensToi = 1; }
  const flotte = Math.sin(f / 10) * 8;
  const reveilY = f >= P(11).d ? 0 : flotte;

  let toi: React.ReactNode;
  if (etat === 'nage') {
    toi = <g transform={`translate(${X_NAGE + (sensToi === -1 ? 330 : -330)},${SURFACE_MER + 110 + flotte}) rotate(${sensToi === -1 ? -70 : 70})`}><Toi pose={pose} expression={expr} sens={sensToi} echelle={1.1} cligne={clignement(f)} /></g>;
  } else if (etat === 'debout') {
    toi = <g transform={`translate(${X_NAGE},${SURFACE_MER + 470 + reveilY})`}><Toi pose={pose} expression={expr} sens={-1} echelle={1.1} cligne={clignement(f)} /></g>;
  } else if (etat === 'planche') {
    toi = <g transform={`translate(${X_NAGE + 330},${SURFACE_MER - 25 + flotte}) rotate(-90)`}><Toi pose={pose} expression={expr} echelle={1.0} cligne={clignement(f)} regard={-0.6} /></g>;
  } else {
    toi = <g transform={`translate(720,1080)`}><Toi pose={pose} expression={expr} sens={1} echelle={1.0} cligne={clignement(f)} /></g>;
  }

  // ---------------- Caméra ----------------
  const nageur = {x: X_NAGE, y: SURFACE_MER - 120, zoom: 1.5};
  const plans: Plan[] = [
    {a: 0, x: 1150, y: 1050, zoom: 1.0},
    {a: 8, x: 1300, y: 1100, zoom: 1.15, duree: 70},
    {a: P(1).d - 4, x: 1000, y: 1000, zoom: 1.0, duree: 16},
    {a: M(1, 'nages') - 4, ...nageur, duree: 20},
    {a: P(2).d - 4, x: 1250, y: 1080, zoom: 1.05, duree: 20},
    {a: M(2, 'brûlent.') - 4, ...nageur, zoom: 1.9, duree: 14},
    {a: P(4).d - 6, x: 1250, y: 1080, zoom: 1.0, duree: 20},
    {a: P(8).d - 6, x: X_NAGE, y: SURFACE_MER - 160, zoom: 1.5, duree: 20},
    {a: P(10).d - 6, ...nageur, duree: 20},
    {a: P(11).d - 6, x: 760, y: 900, zoom: 1.3, duree: 24},
    {a: P(12).d - 6, x: 1100, y: 1000, zoom: 1.0, duree: 30},
  ];

  // ---------------- HUD ----------------
  const minutes = interpolate(f, [0, T.fin], [16 * 60, 16 * 60 + 9], clamp);
  const heure = `${Math.floor(minutes / 60)}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`;
  const energie = valeurAnimee(f, [[0, 0.9], [P(2).d, 0.75], [M(2, 'brûlent.'), 0.35], [P(4).d, 0.25], [M(8, 'planche,'), 0.4], [M(8, 'forces.'), 0.55], [M(9, 'revenir.'), 0.45], [P(11).d, 0.5]], 20);
  const alerte = Math.max(0, Math.min(1, (0.85 - energie) / 0.45));
  const sombre = interpolate(f, [0, P(4).d, REVELATION + 60, P(11).d], [0.3, 0.55, 0.45, 0.25], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Camera plans={plans} largeur={PLAGE.largeur} hauteur={PLAGE.hauteur} derive={1.6}>
        <Plage frame={f} recul={recul} sombre={sombre}>{toi}</Plage>
      </Camera>

      {/* 1. HOOK */}
      <TexteHook texte="NE NAGE PAS VERS LA PLAGE." fin={58} y={420} />

      {/* 2. SITUATION */}
      <CarteOuverture debut={P(1).d} fin={M(1, 'nages') + 10} lignes={['JUILLET • 16:00', 'Plage de l’Atlantique', 'Toi, nageur']} y={1110} />
      <Etiquette a={M(1, 'pied.')} fin={P(2).d - 4} x={540} y={600} texte="TU N’AS PLUS PIED" fond={SOMBRE} couleur="#9ad4ff" rot={0} taille={54} />
      <Etiquette a={M(2, 'rapproche')} fin={M(2, "s'éloigne.") - 2} x={540} y={600} texte="… ELLE NE SE RAPPROCHE PAS" fond={SOMBRE} couleur="#fff" rot={0} taille={46} />
      <Etiquette a={M(2, "s'éloigne.")} fin={M(2, 'brûlent.') - 2} x={540} y={600} texte="← ELLE S’ÉLOIGNE" fond={SOMBRE} couleur={C.rouge} rot={0} taille={56} />
      <Etiquette a={M(2, 'brûlent.')} fin={P(4).d - 4} x={540} y={600} texte="🔥 TES BRAS BRÛLENT" fond={SOMBRE} couleur={C.orange} rot={0} taille={54} />

      <SchemaDeuxChoix debut={P(4).d} fin={P(5).d - 4} a1={P(4).d + 2} a2={M(4, 'arrêtes')} titre="2 CHOIX" icone1="🏊" texte1="Nager de toutes tes forces" icone2="🛟" texte2="Arrêter de lutter" />

      {/* 3. TU FERAIS QUOI ? */}
      <EcranChoix debut={P(5).d - 4} fin={REVELATION + 34} vert="Nager vers la plage" rouge="Arrêter de lutter" bonne="rouge" revelation={REVELATION} />

      {/* 4. RÉPONSE + EXPLICATION */}
      <SchemaBaine debut={REVELATION + 40} fin={P(7).d - 4} aCouloir={M(6, 'baine,')} aLarge={M(6, 'large.')} />
      <SchemaTapis debut={P(7).d} fin={P(8).d - 4} aTapis={M(7, 'tapis')} aEpuise={M(7, "t'épuises.")} aNoie={M(7, 'noie.')} />
      <Etiquette a={M(8, 'fond.')} fin={M(8, 'faiblit.') - 2} x={540} y={600} texte="IL NE T’ENTRAÎNE PAS AU FOND" fond={SOMBRE} couleur="#fff" rot={0} taille={44} />
      <Etiquette a={M(8, 'faiblit.')} fin={M(8, 'lutte') - 2} x={540} y={600} texte="AU LARGE, IL FAIBLIT" fond={SOMBRE} couleur="#9ad4ff" rot={0} taille={54} />
      <CarteJeu debut={M(8, 'lutte')} fin={P(9).d - 6} surTitre="RÈGLE" titre="Fais la planche" y={420} largeur={940}
        detail="Ne lutte pas. Respire. Garde tes forces." />
      <SchemaBaine debut={P(9).d} fin={P(10).d - 4} titre="SORS SUR LE CÔTÉ" aCouloir={P(9).d} aLarge={P(9).d} aPlanche={P(9).d} aCote={M(9, 'parallèlement')} aSorti={M(9, 'vagues')} />
      <Etiquette a={M(10, 'bras')} fin={P(11).d - 4} x={540} y={600} texte="🙋 UN BRAS LEVÉ = SIGNAL AUX SAUVETEURS" fond={SOMBRE} couleur="#fff" rot={0} taille={40} />
      <CarteJeu debut={P(11).d + 10} fin={P(12).d - 6} surTitre="RÈGLE" titre="Entre les drapeaux" y={1040} largeur={940}
        detail="Baigne-toi seulement dans les zones surveillées." />

      {/* 5. ACCROCHE FINALE */}
      <Etiquette a={P(12).d + 4} fin={T.fin + 40} x={540} y={760} texte="PROCHAINE SITUATION : 🐍" fond={SOMBRE} couleur="#fff" rot={0} taille={56} />
      <CarteAbonne debut={M(12, 'serpent.') + 6} fin={DUREE_SURVIE_4} y={1600} />

      <HUD valeur={0} texteValeur={heure} unite="" libelle="ÉNERGIE" barre={energie} icone="❤️" alerte={alerte} apparition={4} />
      <SousTitres mots={T.mots} y={1440} />

      {/* ---------------- SONS ---------------- */}
      <Voix src={staticFile('videos/survie-4/voix.mp3')} pauseS={(donnees as DonneesVoix).pause ?? undefined} ajout={AJOUT} />
      <Ambiance nom="vent" duree={DUREE_SURVIE_4} volume={0.16} />
      <Sequence from={0} durationInFrames={REVELATION + 20} layout="none">
        <Musique nom="suspense" duree={REVELATION + 20} voix={T.segments} />
      </Sequence>
      <Sequence from={REVELATION} layout="none">
        <Musique nom="documentaire" duree={DUREE_SURVIE_4 - REVELATION} voix={T.segments.map(([d, fi]) => [d - REVELATION, fi - REVELATION] as [number, number])} />
      </Sequence>
      {Array.from({length: 8}).map((_, i) => <Effet key={i} nom="eau-plouf" a={i * 70} duree={40} volume={0.12} />)}
      <Effet nom="coeur" a={M(2, "s'éloigne.")} duree={P(5).d - M(2, "s'éloigne.")} volume={0.4} />
      <Effet nom="whoosh" a={P(4).d} duree={24} volume={0.25} />
      <Effet nom="clic-bouton" a={P(5).d + 8} volume={0.3} />
      <Effet nom="coeur" a={P(5).d + 10} duree={88} volume={MIX.effet} />
      <Effet nom="ding-bonne-reponse" a={REVELATION} volume={0.4} />
      <Effet nom="whoosh" a={REVELATION + 40} duree={24} volume={0.25} />
      <Effet nom="whoosh" a={P(7).d} duree={24} volume={0.25} />
      <Effet nom="carte" a={M(8, 'lutte')} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(9).d} duree={24} volume={0.25} />
      <Effet nom="eau-plouf" a={P(9).d + 10} duree={40} volume={0.25} />
      <Effet nom="carte" a={P(11).d + 10} duree={25} volume={0.4} />
      <Effet nom="whoosh" a={P(12).d} duree={24} volume={0.3} />
    </AbsoluteFill>
  );
};
