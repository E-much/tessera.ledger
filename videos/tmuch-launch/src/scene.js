import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {clamp,lerp,out,io,inn,sm,tw,spring,rnd,B,T} from './util.js';
import {W,H,S,IMG,loadAssets,drawScreen,BUB,noteY,NH} from './screen.js';
const LOGO_PATH="<path d=\"M128.0,247.2 L128.0,320.2 L191.2,357.2 L191.2,284.2Z\"/><path d=\"M271.2,247.0 L208.0,283.8 L208.2,357.2 L271.8,320.5Z\"/><path d=\"M271.5,154.5 L208.0,190.8 L208.0,264.5 L271.5,228.2Z\"/><path d=\"M128.0,154.5 L128.0,228.2 L191.5,264.5 L191.2,190.5Z\"/><path d=\"M351.5,108.8 L288.0,145.0 L288.0,218.5 L351.5,182.2Z\"/><path d=\"M48.2,108.8 L48.0,182.2 L111.5,218.5 L111.8,145.5Z\"/><path d=\"M136.2,140.2 L199.5,176.8 L263.0,140.5 L200.5,104.0Z\"/><path d=\"M216.5,94.2 L279.5,130.8 L342.8,94.5 L280.2,58.0Z\"/><path d=\"M56.5,94.2 L119.5,130.8 L182.8,94.5 L120.2,58.0Z\"/>";
const U=1/1000,VW=1920,VH=1080,FOV=26,D2R=Math.PI/180;
let R,scene,cam,phone,scrC,scrT,back,glowM,texts={},chart,logo,acc,ds,b1,b2,fsq,fcam,mats={},env;
const px=(x,y)=>new THREE.Vector3((x-W/2)*U,(H/2-y)*U,.085);
const rrs=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.bezierCurveTo(x+w-r*.42,y,x+w,y+r*.42,x+w,y+r);s.lineTo(x+w,y+h-r);s.bezierCurveTo(x+w,y+h-r*.42,x+w-r*.42,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.bezierCurveTo(x+r*.42,y+h,x,y+h-r*.42,x,y+h-r);s.lineTo(x,y+r);s.bezierCurveTo(x,y+r*.42,x+r*.42,y,x+r,y);return s;};
function plate(w,h,r,d,m,b=.02){const g=new THREE.ExtrudeGeometry(rrs(w-2*b,h-2*b,Math.max(.01,r-b)),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:6,curveSegments:24});g.translate(0,0,-(d-2*b)/2);return new THREE.Mesh(g,m);}
function buildPhone(){
  const P=new THREE.Group();
  const wine=new THREE.MeshPhysicalMaterial({color:0x620f26,metalness:.92,roughness:.33,clearcoat:.25,clearcoatRoughness:.3});
  const wineG=new THREE.MeshPhysicalMaterial({color:0x520c1f,metalness:.7,roughness:.38,clearcoat:.12,clearcoatRoughness:.35});
  const blk=new THREE.MeshPhysicalMaterial({color:0x020203,roughness:.12,metalness:0,clearcoat:1});
  P.add(plate(1.412,2.918,.228,.162,wine,.035));
  const fr=plate(1.376,2.882,.21,.02,blk,.006);fr.position.z=.0735;P.add(fr);
  // screen
  const g=new THREE.ShapeGeometry(rrs(W*U,H*U,.165),32);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(W*U)+.5,p.getY(i)/(H*U)+.5);
  scrC=document.createElement('canvas');scrC.width=W*S;scrC.height=H*S;scrT=new THREE.CanvasTexture(scrC);scrT.colorSpace=THREE.SRGBColorSpace;scrT.anisotropy=R.capabilities.getMaxAnisotropy();scrT.generateMipmaps=true;scrT.minFilter=THREE.LinearMipmapLinearFilter;
  mats.scr=new THREE.MeshBasicMaterial({map:scrT});const s=new THREE.Mesh(g,mats.scr);s.position.z=.0845;P.add(s);
  mats.glass=new THREE.MeshPhysicalMaterial({color:0,roughness:.04,metalness:0,ior:1.5,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,envMapIntensity:.55});
  const gl=new THREE.Mesh(new THREE.ShapeGeometry(rrs(1.37,2.876,.205),32),mats.glass);gl.position.z=.0862;gl.renderOrder=5;P.add(gl);
  // back
  const bp=plate(1.17,1.86,.17,.012,wineG,.005);bp.position.set(0,-.36,-.081);P.add(bp);
  const pl=plate(1.30,.60,.2,.075,wine,.03);pl.position.set(0,1.1,-.105);P.add(pl);
  const ring=new THREE.MeshPhysicalMaterial({color:0x7a1c33,metalness:1,roughness:.2}),lens=new THREE.MeshPhysicalMaterial({color:0x030308,roughness:.03,clearcoat:1,metalness:.2}),inr=new THREE.MeshPhysicalMaterial({color:0x101830,roughness:.08,metalness:.9,iridescence:1});
  const cyl=(r,h,m,x,y,z)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,64),m);c.rotation.x=Math.PI/2;c.position.set(x,y,z);P.add(c);};
  for(const[x,y]of[[.46,1.235],[.46,.965],[.2,1.1]]){cyl(.128,.05,ring,x,y,-.155);cyl(.112,.054,lens,x,y,-.1555);cyl(.05,.056,inr,x,y,-.1555);cyl(.022,.058,lens,x,y,-.1555);}
  cyl(.04,.01,new THREE.MeshPhysicalMaterial({color:0xfff2dd,roughness:.3,emissive:0x443c30}),-.5,1.24,-.143);cyl(.036,.01,lens,-.5,.965,-.143);cyl(.012,.01,lens,-.5,1.1,-.143);
  const btn=(x,y,h)=>{const b=plate(.05,h,.02,.05,wine,.012);b.position.set(x,y,0);P.add(b);};btn(-.7,.72,.13);btn(-.7,.42,.24);btn(-.7,.12,.24);btn(.7,.38,.38);btn(.7,-.5,.3);
  return P;
}
function buildEnv(){
  const s=new THREE.Scene();s.background=new THREE.Color(0x050305);
  const add=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  add(-6,2,5,1.5,9,0xffffff,9);add(-3.4,3,7,.35,9,0xffe6ea,8);add(7,1,3,2.2,8,0xff9fb0,5);add(0,8,1,8,3,0xffffff,7);add(4,0,-7,3,8,0xffffff,8);add(-5,0,-6,1.2,9,0xffb0c0,8);add(0,-7,2,9,3,0x6b1026,2.5);add(0,5,-7,6,1.2,0xffffff,8);
  add(1.2,1.5,9,1.8,9,0xffe9ec,1.9);
  const pm=new THREE.PMREMGenerator(R);env=pm.fromScene(s,.004,.1,50,{size:512}).texture;
}
const mkTex=(fn,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
function buildTexts(){
  const mk=(k,s,size=200)=>{const f=`700 ${size}px Outfit`,m=document.createElement('canvas').getContext('2d');m.font=f;m.letterSpacing=(-.025*size)+'px';const w=Math.ceil(m.measureText(s).width)+80,h=size*1.5;
    const t=mkTex((c)=>{c.font=f;c.letterSpacing=(-.025*size)+'px';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(s,40,h/2);},w,h);
    const M=new THREE.Mesh(new THREE.PlaneGeometry(w/size,h/size),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));M.renderOrder=20;M.visible=false;cam.add(M);texts[k]=M;M.userData.w=w/size;};
  mk('missed','You missed it.',260);mk('not','Not anymore.',260);mk('start','Just tap Start.');mk('never','Never miss a move.');mk('big','Big moves.');mk('nl','New launches.');mk('more','And more is coming.');
}
// place caption: nx,ny = NDC centre (or left edge), size = cap height fraction of frame height
function cap(k,t,a,b,{x=0,y=0,size=.1,left=false,depth=2,behind=false,from='z'}){
  const m=texts[k];if(t<a||t>b){return;}m.visible=true;const p=tw(t,a,.42),q=tw(t,b-.22,.22,0,1,inn),hh=Math.tan(FOV*D2R/2)*depth,s=size*2*hh;
  m.material.depthTest=behind;let X=x*hh*16/9+(left?m.userData.w*s/2:0),Y=y*hh;
  let k2=1;if(from==='z')k2=lerp(1.7,1,p)+q*.5;else X+=(p-1)*hh*1.1-q*hh*1.2;
  k2*=1+.018*(t-a);m.position.set(X,Y,-depth);m.scale.setScalar(s*k2);m.material.opacity=clamp(p*1.6)*(1-q);
}
// ---------- hook chart ----------
function buildChart(){
  const G=new THREE.Group(),N=900,pts=[];
  const f=u=>{ // u 0..1
    let y=.18*Math.sin(u*17)+.11*Math.sin(u*41+1)+.055*Math.sin(u*93)+.035*Math.sin(u*171+2)+.012*Math.sin(u*333);
    const k=clamp((u-.72)/.28);return y*(1-k*.6)+3.6*Math.pow(k,1.7)+k*.09*Math.sin(u*260);};
  for(let i=0;i<=N;i++){const u=i/N;pts.push([u*11-7,f(u)-1]);}
  const strip=(w,mat,sm0=0)=>{const src=pts,av=i=>{let a=0,b=0,n=0;for(let k=-sm0;k<=sm0;k++){const q=src[clamp(i+k,0,N)];a+=q[0];b+=q[1];n++;}return [a/n,b/n];},pp=src.map((_,i)=>av(i));const g=new THREE.BufferGeometry(),p=[],v=[],id=[];for(let i=0;i<=N;i++){const R0=sm0?9:1,a=pp[Math.max(0,i-R0)],b=pp[Math.min(N,i+R0)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);const nx=-dy/l*w,ny=dx/l*w;p.push(pp[i][0]+nx,pp[i][1]+ny,0,pp[i][0]-nx,pp[i][1]-ny,0);v.push(i/N,0,i/N,1);if(i<N){const k=i*2;id.push(k,k+1,k+2,k+1,k+3,k+2);}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(v,2));g.setIndex(id);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;return m;};
  const sh=(fs,add)=>new THREE.ShaderMaterial({uniforms:{uP:{value:0},uG:{value:0}},vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uP,uG;varying vec2 vU;varying vec3 vP;'+fs+'}',transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
  const col='vec3 A=mix(vec3(.75,.12,.25),vec3(.62,.95,.28),smoothstep(.70,.80,vU.x));A=mix(A,vec3(dot(A,vec3(.33)))*.24,uG);';
  const area=new THREE.BufferGeometry(),ap=[],av=[],ai=[];for(let i=0;i<=N;i++){ap.push(pts[i][0],pts[i][1],0,pts[i][0],-2.6,0);av.push(i/N,1,i/N,0);if(i<N){const k=i*2;ai.push(k,k+1,k+2,k+1,k+3,k+2);}}area.setAttribute('position',new THREE.Float32BufferAttribute(ap,3));area.setAttribute('uv',new THREE.Float32BufferAttribute(av,2));area.setIndex(ai);
  const am=new THREE.Mesh(area,sh('void main(){'+col+'if(vU.x>uP)discard;gl_FragColor=vec4(A*pow(vU.y,2.2)*.26,1.);',1));am.frustumCulled=false;
  const halo=strip(.2,sh('void main(){'+col+'if(vU.x>uP)discard;float d=abs(vU.y-.5)*2.;gl_FragColor=vec4(A*pow(1.-d,2.4)*(.22+.5*smoothstep(.10,0.,uP-vU.x)),1.);',1),7);
  const line=strip(.022,sh('void main(){'+col+'if(vU.x>uP)discard;gl_FragColor=vec4(mix(A*1.25,vec3(1.),.35*(1.-uG)),1.);',0));
  const gp=[];for(let x=-10;x<=12;x+=.8)gp.push(x,-3,0,x,5,0);for(let y=-3;y<=5;y+=.8)gp.push(-10,y,0,12,y,0);const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));const grid=new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0x8a3048,transparent:true,opacity:.16,depthWrite:false}));grid.position.z=-.25;
  const cc=document.createElement('canvas');cc.width=1100;cc.height=300;const ct=new THREE.CanvasTexture(cc);ct.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.3),new THREE.MeshBasicMaterial({map:ct,transparent:true,depthTest:false,depthWrite:false}));lab.renderOrder=6;
  G.add(grid,am,halo,line,lab);G.userData={pts,N,am,halo,line,grid,lab,cc,ct};return G;
}
const chartP=t=>{const x=clamp(t/T.freeze);return x<.6?lerp(.42,.735,x/.6):lerp(.735,1,Math.pow((x-.6)/.4,1.25));};
function chartFrame(t){const g=chart.userData,p=chartP(t),i=Math.min(g.N,Math.round(p*g.N)),q=g.pts[i],fz=tw(t,T.freeze,.12);for(const m of[g.am,g.halo,g.line]){m.material.uniforms.uP.value=p;m.material.uniforms.uG.value=fz*.85;}
  const c=g.cc.getContext('2d');c.clearRect(0,0,1100,300);const pc=Math.max(0,(q[1]+1.0)/3.6*38.4),big=p>.735;c.font='700 170px Outfit';c.letterSpacing='-5px';c.textBaseline='middle';c.fillStyle=fz>.5?'#b9b9b9':big?'#D8FF9A':'#ff8ba2';c.textAlign='left';c.fillText((big?'+'+pc.toFixed(1):(q[1]+1>=0?'+':'−')+Math.abs((q[1]+1)*4).toFixed(1))+'%',30,150);g.ct.needsUpdate=true;}
