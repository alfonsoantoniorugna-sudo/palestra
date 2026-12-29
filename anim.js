(function(){
"use strict";
const INK="#121212",SK="#F9EBDF",SH="#E9CDBA",FAR="#CFB29E",HOOD="#23827B",HOODS="#17605B",DARK="#14171A",f=n=>n.toFixed(1),mix=(a,b,u)=>a+(b-a)*u,mx=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],rad=d=>d*Math.PI/180,add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const rot=(p,r)=>[p[0]*Math.cos(r)-p[1]*Math.sin(r),p[0]*Math.sin(r)+p[1]*Math.cos(r)];
const rg=(id,a,b,c)=>`<radialGradient id="${id}" cx=".38" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const DEFS=rg("gb","#FFF7F0","#F8EADF","#E6CDBB")+rg("gh","#FFF8F2","#F8EADF","#E2C8B5")+rg("gk","#F9EBDF","#F9EBDF","#F9EBDF")+rg("gs","#3A3C38","#2A2B28","#1C1D1B")+rg("gr","#FF9A82","#F4664C","#D9452E")+rg("gu","#A9D3FF","#5BA4F2","#2F78CC");
function smooth(p){let n=p.length,s=`M${f(p[0][0])} ${f(p[0][1])}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];s+=`C${f(b[0]+(c[0]-a[0])/6)} ${f(b[1]+(c[1]-a[1])/6)} ${f(c[0]-(d[0]-b[0])/6)} ${f(c[1]-(d[1]-b[1])/6)} ${f(c[0])} ${f(c[1])}`}return s+"Z"}
const loc=(A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1;return(t,w)=>[A[0]+dx*t+dy/d*w,A[1]+dy*t-dx/d*w]};
const outl=(p,L,R)=>[...L.map(q=>p(q[0],q[1])),...R.map(q=>p(q[0],-q[1])).reverse()];
const limb=(A,B,L,R)=>`<path d="${smooth(outl(loc(A,B),L,R))}"/>`;
const poly=p=>`<path d="${smooth(p)}"/>`;
const ln=(p,c,w,o)=>`<path d="M${p.map(q=>f(q[0])+" "+f(q[1])).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${o||""}/>`;
const part=(s,c)=>`<g fill="${INK}" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round">${s}</g><g fill="${c}">${s}</g>`;
let CID=0;
const ol=(t,w)=>`<g fill="${INK}" stroke="${INK}" stroke-width="${w||7.5}" stroke-linejoin="round">${t}</g>`;
const clip=(t,c)=>{const id="k"+(CID=(CID+1)%9973);return`<clipPath id="${id}">${t}</clipPath><g clip-path="url(#${id})">${c}</g>`};
const body=(t,inner,no,c,sh,w)=>(no?"":ol(t,w))+clip(t,`<g fill="${sh||SH}">${t}</g><g fill="${c||SK}" transform="translate(-5 -2.5)">${t}</g>`+(inner||""));
let D=0,HO=0,ACT={};
const ov=(d,g,o)=>o>.02?`<path d="${d}" fill="url(#${g})" fill-opacity="${o.toFixed(2)}"/>`:"";
// a = lavora · l = passivo opposto (solo nelle barre) · s = allungato attivamente · i = tiene sempre · r = lavora in entrambe le direzioni
// colore pieno quando il muscolo si accorcia o tiene, più chiaro quando torna
let ON=0;
const force=k=>k==="i"?.9:k==="r"?.45+.55*Math.max(Math.abs(D),HO):k==="l"?.1+.6*Math.max(0,D,HO):.4+.6*Math.max(0,D,HO);
const tint=(d,k)=>k?ov(d,k==="s"||k==="l"?"gu":"gr",force(k)):"";
const mus=(pts,g,key)=>{const d=smooth(pts),k=ACT[key],e=k&&k!=="l"?force(k):0;ON=e;
 if(!e)return"";
 return`<path d="${d}" fill="none" stroke="${k==="s"?"#BFE0FF":"#FFF0B0"}" stroke-width="9" stroke-opacity="${(.42*e).toFixed(2)}" stroke-linejoin="round"/><path d="${d}" fill="url(#gk)"/>`+tint(d,k)+`<path d="${d}" fill="none" stroke="${k==="s"?"#173E70":"#7E1F12"}" stroke-width="2.4" stroke-opacity=".9"/>`};
const lin=(a,c,b,w,o)=>`<path d="M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}" fill="none" stroke="${INK}" stroke-width="${w||1}" stroke-opacity="${o||.6}" stroke-linecap="round"/>`;
const fib=(a1,a2,b1,b2,n,o)=>{let s="";if(!ON)return s;n=Math.max(3,Math.round(n*.45));for(let i=1;i<n;i++){const a=mx(a1,a2,i/n),b=mx(b1,b2,i/n);s+=lin(mx(a,b,.12),mx(a,b,.5),mx(a,b,.88),.7,o||.3)}return s};
const hi=(a,c,b,w)=>!ON?"":`<path d="M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}" fill="none" stroke="#fff" stroke-width="${w||2}" stroke-opacity=".7" stroke-linecap="round"/>`;
const ct=(a,c,b,w)=>lin(a,c,b,w||2.3,.88),wd=(k,z)=>k.map(e=>e.map(q=>[q[0],q[1]*z]));
const shd=(p,L,sg)=>{const a=L.filter(q=>q[0]>=0&&q[0]<=1);return`<path d="${smooth([...a.map(q=>p(q[0],sg*q[1]*.97)),...a.map(q=>p(q[0],sg*q[1]*.52)).reverse()])}" fill="${SH}"/>`};
const UA=[[[-.24,7],[-.1,15],[.06,19],[.22,18.5],[.4,15],[.58,15.5],[.8,12],[1,9.5],[1.07,6]],[[-.24,8],[-.1,15],[.06,18],[.22,17.5],[.42,16],[.6,15.5],[.82,11],[1,10],[1.07,6]]];
const FA=[[[-.08,6],[.02,10],[.22,13.5],[.46,11],[.75,7.2],[.92,6.2],[1.05,6.2]],[[-.08,7],[.02,10],[.24,12],[.5,9.5],[.78,6.8],[.92,6],[1.05,6]]];
const TH=[[[-.1,16],[.12,22],[.35,21.5],[.62,17],[.86,13],[1.02,11],[1.07,7]],[[-.1,18],[.12,22],[.35,18.5],[.62,14.5],[.86,11],[1.02,10],[1.07,7]]];
const CA=[[[-.08,8],[.05,11.5],[.2,10.5],[.5,8.5],[.8,6.4],[1.06,6]],[[-.08,8],[.06,10.5],[.26,17],[.46,14.5],[.7,8.5],[.9,6.2],[1.06,7]]];
function ik(a,b,l1,l2,sg){const dx=b[0]-a[0],dy=b[1]-a[1],R=Math.hypot(dx,dy)||1,d=Math.min(R,l1+l2-.3),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*(sg||1);return[a[0]+dx/R*k+dy/R*h,a[1]+dy/R*k-dx/R*h]}

/* ---------- vista di lato ---------- */
function shoe(a,r){return`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(r||0)})"><path d="M-8 -6C-13 6 -13 11 -8 12H32C37 6 27 1 17 -2L7 -6Z"/></g>`}
function leg(h,k,a,fa,far){const p=loc(h,k),q=loc(k,a),c=far?FAR:SK,T=TH,C=CA,sl=limb(h,k,...T)+limb(k,a,...C);
 let o="";
 if(!far){
  o+=mus([p(.5,17),p(.7,16),p(.88,11),p(.93,6),p(.8,3),p(.6,4),p(.48,8)],"gm","qua")+mus([p(.45,3),p(.62,2),p(.8,1),p(.92,-3),p(.8,-5),p(.6,-5),p(.45,-4)],"gm","qua")+mus([p(.45,-6),p(.65,-7),p(.9,-6),p(.98,-9),p(.8,-13),p(.6,-15),p(.45,-16)],"gd","ham");
  o+=mus([q(-.05,8),q(.02,10),q(.08,6),q(.05,-1),q(-.05,1)],"gl")+mus([q(.04,-4),q(.1,-11),q(.28,-16),q(.45,-13),q(.6,-8),q(.5,-4),q(.25,-1)])+mus([q(.1,9),q(.28,9),q(.6,6),q(.9,4),q(.6,1),q(.25,2)],"gd");
  o+=ct(p(.55,9),p(.78,8),p(.9,2))+ct(p(1,10),p(1.06,3),p(.98,-3))+ct(q(.12,-3),q(.35,-3),q(.6,-7))+hi(q(.12,-9),q(.28,-12),q(.42,-10),2)+fib(q(.12,-4),q(.15,-11),q(.5,-5),q(.5,-10),4)}
 o=far?part(sl,FAR):body(sl,o);
 o+=part(shoe(a,fa),far?"#8E9094":"#F2F2F0")+`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(fa||0)})"><path d="M-9 9.500H32" stroke="#E8654C" stroke-width="3"/></g>`;
 const t=limb(h,mx(h,k,.56),[[-.2,12],[.15,20],[.5,23],[.94,23.5],[1.03,16]],[[-.2,15],[.15,22],[.5,22],[.94,21.5],[1.03,15]]);
 return[o,t]}
