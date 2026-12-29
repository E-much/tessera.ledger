import {clamp,lerp,out,io,sm,tw,spring,T} from './util.js';
export const W=1290,H=2796,S=1.5;
export const IMG={};
const names=['botpic.png','lock.png','home.png','homebg.png','tg.png','lockblur.png',
 ...['1f44b','1f4c8','1f4c9','1f680','1f514','26a1','1f440','2705'].map(e=>`e_${e}.png`)];
export async function loadAssets(){
  await Promise.all(names.map(async n=>{const i=new Image();i.src='pub/'+n;await i.decode().catch(e=>{throw new Error('img '+n)});IMG[n]=i;}));
  const F=[...[400,500,600,700].map(w=>['Inter',w,`inter-latin-${w}-normal`]),...[500,600,700,800].map(w=>['Outfit',w,`outfit-${w}`])];
  const cv=n=>{const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d',{willReadFrequently:true});q.drawImage(IMG[n],0,0);return [o,q,q.getImageData(0,0,W,H)];};
  const [o,q,a]=cv('home.png'),[,,b]=cv('homebg.png');for(let i=0;i<a.data.length;i+=4){const d=Math.max(Math.abs(a.data[i]-b.data[i]),Math.abs(a.data[i+1]-b.data[i+1]),Math.abs(a.data[i+2]-b.data[i+2]));a.data[i+3]=clamp((d-14)/26)*255;}
  // icon bodies stay solid (their dark areas match the wallpaper)
  for(let r=0;r<6;r++)for(let k=0;k<4;k++){const X=98+296*k,Y=252+320*r;for(let y=0;y<204;y++)for(let x=0;x<204;x++)if(Math.abs(x/102-1)**5+Math.abs(y/102-1)**5<=1)a.data[((Y+y)*W+X+x)*4+3]=255;}
  q.putImageData(a,0,0);IMG.tiles=o;
  await Promise.all(F.map(async([f,w,u])=>{const ff=new FontFace(f,`url(pub/${u}.woff2)`,{weight:w});await ff.load();document.fonts.add(ff);}));
}
const emo=(c,e,x,y,s)=>c.drawImage(IMG[`e_${e}.png`],x,y,s,s);
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
export function squircle(c,x,y,s){c.beginPath();const n=5,h=s/2;for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,C=Math.cos(a),D=Math.sin(a);c.lineTo(x+h+h*Math.sign(C)*Math.abs(C)**(2/n),y+h+h*Math.sign(D)*Math.abs(D)**(2/n));}c.closePath();}
export function txt(c,s,x,y,size,w=400,col='#fff',al='left',ls=-.018,fam='Inter'){c.font=`${w} ${size}px ${fam}`;c.letterSpacing=(ls*size)+'px';c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y);return c.measureText(s).width;}
const FS=`${W}`;
function full(c,i,a=1){c.globalAlpha=a;c.drawImage(IMG[i],0,0,W,H);c.globalAlpha=1;}
function ripple(c,x,y,t,a,r=90){const p=(t-a)/.4;if(p<-.35||p>1)return;c.save();
  if(p<0){c.globalAlpha=(p+.35)/.35*.35;c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.62,0,7);c.fill();}
  else{c.globalAlpha=(1-p)*.45;c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.62*(1-p*.3),0,7);c.fill();c.globalAlpha=(1-p)*.8;c.strokeStyle='#fff';c.lineWidth=5*(1-p)+1;c.beginPath();c.arc(x,y,r*(.62+out(p)*.9),0,7);c.stroke();}
  c.restore();}
function status(c,a=1){c.save();c.globalAlpha=a;c.globalCompositeOperation='screen';c.drawImage(IMG['home.png'],0,0,W,150,0,0,W,150);c.restore();}

