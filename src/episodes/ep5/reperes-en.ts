import {plans} from './scenes';
import {instants, VERSIONS5} from './versions';

const S = instants(VERSIONS5.en), P = plans(S);
/** Pour outils/sons5.py : les bruitages suivent les mêmes instants que l'image. */
export const SONS5_EN = {duree: VERSIONS5.en.duree, plans: P.map((p) => p.debut), metresFin: P[P.findIndex((p) => p.nom === 'metres') + 1].debut, ...S};
