import type React from 'react';
import type {Effet} from '../lib/son';
import type {Mot} from '../ui/SousTitres';
import type {PlanCam} from './Camera';
import type {PoseProf} from './Personnages';

/** Réactions d'un élève (Léo ou Inès) : main levée, regard, bulle */
export type ReactionsEleve = {
  leveMain?: number;
  baisseMain?: number;
  tourneTete?: number;
  tourneTeteFin?: number;
  bulle?: {lignes: string[]; debut: number; fin: number};
};

/** Fichier de données d'une leçon de la série « Cours en classe » */
export type DonneesLecon = {
  numero: number;
  hook: string; // affiché en entier dès la 1re demi-seconde
  hookFin?: number; // frame où le hook a fini de s'effacer (défaut : 3,5 s)
  titreSuivant: string; // fin : titre de la leçon suivante
  titreSuivantDebut: number;
  question?: {titre: string; detail?: string; debut: number; fin: number};
  voix: string; // chemin dans public/
  mots: Mot[];
  motsCles: string[];
  sousTitresY?: number; // hauteur des sous-titres (défaut 1440), à baisser si le tableau a du texte en bas
  duree: number; // frames
  plans: PlanCam[];
  poseProf: (f: number) => PoseProf;
  Tableau: React.FC; // contenu du tableau (code, schémas) synchronisé sur la voix
  Decor?: React.FC; // objets propres à la leçon dans la salle (ex. le cahier d'Inès)
  leo?: ReactionsEleve;
  ines?: ReactionsEleve;
  effets?: Effet[];
};
