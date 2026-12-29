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
let D=0,HO=0,ACT={};
const ov=(d,g,o)=>o>.02?`<path d="${d}" fill="url(#${g})" fill-opacity="${o.toFixed(2)}"/>`:"";
// a = lavora · l = passivo opposto (solo nelle barre) · s = allungato attivamente · i = tiene sempre · r = lavora in entrambe le direzioni
// colore pieno quando il muscolo si accorcia o tiene, più chiaro quando torna
let ON=0;
const force=k=>k==="i"?.9:k==="r"?.45+.55*Math.max(Math.abs(D),HO):k==="l"?.1+.6*Math.max(0,D,HO):.4+.6*Math.max(0,D,HO);
const tint=(d,k)=>k?ov(d,k==="s"||k==="l"?"gu":"gr",force(k)):"";
const mus=(pts,g,key)=>{const d=smooth(pts),k=ACT[key],e=k&&k!=="l"?force(k):0;ON=e;
 if(!e)return/^del/.test(key||"")?`<path d="${d}" fill="${SK}"/>`:"";
 return`<path d="${d}" fill="none" stroke="${k==="s"?"#BFE0FF":"#FFF0B0"}" stroke-width="9" stroke-opacity="${(.42*e).toFixed(2)}" stroke-linejoin="round"/><path d="${d}" fill="url(#gk)"/>`+tint(d,k)+`<path d="${d}" fill="none" stroke="${k==="s"?"#173E70":"#7E1F12"}" stroke-width="2.4" stroke-opacity=".9"/>`};
const lin=(a,c,b,w,o)=>`<path d="M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}" fill="none" stroke="${INK}" stroke-width="${w||1}" stroke-opacity="${o||.6}" stroke-linecap="round"/>`;
const fib=(a1,a2,b1,b2,n,o)=>{let s="";if(!ON)return s;n=Math.max(3,Math.round(n*.45));for(let i=1;i<n;i++){const a=mx(a1,a2,i/n),b=mx(b1,b2,i/n);s+=lin(mx(a,b,.12),mx(a,b,.5),mx(a,b,.88),.7,o||.3)}return s};
const hi=(a,c,b,w)=>!ON?"":`<path d="M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}" fill="none" stroke="#fff" stroke-width="${w||2}" stroke-opacity=".7" stroke-linecap="round"/>`;
const ct=(a,c,b,w)=>lin(a,c,b,w||2.3,.88),wd=(k,z)=>k.map(e=>e.map(q=>[q[0],q[1]*z]));
const shd=(p,L,sg)=>{const a=L.filter(q=>q[0]>=0&&q[0]<=1);return`<path d="${smooth([...a.map(q=>p(q[0],sg*q[1]*.97)),...a.map(q=>p(q[0],sg*q[1]*.52)).reverse()])}" fill="${SH}"/>`};
const UA=[[[-.2,8],[0,17],[.22,17],[.42,14],[.62,14.5],[.85,10],[1,9],[1.1,5]],[[-.2,9],[0,16],[.25,16],[.5,14.5],[.75,11],[1,9.5],[1.1,5]]];
const FA=[[[-.12,5],[0,9.5],[.25,13],[.55,9.5],[.85,6],[1.05,5.2]],[[-.12,5],[0,9],[.25,11],[.55,8.5],[.85,5.6],[1.05,5]]];
const TH=[[[-.1,14],[.1,21],[.35,22],[.65,17],[.88,13],[1.05,9]],[[-.1,18],[.1,22],[.35,18],[.65,15],[.9,11],[1.05,8]]];
const CA=[[[-.08,8],[.05,11],[.25,10],[.6,7.5],[.9,6],[1.06,5]],[[-.08,7],[.05,10],[.28,16.5],[.55,12],[.85,6.5],[1.06,6]]];
function ik(a,b,l1,l2,sg){const dx=b[0]-a[0],dy=b[1]-a[1],R=Math.hypot(dx,dy)||1,d=Math.min(R,l1+l2-.3),k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k))*(sg||1);return[a[0]+dx/R*k+dy/R*h,a[1]+dy/R*k-dx/R*h]}

/* ---------- vista di lato ---------- */
function shoe(a,r){return`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(r||0)})"><path d="M-8 -6C-13 6 -13 11 -8 12H32C37 6 27 1 17 -2L7 -6Z"/></g>`}
function leg(h,k,a,fa,far){const p=loc(h,k),q=loc(k,a),c=far?FAR:SK,T=wd(TH,1.14),C=wd(CA,1.18);
 let o=part(limb(h,k,...T)+limb(k,a,...C),c);
 if(!far){
  o+=mus([p(.5,17),p(.7,16),p(.88,11),p(.93,6),p(.8,3),p(.6,4),p(.48,8)],"gm","qua")+mus([p(.45,3),p(.62,2),p(.8,1),p(.92,-3),p(.8,-5),p(.6,-5),p(.45,-4)],"gm","qua")+mus([p(.45,-6),p(.65,-7),p(.9,-6),p(.98,-9),p(.8,-13),p(.6,-15),p(.45,-16)],"gd","ham");
  o+=mus([q(-.05,8),q(.02,10),q(.08,6),q(.05,-1),q(-.05,1)],"gl")+mus([q(.04,-4),q(.1,-11),q(.28,-16),q(.45,-13),q(.6,-8),q(.5,-4),q(.25,-1)])+mus([q(.1,9),q(.28,9),q(.6,6),q(.9,4),q(.6,1),q(.25,2)],"gd");
  o+=shd(p,T[1],-1)+shd(q,C[1],-1)+ct(p(.55,9),p(.78,8),p(.9,2))+ct(p(1,10),p(1.06,3),p(.98,-3))+ct(q(.12,-3),q(.35,-3),q(.6,-7))+hi(q(.12,-9),q(.28,-12),q(.42,-10),2)+fib(q(.12,-4),q(.15,-11),q(.5,-5),q(.5,-10),4)}
 o+=part(shoe(a,fa),far?"#8E9094":"#F2F2F0")+`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(fa||0)})"><path d="M-9 9.500H32" stroke="#E8654C" stroke-width="3"/></g>`;
 const t=limb(h,mx(h,k,.5),[[-.2,14],[.1,20],[.5,23.5],[1,22.5]],[[-.2,18],[.1,23],[.5,21.5],[1,18.5]]);
 return[o,t]}
