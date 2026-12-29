// HDR beauty pass -> ambient occlusion + depth of field -> bloom -> grade
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm = (uniforms, fragmentShader) => new FullScreenQuad(new THREE.ShaderMaterial({uniforms, vertexShader: vs, fragmentShader, depthTest: false, depthWrite: false}));
const U = (value) => ({value});
export const makePost = (r, w, h) => {
  const H = {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}, rt = (k, o = {}) => new THREE.WebGLRenderTarget(Math.round(w / k), Math.round(h / k), {...H, depthBuffer: false, ...o});
  const base = new THREE.WebGLRenderTarget(w, h, {...H, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType)}), ao = rt(2), dof = rt(1), b = [[4], [8], [16], [32]].map(([k]) => [rt(k), rt(k)]);
  const Z = 'uniform sampler2D tD;uniform float n,f; float Zv(vec2 p){float d=texture2D(tD,p).x;return n*f/(f-d*(f-n));}';
  const qAo = sm({tD: U(base.depthTexture), n: U(.1), f: U(100), tanF: U(1), asp: U(w / h)}, `varying vec2 u;uniform float tanF,asp;${Z}
   vec3 P(vec2 p){float z=Zv(p);return vec3((p*2.-1.)*vec2(asp,1.)*tanF*z,-z);} void main(){ vec3 p=P(u); if(-p.z>70.){gl_FragColor=vec4(1.);return;} vec2 e=vec2(1./${w}.,1./${h}.)*2.; vec3 dx1=P(u+vec2(e.x,0))-p,dx0=p-P(u-vec2(e.x,0)),dy1=P(u+vec2(0,e.y))-p,dy0=p-P(u-vec2(0,e.y)); vec3 N=normalize(cross(abs(dx1.z)<abs(dx0.z)?dx1:dx0,abs(dy1.z)<abs(dy0.z)?dy1:dy0));
   float rnd=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.; float R=1.5/(tanF*-p.z)*.5; R=clamp(R,.004,.12); for(int i=0;i<12;i++){float a=rnd+float(i)*2.4,q=sqrt((float(i)+.5)/12.); vec3 s=P(u+vec2(cos(a)/asp,sin(a))*R*q)-p; float l=length(s); o+=max(dot(N,s)/(l+.001)-.08,0.)*smoothstep(1.9,.2,l);} gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.1,0.,1.)),1.);} `);
  // colour with contact shadow + depth packed once, so each blur tap is a single lookup
  const pre = rt(1), qPre = sm({tC: U(base.texture), tA: U(ao.texture), tD: U(base.depthTexture), n: U(.1), f: U(100)}, `varying vec2 u;uniform sampler2D tC,tA;${Z} vec3 S(vec2 p){ float a=0.; for(int i=0;i<4;i++)a+=texture2D(tA,p+vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)/vec2(${w}.,${h}.)*1.5).x; return min(texture2D(tC,p).rgb,vec3(14.))*mix(1.,a*.25,.85);}
   void main(){gl_FragColor=vec4(S(u),Zv(u));}`);
  const qDof = sm({t: U(pre.texture), foc: U(10), str: U(1)}, `varying vec2 u;uniform sampler2D t;uniform float foc,str; float coc(float z){return clamp(abs(1./foc-1./z)*foc*str,0.,1.);}
   void main(){ vec4 t0=texture2D(t,u); float z=t0.a,c=coc(z); if(c<.02){gl_FragColor=vec4(t0.rgb,1.);return;} vec3 s=t0.rgb; float W=1.; float mx=.016; for(int i=1;i<44;i++){ float q=sqrt(float(i)/44.),a=float(i)*2.39996; vec2 p=u+vec2(cos(a),sin(a)*${(w / h).toFixed(4)})*mx*q*max(c,.001); 
   vec4 T=texture2D(t,p); float zz=T.a,cc=coc(zz); float k=(zz>z-.3)?min(1.,(cc+.02)/(c+.02)):smoothstep(q-.12,q+.05,cc/max(c,.02)); s+=T.rgb*k; W+=k;} gl_FragColor=vec4(s/W,1.);} `);
  const qDown = sm({t: U(null), th: U(0), px: U(new THREE.Vector2())}, 'varying vec2 u;uniform sampler2D t;uniform float th;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,u+(vec2(float(i%2),float(i/2))-.5)*px).rgb,vec3(10.));c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}');
  const qBlur = sm({t: U(null), d: U(new THREE.Vector2())}, 'varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float W=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);c+=texture2D(t,u+d*float(i)).rgb*k;W+=k;}gl_FragColor=vec4(c/W,1.);}');
  const qOut = sm({t: U(dof.texture), b0: U(b[0][0].texture), b1: U(b[1][0].texture), b2: U(b[2][0].texture), b3: U(b[3][0].texture), seed: U(0), exp: U(1), bl: U(1), fade: U(0)}, `varying vec2 u;uniform sampler2D t,b0,b1,b2,b3;uniform float seed,exp,bl,fade;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);} void main(){vec3 c=texture2D(t,u).rgb; c+=.6*bl*(texture2D(b0,u).rgb*.3+texture2D(b1,u).rgb*.26+texture2D(b2,u).rgb*.2+texture2D(b3,u).rgb*.16); vec2 q=(u-.5)*vec2(.8,1.); c*=mix(1.,.42,smoothstep(.25,.78,length(q))); c=aces(c*exp); c=pow(c,vec3(1./2.2)); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06); c+=(h(gl_FragCoord.xy)-.5)*.022; gl_FragColor=vec4(c*(1.-fade),1.);} `);
  const outs = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(w, h, {depthBuffer: false}));
  const qMix = sm({a: U(outs[0].texture), b: U(outs[1].texture), c: U(outs[2].texture), mode: U(0), k: U(0), fx: U(0)}, `varying vec2 u;uniform sampler2D a,b,c;uniform float mode,k,fx; float h(float x){return fract(sin(x*91.7)*4375.5);}
   vec3 Z(sampler2D t,vec2 p,float s){vec3 q=vec3(0.);for(int i=0;i<10;i++)q+=texture2D(t,.5+(p-.5)*(1.-s*float(i)/10.)).rgb;return q/10.;} vec3 X(sampler2D t,vec2 p,float s){vec3 q=vec3(0.);for(int i=0;i<16;i++){vec2 z=p+vec2((float(i)/16.-.5)*s,0.);z.x=1.-abs(1.-mod(z.x,2.));q+=texture2D(t,z).rgb;}return q/16.;}
   void main(){vec3 o; if(mode<.5){o=texture2D(a,u).rgb; if(fx>0.){float l=floor(u.y*90.),j=(h(l+floor(k*97.))-.5)*.05*fx*step(.55,h(l*1.7+floor(k*61.))); vec2 p=u+vec2(j,0.); o=vec3(texture2D(a,p+vec2(.006*fx,0.)).r,texture2D(a,p).g,texture2D(a,p-vec2(.006*fx,0.)).b); float bar=smoothstep(.05,0.,abs(fract(u.y+k*3.)-.5)); o=mix(o,vec3(dot(o,vec3(.33))),.45*fx)+bar*.16*fx; o*=1.-.12*fx*step(.5,fract(u.y*480.));}}
    else if(mode<1.5){float e=smoothstep(0.,1.,k); o=mix(Z(a,u,.35*k),Z(b,u,.35*(1.-k)),e);}
    else if(mode<2.5){float e=k*k*(3.-2.*k),s=.45*sin(3.14159*k); vec2 p=u+vec2(e,0.); o=p.x<1.?X(a,p,s):X(b,p-vec2(1.,0.),s);}
    else {float i=smoothstep(0.,.38,k),g=smoothstep(.72,1.,k); float m=mix(.5,1.02,g),L=m*i,R=1.-(1.-m)*i; if(u.x<L)o=texture2D(b,vec2(mix(u.x+.25,u.x,g)+(1.-i)*.5,u.y)).rgb; else if(u.x>R)o=texture2D(c,vec2(u.x-.25+g*.25,u.y)).rgb; else o=texture2D(a,u).rgb; float d=min(abs(u.x-L),abs(u.x-R)); o=mix(o,vec3(.93,.68,.3),smoothstep(.007,.004,d)*step(.001,i)*(1.-smoothstep(.98,1.,k)));}
    gl_FragColor=vec4(o,1.);}`);
  const go = (q, t) => { r.setRenderTarget(t); q.render(r); };
  return {render(scene, cam, {focus = 10, dof: str = 1, seed = 0, exposure = 1, bloom = 1, fade = 0, target = null} = {}) {
    r.setRenderTarget(base); r.clear(); r.render(scene, cam); for (const q of [qAo, qPre]) { q.material.uniforms.n.value = cam.near; q.material.uniforms.f.value = cam.far; }
    qAo.material.uniforms.tanF.value = Math.tan(cam.fov * Math.PI / 360); go(qAo, ao); go(qPre, pre); Object.assign(qDof.material.uniforms.foc, U(focus)); qDof.material.uniforms.str.value = str; go(qDof, dof);
    let src = dof; b.forEach(([x, y], i) => { const d = qDown.material.uniforms, l = qBlur.material.uniforms; d.t.value = src.texture; d.th.value = i ? 0 : 1.05; d.px.value.set(1 / x.width, 1 / x.height); go(qDown, x); l.t.value = x.texture; l.d.value.set(1.2 / x.width, 0); go(qBlur, y); l.t.value = y.texture; l.d.value.set(0, 1.2 / x.height); go(qBlur, x); src = x; });
    const o = qOut.material.uniforms; o.seed.value = seed % 97 * .13; o.exp.value = exposure; o.bl.value = bloom; o.fade.value = fade; go(qOut, target); },
    outs, mix(mode, k, fx = 0) { const q = qMix.material.uniforms; q.mode.value = mode; q.k.value = k; q.fx.value = fx; go(qMix, null); }};
};
