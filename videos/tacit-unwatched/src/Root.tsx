import React from 'react'; import {Composition} from 'remotion'; import {DUR, Film} from './Film';
export const Root:React.FC = () => <Composition id="Film" component={Film} durationInFrames={DUR*30} fps={30} width={1920} height={1080} />;
