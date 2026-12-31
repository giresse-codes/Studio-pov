import React from 'react';
import {Composition} from 'remotion';
import './lib/fonts';
import {FPS, H, W} from './lib/anim';
import {Test} from './episodes/Test';
import {DevsTeach1a, DUREE_DEVSTEACH_1A} from './episodes/devsteach-1a';
import {DevsTeach1b, DUREE_DEVSTEACH_1B} from './episodes/devsteach-1b';
import {Astuce1a, DUREE_ASTUCE_1A} from './episodes/astuce-1a';
import {Astuce1b, DUREE_ASTUCE_1B} from './episodes/astuce-1b';
import {Survie1a, DUREE_SURVIE_1A} from './episodes/survie-1a';
import {Survie1b, DUREE_SURVIE_1B} from './episodes/survie-1b';
import {DevsTeach2a, DUREE_DEVSTEACH_2A} from './episodes/devsteach-2a';
import {ClasseTest3D} from './test-classe-3d/ClasseTest3D';
import {DUREE as DUREE_CLASSE_3D} from './test-classe-3d/timing';
import {Cours, CoursProps} from './cours/Cours';
import {LECONS} from './cours/lecons';
import {DUREE_EXTRAIT, Sos01Classe, Sos01Extrait, Sos01Tableau} from './sos/sos-01';
import {DUREE_SOS_01, Sos01} from './sos/sos-01/Episode';
import {DUREE_SOS_02, Sos02} from './sos/sos-02/Episode';
import {DUREE_SOS_03, Sos03} from './sos/sos-03/Episode';
import {DUREE_SOS_04, Sos04} from './sos/sos-04/Episode';
import {DUREE_SOS_05, Sos05} from './sos/sos-05/Episode';
import {DUREE_SOS_06, Sos06} from './sos/sos-06/Episode';

export const Root: React.FC = () => (
  <>
    <Composition id="test" component={Test} durationInFrames={15 * FPS} fps={FPS} width={W} height={H} />
    <Composition id="devsteach-1a" component={DevsTeach1a} durationInFrames={DUREE_DEVSTEACH_1A} fps={FPS} width={W} height={H} />
    <Composition id="devsteach-1b" component={DevsTeach1b} durationInFrames={DUREE_DEVSTEACH_1B} fps={FPS} width={W} height={H} />
    <Composition id="astuce-1a" component={Astuce1a} durationInFrames={DUREE_ASTUCE_1A} fps={FPS} width={W} height={H} />
    <Composition id="astuce-1b" component={Astuce1b} durationInFrames={DUREE_ASTUCE_1B} fps={FPS} width={W} height={H} />
    <Composition id="survie-1a" component={Survie1a} durationInFrames={DUREE_SURVIE_1A} fps={FPS} width={W} height={H} />
    <Composition id="survie-1b" component={Survie1b} durationInFrames={DUREE_SURVIE_1B} fps={FPS} width={W} height={H} />
    <Composition id="devsteach-2a" component={DevsTeach2a} durationInFrames={DUREE_DEVSTEACH_2A} fps={FPS} width={W} height={H} />
    <Composition id="ClasseTest3D" component={ClasseTest3D} durationInFrames={DUREE_CLASSE_3D} fps={FPS} width={W} height={H} />
    {/* série DevsTeach « Cours en classe » : --props='{"lecon":N}' */}
    <Composition
      id="Cours"
      component={Cours}
      defaultProps={{lecon: 1} as CoursProps}
      durationInFrames={LECONS[1].duree}
      calculateMetadata={({props}) => ({durationInFrames: LECONS[props.lecon]?.duree ?? LECONS[1].duree})}
      fps={FPS}
      width={W}
      height={H}
    />
    {/* relance : série SOS */}
    <Composition id="sos-01" component={Sos01} durationInFrames={DUREE_SOS_01} fps={FPS} width={W} height={H} />
    <Composition id="sos-02" component={Sos02} durationInFrames={DUREE_SOS_02} fps={FPS} width={W} height={H} />
    <Composition id="sos-03" component={Sos03} durationInFrames={DUREE_SOS_03} fps={FPS} width={W} height={H} />
    <Composition id="sos-04" component={Sos04} durationInFrames={DUREE_SOS_04} fps={FPS} width={W} height={H} />
    <Composition id="sos-05" component={Sos05} durationInFrames={DUREE_SOS_05} fps={FPS} width={W} height={H} />
    <Composition id="sos-06" component={Sos06} durationInFrames={DUREE_SOS_06} fps={FPS} width={W} height={H} />
    <Composition id="sos-01-extrait" component={Sos01Extrait} durationInFrames={DUREE_EXTRAIT} fps={FPS} width={W} height={H} />
    <Composition id="sos-01-tableau" component={Sos01Tableau} durationInFrames={30} fps={FPS} width={W} height={H} />
    <Composition id="sos-01-classe" component={Sos01Classe} durationInFrames={30} fps={FPS} width={W} height={H} />
  </>
);