const FLAT=[[[-5,4],[-8,-8],[-6,-18],[-1,-31],[5,-31],[7,-16],[5,4]],[[-4,-2],[-11,-10],[-13,-20],[-9,-21],[-5,-12]]];
const FIST=[[[-6,5],[-9,-3],[-9,-11],[-4,-16],[4,-16],[8,-11],[8,-3],[5,5]]];
function hand(E,W,type,ha){const r=ha==null?Math.atan2(W[0]-E[0],-(W[1]-E[1])):rad(ha);return(type==="flat"?FLAT:FIST).map(P=>poly(P.map(q=>add(W,rot([q[0]*1.1,q[1]*1.06],r))))).join("")}
function fistLines(E,W){const r=Math.atan2(W[0]-E[0],-(W[1]-E[1]));return[-10,-6.5,-3].map(y=>lin(add(W,rot([-1,y*1.2],r)),add(W,rot([4,y*1.2],r)),add(W,rot([9,y*1.2],r)),1.8,.85)).join("")}
const palm=(E,W)=>{const r=Math.atan2(W[0]-E[0],-(W[1]-E[1]));return add(W,rot([0,-7],r))};
function armS(S,E,W,o){const p0=loc(S,E),q0=loc(E,W),p=(t,w)=>p0(t,w*1.08),q=(t,w)=>q0(t,w*1.05),far=o.far,U=UA,F=FA,sa=limb(S,E,...UA)+limb(E,W,...FA)+hand(E,W,o.hand,o.ha);
 if(far)return part(sa,FAR);let s="";
 s+=mus([p(.3,-1),p(.42,-12),p(.6,-12),p(.85,-9),p(.98,-7),p(.85,-2),p(.6,-1)],"gd","tri")+mus([p(.34,2),p(.42,12),p(.6,13.5),p(.8,10),p(.95,5),p(.8,1),p(.55,0)],"gm","bic");
 s+=mus([p(-.16,-6),p(-.17,6),p(0,16),p(.22,16),p(.42,8),p(.56,0),p(.42,-8),p(.2,-15),p(-.02,-15)],"gl","delM");
 if(ACT.delA)s+=mus([p(-.13,7),p(0,16.5),p(.22,17),p(.42,9),p(.56,0),p(.3,3),p(.05,4)],"gl","delA");
 if(ACT.delP)s+=mus([p(-.13,-6),p(0,-15),p(.2,-15.5),p(.42,-8),p(.56,0),p(.3,-3),p(.05,-3)],"gl","delP");
 s+=(ACT.delM||ACT.delA||ACT.delP?"":ct(p(.16,-14),p(.66,-2),p(.34,14)))+(ACT.tri||ACT.bic?"":ct(p(.6,1),p(.8,0),p(.95,3)))+(ACT.bra?"":ct(q(.08,-1),q(.32,1),q(.62,-1)));
 s+=fib(p(-.1,-9),p(-.1,11),p(.5,-3),p(.5,3),6)+hi(p(0,11),p(.14,13.5),p(.28,11),2.4)+fib(p(.45,-3),p(.45,-10),p(.88,-4),p(.88,-7),4)+fib(p(.45,3),p(.45,10),p(.86,2),p(.86,6),3);
 s+=mus([q(-.08,2),q(.02,9),q(.25,12),q(.5,8.5),q(.8,4.5),q(.55,2),q(.2,1)],"gm","bra")+mus([q(.03,-2),q(.12,-8),q(.3,-10),q(.6,-7),q(.85,-4),q(.6,0),q(.3,0)],"gd");
 s+=hi(q(.1,7),q(.25,9),q(.42,7),1.8);return body(sa,s,0,0,0,6)+(o.hand==="flat"?"":fistLines(E,W))}
function side(p){
 const B=p.h,a=rad(p.a||0),TL=112,N=p.n||[B[0]+TL*Math.sin(a),B[1]-TL*Math.cos(a)],Lp=loc(N,B),C=p.sc||Lp(.5,(p.bow||0)*2);
 const X=(t,w)=>{const k=Math.max(0,Math.min(1,t)),v=[2*(1-k)*(C[0]-N[0])+2*k*(B[0]-C[0]),2*(1-k)*(C[1]-N[1])+2*k*(B[1]-C[1])],d=Math.hypot(...v)||1,P=[(1-k)*(1-k)*N[0]+2*k*(1-k)*C[0]+k*k*B[0],(1-k)*(1-k)*N[1]+2*k*(1-k)*C[1]+k*k*B[1]];return[P[0]+v[0]*(t-k)+v[1]/d*w,P[1]+v[1]*(t-k)-v[0]/d*w]};
 const dv=[C[0]-N[0],C[1]-N[1]],th=Math.atan2(-dv[0],dv[1]),g=p.hg==null?th:rad(p.hg);
 const S=X(.18+(p.sd||0),3+(p.sp||0)),fo=p.fo||[4,0],Sf=add(S,fo),L=p.L||[1,1];
 const solve=(S,q)=>{if(q.rel){const w=X(...q.rel);return[ik(S,w,66*L[0],56*L[1],q.sg||-1),w]}if(q.E)return[q.E,q.W];if(q.w)return[ik(S,q.w,66*L[0],56*L[1],q.sg||-1),q.w];const u=rad(q.ua),v=rad(q.ua+q.fl),E=[S[0]+66*L[0]*Math.sin(u),S[1]+66*L[0]*Math.cos(u)];return[E,[E[0]+56*L[1]*Math.sin(v),E[1]+56*L[1]*Math.cos(v)]]};
 const [E,W]=solve(S,p.arm),fa=p.armF||(p.arm.w?{w:add(p.arm.w,fo),sg:p.arm.sg}:p.arm.E?{E:add(p.arm.E,fo),W:add(p.arm.W,fo)}:p.arm),[Ef,Wf]=solve(Sf,fa);
 const kn=(h,l)=>l.k||ik(h,l.a,75,69,1),l=p.leg,lf=p.legF||{a:add(l.a,[34,0]),r:l.r},hf=add(B,[4,-4]),hn=add(B,[0,-4]);
 const A={S,E,W,Ef,Wf,N,B,X,P:palm(E,W),Pf:palm(Ef,Wf),k:kn(hn,l),kf:kn(hf,lf)};
 const FL=leg(hf,A.kf,lf.a,lf.r,1),NL=leg(hn,A.k,l.a,l.r);
 let o=(p.eb?p.eb(A):"")+(p.itF?p.itF(A):"")+armS(Sf,Ef,Wf,{far:1,hand:p.hand,ha:p.ha})+FL[0]+part(FL[1],"#1C1D1B")+(p.em?p.em(A):"")+NL[0];
 const nk=X(-.02,0),off=rot([12,-37],(th+g)/2),h=add(nk,off),nb=add(h,rot([-5,14],g));
 const sil=limb(X(.08,-1),nb,[[0,17],[.45,12],[1,10]],[[0,15],[.5,12.5],[1,11]])+`<path d="${smooth(outl(X,[[-.08,8],[.03,15],[.15,23],[.27,26.5],[.38,23.5],[.5,17.5],[.68,15.5],[.85,15.5],[1,16]],[[-.1,9],[.03,17],[.18,24],[.34,22.5],[.5,16.5],[.66,12.5],[.84,15.5],[1,20]]))}"/>`,o1=o;o="";
 o+=mus([X(-.08,-10),X(0,-14),X(.1,-20),X(.24,-23),X(.2,-12),X(.04,-4),X(-.05,-3)],"gd","tra");
 if(!ACT.pec&&!ACT.pecU)o+=ct(X(.36,25),X(.45,16),X(.36,4));
 if(!ACT.abs&&!ACT.tva)o+=[.53,.63,.73].map(t=>ct(X(t,17),X(t+.015,12),X(t,7))).join("")+ct(X(.45,5),X(.62,3),X(.82,7));
 if(!ACT.lat)o+=ct(X(.42,-9),X(.55,-8),X(.7,-3));
 o+=mus([X(.08,12),X(.2,24),X(.32,26),X(.4,20),X(.4,10),X(.32,2),X(.18,0)],"gl","pec")+fib(X(.12,14),X(.38,18),X(.14,2),X(.32,3),6)+hi(X(.2,19),X(.28,22),X(.35,19),2.2);
 o+=mus([X(.18,-14),X(.28,-23),X(.42,-21),X(.58,-15),X(.72,-11),X(.68,-6),X(.5,-5),X(.32,-6)],"gd","lat")+fib(X(.26,-8),X(.28,-20),X(.66,-8),X(.66,-12),5);
 if(ACT.rom)o+=mus([X(.08,-17),X(.2,-24),X(.36,-23),X(.34,-15),X(.2,-11),X(.1,-10)],"gd","rom");
 for(let i=0;i<4;i++){const y=.42+i*.085;o+=mus([X(y,19-i*.9),X(y+.035,18-i*.9),X(y+.075,14),X(y+.06,8.5),X(y+.01,8),X(y-.01,13)],"gl","abs")}
 o+=mus([X(.62,7),X(.7,8),X(.86,11),X(.86,-6),X(.76,-9),X(.66,-4)],"gm","obl")+fib(X(.66,-3),X(.66,6),X(.84,-4),X(.84,9),4);
 for(let i=0;i<4;i++)o+=mus([X(.345+i*.075,-6),X(.375+i*.075,-6),X(.415+i*.07,1),X(.39+i*.07,9-i*.8),X(.352+i*.07,8-i*.8),X(.352+i*.075,1)],"gl","ser");
 if(ACT.tva)o+=`<g opacity=".82">`+mus([X(.58,16),X(.72,16.5),X(.87,17),X(.87,0),X(.87,-17),X(.72,-12),X(.6,-12),X(.57,0)],"gm","tva")+`</g>`+[.65,.72,.79].map(t=>lin(X(t,-11),X(t+.03,2),X(t,15),.8,.4)).join("");
 o=o1+body(sil,o);
 o+=body(NL[1]+`<path d="${smooth(outl(X,[[.84,17.5],[.95,18],[1.08,17],[1.18,8]],[[.84,18.5],[.95,22],[1.08,23],[1.2,14]]))}"/>`,"",0,"#30322E","#1D1E1C")+`<path d="M${f(X(.86,17)[0])} ${f(X(.86,17)[1])}L${f(X(.86,-18)[0])} ${f(X(.86,-18)[1])}" stroke="#55574F" stroke-width="3"/>`;
 const t=loc(hn,A.k);
 if(ACT.glu)o+=mus([X(.9,-14),X(.96,-21),X(1.08,-22),t(.22,-20),t(.34,-14),t(.2,-6),X(.98,-4)],"gd","glu")+fib(X(.93,-8),X(1.02,-20),t(.18,-8),t(.26,-16),4);
 if(ACT.pso)o+=mus([X(.6,-7),X(.72,-4),X(.88,6),t(.1,12),t(.26,8),t(.2,1),X(.98,1),X(.8,-6),X(.66,-11)],"gl","pso")+fib(X(.66,-8),X(.7,-4),t(.18,4),t(.16,10),4);
 o+=`<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(g*180/Math.PI)}) translate(0 5) scale(.8)">`+part(`<path d="M-8 -14C2 -25 14 -23 17 -12C17 -8 18 -4 20.500 1C19 4 18.500 5 18.500 8C18.500 14 16 19 8 21C0 21 -6 12 -8 -14Z"/>`,DARK)+part(`<path d="M17 -23C6 -39 -20 -37 -27 -13C-31 3 -27 14 -32 27C-22 41 2 42 13 31C15 27 14 23 11 19C6 10 5 0 8 -9C10 -16 14 -20 17 -23Z"/>`,HOOD)+`<path d="M-24 -12C-29 4 -25 15 -29 26C-22 35 -9 38 0 37C-12 27 -18 8 -15 -14Z" fill="${HOODS}"/>`+ct([1,-20],[-4,2],[5,24],2.4)+ct([-27,24],[-10,30],[8,24],2.4)+`</g>`;
 return o+(p.it?p.it(A):"")+armS(S,E,W,{hand:p.hand,ha:p.ha})+(p.ef?p.ef(A):"")}

