import {POLICE} from '../test-classe-3d/police';
import {p} from '../test-classe-3d/anim';
import {S} from './objets';

/** Écrans du téléphone pour l'épisode 2 (forfait mobile). Canvas 600x1200. */
type Ctx = CanvasRenderingContext2D;

const fondClair = (ctx: Ctx, l: number, h: number) => {
  ctx.fillStyle = '#F7F4EE';
  ctx.fillRect(0, 0, l, h);
  ctx.fillStyle = S.encre;
  ctx.font = `700 30px ${POLICE}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 40, 50);
};

const centre = (ctx: Ctx, txt: string, x: number, y: number, taille: number, c: string, poids = 800) => {
  ctx.fillStyle = c;
  ctx.font = `${poids} ${taille}px ${POLICE}`;
  ctx.textAlign = 'center';
  ctx.fillText(txt, x, y);
  ctx.textAlign = 'left';
};

/** Écran « mon forfait » : nom, prix mensuel, petites lignes que personne ne lit. */
export const ecranForfait = (titre: string, prix: string, couleur: string, petites = true) => (ctx: Ctx, l: number, h: number) => {
  fondClair(ctx, l, h);
  centre(ctx, 'MON FORFAIT', l / 2, 180, 38, '#8C8578');
  centre(ctx, titre, l / 2, 260, 44, S.encre);
  ctx.fillStyle = couleur;
  ctx.beginPath();
  ctx.roundRect(60, 340, l - 120, 260, 40);
  ctx.fill();
  centre(ctx, prix, l / 2, 450, 120, '#FFFFFF');
  centre(ctx, 'PAR MOIS', l / 2, 545, 34, '#FFFFFF', 700);
  if (petites) {
    ctx.fillStyle = '#C9C1B3';
    for (let i = 0; i < 9; i++) ctx.fillRect(60, 690 + i * 42, (l - 120) * (i % 3 === 2 ? 0.6 : 1), 14);
  }
};

/** Réglages > données mobiles : consommation réelle. */
export const ecranReglages = (t: number) => (ctx: Ctx, l: number, h: number) => {
  fondClair(ctx, l, h);
  ctx.fillStyle = S.encre;
  ctx.font = `800 40px ${POLICE}`;
  ctx.fillText('RÉGLAGES', 40, 140);
  ['Wi-Fi', 'Bluetooth', 'Données mobiles', 'Notifications'].forEach((n, i) => {
    const y = 210 + i * 110;
    const actif = i === 2 && t > 21.3;
    ctx.fillStyle = actif ? '#E3EEF9' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(30, y, l - 60, 90, 20);
    ctx.fill();
    ctx.fillStyle = S.encre;
    ctx.font = `700 32px ${POLICE}`;
    ctx.fillText(n, 60, y + 46);
  });
  const a = p(t, 22.4, 22.9);
  if (a > 0) {
    ctx.globalAlpha = a;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(30, 680, l - 60, 380, 30);
    ctx.fill();
    ctx.fillStyle = '#8C8578';
    ctx.font = `700 28px ${POLICE}`;
    ctx.fillText('CE MOIS-CI', 60, 740);
    ctx.fillStyle = S.bleu;
    ctx.font = `800 96px ${POLICE}`;
    const v = Math.round(22 * p(t, 22.6, 23.6));
    ctx.fillText(`${v} Go`, 60, 850);
    ctx.fillStyle = '#8C8578';
    ctx.font = `700 30px ${POLICE}`;
    ctx.fillText('sur 50 Go payés', 60, 940);
    ctx.fillStyle = '#E6E0D5';
    ctx.fillRect(60, 990, l - 120, 26);
    ctx.fillStyle = S.bleu;
    ctx.fillRect(60, 990, (l - 120) * 0.44 * p(t, 22.6, 23.6), 26);
    ctx.globalAlpha = 1;
  }
};

/** Clavier d'appel : on compose le 3179. */
export const ecranAppel = (t: number) => (ctx: Ctx, l: number, h: number) => {
  fondClair(ctx, l, h);
  const num = '3179';
  const n = Math.floor(p(t, 32.6, 33.5, (x) => x) * num.length + 1e-6);
  centre(ctx, num.slice(0, n) || ' ', l / 2, 230, 110, S.encre);
  const touches = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  touches.forEach((k, i) => {
    const x = 120 + (i % 3) * 180;
    const y = 420 + Math.floor(i / 3) * 150;
    const tape = n > 0 && num[n - 1] === k && t < 33.7;
    ctx.fillStyle = tape ? S.bleu : '#E6E0D5';
    ctx.beginPath();
    ctx.arc(x, y, 58, 0, Math.PI * 2);
    ctx.fill();
    centre(ctx, k, x, y + 2, 50, tape ? '#FFFFFF' : S.encre);
  });
  const appel = p(t, 33.5, 33.8);
  ctx.globalAlpha = 0.4 + 0.6 * appel;
  ctx.fillStyle = S.vert;
  ctx.beginPath();
  ctx.arc(l / 2, 1060, 70, 0, Math.PI * 2);
  ctx.fill();
  centre(ctx, '✆', l / 2, 1064, 70, '#FFFFFF');
  ctx.globalAlpha = 1;
};

/** Écran final : quel est ton prix ? */
export const ecranQuestion = (t: number) => (ctx: Ctx, l: number, h: number) => {
  fondClair(ctx, l, h);
  centre(ctx, 'MON FORFAIT', l / 2, 200, 40, '#8C8578');
  const a = p(t, 40.9, 41.4);
  ctx.globalAlpha = a;
  centre(ctx, '? €', l / 2, 560, 200 + 10 * Math.sin(t * 3), S.or);
  ctx.globalAlpha = 1;
  centre(ctx, 'PAR MOIS', l / 2, 760, 36, '#8C8578', 700);
};
