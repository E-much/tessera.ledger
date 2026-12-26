import React from 'react';
import {Composition} from 'remotion';
import {OhmsLaw} from './OhmsLaw';
import {DURATION, FPS} from './timing';
export const Root = () => <Composition id="OhmsLaw" component={OhmsLaw} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} defaultProps={{sound: "sound.m4a", voiceover: null}} />;
