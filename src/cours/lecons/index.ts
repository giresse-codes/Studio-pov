import type {DonneesLecon} from '../types';
import {cours01} from './cours-01';
import {cours02} from './cours-02';
import {cours03} from './cours-03';
import {cours04} from './cours-04';
import {cours05} from './cours-05';
import {cours06} from './cours-06';
import {cours07} from './cours-07';

/* Leçons de la série « Cours en classe » disponibles (une entrée par fichier de données). */
export const LECONS: Record<number, DonneesLecon> = {
  1: cours01,
  2: cours02,
  3: cours03,
  4: cours04,
  5: cours05,
  6: cours06,
  7: cours07,
};