function home(c,t){
  const o=tw(t,T.swipe+.12,.75,0,1);
  if(o>=1)full(c,'home.png');
  else{full(c,'homebg.png');
    for(let r=0;r<6;r++)for(let k=0;k<4;k++){const x=98+296*k,y=252+320*r,cx=x+102,cy=y+102;
      const d=Math.hypot(cx-645,cy-1500)/2200,p=tw(t,T.swipe+.1+d*.18,.62),q=lerp(1.9,1,p);
      c.save();c.globalAlpha=clamp(p*2.2);c.translate(645+(cx-645)*q,1500+(cy-1500)*q);c.scale(q,q);c.translate(-cx,-cy);
      c.drawImage(IMG.tiles,x-44,y-46,296,318,x-44,y-46,296,318);c.restore();}
  }
  // press on Telegram
  const pr=tw(t,T.tapTg-.12,.12)-tw(t,T.tapTg+.02,.2);
  if(pr>0){c.save();squircle(c,98,1852,204);c.clip();c.fillStyle=`rgba(0,0,0,${.35*pr})`;c.fillRect(98,1852,204,204);c.restore();}
  ripple(c,200,1954,t,T.tapTg-.04);
}
function faceScan(c,s,t,sc,ok){ // words and a ring of light only
  c.save();c.globalAlpha*=sc;const r=s*.40;c.lineCap='round';c.lineWidth=12;c.strokeStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(0,0,r,0,7);c.stroke();
  const a=(t-T.face)*7;for(let i=0;i<26;i++){c.strokeStyle=`rgba(255,255,255,${(1-i/26)*(1-ok)*.9})`;c.beginPath();c.arc(0,0,r,a-i*.075-.08,a-i*.075);c.stroke();}
  if(ok>0){c.strokeStyle='#4be07a';c.shadowColor='#4be07a';c.shadowBlur=40*S;c.beginPath();c.arc(0,0,r,-Math.PI/2,-Math.PI/2+Math.PI*2*ok);c.stroke();c.shadowBlur=0;}
  const g0=c.globalAlpha;c.globalAlpha=g0*clamp(1-ok*4);txt(c,'Face ID',0,21,62,600,'#fff','center');c.globalAlpha=g0*clamp(ok*2.5-1);txt(c,'Unlocked',0,20,54,600,'#4be07a','center');c.restore();}
function island(c,t){
  let w=262,h=106,y=36;const a=T.face,o=clamp(spring(t,a,11,15),0,1.08),cl=tw(t,T.unlock+.33,.35,0,1,io);
  const e=t>a&&t<T.unlock+1?o*(1-cl):0;
  const s=420;w=lerp(w,s,e);h=lerp(h,s,e);
  c.fillStyle='#000';rr(c,W/2-w/2,y,w,h,Math.min(h/2,118));c.fill();
  if(e>.02){const sc=tw(t,T.face+.12,.25),ok=tw(t,T.unlock-.12,.32,0,1,sm);
    c.save();rr(c,W/2-w/2,y,w,h,Math.min(h/2,118));c.clip();c.globalAlpha=e;
    c.translate(W/2,y+h/2);c.scale(e,e);
    faceScan(c,s,t,sc,ok);c.restore();}
}

