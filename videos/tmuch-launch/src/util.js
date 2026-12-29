export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const out=t=>1-Math.pow(1-t,4), io=t=>t<.5?8*t**4:1-Math.pow(-2*t+2,4)/2, inn=t=>t*t*t, sm=t=>t*t*(3-2*t);
export const tw=(t,a,d,x=0,y=1,e=out)=>lerp(x,y,e(clamp((t-a)/d)));
export const spring=(t,a,k=13,w=17)=>t<a?0:1-Math.exp(-k*(t-a))*(Math.cos(w*(t-a))+k/w*Math.sin(w*(t-a))*.6);
export const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const B=.375;
// ---- one place for every timing (video seconds) ----
export const T={freeze:3.375,build:5.0,whip:5.75,land:6.9,face:7.25,unlock:8.35,swipe:8.75,tapTg:10.5,drop:11,
 tapSearch:12.3,type:12.5,result:14,tapRes:14.75,chat:15.0,tapStart:17,welcome:17.75,lock2:21.5,
 n:[23,24.5,26,27.5],wide:29,more:31.25,dive:33.75,black:34.4,logo:35,end:39.2};
