import * as THREE from 'three';
const LIME=0xCFF991;
export function draw(kind,size){
  const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(size,size);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.replaceChildren(R.domElement);
  const s=new THREE.Scene(),e=new THREE.Scene();e.background=new THREE.Color(0x0a0d08);
  const add=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m);};
  add(-4,6,5,6,3,0xffffff,7);add(6,3,4,1.4,7,0xffffff,5);add(-7,0,3,1.2,7,0xe9ffc8,4);add(0,-7,3,8,3,0x3c7a1c,2);add(0,2,8,5,5,0xffffff,.7);
  s.environment=new THREE.PMREMGenerator(R).fromScene(e,.02).texture;
  const bg=(a,b,cx=.5,cy=.55)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)},c:{value:new THREE.Vector2(cx,cy)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'uniform vec3 a,b;uniform vec2 c;varying vec2 v;void main(){float r=length(v-c);vec3 k=mix(a,b,smoothstep(0.,.72,r));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}));m.renderOrder=-9;m.frustumCulled=false;s.add(m);};
  const lime=new THREE.MeshPhysicalMaterial({color:0xbdf070,roughness:.24,metalness:.18,clearcoat:1,clearcoatRoughness:.08,emissive:0x8fc850,emissiveIntensity:.22});
  const ink=new THREE.MeshPhysicalMaterial({color:0x12160f,roughness:.25,metalness:.4,clearcoat:1,clearcoatRoughness:.1});
  const white=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.18,clearcoat:1,emissive:0xffffff,emissiveIntensity:.25});
  const cam=new THREE.PerspectiveCamera(24,1,.1,100);const G=new THREE.Group();s.add(G);
  const L=new THREE.DirectionalLight(0xffffff,1.6);L.position.set(-3,5,6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.radius=8;Object.assign(L.shadow.camera,{left:-3,right:3,top:3,bottom:-3});s.add(L);
  const mesh=(g,m)=>{const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;G.add(q);return q;};
  const tube=(pts,r,m)=>{const c=new THREE.CurvePath();const P=pts.map(p=>new THREE.Vector3(...p));for(let i=1;i<P.length;i++){ // rounded corners
      const a=i>1?P[i-1].clone().lerp(P[i],Math.min(.4,.16/P[i-1].distanceTo(P[i]))):P[i-1],b=i<P.length-1?P[i].clone().lerp(P[i-1],Math.min(.4,.16/P[i-1].distanceTo(P[i]))):P[i];c.add(new THREE.LineCurve3(a,b));if(i<P.length-1)c.add(new THREE.QuadraticBezierCurve3(b,P[i],P[i].clone().lerp(P[i+1],Math.min(.4,.16/P[i].distanceTo(P[i+1])))));}
    mesh(new THREE.TubeGeometry(c,400,r,48,false),m);for(const q of[P[0],P[P.length-1]])mesh(new THREE.SphereGeometry(r,48,32),m).position.copy(q);};
  if(kind==='cube'){ // isometric block T, same cube language as Tessera
    bg(0x2b3d1c,0x050704,.5,.52);
    const {RoundedBoxGeometry:_}={};
    const box=(x,y,z,m)=>{const a=.5-.045,sh=new THREE.Shape(),r=.09;sh.moveTo(-a+r,-a);sh.lineTo(a-r,-a);sh.quadraticCurveTo(a,-a,a,-a+r);sh.lineTo(a,a-r);sh.quadraticCurveTo(a,a,a-r,a);sh.lineTo(-a+r,a);sh.quadraticCurveTo(-a,a,-a,a-r);sh.lineTo(-a,-a+r);sh.quadraticCurveTo(-a,-a,-a+r,-a);const g=new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:true,bevelSize:.035,bevelThickness:.05,bevelSegments:6,curveSegments:12});g.translate(0,0,-.4);const q=mesh(g,m);q.position.set(x,y,z);};
    for(const[x,y]of[[-1,1],[0,1],[0,0],[0,-1]])box(x,y,0,lime);
    const hot=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.15,clearcoat:1,emissive:0xf4ffe0,emissiveIntensity:.55});box(1,1.42,0,hot);
    const pl=new THREE.PointLight(0xf4ffe0,2,3);pl.position.set(1,.55,.7);G.add(pl);
    G.rotation.set(.5,-.62,0,'XYZ');G.position.set(.02,-.17,0);cam.position.set(0,0,12.6);
  }else{ // bell whose body is a T: crossbar dome + stem + ringing arcs
    bg(0x2b3d1c,0x050704,.5,.52);
    const sh=new THREE.Shape();sh.moveTo(-1.02,-.62);sh.bezierCurveTo(-.72,-.36,-.76,.02,-.72,.34);sh.bezierCurveTo(-.66,.86,-.34,1.08,0,1.08);sh.bezierCurveTo(.34,1.08,.66,.86,.72,.34);sh.bezierCurveTo(.76,.02,.72,-.36,1.02,-.62);sh.bezierCurveTo(1.12,-.72,1.06,-.8,.96,-.8);sh.lineTo(-.96,-.8);sh.bezierCurveTo(-1.06,-.8,-1.12,-.72,-1.02,-.62);
    const t=new THREE.Path();const pt=[[-.44,.6],[.44,.6],[.44,.3],[.16,.3],[.16,-.46],[-.16,-.46],[-.16,.3],[-.44,.3]];pt.forEach((q,i)=>i?t.lineTo(...q):t.moveTo(...q));t.closePath();sh.holes.push(t);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,bevelSegments:10,curveSegments:48});g.translate(0,0,-.17);{const p=g.attributes.position,col=new Float32Array(p.count*3),A=new THREE.Color(0xecffc6),Z=new THREE.Color(0xa9e052),q=new THREE.Color();for(let i=0;i<p.count;i++){q.lerpColors(Z,A,Math.min(1,Math.max(0,(p.getY(i)+.85)/1.9)));q.toArray(col,i*3);}g.setAttribute('color',new THREE.BufferAttribute(col,3));}
    const bm=lime.clone();bm.color.set(0xffffff);bm.vertexColors=true;bm.emissiveIntensity=.12;mesh(g,bm);
    const plate=mesh(new THREE.BoxGeometry(1,1.3,.05),ink);plate.position.set(0,0,-.1);
    const c=mesh(new THREE.SphereGeometry(.24,48,32),lime);c.position.set(0,-.98,0);c.scale.y=.8;
    for(const k of[-1,1]){const a=new THREE.EllipseCurve(0,.25,1.28,1.28,k>0?-.12:Math.PI-.72,k>0?.72:Math.PI+.12);const p=a.getPoints(60).map(q=>new THREE.Vector3(q.x,q.y+.1,0));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),80,.075,24),white);for(const q of[p[0],p[60]])mesh(new THREE.SphereGeometry(.075,24,16),white).position.copy(q);}
    G.rotation.set(-.04,-.3,.13);cam.position.set(0,0,8.3);G.position.y=-.03;
  }
  cam.lookAt(0,0,0);R.render(s,cam);return R.domElement.toDataURL('image/png').split(',')[1];
}
window.L={draw};
