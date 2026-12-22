import {Composition} from 'remotion';
import {DUREE, Episode1} from './episodes/ep1/Episode';

export const Root: React.FC = () => (
	<>
		<Composition id="ep1" component={Episode1} durationInFrames={Math.round(DUREE * 30)} fps={30} width={1080} height={1920} />
		{/* contrôle : n'importe quelle liste d'images, voir outils/planche.sh */}
		<Composition id="planche" component={Episode1} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
	</>
);