/* ---------- vista frontale e da dietro ---------- */
const w1=(e,z)=>e.map(q=>[q[0],q[1]*z]);
const AO=[[-.16,9],[0,20],[.18,23],[.36,19.5],[.52,18],[.74,15],[.92,12],[1.05,9]],AI=[[-.12,8],[0,12],[.2,15],[.44,18],[.66,16.5],[.86,12],[1.05,9]];
const RO=[[-.07,9],[.04,13],[.22,17],[.42,14.5],[.7,9.5],[.92,7.4],[1.06,7.4]],RI=[[-.07,8],[.04,12],[.24,14.5],[.5,11],[.78,8],[.94,7],[1.06,7]];
const KA=1.28,SX=80,SY=214;
function armT(s,a){const e0=a.E,w0=a.W,up=10*(a.el||0),S=[s*SX,SY-up],E=a.raw?[s*e0[0],e0[1]]:[s*(SX+(e0[0]-64)*KA),SY-up+(e0[1]-208+up)*KA],W=a.raw?[s*w0[0],w0[1]]:[E[0]+s*(w0[0]-e0[0])*KA,E[1]+(w0[1]-e0[1])*KA];
 const sw=(o,i)=>s>0?[o,i]:[i,o],P=loc(S,E),Q=loc(E,W),hr=Math.atan2(W[0]-E[0],-(W[1]-E[1]));
 return{S,E,W,s,u:a.el||0,p:(t,w)=>P(t,s*w*1.1),q:(t,w)=>Q(t,s*w*1.1),ua:limb(S,E,...sw(w1(AO,1.1),w1(AI,1.13))),fa:limb(E,W,...sw(w1(RO,1.12),w1(RI,1.12))),H:(a.hand==="flat"?FLAT:FIST).map(z=>poly(z.map(v=>add(W,rot([v[0]*1.32*-s,v[1]*1.22],a.hr==null?hr:rad(a.hr)))))).join(""),P:palm(E,W),fist:a.hand!=="flat",K:k=>ACT[k+(s>0?"R":"L")]?k+(s>0?"R":"L"):k}}
const dot=(c,r)=>`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${SK}"/>`;
function upper(x,bk){const{p,K}=x;let m="";
 if(bk){const k=K("tri");m+=ACT[k]?mus([p(.36,2),p(.46,15),p(.66,15),p(.84,8),p(.7,2)],"",k)+mus([p(.34,0),p(.44,-15),p(.64,-15),p(.82,-9),p(.68,0)],"",k):ct(p(.46,1),p(.62,2),p(.74,1))+ct(p(.6,13),p(.74,6),p(.88,7))}
 else{const k=K("bic");m+=ACT[k]?mus([p(.36,-3),p(.46,-13),p(.64,-14),p(.84,-8),p(.93,-1),p(.8,7),p(.6,9),p(.44,6)],"",k)+hi(p(.5,-3),p(.62,-4),p(.74,-3),2.6):ct(p(.5,9),p(.74,8),p(.92,1));if(ACT[K("tri")])m+=mus([p(.38,-10),p(.5,-20),p(.74,-19),p(.86,-11),p(.7,-13),p(.52,-14)],"",K("tri"))}
 return body(x.ua,m)}
function delt(x,bk){const{p,K}=x,k=bk?K("delP"):K("delM"),a=[p(-.17,-3),p(-.14,10),p(.02,21),p(.2,24),p(.38,19),p(.58,7),p(.44,-2),p(.24,-9),p(.04,-11)];
 if(ACT[k])return clip(x.ua,mus(a,"",k)+fib(p(-.1,-8),p(-.08,14),p(.5,3),p(.5,9),6,.45)+hi(p(0,13),p(.14,16),p(.27,13),3));
 if(!bk&&ACT[K("delA")])return clip(x.ua+x.tor,mus([p(-.14,-6),p(-.12,3),p(.1,9),p(.34,8),p(.56,3),p(.42,-5),p(.22,-11),p(.02,-12)],"",K("delA"))+hi(p(.02,1),p(.16,3),p(.3,2),2.6));
 return clip(x.ua,ct(p(.26,-9),p(.66,1),p(.4,18)))}
function fore(x,bk){const{q,K}=x,k=K("bra");let m=ACT[k]&&!bk?mus([q(-.05,3),q(.06,14),q(.24,18),q(.46,14),q(.74,7),q(.5,3),q(.2,2)],"",k):ct(q(.1,4),q(.32,6),q(.6,2));
 return body(x.fa+x.H,m)+(x.fist?fistLines(x.E,x.W):"")}