const BL='#3E9BFF',GR='#8E8E93';
const TGC=[['#ff9a6b','#e8505b'],['#7ec8f8','#3d8bf2'],['#9be08a','#46ba43'],['#b79cf5','#7a5fe0'],['#ffcf6b','#f29a2e']];
function avatar(c,x,y,r,l='T',k=0){if(k===0){c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.drawImage(IMG['botpic.png'],x-r,y-r,2*r,2*r);c.restore();return;}const g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,TGC[k][0]);g.addColorStop(1,TGC[k][1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();txt(c,l,x,y+r*.33,r*.92,600,'#fff','center',0);}
function circImg(c,i,x,y,r){c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.drawImage(IMG[i],x-r,y-r,2*r,2*r);c.restore();}
function keyboard(c,y,press){ // dark iOS keyboard
  c.fillStyle='#1b1b1d';rr(c,0,y,W,H-y+60,60);c.fill();
  const rows=['qwertyuiop','asdfghjkl','zxcvbnm'],kw=112,kh=134,g=17,rh=168;let y0=y+56;
  rows.forEach((r,ri)=>{const n=r.length,x0=(W-(n*kw+(n-1)*g))/2;[...r].forEach((ch,i)=>{const x=x0+i*(kw+g),yy=y0+ri*rh,on=press===ch;
    c.fillStyle=on?'#a7a7ab':'#4a4a4d';rr(c,x,yy,kw,kh,26);c.fill();txt(c,ch,x+kw/2,yy+90,72,400,on?'#000':'#fff','center');
    if(on){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=30;c.fillStyle='#77777b';rr(c,x-24,yy-178,kw+48,166,36);c.fill();c.restore();txt(c,ch,x+kw/2,yy-60,104,400,'#fff','center');}});});
  const yy=y0+2*rh;[[17,'shift'],[W-17-150,'delete_left']].forEach(([x,n])=>{c.fillStyle='#333336';rr(c,x,yy,150,kh,26);c.fill();});
  const y4=y0+3*rh;c.fillStyle='#333336';rr(c,17,y4,300,kh,26);c.fill();txt(c,'123',167,y4+86,54,400,'#fff','center');
  c.fillStyle='#4a4a4d';rr(c,334,y4,622,kh,26);c.fill();txt(c,'space',645,y4+86,54,400,'#fff','center');
  c.fillStyle=BL;rr(c,973,y4,300,kh,26);c.fill();txt(c,'search',1123,y4+86,54,500,'#fff','center');
  
}
const Q='tmuchbot';
export const typed=t=>clamp(Math.floor((t-T.type)/(.1875*.85))+1,0,8);
function chats(c,t){
  c.fillStyle='#000';c.fillRect(0,0,W,H);
  const s=tw(t,T.tapSearch+.02,.32,0,1,io); // search focused
  // header
  const hy=lerp(0,-150,s);
  c.globalAlpha=1-s;txt(c,'Edit',54,254,52,400,BL);txt(c,'Chats',W/2,254,54,600,'#fff','center');c.globalAlpha=1;
  const sy=320+hy,sw=lerp(W-96,W-96-196,s);
  c.fillStyle='#1c1c1f';rr(c,48,sy,sw,120,40);c.fill();
  const n=typed(t),q=Q.slice(0,n);
  if(s<.5){const o=1-s*2;c.globalAlpha=o;txt(c,'Search',W/2,sy+79,52,400,GR,'center');c.globalAlpha=1;}
  else{c.globalAlpha=s*2-1;let w=0;if(n){w=txt(c,q,96,sy+79,56,400,'#fff');}else txt(c,'Search',96,sy+79,54,400,'#6b6b70');
    if(t<T.result||Math.floor(t*2)%2){c.fillStyle=BL;rr(c,96+w+4,sy+30,6,60,3);c.fill();}txt(c,'Cancel',W-48,sy+79,52,400,BL,'right');c.globalAlpha=1;}
  // rows
  const list=[['tg','Telegram','Photo','08:31'],[1,'Group chat','Photo','07:40'],[2,'Family','Voice message','06:12'],[3,'Work','Video','Mon'],[4,'Football','Photo','Mon']];
  const la=1-s;
  if(la>0){c.globalAlpha=la;list.forEach(([i,a,b,d],k)=>{if(!a)return;const y=490+k*228;
    if(i==='tg')circImg(c,'tg.png',140,y+104,88);else avatar(c,140,y+104,88,a[0],i);
    txt(c,a,268,y+84,52,600);txt(c,b,268,y+152,47,400,GR);txt(c,d,W-48,y+80,44,400,GR,'right');c.fillStyle='#1e1e21';c.fillRect(268,y+226,W-268,2);});
    c.fillStyle='rgba(22,22,24,.97)';c.fillRect(0,H-250,W,250);[['person_crop_circle_fill','Contacts'],['phone_fill','Calls'],['chat_bubble_2_fill','Chats'],['gear_alt_fill','Settings']].forEach(([i,l],k)=>{const x=W*(k+.5)/4,col=k==2?BL:GR;txt(c,l,x,H-140,46,500,col,'center');});c.globalAlpha=1;}
  if(s>0){const r=tw(t,T.result-.02,.3);
    if(r>0){c.save();c.globalAlpha=r;c.translate(0,(1-r)*50);const y=330;c.fillStyle='#141416';c.fillRect(0,y,W,84);txt(c,'GLOBAL SEARCH',48,y+56,38,500,GR,'left',0);
      const hl=clamp(1-Math.abs(t-T.tapRes-.06)/.16);c.fillStyle=`rgba(255,255,255,${.12*hl})`;c.fillRect(0,y+84,W,250);
      avatar(c,152,y+209,96);txt(c,'T-Much',290,y+194,58,600);const w=txt(c,'@tmuchbot',290,y+264,48,400,BL);txt(c,', bot',290+w,y+264,48,400,GR);c.fillStyle='#1e1e21';c.fillRect(290,y+334,W,2);c.restore();
      ripple(c,700,y+209,t,T.tapRes);}
    const ky=lerp(H+40,H-940,s);let press=null;const cad=.1875*.85;const p=(t-T.type)/cad;if(p>=0&&p<8&&p%1<.62)press=Q[Math.floor(p)];keyboard(c,ky,press);}
}
// welcome copy: one source of truth
export const WELCOME=[[['1f44b'],'Welcome to T-Much',700],null,[[],'I watch Tessera tokens for you.',400],null,[['1f4c8'],'Big price moves',600],[['1f680'],'New token launches',600],null,[['1f514'],'Alerts are on.',600]];
export const BUB={x:36,y:1290,w:1010,h:0};
{let h=60;for(const l of WELCOME)h+=l?92:44;BUB.h=h+66;}
function chat(c,t){
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b0f08');g.addColorStop(.5,'#10180b');g.addColorStop(1,'#090c08');c.fillStyle=g;c.fillRect(0,0,W,H);
  const st=t>=T.tapStart+.05, up=tw(t,T.tapStart+.08,.35,0,1,io);
  // description before Start
  if(up<1){c.save();c.globalAlpha=1-up;const y=1040,w=1010,x=(W-w)/2;c.fillStyle='rgba(38,38,42,.96)';rr(c,x,y,w,390,54);c.fill();
    txt(c,'What can this bot do?',x+48,y+94,52,600);txt(c,'Alerts when Tessera tokens',x+48,y+188,54);txt(c,'move big, or a new token',x+48,y+262,54);txt(c,'launches.',x+48,y+336,54);c.restore();}
  if(st){const p=clamp(spring(t,T.tapStart+.12,12,16),0,1.05);
    c.save();const w=310,x=W-36-w,y=1120;c.globalAlpha=clamp(p*2);c.translate(x+w,y+128);c.scale(p,p);c.translate(-x-w,-y-128);const gg=c.createLinearGradient(0,y,0,y+128);gg.addColorStop(0,'#4f9dff');gg.addColorStop(1,'#2f7df0');c.fillStyle=gg;rr(c,x,y,w,128,[56,56,18,56]);c.fill();txt(c,'/start',x+44,y+84,58);txt(c,'08:39',x+w-28,y+104,32,400,'rgba(255,255,255,.75)','right');c.restore();
    const {x:bx,y:by,w:bw,h:bh}=BUB;
    if(t<T.welcome&&t>T.tapStart+.35){const a=tw(t,T.tapStart+.35,.15);c.globalAlpha=a;c.fillStyle='#28282c';rr(c,bx,by,200,120,[56,56,56,18]);c.fill();for(let i=0;i<3;i++){c.globalAlpha=a*(.45+.45*Math.sin(t*14-i*1.1));c.fillStyle='#fff';c.beginPath();c.arc(bx+60+i*40,by+60,12,0,7);c.fill();}c.globalAlpha=1;}
    const b=clamp(spring(t,T.welcome,11,15),0,1.04);
    if(b>0){c.save();c.globalAlpha=clamp(b*2);c.translate(bx,by+bh);c.scale(b,b);c.translate(-bx,-by-bh);
      const gl=Math.exp(-(t-T.welcome)*2.4);c.shadowColor=`rgba(190,245,120,${.8*gl})`;c.shadowBlur=130*gl*S;c.fillStyle='#28282c';rr(c,bx,by,bw,bh,[56,56,56,18]);c.fill();c.shadowBlur=0;
      let y=by+60,k=0;for(const l of WELCOME){if(!l){y+=44;continue;}const p=tw(t,T.welcome+.12+k*.1,.3);c.globalAlpha=p;let x=bx+50;const yy=y+66+(1-p)*26;for(const e of l[0]){emo(c,e,x,yy-54,66);x+=88;}txt(c,l[1],x,yy,62,l[2]);y+=92;k++;}
      c.globalAlpha=1;txt(c,'08:39',bx+bw-40,by+bh-28,34,400,GR,'right');c.restore();}
  }
  // header
  c.fillStyle='rgba(20,18,21,.96)';c.fillRect(0,0,W,330);c.fillStyle='#2a272c';c.fillRect(0,329,W,2);
  txt(c,'T-Much',W/2,226,54,600,'#fff','center');txt(c,'Back',54,256,54,400,BL);txt(c,'bot',W/2,284,42,400,GR,'center');avatar(c,W-100,240,58);
  // bottom
  c.fillStyle='rgba(20,18,21,.96)';c.fillRect(0,H-300,W,300);
  if(up<1){c.save();c.globalAlpha=1-up;const pr=tw(t,T.tapStart-.1,.1)-tw(t,T.tapStart+.03,.18),pu=.5+.5*Math.sin(t*8.38);
    const x=48,w=W-96,y=H-262,h=150;c.translate(W/2,y+h/2);c.scale(1-.04*pr,1-.04*pr);c.translate(-W/2,-y-h/2);
    c.shadowColor='rgba(62,155,255,.8)';c.shadowBlur=(20+30*pu)*S;c.fillStyle=BL;rr(c,x,y,w,h,46);c.fill();c.shadowBlur=0;c.fillStyle=`rgba(0,0,0,${.25*pr})`;rr(c,x,y,w,h,46);c.fill();txt(c,'START',W/2,y+97,62,600,'#fff','center',.01);ripple(c,W/2,y+h/2,t,T.tapStart,110);c.restore();}
  if(up>0){c.globalAlpha=up;c.fillStyle='#0f0e11';rr(c,48,H-250,W-96,120,60);c.fill();txt(c,'Message',104,H-171,54,400,'#6b6b70');c.globalAlpha=1;}
}
export const NOTES=[
 {e:'1f4c8',b:'T-SpaceX is up 18% in the last hour'},
 {e:'1f680',b:'New token just launched on Tessera'},
 {e:'1f4c9',b:'T-OpenAI is down 12% in 30 minutes'},
 {e:'1f4c8',b:'T-Kalshi is up 24% today'}];
export const NH=236,NG=22,NX=30;
export const noteY=i=>2396-(i+1)*NH-i*NG;
function notifs(c,t){
  NOTES.forEach((n,i)=>{const a=T.n[i];if(t<a-.02)return;const p=clamp(spring(t,a-.02,12,15),0,1.06),y=noteY(i),w=W-2*NX,gl=Math.exp(-Math.max(0,t-a)*1.7);
    c.save();c.globalAlpha=clamp((t-a+.02)*12);c.translate(W/2,y+NH/2-(1-p)*130);const s=.8+.2*p;c.scale(s,s);c.translate(-W/2,-y-NH/2);
    c.save();c.shadowColor=`rgba(190,245,120,${gl})`;c.shadowBlur=150*S*gl;c.fillStyle='#36422a';rr(c,NX,y,w,NH,74);if(gl>.03)c.fill();c.restore();
    c.save();rr(c,NX,y,w,NH,74);c.clip();c.drawImage(IMG['lockblur.png'],0,0,W,H);c.fillStyle='rgba(74,70,74,.62)';c.fillRect(NX,y,w,NH);
    c.fillStyle=`rgba(207,249,145,${.22*gl})`;c.fillRect(NX,y,w,NH);c.restore();
    const e=c.createLinearGradient(NX,y,NX+w,y+NH);e.addColorStop(0,'rgba(255,255,255,.55)');e.addColorStop(.35,'rgba(255,255,255,.1)');e.addColorStop(.7,'rgba(255,255,255,.08)');e.addColorStop(1,'rgba(255,255,255,.4)');c.strokeStyle=e;c.lineWidth=2.5;rr(c,NX+1,y+1,w-2,NH-2,73);c.stroke();
    c.save();squircle(c,NX+36,y+58,120);c.clip();c.drawImage(IMG['tg.png'],NX+36,y+58,120,120);c.restore();
    txt(c,'T-Much',NX+192,y+104,50,600);txt(c,'now',NX+w-42,y+100,42,400,'rgba(255,255,255,.62)','right');
    emo(c,n.e,NX+190,y+128,56);txt(c,n.b,NX+260,y+174,50,400);c.restore();});
}
export function drawScreen(c,t){
  c.setTransform(S,0,0,S,0,0);c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);
  if(t<T.land-.15){}
  else if(t<T.swipe+.75){
    const up=tw(t,T.swipe,.6,0,1,x=>1-Math.pow(1-x,3));
    if(up>0)home(c,t);
    c.save();c.translate(0,-up*(H+80));const wk=tw(t,T.land-.12,.35);
    if(up<1){c.save();if(up>0){rr(c,0,0,W,H,165);c.clip();}full(c,'lock.png',wk);c.restore();if(up>0){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=4;rr(c,2,2,W-4,H-4,165);c.stroke();}}
    c.restore();
  }else if(t<T.drop){home(c,t);
    const p=tw(t,T.tapTg+.12,.38,0,1,x=>x*x*(3-2*x));
    if(p>0){const x=lerp(98,0,p),y=lerp(1852,0,p),w=lerp(204,W,p),h=lerp(204,H,p);c.fillStyle=`rgba(0,0,0,${.6*p})`;c.fillRect(0,0,W,H);c.save();rr(c,x,y,w,h,lerp(48,165,p));c.clip();
      c.save();const s=w/W;c.translate(x,y);c.scale(s,s);chats(c,t);c.restore();c.globalAlpha=1-tw(t,T.tapTg+.3,.17,0,1,sm);{const q=Math.max(w,h);c.drawImage(IMG['tg.png'],x+w/2-q/2,y+h/2-q/2,q,q);}c.restore();c.globalAlpha=1;}
    if(p>.9)status(c);
  }else if(t<T.lock2){
    const p=tw(t,T.chat-.05,.42,0,1,x=>1-Math.pow(1-x,4));
    if(p<1){c.save();c.translate(-p*W*.3,0);chats(c,t);c.restore();c.fillStyle=`rgba(0,0,0,${.4*p})`;c.fillRect(0,0,W,H);}
    if(p>0){c.save();c.translate((1-p)*W,0);chat(c,t);c.restore();}
    status(c);c.fillStyle='rgba(255,255,255,.9)';rr(c,W/2-230,H-32,460,14,7);c.fill();
  }else{full(c,'lock.png');notifs(c,t);}
  if(t>T.land-.1)island(c,t);else{c.fillStyle='#000';rr(c,W/2-131,36,262,106,53);c.fill();}
}
