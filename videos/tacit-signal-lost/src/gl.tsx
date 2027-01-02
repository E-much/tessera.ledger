import React, {useEffect, useLayoutEffect, useRef, useState} from 'react'; import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as T from 'three'; import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'; import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'; import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Kit = {hand:T.Object3D; tex:Record<string, T.Texture>; env:(r:T.WebGLRenderer, warm?:number) => T.Texture};
const cache:{p?:Promise<Kit>} = {};
/** Studio made of strip lights, so black glass and skin pick up long orange and white edges. */
const env = (r:T.WebGLRenderer, warm = 1) => { const s = new T.Scene(), add = (c:string, i:number, p:[number,number,number], z:[number,number,number]) => { const m = new T.Mesh(new T.BoxGeometry(...z), new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)})); m.position.set(...p); s.add(m); };
  s.background = new T.Color('#020202'); add('#ff8a1e', 16*warm, [-9, 2, -3], [.5, 12, 5]); add('#ffb066', 9*warm, [9, 1, -4], [.5, 12, 3]); add('#fff1e0', 5, [3, 10, 2], [7, .4, 2]); add('#ffffff', 1.1, [-5, 3, 9], [1.2, 9, .3]);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .015).texture; g.dispose(); return t; };
const TEX = ['send-0','send-1','coin-eth','coin-tac','coin-dai','coin-wsteth'];
export const loadKit = () => cache.p ??= (async () => { const g = await new GLTFLoader().loadAsync(staticFile('hand.glb')), tl = new T.TextureLoader(), tex:Record<string, T.Texture> = {};
  await Promise.all(TEX.map(async (n) => { const t = await tl.loadAsync(staticFile(`app/${n}.png`)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; tex[n] = t; }));
  await document.fonts.ready; return {hand:g.scene, tex, env}; })();

/** One WebGL layer. `make` builds the scene once, its returned function poses it for a frame. */
export const Stage:React.FC<{make:(k:Kit, s:T.Scene, c:T.PerspectiveCamera, r:T.WebGLRenderer) => (f:number) => void; style?:React.CSSProperties; exposure?:number}> = ({make, style, exposure = 1}) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [draw, setDraw] = useState<null | ((f:number) => void)>(null), [h] = useState(() => delayRender('3d', {timeoutInMilliseconds:110000}));
  useEffect(() => { let r:T.WebGLRenderer, dead = false; loadKit().then((k) => { if (dead) return; r = new T.WebGLRenderer({canvas:ref.current!, alpha:true, antialias:true, preserveDrawingBuffer:true}); r.setSize(1920, 1080, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = exposure;
    const s = new T.Scene(), c = new T.PerspectiveCamera(28, 16/9, .1, 100); c.position.z = 10; const u = make(k, s, c, r); setDraw(() => (n:number) => { u(n); r.render(s, c); }); }); return () => { dead = true; r?.dispose(); r?.forceContextLoss(); }; }, []);
  useLayoutEffect(() => { if (!draw) return; const d = delayRender('draw'); draw(f); continueRender(d); continueRender(h); }, [f, draw]);
  return <canvas ref={ref} width={1920} height={1080} style={{position:'absolute', inset:0, width:1920, height:1080, ...style}} />; };

const rr = (w:number, h:number, r:number) => { const s = new T.Shape(), x = -w/2, y = -h/2; s.moveTo(x+r, y); s.lineTo(x+w-r, y); s.absarc(x+w-r, y+r, r, -Math.PI/2, 0, false); s.lineTo(x+w, y+h-r); s.absarc(x+w-r, y+h-r, r, 0, Math.PI/2, false); s.lineTo(x+r, y+h); s.absarc(x+r, y+h-r, r, Math.PI/2, Math.PI, false); s.lineTo(x, y+r); s.absarc(x+r, y+r, r, Math.PI, Math.PI*1.5, false); return s; };
/** Phone 1.5 x 3.16 units, screen facing +z. */
export const phone = (map:T.Texture) => { const g = new T.Group(), W = 1.5, H = 3.16, D = .17;
  const body = new T.ExtrudeGeometry(rr(W - .05, H - .05, .235), {depth:D - .05, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:5, curveSegments:24}); body.translate(0, 0, -(D - .05)/2);
  g.add(new T.Mesh(body, new T.MeshStandardMaterial({color:'#2a2622', metalness:1, roughness:.24})));
  const face = (w:number, h:number, r:number, z:number, m:T.Material) => { const q = new T.ShapeGeometry(rr(w, h, r), 24), p = q.attributes.position, uv = new Float32Array(p.count*2); for (let i = 0; i < p.count; i++) { uv[i*2] = p.getX(i)/w + .5; uv[i*2+1] = p.getY(i)/h + .5; } q.setAttribute('uv', new T.BufferAttribute(uv, 2)); const e = new T.Mesh(q, m); e.position.z = z; g.add(e); return e; };
  face(W - .03, H - .03, .24, D/2 + .002, new T.MeshStandardMaterial({color:'#000', roughness:.08, metalness:.2}));
  const mat = new T.MeshBasicMaterial({map, toneMapped:false}); face(W - .1, H - .1, .205, D/2 + .005, mat); face(.4, .115, .057, D/2 + .008, new T.MeshBasicMaterial({color:'#000'})).position.y = H/2 - .16;
  const gl = new T.MeshPhysicalMaterial({color:'#000', transparent:true, opacity:.10, roughness:.04, clearcoat:1, envMapIntensity:1.3}); face(W - .1, H - .1, .205, D/2 + .011, gl);
  const cam = new T.Mesh(new RoundedBoxGeometry(.66, .7, .07, 5, .16), new T.MeshStandardMaterial({color:'#15120f', metalness:.8, roughness:.25})); cam.position.set(.33, 1.1, -D/2 - .02); g.add(cam);
  [[.17, 1.27],[.17, .94],[.49, 1.1]].forEach(([x, y]) => { const l = new T.Mesh(new T.CylinderGeometry(.125, .125, .07, 32), new T.MeshStandardMaterial({color:'#050505', metalness:.9, roughness:.12})); l.rotation.x = Math.PI/2; l.position.set(x, y, -D/2 - .07); g.add(l); });
  return Object.assign(g, {screen:mat}); };

export const skin = () => new T.MeshPhysicalMaterial({color:'#0b0908', roughness:.33, metalness:.35, clearcoat:.5, clearcoatRoughness:.3});
export type Pose = {curl:number[][]; spread?:number[]; thumb?:number[][]};
/** Right hand, 1 unit = 47 mm, with a forearm. Fingers point to +y and the palm faces +z. */
export const hand = (k:Kit) => { const o = clone(k.hand), root = new T.Group(), inner = new T.Group(), m = skin(), B:Record<string, T.Bone> = {}, q0:Record<string, T.Quaternion> = {};
  o.traverse((x:any) => { if (x.isMesh) { x.material = m; x.frustumCulled = false; } if (x.isBone) B[x.name] = x; }); o.updateMatrixWorld(true);
  // the file ships loose joints: link them into fingers so a knuckle carries what is above it
  const P = ['metacarpal','phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'];
  ['thumb','index-finger','middle-finger','ring-finger','pinky-finger'].forEach((n) => { let a = B.wrist; P.forEach((j) => { const b = B[`${n}-${j}`]; if (b) { a.attach(b); a = b; } }); });
  Object.keys(B).forEach((n) => { q0[n] = B[n].quaternion.clone(); });
  inner.add(o); inner.quaternion.setFromEuler(new T.Euler(0, 0, -Math.PI/2)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI/2, 0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2, 0, 0))); inner.scale.setScalar(21); root.add(inner);
  const F = ['index','middle','ring','pinky'], J = ['phalanx-proximal','phalanx-intermediate','phalanx-distal'], e = new T.Euler(), q = new T.Quaternion();
  const set = (n:string, x:number, y = 0, z = 0) => { const b = B[n]; if (b) b.quaternion.copy(q0[n]).multiply(q.setFromEuler(e.set(x, y, z))); };
  const pose = (p:Pose) => { F.forEach((f, i) => J.forEach((j, n) => set(`${f}-finger-${j}`, p.curl[i][n], n ? 0 : p.spread?.[i] ?? 0))); ['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal'].forEach((n, i) => set(n, ...((p.thumb?.[i] ?? [0, 0, 0]) as [number, number, number]))); };
  const pts = [[.56,.35],[.59,0],[.62,-.8],[.72,-2],[.86,-3.4],[.95,-5],[.98,-9]].map(([x, y]) => new T.Vector2(x, y)).reverse(), arm = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(60), 48), m); arm.scale.z = .74;
  root.updateMatrixWorld(true); const w = B.wrist.getWorldPosition(new T.Vector3()); arm.position.set(w.x, w.y - .1, w.z); root.add(arm);
  const off = w.clone(); root.children.forEach((x) => x.position.sub(off)); // wrist at the origin
  return {root, pose, arm, bones:B, mat:m}; };