function chartCam(t){ // returns via cam directly
  const g=chart.userData,fr=Math.min(t,T.freeze),p=chartP(fr),f=p*g.N,i=Math.min(g.N-1,Math.floor(f)),q=[lerp(g.pts[i][0],g.pts[i+1][0],f-i),lerp(g.pts[i][1],g.pts[i+1][1],f-i)];
  const av=j=>g.pts[clamp(Math.round(j),0,g.N)][1];let sy=0;for(let k=-20;k<=20;k++)sy+=av(f+k*2);sy/=41;
  const u=clamp(fr/T.freeze),after=Math.max(0,t-T.freeze);
  const yaw=lerp(-.75,.38,sm(u))+after*.03,d=lerp(3.4,5.4,sm(clamp((u-.55)/.45)))-after*.12-tw(t,T.build-.25,.25,0,3.6,inn);
  const c=new THREE.Vector3(q[0]-.45,sy-.1,0);cam.position.set(c.x+Math.sin(yaw)*d,c.y+lerp(.25,-.75,u)+after*.04,Math.cos(yaw)*d);cam.up.set(Math.sin(lerp(-.1,.07,u)),1,0);cam.lookAt(c);
  g.lab.position.set(q[0]+.72,q[1]+.12,0);g.lab.quaternion.copy(cam.quaternion);g.lab.scale.setScalar(1+.35*clamp((p-.74)/.2));return c;
}
// ---------- logo ----------
function buildLogo(){
  const G=new THREE.Group(),L=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${LOGO_PATH}</svg>`);const sh=[];L.paths.forEach(p=>sh.push(...p.toShapes(true)));
  const m=new THREE.MeshPhysicalMaterial({color:0xCFF991,emissive:0xBFF07A,emissiveIntensity:.20,metalness:.2,roughness:.28,clearcoat:.9,clearcoatRoughness:.12});
  G.userData.f=sh.map((s,i)=>{const g=new THREE.ExtrudeGeometry(s,{depth:16,bevelEnabled:true,bevelSize:1.2,bevelThickness:1.6,bevelSegments:4});g.scale(U*2,-U*2,U*2);{const ix=g.index;const a=g.attributes.position.array;if(!ix)for(let k=0;k<a.length;k+=9)for(let j=0;j<3;j++){const h=a[k+3+j];a[k+3+j]=a[k+6+j];a[k+6+j]=h;}}g.computeVertexNormals();g.computeBoundingBox();const c=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-c.x,-c.y,-c.z);const q=new THREE.Mesh(g,m);q.userData.h=new THREE.Vector3(c.x-.4,c.y+.415,0);G.add(q);return q;});
  const wt=mkTex((c,w,h)=>{c.font='700 230px Outfit';c.letterSpacing='-6px';c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';c.fillText('Tessera Alerts',w/2,h/2);},1700,360);
  const w=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.36),new THREE.ShaderMaterial({uniforms:{m:{value:wt},p:{value:0},s:{value:-1}},transparent:true,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform float p,s;varying vec2 vU;void main(){vec4 c=texture2D(m,vU);float r=smoothstep(p*1.25,p*1.25-.22,vU.x);float w=exp(-pow((vU.x+vU.y*.15-s)*7.,2.));gl_FragColor=vec4(vec3(.93,.92,.9)+w*vec3(.9),c.a*r);}'}));w.position.set(0,-.66,0);G.add(w);G.userData.w=w;return G;
}
function logoFrame(t){const a=t-T.logo,h=[0,0,.6,.8,.8,1.17,0,1.17,1.17];
  logo.userData.f.forEach((m,i)=>{const p=tw(a,(i%9)*.055-.12,.6),k=1-p,H0=m.userData.h;m.position.set(H0.x*(1+k*2.4)+(rnd(i)-.5)*k*3,H0.y*(1+k*2.4)+(rnd(i+9)-.5)*k*2.2,k*(2.2+rnd(i+20)*2.4));m.rotation.set(k*(rnd(i+30)-.5)*6,k*(rnd(i+40)-.5)*7,k*3*(rnd(i+50)-.5));});
  const u=logo.userData.w.material.uniforms;u.p.value=tw(a,.5,.7,0,1,sm);u.s.value=tw(a,2.1,1.1,-.4,1.5,sm);
}
// ---------- camera shots for the phone ----------
// [start, end, transition, from{x,y,span,yaw,pitch,roll,ox}, to{...}]  x,y in screen px, span = screen px across frame height, ox = horizontal frame offset (NDC)
const P=(x,y,span,yaw=0,pitch=0,roll=0,ox=0)=>({x,y,span,yaw,pitch,roll,ox});
const nY=i=>noteY(i)+NH/2;
const SH=[
 [T.build,.0,P(645,1398,4300,-16,-3,3),P(645,1398,2950,-7,-2,-2)],
 [T.face-.22,.42,P(645,560,1500,17,6,1.5),P(645,330,980,9,5,-1)],
 [T.swipe-.12,.42,P(645,1398,2650,-24,7,-2),P(645,1480,2300,-12,5,1)],
 [T.tapTg-.62,.45,P(430,1850,1500,14,-6,2),P(300,1930,1080,8,-4,1)],
 [T.tapTg+.27,.46,P(380,1700,900,4,0,-3),P(645,1000,640,6,2,-3)],
 [T.drop+.01,.0,P(645,900,640,22,7,4),P(645,900,1750,15,5,0)],
 [T.type-.1,.4,P(560,300,1080,-15,9,-2),P(660,300,900,-7,6,1)],
 [T.result-.1,.38,P(600,470,1150,13,7,1.5),P(600,520,960,6,5,0)],
 [T.chat+.36,.42,P(645,1800,2250,-24,3,-2,.42),P(645,1800,2050,-14,2,0,.40)],
 [T.tapStart-.42,.4,P(645,2560,1250,12,-9,2),P(645,2600,980,7,-7,0)],
 [T.welcome-.08,.42,P(600,BUB.y+BUB.h/2-10,1700,-13,4,-1.5),P(570,BUB.y+BUB.h/2,1150,-5,2,.5)],
 [T.welcome+1.45,.7,P(550,BUB.y+BUB.h/2,1090,6,3,0),P(530,BUB.y+BUB.h/2-10,930,11,2,.8)],
 [T.lock2-.02,.5,P(645,1250,2400,30,4,-2,.48),P(645,1300,2150,17,2,0,.47)],
 [T.n[0]-.1,.42,P(645,nY(0)-60,1150,-12,-6,1.5),P(645,nY(0),860,-5,-4,0)],
 [T.n[1]-.1,.36,P(645,nY(1)-40,1100,13,-6,-1.5),P(645,nY(1),860,5,-4,0)],
 [T.n[2]-.1,.36,P(645,nY(2)-40,1100,-13,-4,1.5),P(645,nY(2),860,-5,-3,0)],
 [T.n[3]-.1,.36,P(645,nY(3)-20,1080,13,-3,-1.5),P(645,nY(3)+60,900,5,-3,0)],
 [T.wide-.1,.5,P(645,1650,2150,-26,-2,2,.44),P(645,1650,1950,-15,1,0,.43)],
 [T.more-.1,.5,P(645,1300,2750,10,3,-1.5,.47),P(645,1300,2450,-4,2,1,.48)],
 [T.dive-.05,.6,P(645,1000,300,0,0,3),P(645,1000,60,0,0,8)],
];
const PE={x:0,y:0,span:0,yaw:0,pitch:0,roll:0,ox:0};
function pose(t){const at=i=>{const s=SH[i],e=i+1<SH.length?SH[i+1][0]+.3:T.black,u=clamp((t-s[0]+s[1]/2)/(e-s[0]+s[1]/2));const k=1-Math.pow(1-u,1.9),r={};for(const q in PE)r[q]=q==='span'?Math.exp(lerp(Math.log(s[2].span),Math.log(s[3].span),k)):lerp(s[2][q],s[3][q],k);return r;};
  let i=0;while(i+1<SH.length&&t>=SH[i+1][0]-SH[i+1][1]/2)i++;let r=at(i);const s=SH[i];if(i>0&&s[1]>0&&t<s[0]+s[1]/2){const k=io(clamp((t-s[0]+s[1]/2)/s[1])),a=at(i-1);for(const q in PE)r[q]=q==='span'?Math.exp(lerp(Math.log(a.span),Math.log(r.span),k)):lerp(a[q],r[q],k);}
  return r;}
function buzz(t){let k=0;for(const a of T.n)if(t>=a&&t<a+.55)k+=Math.exp(-(t-a)*6)*Math.sin((t-a)*2*Math.PI*17);return k;}
function phoneXf(t){
  phone.position.set(0,0,0);phone.rotation.set(0,0,0);
  if(t<T.land+.4){const p=clamp((t-T.whip)/(T.land-T.whip)),e=1-Math.pow(1-p,3.2);phone.position.set(lerp(6.4,0,e),lerp(-.9,0,e),lerp(1.4,0,e));phone.rotation.set(lerp(.35,0,e),lerp(-Math.PI*3-.0,0,e),lerp(-.75,0,e));}
  const b=buzz(t);phone.rotation.z+=b*.011;phone.position.x+=b*.012;
  const un=t-T.unlock;if(un>0&&un<.3)phone.position.z-=.03*Math.sin(un/.3*Math.PI);
  if(t>T.more-.2&&t<T.dive+.2){phone.rotation.y=tw(t,T.more-.15,.95,0,Math.PI-.42,out)+tw(t,T.more-.15,2.0,0,.62,x=>x)+tw(t,T.dive-.55,.62,0,Math.PI-.2,io);}
}
const fwd=new THREE.Vector3(),tmp=new THREE.Vector3();
function setCam(t,jx,jy,sx,sy){ // jx,jy lens jitter; sx,sy subpixel
  cam.up.set(0,1,0);let focus,ap;
  if(t<T.build){focus=chartCam(t);ap=.022;}
  else if(t<T.black){const p=pose(t),h=Math.tan(FOV*D2R/2),d=p.span*U/2/h;focus=px(p.x,p.y);
    const hx=.6*Math.sin(t*1.9)+.35*Math.sin(t*3.7+1),hy=.5*Math.sin(t*2.3+2)+.3*Math.sin(t*4.1);
    const ya=(p.yaw+hx)*D2R,pi=(p.pitch+hy)*D2R;tmp.set(Math.sin(ya)*Math.cos(pi),Math.sin(pi),Math.cos(ya)*Math.cos(pi)).multiplyScalar(d);cam.position.copy(focus).add(tmp);cam.lookAt(focus);cam.rotateZ(p.roll*D2R);cam.userData.ox=p.ox;ap=.0075*d;}
  else{const a=t-T.logo;focus=tmp.set(0,-.13,0).clone();const ya=lerp(-.5,.1,out(clamp(a/2.4)))+.03*a,d=lerp(2.6,3.55,out(clamp(a/1.6)))-.06*Math.max(0,a-1);cam.position.set(Math.sin(ya)*d,-.13+lerp(-.5,.05,out(clamp(a/2))),Math.cos(ya)*d);cam.lookAt(focus);ap=.02;}
  const ox=t>=T.build&&t<T.black?cam.userData.ox:0;
  cam.updateMatrixWorld();if(jx||jy){const r=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),u=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
    const q=cam.quaternion.clone();cam.position.addScaledVector(r,jx*ap).addScaledVector(u,jy*ap);const f=cam.position.distanceTo(focus);
    // shear via view offset so the focus plane stays registered
    const pp=VH/2/Math.tan(FOV*D2R/2)/f;sx-=jx*ap*pp;sy+=jy*ap*pp;cam.quaternion.copy(q);}
  cam.setViewOffset(VW,VH,-ox*VW/2+sx,sy,VW,VH);cam.updateMatrixWorld();return {pos:cam.position.clone(),q:cam.quaternion.clone(),j:[jx*ap,jy*ap],ox};
}
const HAL=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
export async function init(){
  await loadAssets();
  R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(VW,VH);R.toneMapping=THREE.NoToneMapping;document.body.appendChild(R.domElement);R.autoClear=false;
  R.outputColorSpace=THREE.LinearSRGBColorSpace;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(FOV,16/9,.01,60);scene.add(cam);buildEnv();scene.environment=env;
  phone=buildPhone();mats.glass.envMap=env;scene.add(phone);buildTexts();chart=buildChart();scene.add(chart);logo=buildLogo();scene.add(logo);
  const vs='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}';
  back=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},yaw:{value:0},k:{value:1},c:{value:new THREE.Vector2(.5,.5)},g:{value:0}},vertexShader:vs,fragmentShader:`uniform float t,yaw,k,g;uniform vec2 c;varying vec2 vU;void main(){vec2 p=(vU-.5)*vec2(1.78,1.);vec2 q=p-(c-.5)*vec2(1.78,1.);
   vec3 col=vec3(.0035,.0022,.003);float r=length(q*vec2(.8,1.));col+=vec3(.050,.0042,.0125)*exp(-r*r*3.2)*k;col+=vec3(.018,.0014,.0045)*exp(-r*1.8)*k;
   float x=p.x+yaw*1.3;for(int i=0;i<3;i++){float f=float(i);float sx=fract(f*.37+.13+x*.0)*2.6-1.3;float d=(x-sx+.25*(p.y)*(f-1.));col+=vec3(.020,.0022,.0058)*exp(-d*d*(16.+9.*f))*(.55+.45*sin(t*.7+f*2.))*smoothstep(-.75,.4,p.y)*k;}
   float l=dot(col,vec3(.33));col=mix(col,vec3(l),g);gl_FragColor=vec4(col,1.);}`}));back.renderOrder=-100;back.frustumCulled=false;scene.add(back);
  const o={type:THREE.FloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},hf={...o,type:THREE.HalfFloatType};
  ds=new THREE.WebGLRenderTarget(VW,VH,{type:THREE.HalfFloatType,depthBuffer:true});acc=new THREE.WebGLRenderTarget(VW,VH,{...hf});acc.texture.type=THREE.HalfFloatType;
  b1=new THREE.WebGLRenderTarget(480,270,hf);b2=new THREE.WebGLRenderTarget(480,270,hf);
  fcam=new THREE.Camera();const quad=fs=>({...{}, m:new THREE.Mesh(new THREE.PlaneGeometry(2,2),fs)});
  const M=(fs,u,bl)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 vU;'+fs,depthTest:false,depthWrite:false,transparent:!!bl,blending:bl?THREE.CustomBlending:THREE.NoBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
  fsq={add:M('uniform sampler2D a;uniform float w;void main(){gl_FragColor=vec4(min(texture2D(a,vU).rgb,vec3(6.))*w,1.);}',{a:{value:null},w:{value:1}},true),
   br:M('uniform sampler2D a;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture2D(a,vU+(vec2(float(i),float(j))-1.5)/vec2(1920.,1080.)).rgb;c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.3,l),1.);}',{a:{value:null}}),
   bl:M('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float g=exp(-float(i*i)/50.);c+=texture2D(a,vU+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{a:{value:null},d:{value:new THREE.Vector2()}}),
   fin:M(`uniform sampler2D a,b;uniform float s,fl,fade,bk;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}void main(){vec3 c=texture2D(a,vU).rgb+texture2D(b,vU).rgb*bk;vec2 p=vU-.5;c*=1.-dot(p,p)*.55;c+=fl*vec3(1.,.72,.78);
     c=min(c,vec3(1.));c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c*=fade;c+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.)-1.)*.011;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},s:{value:0},fl:{value:0},fade:{value:1},bk:{value:.26}})};
  fsq.mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fsq.add);fsq.mesh.frustumCulled=false;fsq.sc=new THREE.Scene();fsq.sc.add(fsq.mesh);
  return true;
}
const blit=(m,to)=>{fsq.mesh.material=m;R.setRenderTarget(to);R.render(fsq.sc,fcam);};
let lastScr=-1;
export function frame(t,fps=30,maxN=0){
  const ph=t>=T.build&&t<T.black,ch=t<T.build,lg=t>=T.logo-.12;
  phone.visible=ph&&t>=T.whip-.05;chart.visible=ch;logo.visible=lg;
  if(phone.visible){drawScreen(scrC.getContext('2d'),t);scrT.needsUpdate=true;}
  if(ch)chartFrame(t);
  // how far do things move in this frame -> number of samples
  const shut=.55/fps;const m=k=>{setCam(k,0,0,0,0);const v=[];if(ph)phoneXf(k);phone.updateMatrixWorld();const o=ch?[[0,0]]:[[-.6,1.2],[.6,-1.2],[0,0]];const f=ch?null:pose(k);
    for(const[x,y]of o){const w=ch?new THREE.Vector3(cam.position.x,0,0).setX(0).set(chart.userData.lab.position.x-1,chart.userData.lab.position.y,-.2):phone.localToWorld(new THREE.Vector3(x,y,.08));w.project(cam);v.push([clamp(w.x,-3,3)*960,clamp(w.y,-3,3)*540]);}return v;};
  let mv=0;if(!lg){const a=m(t),b=m(t+shut);a.forEach((q,i)=>mv=Math.max(mv,Math.hypot(q[0]-b[i][0],q[1]-b[i][1])));}
  let N=t>=T.black&&!lg?1:clamp(Math.round(14+mv/5),14,48);if(lg&&t<T.logo+1)N=22;if(maxN)N=Math.min(N,maxN);
  const beat=t>=T.drop&&t<T.black-.0?Math.exp(-((t-T.drop)%(B*4))*3.2):0;let ng=0;for(const a of T.n)if(t>=a)ng=Math.max(ng,Math.exp(-(t-a)*3));
  const fz=ch?tw(t,T.freeze,.12)*.75:0;
  const bu=back.material.uniforms;bu.t.value=t;bu.g.value=fz;bu.k.value=(t>=T.black&&!lg)?0:1.1+.35*beat+1.5*ng+(lg?.5*Math.exp(-Math.max(0,t-T.logo)*2):0);
  for(const k in texts)texts[k].visible=false;
  R.setRenderTarget(acc);R.setClearColor(0,1);R.clear();
  for(let i=0;i<N;i++){
    const tt=t+shut*((i+.5)/N-.5);const r=Math.sqrt(HAL(i+1,2)),an=HAL(i+1,3)*Math.PI*2;
    const c=setCam(ch&&t<T.freeze?Math.min(tt,T.freeze):tt,r*Math.cos(an),r*Math.sin(an),HAL(i+1,5)-.5,HAL(i+1,7)-.5);
    if(ph)phoneXf(tt);if(lg)logoFrame(tt);
    const cap2=(...a)=>cap(...a);
    if(ch)cap2('missed',tt,T.freeze,T.build-.02,{size:.21});
    if(ph){cap2('not',tt,T.build,T.whip+.62,{size:.21,depth:cam.position.length()+1.6,behind:true});
      cap2('start',tt,T.chat+.5,T.tapStart-.38,{x:-.86,size:.115,left:true,from:'x'});
      cap2('never',tt,T.lock2+.08,T.n[0]-.1,{x:-.9,size:.092,left:true,from:'x'});
      cap2('big',tt,T.wide+.08,T.wide+3*B,{x:-.88,size:.125,left:true,from:'x'});cap2('nl',tt,T.wide+3*B,T.more-.05,{x:-.9,size:.104,left:true,from:'x'});
      cap2('more',tt,T.more+.12,T.dive-.25,{x:-.88,size:.09,left:true,from:'x'});}
    // keep captions locked to the frame: cancel lens jitter + frame offset
    for(const k in texts){const q=texts[k];if(q.visible){q.position.x-=c.j[0]*(k==='x'?1:1)*(1-q.position.z*0);q.position.y-=c.j[1];
      const hh=Math.tan(FOV*D2R/2)*-q.position.z;q.position.x-=c.ox*hh*16/9;
      const e=cam.view,f=VH/2/Math.tan(FOV*D2R/2);q.position.x+=(e.offsetX+c.ox*VW/2)/f*-q.position.z+c.j[0];q.position.y+=-(e.offsetY)/f*-q.position.z+c.j[1];}}
    const e=new THREE.Euler().setFromQuaternion(cam.quaternion,'YXZ');bu.yaw.value=e.y;bu.c.value.set(.5+c.ox*.4,.5);
    mats.glass.envMapIntensity=tt<T.land+.3?lerp(.6,.06,sm(clamp((tt-T.land+.2)/.5))):.06+.3*Math.sin(clamp((tt-T.more)/2.3)*Math.PI);
    scene.environmentIntensity=lg?.5:1;
    scene.environmentRotation.set(0,lerp(Math.sin(tt*.55)*.9,lerp(-.2,.3,clamp((tt-T.more)/2.4)),sm(clamp((tt-T.more+.2)/.5))*(tt<T.black?1:0)),0);mats.glass.envMapRotation.copy(scene.environmentRotation);
    R.setRenderTarget(ds);R.setClearColor(0,1);R.clear();R.render(scene,cam);
    fsq.add.uniforms.a.value=ds.texture;fsq.add.uniforms.w.value=1/N;blit(fsq.add,acc);
  }
  fsq.br.uniforms.a.value=acc.texture;blit(fsq.br,b1);for(let k=0;k<2;k++){fsq.bl.uniforms.a.value=b1.texture;fsq.bl.uniforms.d.value.set((1+k*1.6)/480,0);blit(fsq.bl,b2);fsq.bl.uniforms.a.value=b2.texture;fsq.bl.uniforms.d.value.set(0,(1+k*1.6)/270);blit(fsq.bl,b1);}
  const u=fsq.fin.uniforms;u.a.value=acc.texture;u.b.value=b1.texture;u.s.value=(t*60)%97;
  const fl=(a,k,v)=>t>=a-.001?v*Math.exp(-(t-a)*k):0;u.fl.value=fl(T.drop,13,.07)+fl(T.freeze,16,.35)*(ch?1:0)+(lg?fl(T.logo,8,.025):0);u.fade.value=1-tw(t,T.end-.5,.45,0,1,sm);
  if(t>T.dive+.25&&t<T.black)u.fade.value=1-tw(t,T.black-.22,.2,0,1,sm);if(t>=T.black&&!lg)u.fade.value=0;
  blit(fsq.fin,null);
  return {N,mv:Math.round(mv)};
}
export {T};
