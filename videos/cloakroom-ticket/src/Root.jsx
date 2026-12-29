import React from 'react'; import {Composition} from 'remotion'; import {Main} from './Main.jsx';
export const Root = () => <Composition id="Main" component={Main} durationInFrames={135 * 30} fps={30} width={1080} height={1920} />;
