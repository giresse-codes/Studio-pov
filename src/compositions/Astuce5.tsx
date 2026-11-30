import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Camera, Plan} from '../camera/Camera';
import {CUISINE_COLOC, CuisineColoc, PLAN_TRAVAIL, SOL_CUISINE} from '../decors/CuisineColoc';
import {clamp, prog} from '../lib/anim';
import {Ambiance, Effet, Musique, Voix} from '../lib/sons';
import {C} from '../lib/theme';
import {creerTiming, DonneesVoix} from '../lib/timing';
import {AvocatFruit, Banane, Bobo, clignement, debout, epaulesTombent, Expression, Pose, SacPapier, Smartphone, sursaut, Toi} from '../personnages';
import {
  BulleParole, CarteAbonne, CarteJeu, CarteOuverture, EcranChoix, Etiquette, Etincelles, HUD, SchemaDeuxChoix, SchemaEthylene, SchemaTige, SousTitres,
  TexteHook, valeurAnimee,
} from '../ui';
import donnees from '../../videos/astuce-5/mots.json';

/** #astuce 5 — « L'avocat dur comme une pierre » */
const AJOUT = 90; // 0,75 s de silence à la [pause] : on ajoute 3 s pour le compte à rebours
const T = creerTiming(donnees as DonneesVoix, {
  ajout: AJOUT,
  cles: ['gaz', 'jour.', 'solides ! »', 'foot', 'guacamole', 'jours.', 'banane.', 'frigo', 'quoi', "l'éthylène.", 'signal', 'beaucoup.', 'autour', 'respire,',
    'moisir.', 'tige', 'Vert', 'Parfait.', 'Marron ?', 'pause.', 'mûr,', 'corbeille', 'téléphone.', 'rame.'],
});
export const DUREE_ASTUCE_5 = T.fin + 50;

const P = T.phrase;
const M = T.mot;
const REVELATION = P(4).d;
const ecran = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}) => ({x: 540 + (wx - cam.x) * cam.zoom, y: 960 + (wy - cam.y) * cam.zoom});

const X_TOI = 1480;
const X_BOBO = 2150;
const X_SAC = 1900;
const CAM_LARGE = {x: 1760, y: 1190, zoom: 1.3};
const CAM_SAC = {x: 1900, y: 1220, zoom: 2.2};
const CAM_BOBO = {x: 2080, y: 1180, zoom: 1.6};
const JOUR = 0.55; // mardi 18 h 40