const FLAT=[[[-5,4],[-8,-8],[-6,-18],[-1,-31],[5,-31],[7,-16],[5,4]],[[-4,-2],[-11,-10],[-13,-20],[-9,-21],[-5,-12]]];
const FIST=[[[-6,5],[-9,-3],[-9,-11],[-4,-16],[4,-16],[8,-11],[8,-3],[5,5]]];
function hand(E,W,type,ha){const r=ha==null?Math.atan2(W[0]-E[0],-(W[1]-E[1])):rad(ha);return(type==="flat"?FLAT:FIST).map(P=>poly(P.map(q=>add(W,rot([q[0]*1.24,q[1]*1.16],r))))).join("")}
function fistLines(E,W){const r=Math.atan2(W[0]-E[0],-(W[1]-E[1]));return[-10,-6.5,-3].map(y=>lin(add(W,rot([-1,y*1.2],r)),add(W,rot([4,y*1.2],r)),add(W,rot([9,y*1.2],r)),1.8,.85)).join("")}
const palm=(E,W)=>{const r=Math.atan2(W[0]-E[0],-(W[1]-E[1]));return add(W,rot([0,-7],r))};
function armS(S,E,W,o){const p0=loc(S,E),q0=loc(E,W),p=(t,w)=>p0(t,w*1.24),q=(t,w)=>q0(t,w*1.22),far=o.far,U=wd(UA,1.26),F=wd(FA,1.24);
 let s=(o.item&&o.item!=="top"?"":"")+part(limb(S,E,...U)+limb(E,W,...F)+hand(E,W,o.hand,o.ha),far?FAR:SK);
 if(far)return s;s+=shd(p0,U[1],-1)+shd(q0,F[1],-1);
 s+=mus([p(.3,-1),p(.42,-12),p(.6,-12),p(.85,-9),p(.98,-7),p(.85,-2),p(.6,-1)],"gd","tri")+mus([p(.34,2),p(.42,12),p(.6,13.5),p(.8,10),p(.95,5),p(.8,1),p(.55,0)],"gm","bic");
 s+=mus([p(-.16,-6),p(-.17,6),p(0,16),p(.22,16),p(.42,8),p(.56,0),p(.42,-8),p(.2,-15),p(-.02,-15)],"gl","delM");
 if(ACT.delA)s+=mus([p(-.13,7),p(0,16.5),p(.22,17),p(.42,9),p(.56,0),p(.3,3),p(.05,4)],"gl","delA");
 if(ACT.delP)s+=mus([p(-.13,-6),p(0,-15),p(.2,-15.5),p(.42,-8),p(.56,0),p(.3,-3),p(.05,-3)],"gl","delP");
 s+=(ACT.delM||ACT.delA||ACT.delP?"":ct(p(.16,-14),p(.66,-2),p(.34,14)))+(ACT.tri||ACT.bic?"":ct(p(.6,1),p(.8,0),p(.95,3)))+(ACT.bra?"":ct(q(.08,-1),q(.32,1),q(.62,-1)));
 s+=fib(p(-.1,-9),p(-.1,11),p(.5,-3),p(.5,3),6)+hi(p(0,11),p(.14,13.5),p(.28,11),2.4)+fib(p(.45,-3),p(.45,-10),p(.88,-4),p(.88,-7),4)+fib(p(.45,3),p(.45,10),p(.86,2),p(.86,6),3);
 s+=mus([q(-.08,2),q(.02,9),q(.25,12),q(.5,8.5),q(.8,4.5),q(.55,2),q(.2,1)],"gm","bra")+mus([q(.03,-2),q(.12,-8),q(.3,-10),q(.6,-7),q(.85,-4),q(.6,0),q(.3,0)],"gd");
 return s+hi(q(.1,7),q(.25,9),q(.42,7),1.8)+fib(q(.12,-2),q(.12,-7),q(.75,-1),q(.75,-4),3)+(o.hand==="flat"?"":fistLines(E,W))}
function side(p){
 const B=p.h,a=rad(p.a||0),TL=112,N=p.n||[B[0]+TL*Math.sin(a),B[1]-TL*Math.cos(a)],Lp=loc(N,B),C=p.sc||Lp(.5,(p.bow||0)*2);
 const X=(t,w)=>{const k=Math.max(0,Math.min(1,t)),v=[2*(1-k)*(C[0]-N[0])+2*k*(B[0]-C[0]),2*(1-k)*(C[1]-N[1])+2*k*(B[1]-C[1])],d=Math.hypot(...v)||1,P=[(1-k)*(1-k)*N[0]+2*k*(1-k)*C[0]+k*k*B[0],(1-k)*(1-k)*N[1]+2*k*(1-k)*C[1]+k*k*B[1]];return[P[0]+v[0]*(t-k)+v[1]/d*w*1.14,P[1]+v[1]*(t-k)-v[0]/d*w*1.14]};
 const dv=[C[0]-N[0],C[1]-N[1]],th=Math.atan2(-dv[0],dv[1]),g=p.hg==null?th:rad(p.hg);
 const S=X(.18+(p.sd||0),3+(p.sp||0)),fo=p.fo||[4,0],Sf=add(S,fo),L=p.L||[1,1];
 const solve=(S,q)=>{if(q.rel){const w=X(...q.rel);return[ik(S,w,60*L[0],50*L[1],q.sg||-1),w]}if(q.E)return[q.E,q.W];if(q.w)return[ik(S,q.w,60*L[0],50*L[1],q.sg||-1),q.w];const u=rad(q.ua),v=rad(q.ua+q.fl),E=[S[0]+60*Math.sin(u),S[1]+60*Math.cos(u)];return[E,[E[0]+50*Math.sin(v),E[1]+50*Math.cos(v)]]};
 const [E,W]=solve(S,p.arm),fa=p.armF||(p.arm.w?{w:add(p.arm.w,fo),sg:p.arm.sg}:p.arm.E?{E:add(p.arm.E,fo),W:add(p.arm.W,fo)}:p.arm),[Ef,Wf]=solve(Sf,fa);
 const kn=(h,l)=>l.k||ik(h,l.a,75,69,1),l=p.leg,lf=p.legF||{a:add(l.a,[34,0]),r:l.r},hf=add(B,[4,-4]),hn=add(B,[0,-4]);
 const A={S,E,W,Ef,Wf,N,B,X,P:palm(E,W),Pf:palm(Ef,Wf),k:kn(hn,l),kf:kn(hf,lf)};
 const FL=leg(hf,A.kf,lf.a,lf.r,1),NL=leg(hn,A.k,l.a,l.r);
 let o=(p.eb?p.eb(A):"")+(p.itF?p.itF(A):"")+armS(Sf,Ef,Wf,{far:1,hand:p.hand,ha:p.ha})+FL[0]+part(FL[1],"#1C1D1B")+(p.em?p.em(A):"")+NL[0];
 const nk=X(-.02,0),off=rot([12,-37],(th+g)/2),h=add(nk,off),nb=add(h,rot([-5,14],g));
 o+=part(limb(X(.08,-1),nb,[[0,18],[.45,13],[1,11]],[[0,16],[.5,13.5],[1,12]]) +`<path d="${smooth(outl(X,[[-.08,8],[.05,15],[.18,25],[.32,27],[.44,21],[.62,17],[.85,17],[1,17]],[[-.1,9],[.04,17],[.22,25],[.4,22],[.62,14],[.84,18],[1,21]]))}"/>`,SK);
 o+=mus([X(-.08,-10),X(0,-14),X(.1,-20),X(.24,-23),X(.2,-12),X(.04,-4),X(-.05,-3)],"gd","tra");
 {const a=[X(.2,-24),X(.4,-21),X(.62,-13.5),X(.84,-17),X(.84,-9),X(.62,-6),X(.4,-11),X(.22,-13)];o+=`<path d="${smooth(a)}" fill="${SH}"/>`}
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
 o+=part(NL[1]+`<path d="${smooth(outl(X,[[.84,17.5],[.95,18],[1.08,17],[1.18,8]],[[.84,18.5],[.95,22],[1.08,23],[1.2,14]]))}"/>`,"#2A2B28")+`<path d="M${f(X(.86,17)[0])} ${f(X(.86,17)[1])}L${f(X(.86,-18)[0])} ${f(X(.86,-18)[1])}" stroke="#55574F" stroke-width="3"/>`;
 const t=loc(hn,A.k);
 if(ACT.glu)o+=mus([X(.9,-14),X(.96,-21),X(1.08,-22),t(.22,-20),t(.34,-14),t(.2,-6),X(.98,-4)],"gd","glu")+fib(X(.93,-8),X(1.02,-20),t(.18,-8),t(.26,-16),4);
 if(ACT.pso)o+=mus([X(.6,-7),X(.72,-4),X(.88,6),t(.1,12),t(.26,8),t(.2,1),X(.98,1),X(.8,-6),X(.66,-11)],"gl","pso")+fib(X(.66,-8),X(.7,-4),t(.18,4),t(.16,10),4);
 o+=`<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(g*180/Math.PI)}) translate(0 5) scale(.88)">`+part(`<path d="M-8 -14C2 -25 14 -23 17 -12C17 -8 18 -4 20.500 1C19 4 18.500 5 18.500 8C18.500 14 16 19 8 21C0 21 -6 12 -8 -14Z"/>`,DARK)+part(`<path d="M17 -23C6 -39 -20 -37 -27 -13C-31 3 -27 14 -32 27C-22 41 2 42 13 31C15 27 14 23 11 19C6 10 5 0 8 -9C10 -16 14 -20 17 -23Z"/>`,HOOD)+`<path d="M-24 -12C-29 4 -25 15 -29 26C-22 35 -9 38 0 37C-12 27 -18 8 -15 -14Z" fill="${HOODS}"/>`+ct([1,-20],[-4,2],[5,24],2.4)+ct([-27,24],[-10,30],[8,24],2.4)+`</g>`;
 return o+(p.it?p.it(A):"")+armS(S,E,W,{hand:p.hand,ha:p.ha})+(p.ef?p.ef(A):"")}

