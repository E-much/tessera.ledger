---
name: after-effects-scripting
description: Help with Adobe After Effects motion graphics — expressions (wiggle, loopOut, inertial bounce, linking, sliders), ExtendScript/JSX automation scripts, MOGRT/Essential Graphics templates, Bodymovin export to Lottie, and recreating AE-style effects in code. Use when the user mentions After Effects, AE, expressions, .jsx/.aep, or Premiere motion templates.
---

# After Effects expressions and scripting

## Essential expressions
```js
wiggle(2, 15)                                // freq, amplitude
loopOut("cycle")  /  loopOut("pingpong")     // repeat keyframes
time * 90                                    // constant rotation deg/s
// inertial bounce / overshoot after last keyframe
amp=.06; freq=2.5; decay=5; n=0;
if (numKeys>0){n=nearestKey(time).index; if(key(n).time>time) n--;}
if (n>0){t=time-key(n).time; v=velocityAtTime(key(n).time-thisComp.frameDuration/10);
 value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);} else value;
// slider-driven
effect("Amount")("Slider")
// follow another layer with delay
thisComp.layer("Leader").transform.position.valueAtTime(time-0.1)
// auto-size box to text
s=thisComp.layer("Text").sourceRectAtTime(); [s.width+40, s.height+20]
// counter
Math.round(linear(time, 0, 2, 0, 1250)).toLocaleString()
// stagger by layer index
d=(index-1)*0.05; valueAtTime(time-d)
```
Use `ease()`/`easeIn()`/`easeOut()`/`linear()` for remaps. Graph editor: set keyframes to Easy Ease then pull influence to 70–90% for expo-like motion.

## ExtendScript (File > Scripts > Run Script File)
```js
app.beginUndoGroup("Make lower third");
var comp = app.project.items.addComp("LowerThird", 1920, 1080, 1, 5, 30);
var bar = comp.layers.addShape(); bar.name = "Bar";
var txt = comp.layers.addText("Name Surname");
var p = txt.property("Transform").property("Position");
p.setValueAtTime(0, [-400, 900]); p.setValueAtTime(0.6, [200, 900]);
p.setTemporalEaseAtKey(2, [new KeyframeEase(0, 85)]);
comp.openInViewer();
app.endUndoGroup();
```
Batch tasks: loop `app.project.items`, replace text from CSV, add to render queue (`app.project.renderQueue.items.add(comp)`).

## Other
- Export to web: Bodymovin/LottieFiles plugin → see `lottie-animation`.
- MOGRT: expose properties in Essential Graphics; drive with sliders/text.
- Rebuilding AE designs in code: map keyframes+easing to Remotion `interpolate` with matching beziers (`remotion-video`).
