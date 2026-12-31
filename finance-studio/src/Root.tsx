import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from './style';
import {Calibrage, DUREE_CALIBRAGE} from './videos/Calibrage';
import {Finance01, DUREE_F01} from './videos/Finance01';
import {Finance02, DUREE_F02} from './videos/Finance02';
import {Finance03, DUREE_F03} from './videos/Finance03';
import {Finance04, DUREE_F04} from './videos/Finance04';
import {Finance05, DUREE_F05} from './videos/Finance05';
import {Finance06, DUREE_F06} from './videos/Finance06';
import {Finance07, DUREE_F07} from './videos/Finance07';
import {Finance08, DUREE_F08} from './videos/Finance08';
import {Finance09, DUREE_F09} from './videos/Finance09';
import {Finance10, DUREE_F10} from './videos/Finance10';
import {Finance11, DUREE_F11} from './videos/Finance11';
import {Finance12, DUREE_F12} from './videos/Finance12';
import {Finance13, DUREE_F13} from './videos/Finance13';
import {Finance14, DUREE_F14} from './videos/Finance14';
import {Finance15, DUREE_F15} from './videos/Finance15';
import {FinanceChristmas01, DUREE_FC01} from './videos/FinanceChristmas01';
import {FinanceChristmas02, DUREE_FC02} from './videos/FinanceChristmas02';
import {FinanceChristmas03, DUREE_FC03} from './videos/FinanceChristmas03';
import {NewFinance01, DUREE_NF01} from './newfinance/NewFinance01';
import {NewFinance02, DUREE_NF02} from './newfinance/NewFinance02';
import {NewFinance03, DUREE_NF03} from './newfinance/NewFinance03';
import {NewFinance04, DUREE_NF04} from './newfinance/NewFinance04';
import {NewFinance05, DUREE_NF05} from './newfinance/NewFinance05';
import {NewFinance06, DUREE_NF06} from './newfinance/NewFinance06';
import {NewFinance07, DUREE_NF07} from './newfinance/NewFinance07';
import {NewFinance08, DUREE_NF08} from './newfinance/NewFinance08';
import {NewFinance09, DUREE_NF09} from './newfinance/NewFinance09';
import {NewFinance10, DUREE_NF10} from './newfinance/NewFinance10';
import {NewFinance11, DUREE_NF11} from './newfinance/NewFinance11';
import {NewFinance12, DUREE_NF12} from './newfinance/NewFinance12';
import {Cash02, DUREE_CASH02} from './cash/Cash02';
import {Finance500Ep01, DUREE_F500_01} from './serie-500/Finance500Ep01';
import {Serie500Episode02, DUREE_S500_02} from './serie-500/Episode02';
import {Cash01, DUREE_CASH01} from './cash/Cash01';
import {ClasseTest3D, DUREE_CLASSE_TEST} from './test-classe-3d/ClasseTest3D';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="cash-02" component={Cash02} durationInFrames={Math.round(DUREE_CASH02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Calibrage" component={Calibrage} durationInFrames={Math.round(DUREE_CALIBRAGE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-01" component={Finance01} durationInFrames={Math.round(DUREE_F01 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-02" component={Finance02} durationInFrames={Math.round(DUREE_F02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-03" component={Finance03} durationInFrames={Math.round(DUREE_F03 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-04" component={Finance04} durationInFrames={Math.round(DUREE_F04 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-05" component={Finance05} durationInFrames={Math.round(DUREE_F05 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-06" component={Finance06} durationInFrames={Math.round(DUREE_F06 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-07" component={Finance07} durationInFrames={Math.round(DUREE_F07 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-08" component={Finance08} durationInFrames={Math.round(DUREE_F08 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-09" component={Finance09} durationInFrames={Math.round(DUREE_F09 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-10" component={Finance10} durationInFrames={Math.round(DUREE_F10 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-11" component={Finance11} durationInFrames={Math.round(DUREE_F11 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-12" component={Finance12} durationInFrames={Math.round(DUREE_F12 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-13" component={Finance13} durationInFrames={Math.round(DUREE_F13 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-14" component={Finance14} durationInFrames={Math.round(DUREE_F14 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="finance-15" component={Finance15} durationInFrames={Math.round(DUREE_F15 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="financechristmas-01" component={FinanceChristmas01} durationInFrames={Math.round(DUREE_FC01 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="financechristmas-02" component={FinanceChristmas02} durationInFrames={Math.round(DUREE_FC02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="financechristmas-03" component={FinanceChristmas03} durationInFrames={Math.round(DUREE_FC03 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-01" component={NewFinance01} durationInFrames={Math.round(DUREE_NF01 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-02" component={NewFinance02} durationInFrames={Math.round(DUREE_NF02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-03" component={NewFinance03} durationInFrames={Math.round(DUREE_NF03 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-04" component={NewFinance04} durationInFrames={Math.round(DUREE_NF04 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-05" component={NewFinance05} durationInFrames={Math.round(DUREE_NF05 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-06" component={NewFinance06} durationInFrames={Math.round(DUREE_NF06 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-07" component={NewFinance07} durationInFrames={Math.round(DUREE_NF07 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-08" component={NewFinance08} durationInFrames={Math.round(DUREE_NF08 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-09" component={NewFinance09} durationInFrames={Math.round(DUREE_NF09 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-10" component={NewFinance10} durationInFrames={Math.round(DUREE_NF10 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-11" component={NewFinance11} durationInFrames={Math.round(DUREE_NF11 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="newfinance-12" component={NewFinance12} durationInFrames={Math.round(DUREE_NF12 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="cash-01" component={Cash01} durationInFrames={Math.round(DUREE_CASH01 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="ClasseTest3D" component={ClasseTest3D} durationInFrames={DUREE_CLASSE_TEST * FPS} fps={FPS} width={W} height={H} />
    <Composition id="finance500-01" component={Finance500Ep01} durationInFrames={Math.round(DUREE_F500_01 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="serie500-02" component={Serie500Episode02} durationInFrames={Math.round(DUREE_S500_02 * FPS)} fps={FPS} width={W} height={H} />
  </>
);
