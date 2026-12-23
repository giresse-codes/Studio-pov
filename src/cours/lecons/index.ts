import type {DonneesLecon} from '../types';
import {cours01} from './cours-01';
import {cours02} from './cours-02';

/* Leçons de la série « Cours en classe » disponibles (une entrée par fichier de données). */
export const LECONS: Record<number, DonneesLecon> = {
  1: cours01,
  2: cours02,
};
