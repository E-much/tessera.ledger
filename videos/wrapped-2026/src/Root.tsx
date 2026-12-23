import React from "react"; import {Composition} from "remotion"; import {Wrapped} from "./Wrapped"; import cfg from "../wrapped.config.json";
// Wrapped = the video. WrappedSlots = same video, but unfilled stats show as empty slots instead of their stand-in number.
export const Root = () => <>
  <Composition id="Wrapped" component={Wrapped} durationInFrames={1200} fps={30} width={1920} height={1080} defaultProps={{cfg, slots: false}} />
  <Composition id="WrappedSlots" component={Wrapped} durationInFrames={1200} fps={30} width={1920} height={1080} defaultProps={{cfg, slots: true}} />
</>;