export const load = (src:string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error('image ' + src)); i.src = staticFile(src); });
export const Live:React.FC<{make:(k:Kit, s:T.Scene, c:T.PerspectiveCamera, r:T.WebGLRenderer) => (f:number) => Promise<void> | void; style?:React.CSSProperties; fov?:number}> = ({make, style, fov = 32}) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [draw, setDraw] = useState<null | ((f:number) => Promise<void>)>(null), [h] = useState(() => delayRender('live', {timeoutInMilliseconds:110000}));
  useEffect(() => { let r:T.WebGLRenderer, dead = false; loadKit().then((k) => { if (dead) return; r = new T.WebGLRenderer({canvas:ref.current!, alpha:true, antialias:true, preserveDrawingBuffer:true}); r.setSize(1920, 1080, false); r.toneMapping = T.ACESFilmicToneMapping;
    const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 16/9, .05, 120), u = make(k, s, c, r); setDraw(() => async (n:number) => { await u(n); r.render(s, c); }); }); return () => { dead = true; r?.dispose(); r?.forceContextLoss(); }; }, []);
  useLayoutEffect(() => { if (!draw) return; const d = delayRender('live frame', {timeoutInMilliseconds:110000}); draw(f).then(() => { continueRender(d); continueRender(h); }); }, [f, draw]);
  return <canvas ref={ref} width={1920} height={1080} style={{position:'absolute', inset:0, width:1920, height:1080, ...style}} />; };
