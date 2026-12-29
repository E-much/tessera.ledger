import React from 'react'; import {Composition} from 'remotion'; import {loadFonts} from './kit'; import {Recap, FRAMES} from './Recap';
loadFonts();
export const Root = () => <Composition id="Recap" component={Recap} durationInFrames={FRAMES} fps={30} width={1920} height={1080} />;
