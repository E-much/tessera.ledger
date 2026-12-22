import {Composition} from 'remotion';
import {Main} from './Main';
import {TOTAL} from './kit';
export const Root = () => <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
