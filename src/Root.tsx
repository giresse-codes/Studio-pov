import {Composition} from 'remotion';
import {Episode1} from './episodes/ep1/Episode';
import {VERSIONS} from './episodes/ep1/versions';
import {Episode2} from './episodes/ep2/Episode';
import {VERSIONS2} from './episodes/ep2/versions';
import {Episode3} from './episodes/ep3/Episode';
import {VERSIONS3} from './episodes/ep3/versions';
import {Episode4} from './episodes/ep4/Episode';
import {VERSIONS4} from './episodes/ep4/versions';
import {Episode5} from './episodes/ep5/Episode';
import {VERSIONS5} from './episodes/ep5/versions';
import {Episode6} from './episodes/ep6/Episode';
import {VERSIONS6} from './episodes/ep6/versions';
import {Episode7} from './episodes/ep7/Episode';
import {Episode8} from './episodes/ep8/Episode';
import {VERSIONS7} from './episodes/ep7/versions';
import {VERSIONS8} from './episodes/ep8/versions';

export const Root: React.FC = () => (
	<>
		<Composition id="ep1" component={Episode1} durationInFrames={Math.round(VERSIONS.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep1-en" component={Episode1} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep2" component={Episode2} durationInFrames={Math.round(VERSIONS2.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep2-en" component={Episode2} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS2.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep3" component={Episode3} durationInFrames={Math.round(VERSIONS3.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep3-en" component={Episode3} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS3.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep4" component={Episode4} durationInFrames={Math.round(VERSIONS4.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep4-en" component={Episode4} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS4.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep5" component={Episode5} durationInFrames={Math.round(VERSIONS5.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep5-en" component={Episode5} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS5.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep6" component={Episode6} durationInFrames={Math.round(VERSIONS6.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep6-en" component={Episode6} defaultProps={{langue: 'en' as const}} durationInFrames={Math.round(VERSIONS6.en.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep7" component={Episode7} durationInFrames={Math.round(VERSIONS7.fr.duree * 30)} fps={30} width={1080} height={1920} />
		<Composition id="ep8" component={Episode8} durationInFrames={Math.round(VERSIONS8.fr.duree * 30)} fps={30} width={1080} height={1920} />
		{/* contrôle : n'importe quelle liste d'images, voir outils/planche.sh */}
		<Composition id="planche1" component={Episode1} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche1-en" component={Episode1} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche2" component={Episode2} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche2-en" component={Episode2} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche3" component={Episode3} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche3-en" component={Episode3} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche4" component={Episode4} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche4-en" component={Episode4} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche5" component={Episode5} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche5-en" component={Episode5} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche6" component={Episode6} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche6-en" component={Episode6} defaultProps={{images: [0], langue: 'en' as const}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche7" component={Episode7} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
		<Composition id="planche8" component={Episode8} defaultProps={{images: [0]}} durationInFrames={1} fps={30} width={1080} height={1920}
			calculateMetadata={({props}) => ({durationInFrames: (props as {images: number[]}).images.length})} />
	</>
);
