import React from 'react';
import {Composition} from 'remotion';
import {Hook} from './Hook';

export const Root: React.FC = () => (
  <>
    <Composition id="Hook" component={Hook} durationInFrames={450} fps={30} width={1920} height={1080} defaultProps={{blur: true}} />
    <Composition id="HookPreview" component={Hook} durationInFrames={450} fps={30} width={1920} height={1080} defaultProps={{blur: false}} />
  </>
);