function trunk(p){const bk=p.k==="b",r=armT(1,p.r),l=armT(-1,p.l||p.r),A={r,l},tw=p.tw||0,arms=[r,l],seat=p.legs==="seat",SH0=[];
 const R=s=>{const u=s>0?r.u:l.u;return[[13,160],[19,178],[42,190-2*u],[66,197-6*u],[82,211-8*u],[80,238],[74,262],[62,296],[49,328],[46,348],[51,376]]};
 const tor=poly([...R(1),...R(-1).map(q=>[-q[0],q[1]]).reverse()]);r.tor=l.tor=tor;
 let o=(p.eb?p.eb(A):"")+(p.legs&&(!seat||bk)?legsF(seat,bk,SH0):"");
 if(bk)o+=(p.it?p.it(A):"")+arms.map(x=>fore(x,1)).join("");
 o+=ol(tor+r.ua+l.ua);
 let m="",late="";
 for(const x of arms){const s=x.s,u=x.u,K=x.K,M=(a,b)=>[s*a+tw*(b<330?Math.sin(Math.PI*Math.max(0,Math.min(1,(345-b)/170))/2):0),b];
  if(bk){const sx=p.sx||0,sr=p.sr==null?u:p.sr,j=(a,b)=>M(a+sx+3*sr,b-4*sr);
   m+=ACT.lat?mus([M(4,322),M(9,288),j(34,262),j(58,246),M(80,232-8*u),M(80,256),M(68,294),M(48,328),M(20,348),M(4,350)],"","lat")+fib(M(8,342),M(12,290),M(74,246),M(56,254),8,.5)+hi(M(70,250),M(66,274),M(56,300),3.4):ct(M(68,262),M(60,304),M(18,344));
   if(ACT.trl)m+=mus([M(2,216),j(22,220),j(38,222),j(24,250),M(12,290),M(2,322)],"","trl")+fib(M(4,226),M(4,304),j(34,222),j(20,250),7,.45);
   if(ACT.rom)m+=mus([M(2,206),j(20,210),j(32,218),j(34,240),j(30,254),M(12,266),M(2,268)],"","rom")+fib(M(4,212),M(4,262),j(31,218),j(31,250),6,.5);
   if(!ACT.rom&&!ACT.trl)m+=ct(j(26,218),j(26,240),j(38,262));
   m+=ct(j(30,216),j(46,212),j(64,218));if(ACT.ser)for(let i=0;i<4;i++)m+=mus([M(56-i*2,256+i*15),M(68-i*3,249+i*15),M(80-i*4,250+i*15),M(74-i*4,263+i*15),M(61-i*3,268+i*14)],"","ser");
   m+=ct(M(9,322),M(13,338),M(12,352),2)}
  else{const ins=mx(x.S,x.E,.24),up=4*u,pk=ACT.pec?"pec":"";
   const ab=[[272,292],[295,314],[317,335]];
   if(ACT.abs)m+=ab.map(([a,b])=>mus([M(2,a+1),M(12,a-1),M(23,a+1),M(24,b-3),M(12,b),M(2,b)],"","abs")).join("")+mus([M(2,338),M(22,338),M(20,356),M(2,362)],"","abs");
   else m+=ct(M(27,276),M(29,312),M(20,350))+ab.map(([a,b])=>ct(M(4,b+1),M(13,b+3),M(24,b-1),2)).join("");
   const ok=K("obl");m+=ACT[ok]?mus([M(33,300),M(48,292),M(62,290),M(54,324),M(50,352),M(30,358),M(30,328)],"",ok)+fib(M(34,308),M(30,346),M(58,298),M(50,344),5,.45):ct(M(47,334),M(40,346),M(27,354));
   m+=ACT.ser?[0,1,2].map(i=>mus([M(46-i*2,280+i*13),M(58-i*3,272+i*13),M(70-i*4,266+i*14),M(66-i*4,279+i*14),M(54-i*3,287+i*13)],"","ser")).join(""):[0,1,2].map(i=>ct(M(48-i*2,284+i*13),M(56-i*2,281+i*13),M(62-i*4,272+i*14),2)).join("");
   const low=[M(68,244-up),M(52,260),M(28,266),M(4,256)],top=[M(3,209),M(20,203),M(46,202-up),mx(M(70,205-2*up),ins,.3)];
   late+=ACT.pec?mus([...top,ins,...low],"","pec")+fib(M(6,212),M(6,252),mx(top[3],ins,.4),mx(ins,low[0],.4),9,.5)+hi(M(16,211),M(34,208),M(54,210-up),3.6)
    :ACT.pecU?mus([...top,ins,M(56,236-up),M(28,232),M(3,226)],"","pecU")+fib(M(6,212),M(6,224),top[3],ins,6,.5)+hi(M(16,211),M(34,208),M(54,210-up),3.6)+ct(low[3],low[2],low[0],2.8)
    :ct(M(4,257),M(34,276),M(68,243-up),2.8);
   late+=ACT.tru?mus([M(18,182),M(42,188-up),M(68,195-2*up),M(46,199-up),M(22,197)],"","tru"):ct(M(14,199),M(34,195),M(58,200-up),2)}}
 m+=bk?ct([tw*.5,196],[.5,260],[0,350],2.6):ct([tw*.5,266],[tw*.3,310],[0,352],2.4);
 o+=body(tor,m,1);
 for(const x of arms)o+=upper(x,bk)+clip(tor+x.ua,dot([x.S[0]-x.s*7,x.S[1]+3],19)+dot([x.S[0]-x.s*20,x.S[1]+4],13));
 o+=clip(tor+r.ua+l.ua,late+(bk?"":ct([tw*.7,208],[tw*.7,232],[tw*.6,258],2.8)));
 for(const x of arms)o+=delt(x,bk);
 if(bk)for(const x of arms)o+=clip(x.ua+x.fa,dot(x.E,10.5));
 const sh=p.legs==="stand"?"M-48 350Q0 361 48 350C58 380 66 430 69 486Q38 495 8 489L0 444L-8 489Q-38 495 -69 486C-66 430 -57 380 -48 350Z":seat?"M-48 350Q0 361 48 350C57 376 64 400 66 440Q34 456 0 452Q-34 456 -66 440C-64 400 -57 376 -50 350Z":"M-48 350Q0 361 48 350L64 412Q62 428 40 428H-40Q-62 428 -64 412Z";
 const pant=S0=>body(`<path d="${sh}"/>`+(seat?S0.join(""):""),(seat?[-1,1].map(s=>bk?ct([s*8,452],[s*30,462],[s*58,446],2):ct([s*6,428],[s*22,436],[s*34,446],2.4)+ct([s*46,398],[s*60,406],[s*72,420],2)).join(""):"")+ct([0,372],[1,410],[0,442],2)+(p.legs==="stand"?[-1,1].map(s=>ct([s*12,440],[s*22,436],[s*34,424],2)).join(""):""),0,"#30322E","#1D1E1C");o+=(seat&&!bk?legsF(1,0,[],pant):pant(SH0))+`<path d="M-49 357Q0 368 49 357" fill="none" stroke="#5B5E55" stroke-width="4"/>`;
 const hood=`<path d="M0 78C27 80 42 100 41 128C40 146 40 160 50 178C34 199 14 206 0 206C-14 206 -34 199 -50 178C-40 160 -40 146 -41 128C-42 100 -27 80 0 78Z"/>`;
 o+=`<g transform="translate(${f(bk?0:tw*1.1)} 40) scale(.77)">`+part(hood,HOOD);
 if(bk)o+=`<path d="M39 128C38 146 39 160 47 177C36 191 22 199 10 202C26 178 28 150 24 98C35 106 40 116 39 128Z" fill="${HOODS}"/>`+ct([0,82],[1,120],[0,158],2.8)+ct([-42,176],[0,196],[42,176],3)+"</g>";
 else o+=`<path d="M39 128C38 146 39 160 47 177C36 191 22 199 8 202C30 182 34 150 30 104C36 110 40 118 39 128Z" fill="${HOODS}"/><path d="M0 97C18 98 28 111 28 129C28 147 17 164 0 172C-17 164 -28 147 -28 129C-28 111 -18 98 0 97Z" fill="${DARK}" stroke="${INK}" stroke-width="4"/><path d="M-19 141C-15 153 -8 160 0 165C8 160 15 153 19 141C14 149 7 153 0 153C-7 153 -14 149 -19 141Z" fill="#2B3136"/>`+ct([-37,172],[-16,186],[0,187],2.8)+ct([37,172],[16,186],[0,187],2.8)+[-1,1].map(s=>ln([[s*11,187],[s*13,214]],INK,7)+ln([[s*11,187],[s*13,214]],"#F4F1EA",3.4)).join("")+"</g>";
 if(!bk){for(const x of arms)o+=fore(x,0)+clip(x.ua+x.fa,dot(x.E,10.5));o+=p.it?p.it(A):""}
 return o+(p.ef?p.ef(A):"")}