export const Astuce5: React.FC = () => {
  const f = useCurrentFrame();

  // ---------------- Caméra ----------------
  const plans: Plan[] = [
    {a: 0, ...CAM_SAC},
    {a: P(1).d - 8, ...CAM_LARGE, duree: 16},
    {a: M(1, 'foot') - 6, ...CAM_BOBO, duree: 10},
    {a: P(2).d - 6, x: 1700, y: 1150, zoom: 1.15, duree: 16},
    {a: P(8).d - 8, ...CAM_LARGE, duree: 14},
    {a: P(9).d - 4, ...CAM_BOBO, duree: 12},
  ];

  // ---------------- Bobo ----------------
  const foot = f >= M(1, 'foot') - 10 && f < P(2).d;
  let poseBobo: Pose = debout(f);
  let exprBobo: Expression = 'fier';
  let mainBobo: React.ReactNode;
  if (f < M(1, 'foot') - 10) {
    poseBobo = {...debout(f), epauleAv: 110, coudeAv: 20};
    mainBobo = f >= P(1).d ? <g transform="rotate(130)"><AvocatFruit echelle={0.9} /></g> : undefined;
  } else if (foot) {
    // jongle avec l'avocat comme un ballon
    const c = Math.sin(f / 4);
    poseBobo = {...debout(f), hancheAv: c > 0 ? c * 60 : 0, genouAv: c > 0 ? -c * 50 : 0, epauleAv: 40, epauleAr: -40, buste: -4};
    exprBobo = 'content';
  } else if (f >= P(8).d && f < P(9).d) {
    poseBobo = {...debout(f), epauleAv: 120, coudeAv: -20};
    exprBobo = 'fier';
  } else if (f >= P(9).d) {
    poseBobo = {...debout(f), epauleAv: 60, coudeAv: 85, tete: 10};
    exprBobo = 'triste';
    mainBobo = <Smartphone ecran="#5ad1ff" />;
  } else {
    exprBobo = 'neutre';
  }
  const hauteurBallon = foot ? Math.abs(Math.sin(f / 4)) * 220 : 0;

  // ---------------- Toi ----------------
  let pose: Pose = debout(f);
  let expr: Expression = 'neutre';
  if (f < P(2).d) { expr = f < M(1, 'foot') ? 'neutre' : f < M(1, 'invités') ? 'surpris' : 'panique'; pose = sursaut(debout(f), f - M(1, 'invités')); }
  else if (f < P(8).d) { expr = 'concentre'; }
  else { pose = epaulesTombent(debout(f), prog(f, M(8, 'téléphone.'), M(8, 'téléphone.') + 10)); expr = f < M(8, 'téléphone.') ? 'surpris' : 'triste'; }

  // ---------------- HUD ----------------
  const degats = valeurAnimee(f, [[0, 0], [M(1, 'solides ! »'), 6]], 16);
  const patience = valeurAnimee(f, [[0, 0.85], [M(1, 'foot'), 0.7], [M(1, 'jours.'), 0.5], [M(5, 'mûrit'), 0.72], [M(8, 'téléphone.'), 0.45], [M(9, 'rame.'), 0.38]], 14);
  const alerte = Math.max(0, Math.min(1, (0.75 - patience) / 0.5));

  // le sac en papier sur le plan de travail
  const murHook = interpolate(f, [M(0, 'mûrir') + 4, M(0, 'jour.') + 6], [0, 1], clamp);
  const surPlaques = (
    <g>
      {f < P(1).d && (
        <g>
          <g transform={`translate(${X_SAC},${PLAN_TRAVAIL})`}><SacPapier echelle={1.1} /></g>
          <g transform={`translate(${X_SAC - 40},${PLAN_TRAVAIL - 30})`}><AvocatFruit mur={murHook} echelle={0.9} /></g>
          <g transform={`translate(${X_SAC + 50},${PLAN_TRAVAIL - 20}) rotate(-20)`}><Banane echelle={0.8} /></g>
        </g>
      )}
      {f >= P(8).d && <g transform={`translate(${X_SAC},${PLAN_TRAVAIL})`}><SacPapier echelle={1.1} plein /></g>}
      {f >= P(1).d && f < P(8).d && (
        <g>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1760 + i * 60},${PLAN_TRAVAIL})`}><AvocatFruit echelle={0.6} /></g>)}
        </g>
      )}
    </g>
  );
  // gaz qui s'échappe de la banane dans le hook
  const pSac = ecran(X_SAC, PLAN_TRAVAIL - 120, CAM_SAC);
  const pBobo = ecran(X_BOBO, 900, CAM_LARGE);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Camera plans={plans} largeur={CUISINE_COLOC.largeur} hauteur={CUISINE_COLOC.hauteur}
        secousse={interpolate(f, [M(1, 'invités'), M(1, 'invités') + 3, M(1, 'invités') + 12], [0, 0.5, 0], clamp)}>
        <CuisineColoc frame={f} jour={JOUR} surPlaques={surPlaques}>
          <g transform={`translate(${X_TOI},${SOL_CUISINE})`}>
            <Toi pose={pose} expression={expr} echelle={1.2} cligne={clignement(f)} />
          </g>
          <g transform={`translate(${X_BOBO},${SOL_CUISINE})`}>
            <Bobo pose={poseBobo} expression={exprBobo} sens={-1} echelle={1.2} cligne={clignement(f, 20)} mainAv={mainBobo}
              parle={f >= M(1, "J'ai") && f < M(1, 'On') ? Math.abs(Math.sin(f / 2.5)) * 0.7 : 0} />
          </g>
          {foot && <g transform={`translate(${X_BOBO - 70},${SOL_CUISINE - 40 - hauteurBallon}) rotate(${f * 12})`}><AvocatFruit echelle={0.8} tige={false} /></g>}
        </CuisineColoc>
      </Camera>

      {/* 1. HOOK */}
      {f < P(1).d && f >= M(0, 'gaz') && Array.from({length: 10}).map((_, i) => {
        const t = ((f - M(0, 'gaz')) * 0.02 + i / 10) % 1;
        return <div key={i} style={{position: 'absolute', left: pSac.x + 160 - t * 260 + Math.sin(f / 6 + i) * 20, top: pSac.y + 40 - t * 260, width: 30, height: 30,
          borderRadius: 15, background: '#7dff8a', opacity: 0.8 * (1 - t)}} />;
      })}
      <TexteHook texte="LE GAZ SECRET 🥑💨" fin={56} y={360} />
      <Etiquette a={M(0, 'jour.')} fin={P(1).d - 6} x={540} y={1300} texte="⏱️ MÛR EN 1 JOUR" fond={C.vert} rot={-5} taille={70} />

      {/* 2. SITUATION */}
      <CarteOuverture debut={P(1).d} fin={M(1, "J'ai")} lignes={['MARDI • 18:40', 'Appartement – Coloc', 'Toi, chef guacamole']} y={1110} />
      <BulleParole a={M(1, "J'ai")} fin={M(1, 'foot') - 8} x={pBobo.x - 230} y={pBobo.y + 20} texte="J’ai pris les avocats les plus solides ! 💪" queue="droite" largeur={520} />
      <Etiquette a={M(1, 'foot')} fin={M(1, 'invités') - 4} x={420} y={760} texte="⚽ = 🥑" fond="#fff" rot={-6} taille={90} />
      <Etiquette a={M(1, 'invités')} fin={P(2).d - 6} x={540} y={760} texte="🥳 GUACAMOLE DANS 2 JOURS !" fond={C.jaune} rot={4} taille={50} />

      <SchemaDeuxChoix debut={P(2).d} fin={P(3).d - 4} a1={P(2).d + 2} a2={M(2, 'Soit', 1)} icone1="🛍️" texte1="Sac en papier + une banane" icone2="❄️" texte2="Au frigo pour les « réveiller »" />

      {/* 3. TU FERAIS QUOI ? */}
      <EcranChoix debut={P(3).d - 4} fin={REVELATION + 34} vert="Sac en papier + banane" rouge="Au frigo" bonne="vert" revelation={REVELATION} />

      {/* 4. RÉPONSE + EXPLICATION */}
      <SchemaEthylene debut={REVELATION + 40} fin={P(6).d - 4} aGaz={REVELATION + 40} aSignal={M(4, 'signal')} aBeaucoup={M(4, 'beaucoup.')}
        aSac={P(5).d} aMurit={M(5, 'mûrit')} aRespire={M(5, 'respire,')} aPlastique={M(5, 'plastique')} />
      <SchemaTige debut={P(6).d} fin={P(7).d - 4} aEnleve={M(6, 'enlève')} aVert={M(6, 'Vert')} aMarron={M(6, 'Marron ?')} />
      <CarteJeu debut={P(7).d} fin={P(8).d - 8} surTitre="ASTUCE N° 5" titre="Le frigo = pause ⏸️" y={420} largeur={940}
        detail="Utile quand l’avocat est déjà mûr. Avant, il ne mûrira jamais." />
      <Etiquette a={M(8, 'corbeille')} fin={P(9).d - 4} x={ecran(X_SAC, 1000, CAM_LARGE).x - 120} y={ecran(X_SAC, 1000, CAM_LARGE).y - 140} texte="🍎🍊🍐🍇 TOUT !" fond="#fff" rot={-5} taille={56} />
      <Etiquette a={M(8, 'téléphone.')} fin={P(9).d - 4} x={540} y={1250} texte="📱 … POURQUOI ?!" fond={C.rouge} couleur="#fff" rot={4} taille={64} />
      <Etiquette a={M(9, 'Wi-Fi')} fin={T.fin + 30} x={540} y={760} texte="📶 CHARGEMENT… 🐢" fond="#fff" rot={-4} taille={66} />

      {/* 5. ACCROCHE FINALE */}
      <CarteAbonne debut={M(9, 'rame.') + 8} fin={DUREE_ASTUCE_5} y={1600} />

      <HUD valeur={degats} unite="€" libelle="DÉGÂTS DE BOBO" barre={patience} icone="🏠" alerte={alerte} apparition={4} />
      <SousTitres mots={T.mots} y={1440} />

      {/* ---------------- SONS ---------------- */}
      <Voix src={staticFile('videos/astuce-5/voix.mp3')} pauseS={(donnees as DonneesVoix).pause ?? undefined} ajout={AJOUT} />
      <Ambiance nom="appartement" duree={DUREE_ASTUCE_5} />
      <Musique nom="comique" duree={DUREE_ASTUCE_5} voix={T.segments} />
      <Effet nom="sparkle" a={M(0, 'gaz')} volume={0.4} />
      <Effet nom="pop" a={M(0, 'jour.')} />
      <Effet nom="whoosh" a={P(1).d - 8} duree={24} volume={0.3} />
      <Effet nom="pop" a={M(1, "J'ai")} />
      <Effet nom="whoosh" a={M(1, 'foot') - 6} duree={20} volume={0.3} />
      {[0, 1, 2, 3].map((i) => <Effet key={i} nom="gag-boing" a={M(1, 'foot') - 6 + i * 25} volume={0.3} />)}
      <Effet nom="pop" a={M(1, 'invités')} />
      <Effet nom="whoosh" a={P(2).d} duree={24} volume={0.35} />
      <Effet nom="pop" a={M(2, 'Soit', 1)} />
      <Effet nom="whoosh" a={P(3).d - 4} duree={24} volume={0.4} />
      <Effet nom="clic-bouton" a={P(3).d + 8} />
      <Effet nom="coeur" a={P(3).d + 10} duree={88} volume={0.5} />
      <Effet nom="ding-bonne-reponse" a={REVELATION} volume={0.55} />
      <Effet nom="whoosh" a={REVELATION + 40} duree={24} volume={0.35} />
      <Effet nom="sparkle" a={M(4, 'signal')} volume={0.35} />
      <Effet nom="whoosh" a={P(5).d} duree={20} volume={0.3} />
      <Effet nom="ding-bonne-reponse" a={M(5, 'jours.')} volume={0.25} />
      <Effet nom="buzzer-erreur" a={M(5, 'plastique')} volume={0.3} />
      <Effet nom="whoosh" a={P(6).d} duree={24} volume={0.35} />
      <Effet nom="pop" a={M(6, 'enlève')} />
      <Effet nom="ding-bonne-reponse" a={M(6, 'Vert')} volume={0.3} />
      <Effet nom="buzzer-erreur" a={M(6, 'Marron ?')} volume={0.3} />
      <Effet nom="carte" a={P(7).d} duree={25} />
      <Effet nom="whoosh" a={P(8).d - 8} duree={24} volume={0.3} />
      <Effet nom="pop" a={M(8, 'corbeille')} />
      <Effet nom="gag-boing" a={M(8, 'téléphone.')} volume={0.45} />
      <Effet nom="whoosh" a={P(9).d - 4} duree={20} volume={0.3} />
      <Effet nom="buzzer-erreur" a={M(9, 'rame.')} volume={0.3} />
      <Effet nom="pop" a={M(9, 'rame.') + 8} />
    </AbsoluteFill>
  );
};
