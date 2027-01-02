import React from 'react'; import {Composition} from 'remotion'; import {Film} from './Film'; import {DUR} from './cues';
export const Root:React.FC = () => <Composition id="Film" component={Film} durationInFrames={Math.round(DUR*30)} fps={30} width={1920} height={1080} />;