/* ---------- attrezzi ---------- */
const G={};
const tube=(p,w,c,h)=>ln(p,INK,w+5)+ln(p,c,w)+ln(p.map(q=>[q[0]-w*.2,q[1]-w*.22]),h,w*.24);
G.floor=(x1,x2)=>`<rect x="${x1}" y="420" width="${x2-x1}" height="6" rx="3" fill="${INK}" fill-opacity=".55"/>`;
G.mat=(x1,x2)=>`<rect x="${x1}" y="418" width="${x2-x1}" height="9" rx="4" fill="#6F8F86" stroke="${INK}" stroke-width="2.6"/>`;
G.fr=(...p)=>tube(p,10,"#70736B","#969990");
G.pad=(a,b,w)=>tube([a,b],w||14,"#34362F","#54574D");
G.cab=(a,b)=>ln([a,b],INK,4)+ln([a,b],"#A9ACA3",1.2);
G.pul=a=>`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="10" fill="#8A8D84" stroke="${INK}" stroke-width="3"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="3.500" fill="#E9EAE4" stroke="${INK}" stroke-width="1.500"/>`;
G.disc=(a,r,g)=>r<1?"":(r>=14&&r<20&&(r*=1.45),`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r||14}" fill="${g||"#3B3D37"}" stroke="${INK}" stroke-width="3"/>`+(r>9?`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${(r||14)*.6}" fill="none" stroke="#6A6D63" stroke-width="2"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="3.500" fill="#C9CBC3" stroke="${INK}" stroke-width="1.500"/>`:""));
G.db=(a,ang,c)=>`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(ang||0)})" stroke="${INK}" stroke-width="3"><rect x="-17" y="-3" width="34" height="6" fill="#B9BCB2"/><rect x="-29" y="-12" width="14" height="24" rx="4" fill="${c||"#3B3D37"}"/><rect x="15" y="-12" width="14" height="24" rx="4" fill="${c||"#3B3D37"}"/><path d="M-25.500 -7V3M18.500 -7V3" stroke="#6A6D63" stroke-width="2.200" stroke-linecap="round"/></g>`;
G.bar=(a,b,w)=>tube([a,b],w||6,"#B9BCB2","#EDEEE8");
G.stack=(x,u)=>{let s=`<rect x="${x}" y="150" width="34" height="270" rx="3" fill="#5E6159" stroke="${INK}" stroke-width="3"/>`;const n=9;for(let i=0;i<n;i++){const y=(i<4?398-(n-1-i)*18-46*u:398-(n-1-i)*18);s+=`<rect x="${x+4}" y="${f(y)}" width="26" height="15" rx="2.500" fill="${i<4?"#F4664C":"#34362F"}" stroke="${INK}" stroke-width="2"/>`}return s};
/* gambe viste di fronte o da dietro: in piedi e seduto */
const shoeF=(a,s,bk)=>`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${-s*(bk?4:9)}) scale(1.12)">`+part(`<path d="M-11 -9C-14 6 -19 20 -14 27H14C19 20 14 6 11 -9Z"/>`,"#F2F2F0")+`<path d="M-15 22H15" stroke="#E8654C" stroke-width="3.500"/>${bk?"":`<path d="M-6 3H6M-6.500 9H6.500" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-opacity=".6"/>`}</g>`;
const LO=[[-.06,13],[.04,16],[.16,16],[.3,21],[.48,18],[.72,11],[.92,8.5],[1.05,8.5]],LI=[[-.06,12],[.04,15],[.16,14.5],[.34,19],[.52,16],[.74,10],[.92,8.5],[1.05,8.5]],THO=[[-.1,26],[.15,32],[.4,31],[.65,25],[.86,18],[1,15.5],[1.06,12]],THI=[[-.1,22],[.15,26],[.4,25],[.65,21],[.86,17],[1,15],[1.06,12]];
function legsF(seat,bk,S0,mid){S0=S0||[];let o="",lo="";for(const s of[-1,1]){const H=[s*31,392],K=seat?[s*84,452]:[s*39,528],F=seat?[s*90,586]:[s*42,664],w=(a,b)=>s>0?[a,b]:[b,a],q=loc(K,F),m=(t,v)=>q(t,s*v),shin=limb(K,F,...w(LO,LI));
  const cal=bk?(ct(m(.12,0),m(.36,1),m(.52,-9))+ct(m(.44,13),m(.54,8),m(.6,1))):ct(m(.26,-3),m(.44,-1),m(.66,-3))+ct(m(.2,14),m(.36,13),m(.54,8),2);
  if(!seat)o+=body(limb(H,K,...w(THO,THI))+shin,cal+(bk?ct(m(-.02,-9),m(.03,0),m(-.02,9)):ct(m(-.05,-8),m(.1,0),m(-.05,9))+ct(m(-.2,9),m(-.1,13),m(-.02,9),2)))+shoeF(F,s,bk);
  else{const T=(a,b)=>limb([s*30,414],K,...w(a,b)),th=T([[-.2,18],[.2,28],[.6,28],[.9,24],[1.05,14]],[[-.2,18],[.2,26],[.6,27],[.9,23],[1.05,14]]),sh=T([[-.35,18],[.1,29],[.45,31.5],[.72,31],[.8,20]],[[-.35,18],[.1,26],[.45,29],[.72,29],[.8,20]]);S0.push(sh);
   const low=body(shin+(bk?"":`<ellipse cx="${s*84}" cy="455" rx="20" ry="21"/>`),cal+(bk?"":ct([s*84-10,462],[s*84,474],[s*84+10,462])))+shoeF(F,s,bk);
   if(bk)o+=low+body(th,"");else{o+=body(th,"");lo+=low}}}
 return o+(mid?mid(S0):"")+lo}

/* ---------- pose dei 27 esercizi ---------- */
const V=(vb,fn)=>({vb,fn}),FV=[-172,64,344,376],FL=[-186,60,372,576],SEAT=()=>G.fr([-66,620],[66,620])+tube([[0,620],[0,450]],22,"#70736B","#969990")+tube([[-58,456],[58,456]],28,"#34362F","#54574D");
const sit=(x,y)=>({h:[x,y],leg:{a:[x+78,408]},legF:{a:[x+92,408]}});
const both=(E0,W0,E1,W1,u,o)=>Object.assign({E:mx(E0,E1,u),W:mx(W0,W1,u)},o||{});
const A={};
function press(id,a,h,w0,w1,L0,front){A[id]=[V([20,90,320,340],u=>{const p={h,a,leg:{a:[h[0]+78,408]},legF:{a:[h[0]+92,408]},L:[mix(L0,1,u),1],hand:"fist"};
 const s=side0(p);p.arm={w:add(s,mx(w0,w1,u))};const Q=a=>{const r=rad(a);return[Math.sin(r),-Math.cos(r)]},d=Q(p.a),n=[-d[1],d[0]],b=t=>[h[0]+d[0]*t-n[0]*31,h[1]+d[1]*t-n[1]*31];
 p.eb=()=>G.floor(20,340)+G.fr([h[0]-6,h[1]+40],[h[0]-6,416])+G.fr([h[0]-40,416],[h[0]+30,416])+G.pad([h[0]-12,h[1]+31],[h[0]+44,h[1]+31],15)+G.pad(b(8),b(126),15)+(front?front.eb(p,u,s):"");
 p.it=A=>front&&front.it?front.it(A,u):"";p.itF=A=>front&&front.itF?front.itF(A,u):"";return side(p)})]}