/* ---------- vista frontale e da dietro ---------- */
function armT(s,a,bk){const S=[s*70,209-10*(a.el||0)],E=[s*a.E[0],a.E[1]],W=[s*a.W[0],a.W[1]],fl=(k,z)=>{const r=k.map(e=>e.map(q=>[q[0],q[1]*z]));return s>0?r:[r[1],r[0]]};
 const P=loc(S,E),p=(t,w)=>P(t,s*w*1.38),Q=loc(E,W),q=(t,w)=>Q(t,s*w*1.3),K=k=>ACT[k+(s>0?"R":"L")]?k+(s>0?"R":"L"):k;
 const hr=Math.atan2(W[0]-E[0],-(W[1]-E[1])),H=(a.hand==="flat"?FLAT:FIST).map(z=>poly(z.map(v=>add(W,rot([v[0]*1.42*-s,v[1]*1.3],a.hr==null?hr:rad(a.hr)))))).join("");
 const u2=fl(UA,1.68),f2=fl(FA,1.58),base=limb(S,E,...u2)+limb(E,W,...f2);
 let L=shd(P,u2[1],-1)+shd(Q,f2[1],-1),De="";
 if(bk){
  L+=mus([p(.3,1),p(.4,15),p(.6,16),p(.82,11),p(.95,5),p(.8,1),p(.55,0)],"gm",K("tri"))+mus([p(.3,-1),p(.42,-16),p(.62,-14),p(.82,-11),p(.95,-5),p(.8,-1),p(.55,-1)],"gd",K("tri"))+fib(p(.45,2),p(.45,13),p(.88,2),p(.88,7),4)
   +mus([q(-.06,2),q(.04,10),q(.25,14),q(.5,10.5),q(.85,5),q(.6,2),q(.25,1)])+mus([q(0,-2),q(.1,-9),q(.28,-12.5),q(.55,-9),q(.88,-5),q(.6,0),q(.25,0)],"gd")+mus([q(-.12,-3),q(-.12,3),q(0,5),q(.07,0),q(0,-5)],"gl");
  De+=mus([p(-.24,-8),p(-.24,7),p(-.05,19),p(.2,20),p(.42,11),p(.58,1),p(.42,-10),p(.18,-17),p(-.05,-17)],"gl",K("delP"))}
 else{
  L+=mus([p(.32,-2),p(.42,-13),p(.6,-15),p(.8,-10),p(.97,-3),p(.9,5),p(.7,9),p(.5,8),p(.36,4)],"gm",K("bic"))+mus([p(.4,8),p(.5,15),p(.7,14),p(.9,9),p(.8,8),p(.6,9)],"gd",K("bra"))+mus([p(.36,-9),p(.5,-17),p(.7,-14),p(.6,-14),p(.46,-13)],"gd",K("tri"))+fib(p(.42,-9),p(.42,3),p(.88,-5),p(.88,2),5)+hi(p(.46,-3),p(.58,-2),p(.7,-3),2.4)
   +mus([q(-.1,4),q(.04,11),q(.25,14.5),q(.5,10.5),q(.85,5),q(.6,2),q(.25,2)],"gm",K("bra"))+mus([q(0,-3),q(.12,-10),q(.3,-12),q(.55,-9),q(.88,-5),q(.6,0),q(.25,0)],"gd");
  De+=mus([p(-.24,-8),p(-.24,7),p(-.05,19),p(.2,20),p(.42,11),p(.58,1),p(.42,-10),p(.18,-17),p(-.05,-17)],"gl",K("delM"))+(ACT[K("delA")]?mus([p(-.2,-9),p(-.1,-1),p(.2,3),p(.52,1),p(.4,-10),p(.18,-17),p(-.05,-17)],"gl",K("delA")):"")}
 if(!ACT[K("tri")]&&bk)L+=ct(p(.5,-9),p(.78,-7),p(.9,-1))+ct(p(.46,9),p(.74,8),p(.9,2));
 if(!ACT[K("bic")]&&!bk)L+=ct(p(.52,9),p(.8,8),p(.98,1));
 if(!ACT[K("bra")])L+=ct(q(.1,3),q(.34,4),q(.62,1));
 if(!ACT[K(bk?"delP":"delM")]&&!ACT[K("delA")])De+=ct(p(.2,-15),p(.7,1),p(.3,17));
 L+=fib(q(.1,2),q(.1,10),q(.8,2),q(.8,5),4)+fib(q(.1,-2),q(.1,-9),q(.8,-1),q(.8,-5),4)+hi(q(.12,9),q(.27,11),q(.42,9),2);
 De+=fib(p(-.18,-11),p(-.18,12),p(.5,-3),p(.5,4),7)+hi(p(-.02,12),p(.12,15),p(.26,11),3);
 return{base,H,L,De,S,E,W,P:palm(E,W),fist:a.hand!=="flat"}}
