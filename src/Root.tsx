import {Composition} from 'remotion';
import {DUREE, Episode1} from './episodes/ep1/Episode';

export const Root: React.FC = () => (
	<Composition id="ep1" component={Episode1} durationInFrames={Math.round(DUREE * 30)} fps={30} width={1080} height={1920} />
);