function side0(p){const a=rad(p.a||0),N=[p.h[0]+112*Math.sin(a),p.h[1]-112*Math.cos(a)];return loc(N,p.h)(.18,3)}
const lever=(piv)=>({eb:()=>G.fr([piv[0]-20,416],[piv[0]-20,piv[1]],[piv[0],piv[1]]),it:(A)=>G.fr(piv,[mix(piv[0],A.P[0],.5)+16,mix(piv[1],A.P[1],.45)],A.P)+G.disc(piv,8,"#8E8E94")+G.disc(A.P,6,"#55555C")});
press("spinte-manubri",-58,[212,322],[14,-22],[2,-104],.62,{eb:()=>"",it:A=>G.disc(A.P,15),itF:A=>G.disc(add(A.Pf,[3,-1]),15,"#55555C")});
A["spinte-manubri"].push(V(FL,u=>trunk({k:"f",legs:"seat",eb:()=>SEAT()+G.pad([0,130],[0,360],86),r:both([112,250],[108,202],[84,166],[50,122],u,{el:.3*u}),it:A=>G.db(A.r.P,mix(-8,-4,u))+G.db(A.l.P,mix(8,4,u))})));
press("chest-press",-6,[112,312],[18,14],[106,4],.62,lever([236,104]));
A["chest-press"].push(V(FL,u=>trunk({k:"f",legs:"seat",r:both([116,246],[112,268],[86,240],[60,270],u),eb:()=>SEAT()+G.pad([0,110],[0,330],86),it:A=>["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P;return G.pad(add(P,[-15,0]),add(P,[15,0]),8)+part(A[k].H,SK)+fistLines(A[k].E,A[k].W)}).join("")})));
press("chest-inclinata",-32,[140,320],[16,-6],[70,-80],.62,lever([262,96]));
A["chest-inclinata"].push(V(FL,u=>trunk({k:"f",legs:"seat",r:both([114,248],[110,206],[88,186],[54,150],u,{el:.25*u}),eb:()=>SEAT()+G.pad([0,110],[0,330],86),it:A=>["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P;return G.pad(add(P,[-15,0]),add(P,[15,0]),8)+part(A[k].H,SK)+fistLines(A[k].E,A[k].W)}).join("")})));
A["pec-fly"]=[V([-256,34,512,602],u=>trunk({k:"f",r:both([124,216],[172,196],[74,242],[20,254],u),legs:"seat",eb:()=>G.fr([-70,620],[70,620])+tube([[0,620],[0,56]],24,"#70736B","#969990")+tube([[0,122],[0,380]],92,"#34362F","#3D4037")+tube([[-58,456],[58,456]],28,"#34362F","#54574D"),it:A=>tube([[-134,56],[134,56]],20,"#70736B","#969990")+["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P,J=[s*mix(222,84,u),mix(106,130,u)];return G.fr([s*126,72],J)+G.fr(J,[P[0]+s*3,P[1]-30])+G.pul(J)+G.pul([s*126,72])+G.pad([P[0]+s*3,P[1]-26],[P[0]+s*3,P[1]+16],9)}).join(""),ef:A=>["r","l"].map(k=>{const s=k==="r"?1:-1;return part(A[k].H,SK)+fistLines(A[k].E,A[k].W)}).join("")}))];
const oneArm=(E,W,o)=>Object.assign({E,W},o||{});
A["alzate-cavo"]=[V([-212,84,470,618],u=>trunk({k:"f",legs:"stand",r:both([80,266],[70,314],[124,212],[172,196],u,{el:.25*u}),l:oneArm([94,258],[50,302]),eb:A=>G.fr([-200,694],[-200,96])+G.cab([-190,676],A.r.P)+G.pul([-190,676]),it:A=>G.disc(A.r.P,5,"#C6C6CB")}))];
A["alzate-manubri"]=[V([-252,84,504,618],u=>trunk({k:"f",legs:"stand",r:both([82,266],[84,314],[126,212],[174,200],u,{el:.25*u}),it:A=>G.disc(A.r.P,15)+G.disc(A.l.P,15)}))];
A["croci-cavi"]=[V([-250,60,500,642],u=>trunk({k:"f",legs:"stand",r:both([122,186],[158,150],[90,258],[22,296],u,{el:.35*(1-u)}),eb:A=>G.fr([-238,694],[-238,72])+G.fr([238,694],[238,72]),it:A=>G.cab([232,80],A.r.P)+G.cab([-232,80],A.l.P)+G.pul([232,80])+G.pul([-232,80])}))];
A["lento-avanti"]=[V([-186,36,372,600],u=>trunk({k:"f",legs:"seat",r:both([108,238],[106,188],[86,150],[62,102],u,{el:.9*u}),eb:()=>SEAT()+G.pad([0,150],[0,330],86),it:A=>G.db(A.r.P,0)+G.db(A.l.P,0)}))];
press("_lento",-8,[128,312],[20,-26],[8,-106],.7,{eb:()=>"",it:A=>G.disc(A.P,15),itF:A=>G.disc(add(A.Pf,[3,-1]),15,"#55555C")});A["_lento"][0].vb=[20,20,320,410];
A["lento-avanti"].push(A["_lento"][0]);delete A["_lento"];
const stand=(x,a)=>({h:[x,268],a,leg:{a:[x-8,408]},legF:{a:[x+20,408]},hg:a+6});
function push(rope){return V([30,24,300,406],u=>Object.assign(stand(130,9),{arm:{ua:4,fl:mix(108,8,u)},hand:"fist",draw:1,eb:()=>G.floor(30,330)+G.stack(262,u)+G.fr([279,150],[279,44],[218,44]),it:A=>{const P=A.P,T=[222,56];if(rope){const k=mx(P,T,.2);return G.cab(T,k)+G.bar(k,P,4)+G.bar(k,add(P,[mix(2,12,u),mix(3,-2,u)]),4)+G.disc(P,5,"#2A2A2E")+G.pul(T)}const k=mx(P,T,.12);return G.cab(T,k)+G.bar(k,P,5)+G.pul(T)}}))}
const S=v=>V(v.vb,u=>side(v.fn(u)));
A["push-v"]=[S(push(0))];A["push-cavo"]=[S(push(0))];A["push-corda"]=[S(push(1))];
A["french-press"]=[S(V([90,170,380,256],u=>({h:[316,322],a:-90,arm:{ua:mix(196,186,u),fl:mix(104,4,u)},hand:"fist",leg:{a:[396,408]},legF:{a:[412,408]},eb:()=>G.floor(90,470)+G.fr([200,354],[200,416])+G.fr([300,354],[300,416])+G.pad([178,353],[330,353],15),it:A=>G.disc(A.P,19),itF:()=>""})))];
A["crunch"]=[S(V([130,250,380,176],u=>{const a=mix(-90,-69,u);return{h:[330,393],a,sc:[330-62,393+4*u],arm:{rel:[.36,24],sg:-1},hand:"flat",L:[.8,.8],hg:mix(-86,-54,u),leg:{a:[418,408]},legF:{a:[434,408]},eb:()=>G.mat(140,480)}}))];
function lat(inv){return S(V([20,20,320,410],u=>{const p={h:[128,320],a:mix(3,-12,u),leg:{a:[206,408]},legF:{a:[220,408]},hand:"fist",hg:mix(-8,-6,u)};const s=side0(p);p.sd=mix(-.05,0,u);p.arm={w:add(s,mx(inv?[36,-96]:[30,-98],inv?[34,6]:[36,-4],u))};p.eb=()=>G.floor(20,340)+G.stack(290,u)+G.fr([307,150],[307,34],[160,34])+G.fr([120,360],[120,416])+G.pad([98,352],[160,352],15);p.it=A=>G.cab([170,46],A.P)+G.pul([170,46])+G.disc(A.P,5,"#C6C6CB");p.ef=()=>G.pad([186,298],[204,298],15);return p}))}
const latB=(E0,W0,E1,W1,w)=>V([-192,-34,384,668],u=>trunk({k:"b",legs:"seat",sr:mix(.95,.05,u),r:both(E0,W0,E1,W1,u,{el:1-u}),eb:()=>SEAT()+G.fr([0,620],[0,-24])+"",it:A=>{const y=A.r.P[1];return G.cab([0,-24],[0,y-12])+G.bar([0,y-12],[0,y],4)+G.bar([-w,y+(w>90?12:0)],[-w+18,y],5)+G.bar([-w+18,y],[w-18,y],5)+G.bar([w-18,y],[w,y+(w>90?12:0)],5)}}));
A["lat-machine"]=[latB([106,144],[122,84],[108,252],[122,198],186),lat(0)];
A["lat-triangolo"]=[V([-192,-34,384,668],u=>trunk({k:"b",legs:"seat",sr:mix(.95,.05,u),r:both([72,142],[15,84],[86,258],[14,214],u,{el:1-u}),eb:()=>SEAT()+G.fr([0,620],[0,-24]),it:A=>{const y=A.r.P[1];return G.cab([0,-24],[0,y-34])+G.bar([0,y-34],A.r.P,5)+G.bar([0,y-34],A.l.P,5)}})),lat(1)];
A["lat-inversa"]=[latB([80,140],[62,84],[88,262],[66,208],112),lat(1)];
const rowB=(E0,W0,E1,W1)=>V(FL,u=>trunk({k:"b",legs:"seat",eb:()=>SEAT(),sr:mix(.2,0,u),sx:mix(9,-7,u),r:both(E0,W0,E1,W1,u)}));
A["pulley"]=[S(V([20,120,380,306],u=>{const p={h:[104,334],a:mix(14,-4,u),leg:{a:[238,318],r:-78},legF:{a:[244,320],r:-78},hand:"fist",hg:0};p.sp=mix(9,-5,u);const s=side0(p);p.arm={w:add(s,mx([112,26],[34,54],u))};p.eb=()=>G.floor(20,400)+G.pad([64,366],[160,366],15)+G.fr([110,376],[110,416])+G.fr([268,416],[268,250])+G.stack(350,u);p.em=()=>"";p.it=A=>G.cab([338,262],A.P)+G.pul([338,262])+G.bar(A.P,add(A.P,[14,-2]),6);return p})),rowB([78,250],[62,262],[104,272],[84,300])];
A["low-row"]=[S(V([20,120,320,306],u=>{const p={h:[100,322],a:4,leg:{a:[172,408]},legF:{a:[186,408]},hand:"fist",hg:0};p.sp=mix(9,-5,u);const s=side0(p);p.arm={w:add(s,mx([112,18],[36,44],u))};p.eb=()=>G.floor(20,340)+G.pad([76,354],[130,354],15)+G.fr([100,362],[100,416])+G.fr([150,416],[250,416],[250,330])+G.fr([146,416],[146,290]);p.em=()=>G.pad([148,212],[150,286],15);p.it=A=>G.fr([262,384],[mix(268,232,u),300],A.P)+G.disc([262,384],11,"#8E8E94");return p})),rowB([92,246],[80,256],[116,266],[102,292])];
A["pectoral-contrario"]=[V([-256,34,512,602],u=>trunk({k:"b",legs:"seat",sr:0,sx:mix(8,-7,u),r:both([74,236],[24,240],[128,214],[178,206],u),eb:A=>G.fr([-70,620],[70,620])+tube([[0,620],[0,56]],24,"#70736B","#969990")+tube([[-134,56],[134,56]],20,"#70736B","#969990")+["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P,J=[s*mix(86,224,u),mix(130,106,u)];return G.fr([s*126,72],J)+G.fr(J,[P[0],P[1]-28])+G.pul(J)+G.pul([s*126,72])+G.pad([P[0],P[1]-24],[P[0],P[1]+14],9)}).join("")+tube([[-58,456],[58,456]],28,"#34362F","#54574D")}))];
A["panca-scott"]=[S(V([20,110,320,316],u=>({h:[112,322],a:20,arm:{ua:50,fl:mix(8,112,u)},hand:"fist",leg:{a:[178,408]},legF:{a:[194,408]},hg:12,eb:()=>G.floor(20,340)+G.pad([84,354],[136,354],15)+G.fr([110,362],[110,416])+G.fr([224,300],[224,416]),em:A=>G.pad(loc(A.S,A.E)(.42,-24),loc(A.S,A.E)(1.35,-22),16),it:A=>G.disc(A.P,17)})))];
A["hammer-curl"]=[S(V([10,80,300,350],u=>Object.assign(stand(130,2),{arm:{ua:mix(-2,6,u),fl:mix(10,122,u)},hand:"fist",hg:2,eb:()=>G.floor(10,310),it:A=>G.db(A.P,mix(4,-124,u)+0),itF:A=>""})))];
A["curl-cavo"]=[S(V([10,80,310,350],u=>Object.assign(stand(112,-1),{arm:{ua:mix(2,8,u),fl:mix(14,118,u)},hand:"fist",hg:0,eb:()=>G.floor(10,320)+G.stack(272,u)+G.fr([289,416],[238,416],[238,402]),it:A=>G.cab([232,398],A.P)+G.pul([232,398])+G.disc(A.P,6,"#C6C6CB")})))];
A["curl-alternato"]=[S(V([10,80,300,350],(u,ph)=>{const a=ph===2?0:u,b=ph===2?u:0;return Object.assign(stand(130,2),{arm:{ua:mix(-2,6,a),fl:mix(8,124,a)},armF:{ua:mix(8,16,b),fl:mix(12,124,b)},hand:"fist",hg:2,eb:()=>G.floor(10,310),it:A=>G.disc(A.P,15),itF:A=>G.disc(A.Pf,15,"#55555C")})}))];A["curl-alternato"][0].alt=1;
A["russian-twist"]=[V([-186,76,372,374],u=>{const x=mix(-92,92,u),t=mix(-11,11,u),sh=(s)=>{const Sx=[s*80,214],W=[x+s*9,296-Math.abs(x)*.05],E=ik(Sx,W,80,72,s>0?1:-1);return{raw:1,E:[s*E[0],E[1]],W:[s*W[0],W[1]]}};
 return trunk({k:"f",tw:t,r:sh(1),l:sh(-1),eb:()=>G.mat(-160,160),it:A=>G.disc([x,mix(A.r.P[1],A.l.P[1],.5)+2],20),ef:()=>[-1,1].map(s=>body(limb([s*34,404],[s*66,346],[[-.2,24],[.3,28],[.8,24],[1.05,13]],[[-.2,24],[.3,28],[.8,24],[1.05,13]]),"",0,"#30322E","#1D1E1C")+body(limb([s*66,350],[s*46,412],...(s>0?[LO,LI]:[LI,LO]).map(k=>w1(k,.92))),ct([s*66-9,354],[s*66,366],[s*66+9,354]))+shoeF([s*45,410],s)).join("")})})];
A["psoas"]=[S(V([10,150,330,276],u=>{const h=[mix(150,172,u),mix(336,342,u)],kf=ik(add(h,[4,-4]),[262,408],75,69,1);return{h,a:mix(5,-3,u),bow:mix(3,-2,u),hg:0,arm:{w:add(kf,[-16,-17]),sg:-1},hand:"flat",ha:112,leg:{k:[h[0]-mix(12,38,u),405],a:[mix(76,72,u),404],r:178},legF:{a:[262,408],r:0},eb:()=>G.floor(10,340)+G.mat(40,200)}}))];
A["dead-bug"]=[S(V([80,220,440,206],u=>({h:[322,393],a:-90,arm:{ua:mix(180,258,u),fl:4},armF:{ua:180,fl:4},hand:"flat",leg:{k:[322,315],a:[390,320],r:-80},legF:{a:mx([396,316],[462,374],u),r:mix(-80,-70,u)},eb:()=>G.mat(100,500)})))];
A["ponte-glutei"]=[S(V([110,240,380,186],u=>{const N=[216,394],r=rad(mix(0,29,u)),h=[216+112*Math.cos(r),394-112*Math.sin(r)];return{n:N,h,a:-90,hg:-86,bow:mix(2,-1,u),arm:{ua:mix(87,80,u),fl:2},armF:{ua:mix(87,80,u),fl:2},hand:"flat",fo:[2,-2],leg:{a:[402,408]},legF:{a:[416,408]},eb:()=>G.mat(120,470)}}))];
A["plank"]=[S(V([50,250,430,176],u=>{const N=[372,mix(334,332,u)],h=[mix(262,262,u),mix(356,346,u)];return{n:N,h,a:82,hg:78,bow:mix(5,-5,u),arm:{ua:0,fl:88},hand:"fist",L:[.91,.9],fo:[6,-2],leg:{a:[124,386],r:72},legF:{a:[134,386],r:72},eb:()=>G.mat(60,470)}}))];
A["push-up-plus"]=[S(V([40,220,400,206],u=>{const e=Math.max(0,1-u/.62),q=Math.max(0,(u-.62)/.38),sp=15*q-6*e,ty=404-mix(107.5,56,e),fi=(()=>{let a=0,b=.7;for(let i=0;i<24;i++){const m=(a+b)/2;386-234.8*Math.sin(m)+(3+sp)*Math.cos(m)>ty?a=m:b=m}return a})(),an=[86,386],h=[an[0]+143*Math.cos(fi),an[1]-143*Math.sin(fi)],n=[h[0]+112*Math.cos(fi),h[1]-112*Math.sin(fi)];return{n,h,a:80,hg:76,sp,bow:-3*q,arm:{w:[312,404],sg:-1},hand:"flat",ha:90,fo:[5,-1],leg:{a:an,r:72},legF:{a:[96,386],r:72},eb:()=>G.mat(50,430)}})),V([-172,92,344,330],u=>{const q=Math.max(0,(u-.62)/.38),e=Math.max(0,1-u/.62);return trunk({k:"b",sr:.12,sx:13*q-6*e,r:{E:[mix(82,118,e),mix(268,254,e)],W:[84,mix(318,300,e)],hand:"flat",hr:180}})})];
A["wall-slide"]=[S(V([30,14,270,416],u=>{const th=rad(mix(16,-50,u)),S0=[259-60*Math.cos(th),176-7*u],E=[259,S0[1]+60*Math.sin(th)],h=[mix(178,187,u),272],n=[S0[0]-4,S0[1]-20];return{n,h,a:5,hg:-5*u,arm:{E,W:[260,E[1]-50]},hand:"flat",fo:[3,-1],leg:{a:[168,408]},legF:{a:[208,408]},eb:()=>G.floor(30,288)+`<rect x="273" y="20" width="14" height="400" fill="#8A8D84" stroke="${INK}" stroke-width="3"/>`}})),V([-176,20,352,690],u=>trunk({k:"b",legs:"stand",sr:u,r:both([100,236],[101,172],[94,150],[102,88],u,{el:u,hand:"flat"})}))];

/* ---------- lettore ---------- */
const ez=u=>u*u*(3-2*u);
function render(id,act,u,d,h,ph){D=d;HO=h;ACT=act;return A[id].map(v=>{if(v.alt&&ph===2)ACT={};else ACT=act;return v.fn(u,ph)})}
function strip(kind,u){const lng=kind==="l"||kind==="s",iso=kind==="i",L=iso?86:lng?mix(74,112,u):mix(112,68,u),t=780/L,x=80-L/2,y=80+L/2,q=lng?-D:D,st=iso?0:kind==="r"?(Math.abs(D)>.35?1:0):q>.35?1:q<-.35?-1:0,col=lng?"#1F62B8":"#C22A16";
 const AR=(x,d)=>`<path d="M${x} 22h${d*13}m${-d*5} -4l${d*5} 4l${-d*5} 4" fill="none" stroke="${col}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`;
 const pts=[[x,22],[x+L*.22,22-t*.8],[80,22-t],[y-L*.22,22-t*.8],[y,22],[y-L*.22,22+t*.8],[80,22+t],[x+L*.22,22+t*.8]],dd=smooth(pts);
 const s=`<path d="M${f(x-9)} 22H${f(y+9)}" stroke="#CFCFD3" stroke-width="6" stroke-linecap="round"/><path d="${dd}" fill="url(#gk)" stroke="${INK}" stroke-width="1.6"/>`+tint(dd,kind)+[-.5,0,.5].map(w=>lin([x+L*.15,22+t*w*.8],[80,22+t*w*1.5],[y-L*.15,22+t*w*.8],.8,.35)).join("")+(st>0?AR(2,1)+AR(158,-1):st<0?AR(15,-1)+AR(145,1):"");
 const H=HO>.4,tx=iso?"Tiene fermo":kind==="r"?(st?"Lavora ruotando":H?"Tiene fermo":"A riposo"):kind==="l"?(st<0?"Si allunga, passivo":st>0?"Torna corto, passivo":H?"Resta allungato":"A riposo"):kind==="s"?(st<0||H?"Si allunga":st>0?"Torna a riposo":"A riposo"):(st>0?"Si accorcia e lavora":st<0?"Si allunga frenando":H?"Tiene fermo":"A riposo");
 return[s,tx]}
A["spinte-manubri"][1].hv=[-186,72,372,372];A["lat-machine"][0].hv=[-190,20,380,410];A["alzate-manubri"][0].hv=[-252,84,504,400];
window.ANIM={ids:Object.keys(A),views:A,DEFS,mount(el,ex){
 const act={};ex.mu.forEach(m=>m[1].split("+").forEach(k=>act[k]=m[2]));
 const vs=A[ex.an];
 el.innerHTML=`<div class="views n${vs.length}">${vs.map((v,i)=>`<button type="button" class="view" aria-label="${vs.length>1?"Ingrandisci o riduci questa vista":"Animazione di "+ex.n}"><svg viewBox="${v.vb.join(" ")}" role="img" aria-label="${ex.n}"></svg></button>`).join("")}</div><p class="cue"></p><div class="ctl"><button type="button" class="b play">Pausa</button><button type="button" class="b slow" aria-pressed="false">Rallenta</button><input type="range" min="0" max="100" step="1" value="0" aria-label="Posizione del movimento"></div><p class="leg"><span><i style="background:#F4664C"></i>Lavora (più acceso = più contratto)</span>${ex.mu.some(m=>m[2]==="s"||m[2]==="l")?`<span><i style="background:#5BA4F2"></i>Si allunga</span>`:""}</p><div class="strips">${ex.mu.map(m=>`<div><b>${m[0]}</b><svg viewBox="0 0 160 44" aria-hidden="true"></svg><span></span></div>`).join("")}</div>`;
 const svgs=[...el.querySelectorAll(".view svg")],st=[...el.querySelectorAll(".strips>div")],cue=el.querySelector(".cue"),play=el.querySelector(".play"),slow=el.querySelector(".slow"),rng=el.querySelector("input"),vw=el.querySelector(".views");
 el.querySelectorAll(".view").forEach((b,i)=>b.onclick=()=>{if(vs.length>1){const on=b.classList.contains("big");vw.classList.toggle("zoom",!on);el.querySelectorAll(".view").forEach(z=>z.classList.remove("big"));if(!on)b.classList.add("big")}});
 const c=ex.cue,T0=.7,T1=T0+(ex.t?ex.t[0]:1.8),T2=T1+(ex.t?ex.t[1]:1),T3=T2+(ex.t?ex.t[2]:2.6),T=T3+.4,alt=vs[0].alt;
 let t=0,ph=1,last=0,sp=1,d=0,h=0,alive=true,pv=0,run=!matchMedia("(prefers-reduced-motion: reduce)").matches;
 const U=t=>t<T0?0:t<T1?ez((t-T0)/(T1-T0)):t<T2?1:t<T3?1-ez((t-T2)/(T3-T2)):0,G2=t=>t<T0||t>=T3?[0,0]:t<T1?[1,0]:t<T2?[0,1]:[-1,0];
 const say=s=>{if(cue.textContent!==s)cue.textContent=s},phase=()=>say(t<T0||t>=T3?c[0]:t<T1?c[1]:t<T2?c[2]:c[3]);
 function draw(u){render(ex.an,act,u,d,h,ph).forEach((s,i)=>svgs[i].innerHTML=s);D=d;HO=h;ex.mu.forEach((m,i)=>{const r=strip(m[2],u);st[i].querySelector("svg").innerHTML=r[0];const e=st[i].querySelector("span");if(e.textContent!==r[1])e.textContent=r[1]})}
 const lab=()=>play.textContent=run?"Pausa":"Avvia";
 function fr(n){if(!alive||!el.isConnected)return;if(run){if(last){t+=Math.min((n-last)/1000,.1)*sp;if(t>=T){t%=T;if(alt)ph=ph===1?2:1}}const g=G2(t),k=Math.min(1,(n-last)/130);d+=(g[0]-d)*k;h+=(g[1]-h)*k;draw(U(t));rng.value=Math.round(U(t)*100);phase()}last=n;requestAnimationFrame(fr)}
 const inv=v=>{let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2;ez(m)<v?a=m:b=m}return a};
 play.onclick=()=>{run=!run;lab()};slow.onclick=()=>{sp=sp===1?.4:1;slow.setAttribute("aria-pressed",sp!==1)};
 rng.oninput=()=>{run=false;lab();const u=rng.value/100;if(u!==pv)d=u>pv?1:-1;h=0;t=d>0?T0+(T1-T0)*inv(u):T2+(T3-T2)*inv(1-u);pv=u;draw(u);say(d>0?c[1]:c[3])};
 if(!run){t=T0+(T1-T0)*.6;d=1}draw(U(t));phase();lab();requestAnimationFrame(fr);
 return()=>{alive=false}},
 stage(el,ex,only){const act={};ex.mu.forEach(m=>act[m[1]]=m[2]);const all=A[ex.an],ix=only==null?all.map((_,i)=>i):[only],alt=all[0].alt;
 el.innerHTML=ix.map(i=>`<svg viewBox="${(only!=null&&all[i].hv||all[i].vb).join(" ")}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"></svg>`).join("");const sv=[...el.children];
 const T0=.6,T1=T0+(ex.t?ex.t[0]:1.8),T2=T1+(ex.t?Math.min(ex.t[1],1.5):.9),T3=T2+(ex.t?ex.t[2]:2.6),T=T3+.4;let t=T0+(T1-T0)*.62,last=0,d=1,h=0,ph=1,on=true;
 const U=t=>t<T0?0:t<T1?ez((t-T0)/(T1-T0)):t<T2?1:t<T3?1-ez((t-T2)/(T3-T2)):0,draw=()=>{const s=render(ex.an,act,U(t),d,h,ph);ix.forEach((i,j)=>sv[j].innerHTML=s[i])};draw();
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)requestAnimationFrame(function fr(n){if(!on||!el.isConnected)return;if(n-last>30){if(last){const q=Math.min((n-last)/1000,.1),k=Math.min(1,q/.13);t+=q;if(t>=T){t%=T;if(alt)ph=3-ph}const g=t<T0||t>=T3?[0,0]:t<T1?[1,0]:t<T2?[0,1]:[-1,0];d+=(g[0]-d)*k;h+=(g[1]-h)*k;draw()}last=n}requestAnimationFrame(fr)});
 return()=>{on=false}},
 still(id,act,u,d,h,ph){return render(id,act,u,d,h,ph)}};
})();