function trunk(p){const bk=p.k==="b",r=armT(1,p.r,bk),l=armT(-1,p.l||p.r,bk),e=[(p.l||p.r).el||0,p.r.el||0],A={r,l},tw=p.tw||0;
 const R=s=>{const u=s>0?e[1]:e[0];return[[16,150],[19,170],[40,184-3*u],[62,193-8*u],[74,212-8*u],[66,236],[62,264],[45,308],[42,330],[50,362],[54,440]].map(q=>[q[0]*1.12,q[1]])};
 const body=poly([...R(1),...R(-1).map(q=>[-q[0],q[1]]).reverse()]);
 let o=(p.eb?p.eb(A):"")+(p.legs&&(p.legs!=="seat"||bk)?legsF(p.legs==="seat",bk):"");
 const arm=x=>part(x.base+x.H,SK)+x.L+(x.fist?fistLines(x.E,x.W):"");
 if(bk){o+=(p.it?p.it(A):"")+part(r.base+l.base+r.H+l.H+body,SK)+r.L+l.L+(p.it2?p.it2(A):"")+part(body,SK)}
 else o+=p.behind?arm(r)+arm(l)+part(body,SK):part(r.base+l.base+body,SK);
 for(const s of[-1,1]){const u=s>0?e[1]:e[0],x=s>0?r:l,M=(a,b)=>[s*a*1.12+tw*(b<330?Math.sin(Math.PI*Math.max(0,Math.min(1,(345-b)/170))/2):0),b],K=k=>ACT[k+(s>0?"R":"L")]?k+(s>0?"R":"L"):k;
  o+=`<path d="${smooth([M(70,216),M(65,238),M(60,266),M(44,310),M(41,340),M(32,340),M(36,306),M(49,264),M(55,238)])}" fill="${SH}"/>`;
  if(bk){const sr=p.sr==null?u:p.sr,sx=p.sx||0,ro=-38*sr*Math.PI/180,P=[39+4*sr+sx,226-3*sr],q=(a,b)=>[s*(P[0]+a*Math.cos(ro)-b*Math.sin(ro)),P[1]+a*Math.sin(ro)+b*Math.cos(ro)];
   o+=mus([M(3,268),M(26,252),M(54,232-10*u),M(66-u,238-20*u),M(60-2*u,268),M(48-2*u,300),M(34,322),M(8,342),M(3,320)],"gm","lat")+fib(M(6,338),M(6,274),M(60,238-14*u),M(50,240-8*u),8)+hi(M(56,248),M(55,268),M(47,288),3);
   o+=mus([M(3,302),M(11,306),M(15,326),M(13,350),M(3,352)],"gl")+mus([M(20,336),M(38,318),M(42,330),M(47,350),M(30,350)],"gd","obl");
   if(ACT.ser)for(let i=0;i<4;i++)o+=mus([M(45-i*1.5,248+i*13),M(55-i*3,243+i*14),M(63-i*4.5,240+i*15),M(60-i*4,250+i*14),M(50-i*2.5,256+i*13)],"gl","ser");
   const j=q(-12,-8),k=q(4,-10),kk=ACT.tri2?"tri2":"rom";
   o+=mus([M(3,224),mx(M(3,224),j,.5),j,k,mx(k,M(12,280),.5),M(11,284),M(3,314)],"gm","trl")+fib(M(4,232),M(5,300),j,k,8,.38);
   if(ACT.rom)o+=mus([M(3,206),q(-13,-14),q(-13,6),q(-9,24),M(4,262),M(3,234)],"gm","rom")+fib(M(4,212),M(5,254),q(-13,-10),q(-10,22),7,.4);
   o+=mus([q(-13,-18),q(2,-21),q(20,-18),q(20,-8),q(9,9),q(-3,31),q(-9,27),q(-13,4)],"gw")+fib(q(-11,-6),q(-6,24),q(14,-10),q(8,4),5,.3)+(ACT.rom?"":ct(q(-12,-8),q(-13,14),q(-3,30)))+ct(q(-12,-8),q(6,-12),q(20,-16));
   if(!ACT.lat)o+=ct(M(60,246),M(52,290),M(16,334));o+=ct(M(8,342),M(16,330),M(30,322));
   o+=mus([M(3,162),M(13,158),M(19,172),M(40,186-3*u),M(58,193-8*u),q(16,-22),q(0,-21),M(12,214),M(3,ACT.rom?208:222)],"gl","tru")+fib(M(6,166),M(4,210),M(50,192-6*u),q(2,-18),6)+hi(M(20,180),M(32,188-2*u),M(46,192-6*u),2.4)}
  else{if(!ACT.pec&&!ACT.pecU)o+=ct(M(3,247),M(30,268),M(55,237),2.6);
   if(!ACT.tru)o+=ct(M(16,197),M(32,193),M(50,200));
   if(!ACT.abs)o+=ct(M(28,262),M(31,304),M(20,348))+[281,302,323].map(y=>ct(M(5,y),M(14,y+3),M(24,y-1))).join("");
   if(!ACT.ser)o+=ct(M(41,276),M(49,275),M(55,267))+ct(M(39,290),M(46,290),M(51,283));
   const I=mx(x.S,x.E,.2),i2=mx(x.S,x.E,.3),up=u;
   for(let i=0;i<4;i++)o+=mus([M(37-i*1.5,262+i*13),M(48-i*3,256+i*14),M(60-i*4.5,248+i*15),M(57-i*4,262+i*13),M(45-i*2.5,269+i*12)],"gl","ser");
   o+=mus([M(60,236),M(65,250),M(60,272),M(52,292),M(56,262)],"gd","lat");
   o+=mus([M(29,304),M(38,306),M(42,322),M(47,348),M(32,352),M(27,330)],"gm",K("obl"))+fib(M(30,308),M(30,342),M(42,324),M(46,346),5);
   for(let i=0;i<3;i++)o+=mus([M(2,262+i*20),M(14,259+i*20),M(25-i,263+i*20),M(25-i,275+i*20),M(14,280+i*20),M(2,279+i*20)],"gl","abs");
   o+=mus([M(2,323),M(23,323),M(25,338),M(16,352),M(2,354)],"gm","abs");
   o+=mus([M(4,192),M(20,184),M(40,187-3*up),M(58,195-8*up),M(40,196-3*up),M(18,196)],"gd","tru");
   const pu=ACT.pec?"pec":"";
   const out=mx(M(62,222-6*up),i2,.4),top=mx(M(58,203-6*up),I,.45);
   if(ACT.pec)o+=mus([M(2.500,224),M(4,207),M(18,201),M(40,200-3*up),top,out,mx(M(60,238-4*up),i2,.2),M(48,252),M(27,259),M(7,252)],"gm","pec")+fib(M(6,210),M(6,246),mx(top,out,.1),mx(top,out,.95),9,.5)+hi(M(14,209),M(30,207),M(46,209-4*up),3);
   if(ACT.pecU)o+=mus([M(2.500,222),M(4,207),M(18,201),M(40,200-3*up),top,out,M(52,234-3*up),M(28,229)],"gl","pecU")+fib(M(6,210),M(6,222),top,out,7,.5)+hi(M(14,209),M(30,207),M(46,209-4*up),3)+ct(M(3,247),M(30,268),M(55,237),2.6)}}
 o+=bk?lin([tw*.5,190],[.5,260],[0,346],2.6,.9):lin([tw*.7,206],[tw*.7,230],[tw*.5,256],2.6,.9)+lin([tw*.5,262],[tw*.3,300],[0,346],2.3,.88);
 o+=part(p.legs?`<path d="M-54 350Q0 361 54 350L66 416L68 448Q34 457 0 449Q-34 457 -68 448L-66 416Z"/>`:`<path d="M-54 350Q0 361 54 350L72 446H-72Z"/>`,"url(#gs)")+`<path d="M-54 356Q0 367 54 356" fill="none" stroke="#55574F" stroke-width="4"/>`+lin([0,372],[1,400],[0,436],1.6,.9)+(p.legs==="seat"&&!bk?legsF(1,0):"");
 const hood=`<path d="M0 78C27 80 42 100 41 128C40 146 40 160 50 178C34 199 14 206 0 206C-14 206 -34 199 -50 178C-40 160 -40 146 -41 128C-42 100 -27 80 0 78Z"/>`;
 if(bk)o+=r.De+l.De+`<g transform="translate(0 25) scale(.85)">`+part(hood,HOOD)+`<path d="M39 128C38 146 39 160 47 177C36 191 22 199 10 202C26 178 28 150 24 98C35 106 40 116 39 128Z" fill="${HOODS}"/>`+ct([0,82],[1,120],[0,158],2.4)+ct([-42,176],[0,196],[42,176],2.6)+ct([-26,160],[0,172],[26,160],2.2)+"</g>";
 else{o+=`<g transform="translate(${f(tw*1.1)} 25) scale(.85)">`+part(hood,HOOD)+`<path d="M39 128C38 146 39 160 47 177C36 191 22 199 8 202C30 182 34 150 30 104C36 110 40 118 39 128Z" fill="${HOODS}"/><path d="M0 97C18 98 28 111 28 129C28 147 17 164 0 172C-17 164 -28 147 -28 129C-28 111 -18 98 0 97Z" fill="${DARK}" stroke="${INK}" stroke-width="4"/><path d="M-19 141C-15 153 -8 160 0 165C8 160 15 153 19 141C14 149 7 153 0 153C-7 153 -14 149 -19 141Z" fill="#2B3136"/>`+ct([-37,172],[-16,186],[0,187],2.4)+ct([37,172],[16,186],[0,187],2.4)+ct([-33,122],[-35,142],[-30,160],2.2)+ct([33,122],[35,142],[30,160],2.2)+ln([[-11,186],[-13,216]],INK,6)+ln([[-11,186],[-13,216]],"#F4F1EA",2.8)+ln([[11,186],[13,212]],INK,6)+ln([[11,186],[13,212]],"#F4F1EA",2.8)+`</g>`;
  if(p.behind)o+=r.De+l.De;else for(const x of[r,l])o+=x.L.length?part(limb(x.S,x.E,...(x===r?UA:[UA[1],UA[0]]).map(e=>e.map(q=>[q[0],q[1]*1.68])).map((e,i)=>e.filter(q=>q[0]>.3)))+"",SK)+part(`${x.base.slice(x.base.indexOf("<path",5))}${x.H}`,SK)+x.L+(x.fist?fistLines(x.E,x.W):"")+x.De:""}
 if(!bk&&p.it)o+=p.it(A);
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
const shoeF=(a,s,bk)=>`<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${-s*(bk?4:9)}) scale(1.22)">`+part(`<path d="M-12 -8C-16 8 -19 24 -12 27H12C19 24 16 8 12 -8Z"/>`,"#F2F2F0")+`<path d="M-14 21H14" stroke="#E8654C" stroke-width="3.500"/>${bk?"":`<path d="M-6 4H6M-6.500 10H6.500" stroke="${INK}" stroke-width="1.800" stroke-linecap="round" stroke-opacity=".6"/>`}</g>`;
function legsF(seat,bk){let o="";for(const s of[-1,1]){const H=[s*32,404],K=seat?[s*88,438]:[s*43,506],F=seat?[s*95,550]:[s*47,596],w=(z)=>s>0?z:[z[1],z[0]],q=loc(K,F),m=(t,v)=>q(t,s*v*1.28);
  o+=part(limb(K,F,...w(wd(CA,1.5)))+(seat?"":limb(H,K,...w(wd(TH,1.22)))),SK)+shd(q,w(wd(CA,1.5))[1],-1)+shoeF(F,s,bk);
  if(bk)o+=mus([m(.06,1),m(.1,12),m(.3,17),m(.48,12),m(.5,1)],"gm","cal")+ct(m(.14,0),m(.36,1),m(.5,-7))+ct(m(.42,9),m(.52,6),m(.56,1))+mus([m(.06,-1),m(.1,-11),m(.28,-13),m(.44,-9),m(.48,0)],"gm","cal");
  else o+=mus([m(-.05,-8),m(-.07,3),m(.0,9),m(.09,7),m(.12,-1),m(.06,-8)],"gl")+ct(m(-.02,-8),m(.12,0),m(-.02,9))+ct(m(.2,-3),m(.42,-1),m(.66,-2));
  o+=part(seat?limb([s*38,420],K,[[-.12,s>0?16:23],[.3,28],[.7,31],[.94,27],[1.04,11]],[[-.12,s>0?23:16],[.3,28],[.7,31],[.94,27],[1.04,11]]):limb(H,K,[[-.2,30],[.2,32],[.62,31],[.72,15]],[[-.2,30],[.2,32],[.62,31],[.72,15]]),"url(#gs)")+(seat?lin(mx(H,K,.35),add(mx(H,K,.6),[0,10]),add(mx(H,K,.75),[0,14]),1.6,.8):"")}
 return o}
/* ---------- pose dei 27 esercizi ---------- */
const V=(vb,fn)=>({vb,fn}),FV=[-172,64,344,376],FL=[-172,64,344,524],SEAT=()=>G.fr([-66,572],[66,572])+tube([[0,572],[0,430]],22,"#70736B","#969990")+tube([[-56,430],[56,430]],30,"#34362F","#54574D");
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
A["pec-fly"]=[V([-200,40,400,548],u=>trunk({k:"f",r:both([124,216],[172,196],[74,242],[20,254],u),legs:"seat",eb:()=>G.fr([-70,572],[70,572])+tube([[0,572],[0,60]],24,"#70736B","#969990")+tube([[0,130],[0,372]],92,"#34362F","#3D4037")+tube([[-52,428],[52,428]],30,"#34362F","#54574D"),it:A=>tube([[-112,60],[112,60]],20,"#70736B","#969990")+["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P,J=[s*mix(184,74,u),mix(112,124,u)];return G.fr([s*104,74],J)+G.fr(J,[P[0]+s*3,P[1]-30])+G.pul(J)+G.pul([s*104,74])+G.pad([P[0]+s*3,P[1]-26],[P[0]+s*3,P[1]+16],9)}).join(""),ef:A=>["r","l"].map(k=>{const s=k==="r"?1:-1;return part(A[k].H,SK)+fistLines(A[k].E,A[k].W)}).join("")}))];
const oneArm=(E,W,o)=>Object.assign({E,W},o||{});
A["alzate-cavo"]=[V([-200,64,400,566],u=>trunk({k:"f",legs:"stand",r:both([80,266],[70,314],[124,212],[172,196],u,{el:.25*u}),l:oneArm([96,262],[66,304]),eb:A=>G.fr([-178,622],[-178,90])+G.cab([-170,604],A.r.P)+G.pul([-170,604]),it:A=>G.disc(A.r.P,5,"#C6C6CB")}))];
A["alzate-manubri"]=[V([-210,64,420,566],u=>trunk({k:"f",legs:"stand",r:both([82,266],[84,314],[126,212],[174,200],u,{el:.25*u}),it:A=>G.disc(A.r.P,15)+G.disc(A.l.P,15)}))];
A["croci-cavi"]=[V([-200,64,400,566],u=>trunk({k:"f",legs:"stand",r:both([122,186],[158,150],[90,258],[22,296],u,{el:.35*(1-u)}),eb:A=>G.fr([-186,622],[-186,76])+G.fr([186,622],[186,76]),it:A=>G.cab([182,84],A.r.P)+G.cab([-182,84],A.l.P)+G.pul([182,84])+G.pul([-182,84])}))];
A["lento-avanti"]=[V(FL,u=>trunk({k:"f",legs:"seat",r:both([108,238],[106,188],[86,150],[62,102],u,{el:.9*u}),eb:()=>SEAT()+G.pad([0,150],[0,330],86),it:A=>G.db(A.r.P,0)+G.db(A.l.P,0)}))];
press("_lento",-8,[128,312],[20,-26],[8,-106],.7,{eb:()=>"",it:A=>G.disc(A.P,15),itF:A=>G.disc(add(A.Pf,[3,-1]),15,"#55555C")});A["_lento"][0].vb=[20,20,320,410];
A["lento-avanti"].push(A["_lento"][0]);delete A["_lento"];
const stand=(x,a)=>({h:[x,268],a,leg:{a:[x-8,408]},legF:{a:[x+20,408]},hg:a+6});
function push(rope){return V([30,24,300,406],u=>Object.assign(stand(130,9),{arm:{ua:4,fl:mix(108,8,u)},hand:"fist",draw:1,eb:()=>G.floor(30,330)+G.stack(262,u)+G.fr([279,150],[279,44],[218,44]),it:A=>{const P=A.P,T=[222,56];if(rope){const k=mx(P,T,.2);return G.cab(T,k)+G.bar(k,P,4)+G.bar(k,add(P,[mix(2,12,u),mix(3,-2,u)]),4)+G.disc(P,5,"#2A2A2E")+G.pul(T)}const k=mx(P,T,.12);return G.cab(T,k)+G.bar(k,P,5)+G.pul(T)}}))}
const S=v=>V(v.vb,u=>side(v.fn(u)));
A["push-v"]=[S(push(0))];A["push-cavo"]=[S(push(0))];A["push-corda"]=[S(push(1))];
A["french-press"]=[S(V([90,170,380,256],u=>({h:[316,322],a:-90,arm:{ua:mix(196,186,u),fl:mix(104,4,u)},hand:"fist",leg:{a:[396,408]},legF:{a:[412,408]},eb:()=>G.floor(90,470)+G.fr([200,354],[200,416])+G.fr([300,354],[300,416])+G.pad([178,353],[330,353],15),it:A=>G.disc(A.P,19),itF:()=>""})))];
A["crunch"]=[S(V([130,250,380,176],u=>{const a=mix(-90,-69,u);return{h:[330,393],a,sc:[330-62,393+4*u],arm:{rel:[.36,24],sg:-1},hand:"flat",L:[.8,.8],hg:mix(-86,-54,u),leg:{a:[418,408]},legF:{a:[434,408]},eb:()=>G.mat(140,480)}}))];
function lat(inv){return S(V([20,20,320,410],u=>{const p={h:[128,320],a:mix(3,-12,u),leg:{a:[206,408]},legF:{a:[220,408]},hand:"fist",hg:mix(-8,-6,u)};const s=side0(p);p.sd=mix(-.05,0,u);p.arm={w:add(s,mx(inv?[36,-96]:[30,-98],inv?[34,6]:[36,-4],u))};p.eb=()=>G.floor(20,340)+G.stack(290,u)+G.fr([307,150],[307,34],[160,34])+G.fr([120,360],[120,416])+G.pad([98,352],[160,352],15);p.it=A=>G.cab([170,46],A.P)+G.pul([170,46])+G.disc(A.P,5,"#C6C6CB");p.ef=()=>G.pad([186,298],[204,298],15);return p}))}
const latB=(E0,W0,E1,W1,w)=>V([-172,30,344,558],u=>trunk({k:"b",legs:"seat",sr:mix(.95,.05,u),r:both(E0,W0,E1,W1,u,{el:1-u}),eb:()=>SEAT()+G.fr([0,572],[0,34])+"",it:A=>{const y=A.r.P[1];return G.cab([0,34],[0,y-12])+G.bar([0,y-12],[0,y],4)+G.bar([-w,y+(w>90?12:0)],[-w+18,y],5)+G.bar([-w+18,y],[w-18,y],5)+G.bar([w-18,y],[w,y+(w>90?12:0)],5)}}));
A["lat-machine"]=[latB([106,144],[122,84],[108,252],[122,198],160),lat(0)];
A["lat-triangolo"]=[V([-172,30,344,558],u=>trunk({k:"b",legs:"seat",sr:mix(.95,.05,u),r:both([72,142],[15,84],[86,258],[14,214],u,{el:1-u}),eb:()=>SEAT()+G.fr([0,572],[0,34]),it:A=>{const y=A.r.P[1];return G.cab([0,34],[0,y-34])+G.bar([0,y-34],A.r.P,5)+G.bar([0,y-34],A.l.P,5)}})),lat(1)];
A["lat-inversa"]=[latB([80,140],[62,84],[88,262],[66,208],88),lat(1)];
const rowB=(E0,W0,E1,W1)=>V(FL,u=>trunk({k:"b",legs:"seat",eb:()=>SEAT(),sr:mix(.2,0,u),sx:mix(9,-7,u),r:both(E0,W0,E1,W1,u)}));
A["pulley"]=[S(V([20,120,380,306],u=>{const p={h:[104,334],a:mix(14,-4,u),leg:{a:[238,318],r:-78},legF:{a:[244,320],r:-78},hand:"fist",hg:0};p.sp=mix(9,-5,u);const s=side0(p);p.arm={w:add(s,mx([112,26],[34,54],u))};p.eb=()=>G.floor(20,400)+G.pad([64,366],[160,366],15)+G.fr([110,376],[110,416])+G.fr([268,416],[268,250])+G.stack(350,u);p.em=()=>"";p.it=A=>G.cab([338,262],A.P)+G.pul([338,262])+G.bar(A.P,add(A.P,[14,-2]),6);return p})),rowB([78,250],[62,262],[104,272],[84,300])];
A["low-row"]=[S(V([20,120,320,306],u=>{const p={h:[100,322],a:4,leg:{a:[172,408]},legF:{a:[186,408]},hand:"fist",hg:0};p.sp=mix(9,-5,u);const s=side0(p);p.arm={w:add(s,mx([112,18],[36,44],u))};p.eb=()=>G.floor(20,340)+G.pad([76,354],[130,354],15)+G.fr([100,362],[100,416])+G.fr([150,416],[250,416],[250,330])+G.fr([146,416],[146,290]);p.em=()=>G.pad([148,212],[150,286],15);p.it=A=>G.fr([262,384],[mix(268,232,u),300],A.P)+G.disc([262,384],11,"#8E8E94");return p})),rowB([92,246],[80,256],[116,266],[102,292])];
A["pectoral-contrario"]=[V([-200,40,400,548],u=>trunk({k:"b",legs:"seat",sr:0,sx:mix(8,-7,u),r:both([74,236],[24,240],[128,214],[178,206],u),eb:A=>G.fr([-70,572],[70,572])+tube([[0,572],[0,60]],24,"#70736B","#969990")+tube([[-112,60],[112,60]],20,"#70736B","#969990")+["r","l"].map(k=>{const s=k==="r"?1:-1,P=A[k].P,J=[s*mix(78,186,u),mix(124,112,u)];return G.fr([s*104,74],J)+G.fr(J,[P[0],P[1]-28])+G.pul(J)+G.pul([s*104,74])+G.pad([P[0],P[1]-24],[P[0],P[1]+14],9)}).join("")+tube([[-52,428],[52,428]],30,"#34362F","#54574D")}))];
A["panca-scott"]=[S(V([20,110,320,316],u=>({h:[112,322],a:20,arm:{ua:50,fl:mix(8,112,u)},hand:"fist",leg:{a:[178,408]},legF:{a:[194,408]},hg:12,eb:()=>G.floor(20,340)+G.pad([84,354],[136,354],15)+G.fr([110,362],[110,416])+G.fr([224,300],[224,416]),em:A=>G.pad(loc(A.S,A.E)(.42,-24),loc(A.S,A.E)(1.35,-22),16),it:A=>G.disc(A.P,17)})))];
A["hammer-curl"]=[S(V([10,80,300,350],u=>Object.assign(stand(130,2),{arm:{ua:mix(-2,6,u),fl:mix(10,122,u)},hand:"fist",hg:2,eb:()=>G.floor(10,310),it:A=>G.db(A.P,mix(4,-124,u)+0),itF:A=>""})))];
A["curl-cavo"]=[S(V([10,80,310,350],u=>Object.assign(stand(112,-1),{arm:{ua:mix(2,8,u),fl:mix(14,118,u)},hand:"fist",hg:0,eb:()=>G.floor(10,320)+G.stack(272,u)+G.fr([289,416],[238,416],[238,402]),it:A=>G.cab([232,398],A.P)+G.pul([232,398])+G.disc(A.P,6,"#C6C6CB")})))];
A["curl-alternato"]=[S(V([10,80,300,350],(u,ph)=>{const a=ph===2?0:u,b=ph===2?u:0;return Object.assign(stand(130,2),{arm:{ua:mix(-2,6,a),fl:mix(8,124,a)},armF:{ua:mix(8,16,b),fl:mix(12,124,b)},hand:"fist",hg:2,eb:()=>G.floor(10,310),it:A=>G.disc(A.P,15),itF:A=>G.disc(A.Pf,15,"#55555C")})}))];A["curl-alternato"][0].alt=1;
A["russian-twist"]=[V([-172,64,344,392],u=>{const x=mix(-92,92,u),t=mix(-11,11,u),sh=(s)=>{const Sx=[s*64,208],W=[x+s*9,296-Math.abs(x)*.05],E=ik(Sx,W,62,62,s>0?1:-1);return{E:[s*E[0],E[1]],W:[s*W[0],W[1]]}};
 return trunk({k:"f",tw:t,r:sh(1),l:sh(-1),eb:()=>G.mat(-160,160),it:A=>G.disc([x,mix(A.r.P[1],A.l.P[1],.5)+2],20),ef:()=>[-1,1].map(s=>part(limb([s*40,392],[s*62,350],[[-.3,18],[.2,22],[.9,18],[1.2,8]],[[-.3,18],[.2,22],[.9,18],[1.2,8]]),"#2A2B28")+part(limb([s*62,350],[s*44,424],...(s>0?CA:[CA[1],CA[0]])),SK)+mus([[s*62,342],[s*69,350],[s*62,360],[s*55,350]],"gl")+shoeF([s*45,414],s)).join("")})})];
A["psoas"]=[S(V([10,150,330,276],u=>{const h=[mix(150,172,u),mix(336,342,u)],kf=ik(add(h,[4,-4]),[262,408],75,69,1);return{h,a:mix(5,-3,u),bow:mix(3,-2,u),hg:0,arm:{w:add(kf,[-16,-17]),sg:-1},hand:"flat",ha:112,leg:{k:[h[0]-mix(12,38,u),405],a:[mix(76,72,u),404],r:178},legF:{a:[262,408],r:0},eb:()=>G.floor(10,340)+G.mat(40,200)}}))];
A["dead-bug"]=[S(V([80,220,440,206],u=>({h:[322,393],a:-90,arm:{ua:mix(180,258,u),fl:4},armF:{ua:180,fl:4},hand:"flat",leg:{k:[322,315],a:[390,320],r:-80},legF:{a:mx([396,316],[462,374],u),r:mix(-80,-70,u)},eb:()=>G.mat(100,500)})))];
A["ponte-glutei"]=[S(V([110,240,380,186],u=>{const N=[216,394],r=rad(mix(0,29,u)),h=[216+112*Math.cos(r),394-112*Math.sin(r)];return{n:N,h,a:-90,hg:-86,bow:mix(2,-1,u),arm:{ua:mix(87,80,u),fl:2},armF:{ua:mix(87,80,u),fl:2},hand:"flat",fo:[2,-2],leg:{a:[402,408]},legF:{a:[416,408]},eb:()=>G.mat(120,470)}}))];
A["plank"]=[S(V([50,250,430,176],u=>{const N=[372,mix(334,332,u)],h=[mix(262,262,u),mix(356,346,u)];return{n:N,h,a:82,hg:78,bow:mix(5,-5,u),arm:{ua:0,fl:88},hand:"fist",fo:[6,-2],leg:{a:[124,386],r:72},legF:{a:[134,386],r:72},eb:()=>G.mat(60,470)}}))];
A["push-up-plus"]=[S(V([40,220,400,206],u=>{const e=Math.max(0,1-u/.62),q=Math.max(0,(u-.62)/.38),sp=15*q-6*e,ty=404-mix(107.5,56,e),fi=(()=>{let a=0,b=.7;for(let i=0;i<24;i++){const m=(a+b)/2;386-234.8*Math.sin(m)+(3+sp)*Math.cos(m)>ty?a=m:b=m}return a})(),an=[86,386],h=[an[0]+143*Math.cos(fi),an[1]-143*Math.sin(fi)],n=[h[0]+112*Math.cos(fi),h[1]-112*Math.sin(fi)];return{n,h,a:80,hg:76,sp,bow:-3*q,arm:{w:[312,404],sg:-1},hand:"flat",ha:90,fo:[5,-1],leg:{a:an,r:72},legF:{a:[96,386],r:72},eb:()=>G.mat(50,430)}})),V([-150,90,300,300],u=>{const q=Math.max(0,(u-.62)/.38),e=Math.max(0,1-u/.62);return trunk({k:"b",sr:.12,sx:13*q-6*e,r:{E:[mix(82,118,e),mix(268,254,e)],W:[84,mix(318,300,e)],hand:"flat",hr:180}})})];
A["wall-slide"]=[S(V([30,14,270,416],u=>{const th=rad(mix(16,-50,u)),S0=[259-60*Math.cos(th),176-7*u],E=[259,S0[1]+60*Math.sin(th)],h=[mix(178,187,u),272],n=[S0[0]-4,S0[1]-20];return{n,h,a:5,hg:-5*u,arm:{E,W:[260,E[1]-50]},hand:"flat",fo:[3,-1],leg:{a:[168,408]},legF:{a:[208,408]},eb:()=>G.floor(30,288)+`<rect x="273" y="20" width="14" height="400" fill="#8A8D84" stroke="${INK}" stroke-width="3"/>`}})),V([-164,34,328,600],u=>trunk({k:"b",legs:"stand",sr:u,r:both([100,236],[101,172],[94,150],[102,88],u,{el:u,hand:"flat"})}))];

/* ---------- lettore ---------- */
const ez=u=>u*u*(3-2*u);
function render(id,act,u,d,h,ph){D=d;HO=h;ACT=act;return A[id].map(v=>{if(v.alt&&ph===2)ACT={};else ACT=act;return v.fn(u,ph)})}
function strip(kind,u){const lng=kind==="l"||kind==="s",iso=kind==="i",L=iso?86:lng?mix(74,112,u):mix(112,68,u),t=780/L,x=80-L/2,y=80+L/2,q=lng?-D:D,st=iso?0:kind==="r"?(Math.abs(D)>.35?1:0):q>.35?1:q<-.35?-1:0,col=lng?"#1F62B8":"#C22A16";
 const AR=(x,d)=>`<path d="M${x} 22h${d*13}m${-d*5} -4l${d*5} 4l${-d*5} 4" fill="none" stroke="${col}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`;
 const pts=[[x,22],[x+L*.22,22-t*.8],[80,22-t],[y-L*.22,22-t*.8],[y,22],[y-L*.22,22+t*.8],[80,22+t],[x+L*.22,22+t*.8]],dd=smooth(pts);
 const s=`<path d="M${f(x-9)} 22H${f(y+9)}" stroke="#CFCFD3" stroke-width="6" stroke-linecap="round"/><path d="${dd}" fill="url(#gk)" stroke="${INK}" stroke-width="1.6"/>`+tint(dd,kind)+[-.5,0,.5].map(w=>lin([x+L*.15,22+t*w*.8],[80,22+t*w*1.5],[y-L*.15,22+t*w*.8],.8,.35)).join("")+(st>0?AR(2,1)+AR(158,-1):st<0?AR(15,-1)+AR(145,1):"");
 const H=HO>.4,tx=iso?"Tiene fermo":kind==="r"?(st?"Lavora ruotando":H?"Tiene fermo":"A riposo"):kind==="l"?(st<0?"Si allunga, passivo":st>0?"Torna corto, passivo":H?"Resta allungato":"A riposo"):kind==="s"?(st<0||H?"Si allunga":st>0?"Torna a riposo":"A riposo"):(st>0?"Si accorcia e lavora":st<0?"Si allunga frenando":H?"Tiene fermo":"A riposo");
 return[s,tx]}
A["spinte-manubri"][1].hv=FV;A["lat-machine"][0].hv=[-172,30,344,410];A["alzate-manubri"][0].hv=[-210,64,420,400];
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
