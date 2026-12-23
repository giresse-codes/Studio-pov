import {Composition} from 'remotion';
import {DUREE, Episode1} from './episodes/ep1/Episode';
import {DUREE2, Episode2} from './episodes/ep2/Episode';
import {DUREE3, Episode3} from './episodes/ep3/Episode';

export const Root: React.FC = () => (
	<>
		<Composition id="ep1" component={Episode1} durationInFrames={Math.round(DUREE * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep2" component={Episode2} durationInFrames={Math.round(DUREE2 * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep3" component={Episode3} durationInFrames={Math.round(DUREE3 * 30)} fps={30} width={1080} height={1920} />
		{/* contrôle : n'importe quelle liste d'images, voir outils/planche.sh */}
		<Composition id="planche1" component={Episode1} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche2" component={Episode2} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche3" component={Episode3} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
	</>
);
