import {POLICE} from '../test-classe-3d/police';
import {p} from '../test-classe-3d/anim';
import {S} from './objets';

/** Contenus d'écran du téléphone (dessinés dans un canvas 600x1200), fonctions du temps t. */

type Ctx = CanvasRenderingContext2D;

const statut = (ctx: Ctx, l: number, clair = true) => {
  ctx.fillStyle = clair ? '#FFFFFF' : S.encre;
  ctx.font = `700 30px ${POLICE}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 40, 50);
  ctx.textAlign = 'right';
  ctx.fillText('▮▮▮', l - 40, 50);
  ctx.textAlign = 'left';
};

/** Écran d'accueil : grille d'applis pastel. `vides` = cases dont l'appli est sortie du téléphone. */
export const ecranAccueil = (vides: number[] = []) => (ctx: Ctx, l: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#2B2F4A');
  g.addColorStop(1, '#4A3F5E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, l, h);
  statut(ctx, l);
  const couleurs = ['#E0533D', '#3E9E6B', '#4F86C6', '#8A6BBE', '#F2A65A', '#81B29A', '#F4A9A0', '#E9A93A', '#6C8EAD', '#D9734E', '#9FD3E8', '#F2CC8F', '#3D405B', '#C46A8F', '#7FB069', '#E07A5F'];
  for (let i = 0; i < 16; i++) {
    const c = i % 4;
    const r = Math.floor(i / 4);
    const x = 50 + c * 130;
    const y = 160 + r * 170;
    if (vides.includes(i)) {
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.setLineDash([10, 10]);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x, y, 100, 100, 24);
      ctx.stroke();
      ctx.setLineDash([]);
      continue;
    }
    ctx.fillStyle = couleurs[i];
    ctx.beginPath();
    ctx.roundRect(x, y, 100, 100, 24);
    ctx.fill();
  }
  // dock
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(30, h - 190, l - 60, 150, 40);
  ctx.fill();
};

export type LignePrelevement = {nom: string; montant: string; apparition: number};

export const LIGNES: LignePrelevement[] = [
  {nom: 'STREAMING', montant: '-13,49 €', apparition: 26.55},
  {nom: 'APPLI SPORT', montant: '-9,99 €', apparition: 26.95},
  {nom: 'PHOTOS CLOUD', montant: '-4,99 €', apparition: 27.3},
  {nom: 'ESSAI GRATUIT', montant: '-7,99 €', apparition: 27.6},
  {nom: 'MUSIQUE', montant: '-10,99 €', apparition: 27.9},
];

/** Appli bancaire : recherche « prélèvement », liste, puis la question. */
export const ecranBanque = (t: number) => (ctx: Ctx, l: number, h: number) => {
  ctx.fillStyle = '#F7F4EE';
  ctx.fillRect(0, 0, l, h);
  // en-tête
  ctx.fillStyle = S.vert;
  ctx.fillRect(0, 0, l, 250);
  statut(ctx, l);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 34px ${POLICE}`;
  ctx.fillText('MA BANQUE', 40, 120);
  ctx.font = `800 56px ${POLICE}`;
  ctx.fillText('1 248,30 €', 40, 195);

  // barre de recherche
  const focus = p(t, 24.6, 24.85);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = focus > 0.5 ? S.bleu : '#D8D2C6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(30, 285, l - 60, 90, 45);
  ctx.fill();
  ctx.stroke();
  const mot = 'prélèvement';
  const n = Math.floor(p(t, 24.92, 25.75, (x) => x) * mot.length + 1e-6);
  ctx.font = `700 38px ${POLICE}`;
  ctx.fillStyle = n ? S.encre : '#A39B8C';
  ctx.fillText(n ? mot.slice(0, n) : 'Rechercher…', 70, 332);
  if (focus > 0.5 && t < 26.2 && Math.floor(t * 3) % 2 === 0) {
    const w = ctx.measureText(n ? mot.slice(0, n) : '').width;
    ctx.fillStyle = S.bleu;
    ctx.fillRect(72 + w, 305, 4, 52);
  }

  // lignes
  const balayage = p(t, 28.85, 29.9, (x) => x) * LIGNES.length; // « pour chaque ligne »
  LIGNES.forEach((li, i) => {
    const a = p(t, li.apparition, li.apparition + 0.25);
    if (a <= 0) return;
    const y = 420 + i * 125 + (1 - a) * 20;
    ctx.globalAlpha = a;
    const actif = balayage > i && balayage < i + 1.4;
    ctx.fillStyle = actif ? '#FFF0CF' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(30, y, l - 60, 105, 22);
    ctx.fill();
    ctx.fillStyle = ['#E0533D', '#3E9E6B', '#4F86C6', '#8A6BBE', '#F2A65A'][i];
    ctx.beginPath();
    ctx.roundRect(52, y + 22, 60, 60, 16);
    ctx.fill();
    ctx.fillStyle = S.encre;
    ctx.font = `800 30px ${POLICE}`;
    ctx.fillText(li.nom, 135, y + 40);
    ctx.font = `700 24px ${POLICE}`;
    ctx.fillStyle = '#8C8578';
    ctx.fillText('chaque mois', 135, y + 76);
    ctx.textAlign = 'right';
    ctx.fillStyle = S.rouge;
    ctx.font = `800 32px ${POLICE}`;
    ctx.fillText(li.montant, l - 55, y + 54);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  });

  // la question, en carte par-dessus
  const q = p(t, 31.15, 31.5);
  if (q > 0) {
    ctx.fillStyle = `rgba(30,30,45,${0.45 * q})`;
    ctx.fillRect(0, 0, l, h);
    const y = h - 520 * q;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(20, y, l - 40, 500, 40);
    ctx.fill();
    ctx.fillStyle = S.encre;
    ctx.textAlign = 'center';
    ctx.font = `800 40px ${POLICE}`;
    ctx.fillText('JE L’AI UTILISÉ', l / 2, y + 95);
    ctx.fillText('CE MOIS-CI ?', l / 2, y + 150);
    const non = p(t, 33.85, 34.1);
    [
      ['OUI', S.vert, 0],
      ['NON', S.rouge, non],
    ].forEach(([txt, c, sel], i) => {
      const bx = 60 + i * 250;
      ctx.fillStyle = (sel as number) > 0.5 ? (c as string) : '#FFFFFF';
      ctx.strokeStyle = c as string;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(bx, y + 240, 230, 110, 30);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = (sel as number) > 0.5 ? '#FFFFFF' : (c as string);
      ctx.font = `800 44px ${POLICE}`;
      ctx.fillText(txt as string, bx + 115, y + 297);
    });
    ctx.textAlign = 'left';
  }
};

/** Écran final : « combien ? » */
export const ecranFin = (t: number) => (ctx: Ctx, l: number, h: number) => {
  ctx.fillStyle = '#F7F4EE';
  ctx.fillRect(0, 0, l, h);
  statut(ctx, l, false);
  ctx.textAlign = 'center';
  ctx.fillStyle = S.encre;
  ctx.font = `800 40px ${POLICE}`;
  ctx.fillText('TES ABONNEMENTS', l / 2, 260);
  const a = p(t, 48.5, 49.0);
  ctx.globalAlpha = a;
  ctx.fillStyle = S.or;
  ctx.font = `800 ${380 + 20 * Math.sin(t * 3)}px ${POLICE}`;
  ctx.fillText('?', l / 2, 650);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8C8578';
  ctx.font = `700 30px ${POLICE}`;
  ctx.fillText('dis-le en commentaire', l / 2, 1000);
  ctx.textAlign = 'left';
};
