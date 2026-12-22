import React from 'react';
import {Composition} from 'remotion';
import {loadFonts} from './kit'; import {V1, V1_FRAMES} from './V1'; import {V2, V2_FRAMES} from './V2'; import {V3, V3_FRAMES} from './V3'; import {V4, V4_FRAMES} from './V4';
loadFonts();
export const Root = () => <>{([['V1',V1,V1_FRAMES],['V2',V2,V2_FRAMES],['V3',V3,V3_FRAMES],['V4',V4,V4_FRAMES]] as const).map(([id, c, d]) => <Composition key={id} id={id} component={c} durationInFrames={d} fps={30} width={1920} height={1080} />)}</>;
