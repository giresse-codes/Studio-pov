// @types/react 19 lit les éléments JSX dans React.JSX : on y déclare ceux de @react-three/fiber v8.
import type {ThreeElements} from '@react-three/fiber';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
