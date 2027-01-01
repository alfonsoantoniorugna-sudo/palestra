(function(){
"use strict";
const VER="2.7",KEY="palestra123",$=i=>document.getElementById(i),app=$("app");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const blank=()=>({v:1,custom:{},next:"1",log:[],base:{},draft:null,backup:null});
let st=load(),view="home",stopAnim=null,sel=null,offline=false,lock=null,ac=null;
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1)return Object.assign(blank(),j)}catch(e){}return blank()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));return true}catch(e){toast("Attenzione: dati non salvati");return false}}
const num=s=>{const n=parseFloat(String(s==null?"":s).replace(",","."));return isFinite(n)&&n>=0?n:null},it=n=>n==null?"":String(n).replace(".",",");
const date=d=>new Date(d).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"}),flat=p=>plan(p).flat();
/* ---- schede modificabili: st.custom[p] = {ex:[...], drop:null (automatico) | [id,...]} ---- */
const GRP={Petto:["spinte-manubri","chest-press","pec-fly","chest-inclinata","croci-cavi"],Spalle:["lento-avanti","alzate-cavo","alzate-manubri"],"Deltoidi posteriori":["pectoral-contrario"],Dorso:["lat-machine","lat-triangolo","lat-inversa","pulley","low-row"],Bicipiti:["panca-scott","hammer-curl","curl-alternato","curl-cavo"],Tricipiti:["push-v","french-press","push-cavo","push-corda"],Addome:["crunch","russian-twist"],Posturale:["psoas","dead-bug","ponte-glutei","plank","push-up-plus","wall-slide"]};
const grp=id=>Object.keys(GRP).find(g=>GRP[g].includes(id))||id,canDrop=id=>!EX[id].body&&!EX[id].sec;
const custom=p=>st.custom&&st.custom[p],plan=p=>custom(p)?custom(p).ex:PLAN[p].ex;
/* drop set automatico: l'ultimo esercizio di ogni muscolo nell'ordine attuale */
function autoDrop(p){if(p==="P")return[];const last={};flat(p).filter(canDrop).forEach(id=>last[grp(id)]=id);return Object.values(last)}
const drops=p=>custom(p)&&custom(p).drop?custom(p).drop:autoDrop(p),hasDrop=(id,p)=>drops(p).includes(id),cur=()=>st.draft.p;
function clean(s){if(!s.custom||typeof s.custom!=="object")return s.custom={};for(const p in s.custom){const c=s.custom[p],ids=c&&Array.isArray(c.ex)?c.ex.flat():[];if(!PLAN[p]||!ids.length||!ids.every(i=>EX[i])||new Set(ids).size!==ids.length||(c.drop&&!Array.isArray(c.drop)))delete s.custom[p]}}
function week(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
const thisWeek=f=>st.log.filter(s=>s.at>=week()&&f(s)).length;
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2600)}
function ask(t,s,yes,cb,no){const d=$("ask");d.innerHTML=`<div class="in"><h2>${esc(t)}</h2><p class="mut">${esc(s)}</p><div class="btns"><button class="b" id="an">${esc(no||"Annulla")}</button><button class="b ink" id="ay">${esc(yes)}</button></div></div>`;$("an").onclick=()=>d.close();$("ay").onclick=()=>{d.close();cb()};d.showModal()}
/* ultima volta */
function lastOf(id){for(let i=st.log.length-1;i>=0;i--){const e=st.log[i].ex[id];if(e&&e.s.some(x=>x))return{at:st.log[i].at,s:e.s.filter(x=>x)}}return st.base[id]?{at:st.base[id].at,s:st.base[id].s,kg:st.base[id].kg,base:1}:null}
function lastTx(id){const l=lastOf(id),x=EX[id];if(!l||!l.s||!l.s.length)return x.body?"":"Prima volta: scegli un carico che ti lasci 2-3 ripetizioni di margine.";
 if(x.body&&!l.s.some(s=>s.k))return"Ultima volta ("+date(l.at)+"): "+l.s.map(s=>it(s.r)+(x.sec?" s":"")).join(" · ");
 return"Ultima volta ("+date(l.at)+"): "+(l.s.every(s=>s.k===l.s[0].k)&&l.s[0].k!=null?it(l.s[0].k)+" kg × "+l.s.map(s=>it(s.r)).join("-"):l.s.map(s=>(s.k!=null?it(s.k)+" kg × ":"")+it(s.r)).join(" · "))}
const ready=id=>{const l=lastOf(id),x=EX[id];return!!(l&&!l.base&&!x.body&&x.max&&main(l).length>=x.sets&&main(l).every(s=>s.r>=x.max))};
const sugg=(id,i)=>{const l=lastOf(id);if(!l)return null;if(l.kg!=null)return l.kg;const m=main(l),s=m[Math.min(i,m.length-1)];return s?s.k:null};
/* drop set: riga in più dopo l'ultima serie, salvata con d:1 e tenuta fuori da progressione e confronti */
const isDrop=(id,i)=>!EX[id].sec&&i>=EX[id].sets,main=l=>l&&l.s?l.s.filter(s=>!s.d):[],lastDrop=id=>{const l=lastOf(id);return l&&l.s&&l.s.find(s=>s.d)||null};
function dropKg(id){const x=EX[id],a=st.draft.ex[id].s.slice(0,x.sets).filter(s=>s.ok),k=a.length?num(a[a.length-1].k):sugg(id,x.sets-1);if(k==null)return null;const m=main(lastOf(id)),p=lastDrop(id);return p&&p.k!=null&&m.length&&m[m.length-1].k===k?p.k:scala(k,INC[id]||2.5)}
const scala=(k,p)=>{const r=Math.round(k*.75/p)*p;return Math.max(0,r>=k?r-p:r)};
/* ---- schermate ---- */
const FLD={"1":"#FFD02E","2":"#7ED3B2","3":"#BFA8FF","P":"#FFB3C7"},DEEP={"1":"#F2B705","2":"#55BB95","3":"#A085F2","P":"#F68DA9"};
const HERO={"1":["spinte-manubri",1],"2":["lat-machine",0],"3":["alzate-manubri",0],"P":["plank",0]};
const INC={"spinte-manubri":2,"lento-avanti":2,"alzate-manubri":2,"hammer-curl":2,"curl-alternato":2},field=p=>`--f:${FLD[p]};--d:${DEEP[p]}`;
document.body.insertAdjacentHTML("afterbegin",`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ANIM.DEFS}</defs></svg>`);
let stops=[],pick=null;
const clear=()=>{stops.forEach(f=>f());stops=[]};
function render(){clear();document.body.classList.toggle("focus",view==="lavoro"&&!!st.draft);document.querySelectorAll("#nav button").forEach(b=>b.dataset.v===view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));({home,lavoro,storico,opzioni,modifica}[view])();bar()}
function go(v){view=v;pick=null;render();scrollTo(0,0)}
const standalone=()=>navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
const still=(p,u)=>{const[id,v]=HERO[p],act={};EX[id].mu.forEach(m=>act[m[1]]=m[2]);const vb=ANIM.views[id][v].hv||ANIM.views[id][v].vb;return`<svg viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ANIM.still(id,act,u,1,0,1)[v]}</svg>`};
function home(){const d=st.draft,n=d?d.p:st.next,pw=thisWeek(s=>s.p==="P"),gw=thisWeek(s=>s.p!=="P"),oth=["1","2","3"].filter(p=>p!==n);
 app.innerHTML=`<section class="hero" style="${field(n)}"><p class="wk0">${gw?gw+(gw===1?" allenamento":" allenamenti")+" questa settimana":"Settimana ancora da iniziare"}</p>${n==="P"?"":`<span class="big" aria-hidden="true">${n}</span>`}<div class="fig ${n==="P"?"wide":""}" id="hf"></div>
 <div class="ht"><h1><small>${n==="P"?"Posturale":"Scheda "+n}</small>${PLAN[n].s}</h1><button class="go" id="go">${d?"Riprendi, "+count(d)+" serie su "+total(d):"Inizia"}</button></div></section>`
 +(!standalone()?`<div class="note"><b>Installala sull'iPhone</b><p>In Safari tocca Condividi, poi "Aggiungi alla schermata Home". Usa sempre l'icona: i dati salvati qui restano separati.</p></div>`:"")
 +(!st.log.length&&!Object.keys(st.base).length?`<div class="note"><b>Hai il file dei carichi?</b><p>Importalo per ritrovare i tuoi pesi in ogni esercizio.</p><button class="b" id="imp0">Importa i carichi</button></div>`:"")
 +`<div class="tiles t${oth.length}">${oth.map(p=>`<button class="tile" data-p="${p}" style="${field(p)}"><span class="tn" aria-hidden="true">${p}</span><span class="tf">${still(p,.7)}</span><span class="tl"><b>Scheda ${p}</b>${PLAN[p].s}</span></button>`).join("")}</div>`
 +(n==="P"?"":`<button class="tile lie" data-p="P" style="${field("P")}"><span class="tl"><b>Posturale</b>${pw} di 3 questa settimana</span><span class="tf">${still("P",.7)}</span></button>`)
 +`<div class="pg"><button class="b wide100" id="mod0">Modifica schede</button></div>`;
 $("go").onclick=()=>d?go("lavoro"):start(n);$("mod0").onclick=()=>edit(n);if($("imp0"))$("imp0").onclick=()=>$("file").click();
 stops.push(ANIM.stage($("hf"),EX[HERO[n][0]],HERO[n][1]));
 app.querySelectorAll(".tile").forEach(b=>b.onclick=()=>{const p=b.dataset.p;if(!st.draft||!count(st.draft))return start(p);ask("Hai "+PLAN[st.draft.p].n+" in corso","Terminala o eliminala prima di iniziarne un'altra.","Riprendi quella",()=>go("lavoro"))})}
const rows=id=>{const x=EX[id];return x.sec&&x.lato?x.sets*2:x.sets+(hasDrop(id,cur())?1:0)};
function start(p){audio();st.draft={p,at:Date.now(),pg:0,ex:{},note:""};flat(p).forEach(id=>st.draft.ex[id]=empty(id));save();go("lavoro")}
/* seduta iniziata con una versione precedente della scheda: aggiunge i nuovi esercizi, tiene solo le serie fatte dei vecchi */
function align(){const d=st.draft;if(!d||!PLAN[d.p]||!d.ex)return;const ids=flat(d.p);for(const id in d.ex)if(!ids.includes(id)){const e=d.ex[id];e.s=EX[id]&&Array.isArray(e.s)?e.s.filter(s=>s.ok):[];if(!e.s.length)delete d.ex[id]}ids.forEach(id=>{const e=d.ex[id];if(!e)d.ex[id]=empty(id);else if(Array.isArray(e.s)){while(e.s.length>rows(id)&&!e.s[e.s.length-1].ok)e.s.pop();while(e.s.length<rows(id))e.s.push({k:"",r:"",ok:0})}})}
const empty=id=>({s:Array.from({length:rows(id)},()=>({k:"",r:"",ok:0})),w:[]});
const count=d=>Object.values(d.ex).reduce((a,e)=>a+e.s.filter(s=>s.ok).length,0),total=d=>Object.values(d.ex).reduce((a,e)=>a+e.s.length,0);
const recT=s=>s%60?(s>60?Math.floor(s/60)+"'"+s%60+'"':s+'"'):s/60+"'";
/* una pagina = un esercizio o un superset */
const pages=()=>plan(cur()).map(e=>{const ids=[].concat(e),steps=[],len=id=>Math.max(rows(id),st.draft.ex[id].s.length);for(let i=0;i<Math.max(...ids.map(len));i++)ids.forEach(id=>{if(i<len(id))steps.push({id,i})});return{ids,steps}});
const S=q=>st.draft.ex[q.id].s[q.i],full=g=>g.steps.every(q=>S(q).ok);
const stepName=(q,g)=>{const x=EX[q.id];return isDrop(q.id,q.i)?"Drop set":g.ids.length>1?`Giro ${q.i+1} di ${x.sets}`:x.sec&&x.lato?`Serie ${Math.floor(q.i/2)+1} di ${x.sets}, lato ${q.i%2?"destro":"sinistro"}`:`Serie ${q.i+1} di ${x.sets}`};
const prev=(id,i)=>isDrop(id,i)?lastDrop(id):main(lastOf(id))[i]||null;
function fill(q){const s=S(q),x=EX[q.id],o=st.draft.ex[q.id].s;if(s.ok||x.sec)return;if(!x.body&&s.k===""){const b=isDrop(q.id,q.i)?dropKg(q.id):q.i>0&&o[q.i-1].ok?num(o[q.i-1].k):sugg(q.id,q.i);if(b!=null)s.k=it(b)}if(s.r===""){const p=prev(q.id,q.i);s.r=String(p&&p.r?(p.d?p.r:Math.min(p.r,x.max||p.r)):parseInt(x.rep))}}
const short=(g,id)=>{const w=g.ids.map(z=>EX[z].n.split(" ")[0].toLowerCase());return new Set(w).size<w.length?"AB"[g.ids.indexOf(id)]:w[g.ids.indexOf(id)]};
const setTx=(id,s)=>EX[id].sec?s.r+" s":(EX[id].body||s.k==null||s.k===""?"":it(num(s.k))+" kg × ")+s.r+(EX[id].body?" rip":"");
function lavoro(){clear();const d=st.draft;if(!d)return go("home");const P=pages();d.pg=Math.max(0,Math.min(d.pg||0,P.length-1));const g=P[d.pg],q=pick&&g.steps.includes(g.steps[pick])?g.steps[pick]:pick===0?g.steps[0]:g.steps.find(s=>!S(s).ok),id=(q||g.steps[g.steps.length-1]).id,x=EX[id],s=q&&S(q),all=P.every(full);if(q)fill(q);
 const after=q&&g.steps[g.steps.indexOf(q)+1],nx=after&&after.i===q.i&&after.id!==id?EX[after.id].n:after&&isDrop(after.id,after.i)&&!isDrop(id,q.i)?"il drop set":"",dr=q&&isDrop(id,q.i);
 app.innerHTML=`<div class="wk" style="${field(d.p)}"><div class="stage" id="stage"><div class="bar"><button class="ic" id="out">Esci</button><div class="segs" aria-hidden="true">${P.map((p,i)=>`<i class="${i===d.pg?"now":""}"><u style="width:${p.steps.filter(z=>S(z).ok).length/p.steps.length*100}%"></u></i>`).join("")}</div><button class="ic" id="list">Elenco</button></div>
 <button class="figs n${ANIM.views[id].length}" id="figs" aria-label="Apri le informazioni su ${esc(x.n)}"></button><div class="rest" id="rest" hidden></div></div>
 <div class="body"><div class="nm"><h1>${x.n}</h1><button class="b" id="inf">Info</button></div>
 <p class="meta">${x.sets} × ${x.rep}${x.sec?" s":""}${x.lato?" per lato":""}${hasDrop(id,d.p)?" + drop set":""}, recupero ${recT(x.rec)}${x.rir?", RIR "+x.rir:""}${x.alt?". "+x.alt:""}</p>${ready(id)?`<p class="up">La volta scorsa hai chiuso tutto: aumenta il carico</p>`:""}
 ${q?`<div class="entry"><p class="st"><b>${stepName(q,g)}</b>${nx?` poi subito ${nx}`:dr?" senza recupero, fino a cedimento":g.ids.length>1?" poi recuperi":""}</p>${x.sec?"":`<div class="ed ${x.body?"one":""}">${x.body?"":stepper("k",s.k,"kg",INC[id]||2.5)}${stepper("r",s.r,x.body?"ripetizioni":"rip.",1)}</div>`}
 <button class="go" id="ok">${x.sec?(s.ok?"Rifai "+x.sec+" secondi":"Avvia "+x.sec+" secondi"):s.ok?"Salva la correzione":g.ids.length>1?(dr?"Drop set "+short(g,id):EX[id].n.split(" ")[0])+" fatto":dr?"Drop set fatto":"Serie "+(q.i+1)+" fatta"}</button>
 ${s.ok?`<button class="lnk" id="undo">Segna come non fatta</button>`:x.body?"":`<button class="lnk" id="warm">Segna come riscaldamento</button>`}</div>`
 :`<div class="entry"><p class="st"><b>Esercizio completato</b></p><button class="go" id="${all?"fin":"nxt"}">${all?"Termina "+PLAN[d.p].n:"Vai al prossimo"}</button></div>`}
 <table class="log ${g.ids.length>1?"sup":""}"><thead><tr><th scope="col">Serie</th><th scope="col">Oggi</th><th scope="col">Ultima volta</th></tr></thead><tbody>${g.ids.map(i=>d.ex[i].w.map((w,k)=>`<tr class="w"><th scope="row">Risc.</th><td><button data-dw="${i}" data-k="${k}" aria-label="Togli il riscaldamento ${esc(setTx(i,w))}">${setTx(i,w)}<span>Togli</span></button></td><td></td></tr>`).join("")).join("")}
 ${g.steps.map((z,k)=>{const v=S(z),p=prev(z.id,z.i),sx=EX[z.id];return`<tr class="${v.ok?"ok":""} ${z===q?"cur":""}"><th scope="row">${g.ids.length>1?(isDrop(z.id,z.i)?"Drop":z.i+1)+" "+short(g,z.id):sx.sec&&sx.lato?Math.floor(z.i/2)+1+(z.i%2?" dx":" sx"):isDrop(z.id,z.i)?"Drop":z.i+1}</th><td><button data-st="${k}" aria-label="${v.ok?"Correggi":"Vai a"} ${isDrop(z.id,z.i)?"drop set":"serie "+(z.i+1)}">${v.ok?setTx(z.id,v):z===q?"adesso":"da fare"}</button></td><td>${p?setTx(z.id,p):""}</td></tr>`}).join("")}</tbody></table>
 <div class="pn"><button class="b" id="pv" ${d.pg?"":"hidden"}>Precedente</button><button class="b" id="nx2" ${d.pg<P.length-1?"":"hidden"}>Successivo</button></div></div></div>`;
 stops.push(ANIM.stage($("figs"),x));
 const move=n=>{if(n<0||n>=P.length)return;d.pg=n;pick=null;save();lavoro();scrollTo(0,0)},on=(i,f)=>{if($(i))$(i).onclick=f};
 on("out",()=>go("home"));on("list",()=>elenco(P,move));on("figs",()=>info(id));on("inf",()=>info(id));on("pv",()=>move(d.pg-1));on("nx2",()=>move(d.pg+1));on("nxt",()=>{let n=P.findIndex((p,i)=>i>d.pg&&!full(p));if(n<0)n=P.findIndex(p=>!full(p));move(n)});on("fin",finish);
 let x0=null;$("stage").ontouchstart=e=>x0=e.touches[0].clientX;$("stage").ontouchend=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70){e.preventDefault();move(d.pg+(dx<0?1:-1))}};
 app.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{pick=+b.dataset.st;lavoro()});app.querySelectorAll("[data-dw]").forEach(b=>b.onclick=()=>{d.ex[b.dataset.dw].w.splice(+b.dataset.k,1);save();lavoro()});
 app.querySelectorAll(".sp").forEach(w=>{const f=w.dataset.f,inp=w.querySelector("input"),sz=()=>inp.classList.toggle("lng",inp.value.length>4),set=v=>{s[f]=v;inp.value=v;sz();save()};sz();inp.oninput=()=>{s[f]=inp.value;sz();save()};inp.onfocus=()=>inp.select();w.querySelectorAll("button").forEach(b=>b.onclick=()=>set(it(Math.max(0,Math.round(((num(s[f])||0)+ +b.dataset.by)*100)/100))))});
 on("undo",()=>{s.ok=0;pick=null;save();lavoro()});
 const good=()=>{if(num(s.r)==null||num(s.r)===0){toast("Scrivi le ripetizioni fatte");return false}if(!x.body&&num(s.k)==null){toast("Scrivi i kg usati");return false}return true};
 on("warm",()=>{if(!good())return;d.ex[id].w.push({k:s.k,r:s.r});s.r="";save();lavoro();toast("Segnata come riscaldamento")});
 on("ok",()=>{audio();if(x.sec)return startT(x.sec,x.n,{id,i:q.i});if(!good())return;if(s.ok){pick=null;save();return lavoro()}done(id,q.i)});
 rest()}
const stepper=(f,v,l,by)=>`<div class="sp" data-f="${f}"><button data-by="${-by}" aria-label="Meno ${it(by)} ${l}">−</button><label><input inputmode="${f==="k"?"decimal":"numeric"}" autocomplete="off" value="${esc(v)}" placeholder="0"><span>${l}</span></label><button data-by="${by}" aria-label="Più ${it(by)} ${l}">+</button></div>`;
function elenco(P,move){const d=$("ask");d.innerHTML=`<div class="in"><div class="nm"><h2>${PLAN[st.draft.p].n}</h2><button class="b" id="ec">Chiudi</button></div><div class="el">${P.map((p,i)=>`<button data-g="${i}" ${i===st.draft.pg?'aria-current="true"':""}><span>${p.ids.map(z=>EX[z].n).join(" + ")}</span><b>${p.steps.filter(z=>S(z).ok).length}/${p.steps.length}</b></button>`).join("")}</div><button class="go" id="et">Termina ${PLAN[st.draft.p].n}</button><button class="lnk" id="em">Cambia ordine, esercizi o drop set</button><button class="lnk" id="ed">Elimina questa seduta</button></div>`;
 d.showModal();$("ec").onclick=()=>d.close();d.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{d.close();move(+b.dataset.g)});$("et").onclick=()=>{d.close();finish()};$("em").onclick=()=>{d.close();edit(st.draft.p)};$("ed").onclick=()=>{d.close();ask("Eliminare la seduta?","Le serie segnate andranno perse.","Elimina",()=>{st.draft=null;save();stopT();go("home")})}}
function done(id,i){const d=st.draft,x=EX[id],P=pages(),gi=P.findIndex(p=>p.ids.includes(id)),g=P[gi],k=g.steps.findIndex(z=>z.id===id&&z.i===i),q=g.steps[k],nx=g.steps[k+1];S(q).ok=1;if(x.sec)S(q).r=String(x.sec);pick=null;
 const open=nx&&!S(nx).ok,half=open&&nx.i===i&&nx.id!==id,side=open&&x.sec&&x.lato&&i%2===0,drp=open&&!half&&isDrop(nx.id,nx.i);let nxt="";
 if(!half&&!side&&!drp){if(full(g)){let n=P.findIndex((p,j)=>j>gi&&!full(p));if(n<0)n=P.findIndex(p=>!full(p));if(n>=0){d.pg=n;nxt=EX[P[n].ids[0]].n}}else nxt=x.n;}
 save();if(half||side||drp||!nxt)stopT();else startT(x.rec,nxt);if(view==="lavoro"){lavoro();scrollTo(0,0)}
 if(half)toast("Subito: "+EX[nx.id].n);else if(side)toast("Cambia lato");else if(drp)toast("Subito: scala il peso e continua");else if(!nxt)toast("Tutte le serie fatte")}
function finish(){const d=st.draft,n=count(d);if(!n)return ask("Nessuna serie segnata","Spunta almeno una serie per salvare la seduta.","Ho capito",()=>{},"Chiudi");
 const go2=()=>{const ex={};for(const id in d.ex){const s=d.ex[id].s.map((q,i)=>q.ok?Object.assign({k:EX[id].body?null:num(q.k),r:EX[id].sec||num(q.r)},isDrop(id,i)?{d:1}:{}):null);if(s.some(q=>q))ex[id]={s:s.filter(q=>q),w:d.ex[id].w.filter(q=>num(q.r)!=null).map(q=>({k:num(q.k),r:num(q.r)}))}}
  const keep=JSON.stringify(st);st.log.push({p:d.p,at:d.at,end:Date.now(),ex});if(d.p!=="P")st.next=String(+d.p%3+1);st.draft=null;if(!save()){st=JSON.parse(keep);return}stopT();go("home");toast(d.p==="P"?"Posturale salvata":"Salvata. La prossima è la Scheda "+st.next)};
 n<total(d)?ask("Terminare "+PLAN[d.p].n+"?","Hai segnato "+n+" serie su "+total(d)+". Salvo solo quelle.","Termina",go2):go2()}
/* ---- info ---- */
function info(id){const x=EX[id],d=$("info"),p=(st.draft&&flat(st.draft.p).includes(id)?st.draft.p:Object.keys(PLAN).find(k=>flat(k).includes(id)));d.setAttribute("style",field(p));d.innerHTML=`<div class="ih"><h2>${x.n}</h2><button class="b" id="ic">Chiudi</button></div><div id="an2"></div><div class="in"><h3>Come si fa</h3><ul>${x.how.map(h=>`<li>${h}</li>`).join("")}${hasDrop(id,p)?"<li>Drop set: finita l'ultima serie togli circa il 25% del peso e riparti subito, fino a cedimento.</li>":""}</ul><h3>Errori tipici</h3><ul>${x.err.map(h=>`<li>${h}</li>`).join("")}</ul><p class="mut">Le lunghezze dei muscoli sono indicative. Se senti dolore, fermati.</p></div>`;
 clear();$("ic").onclick=()=>d.close();d.showModal();d.scrollTop=0;if(stopAnim)stopAnim();stopAnim=ANIM.mount($("an2"),x)}
$("info").addEventListener("close",()=>{if(stopAnim){stopAnim();stopAnim=null}$("info").innerHTML="";if(view==="lavoro"&&st.draft&&$("figs"))lavoro()});
/* ---- timer ---- */
let T=null,tick=null;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume()}catch(e){}}
function beep(){try{[0,.22,.44].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=t>.4?1175:880;g.gain.setValueAtTime(.001,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.4,ac.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.18);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.2)})}catch(e){}if(navigator.vibrate)navigator.vibrate([150,80,150])}
async function awake(on){try{if(on&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request("screen");lock.addEventListener("release",()=>lock=null)}else if(!on&&lock){await lock.release();lock=null}}catch(e){}}
function startT(sec,n,work){T={end:Date.now()+sec*1000,tot:sec*1000,n,work};clearInterval(tick);tick=setInterval(upd,200);awake(true);rest();bar()}
const mmss=r=>Math.floor(r/60)+":"+String(r%60).padStart(2,"0"),left=()=>Math.max(0,Math.ceil((T.end-Date.now())/1000));
function rest(){const e=$("rest");if(!e)return;if(!T){e.hidden=true;return}e.hidden=false;e.innerHTML=`<i id="lv"></i><p>${T.work?T.n:T.over?"Recupero finito":"Recupero"}</p><b id="rt"></b><p>${T.work?"Tieni la posizione":"Poi: "+T.n}</p><div>${T.work||T.over?"":`<button class="b" id="r30">+30 secondi</button>`}<button class="b" id="rs">${T.work?"Annulla":T.over?"Continua":"Salta"}</button></div>`;
 if($("r30"))$("r30").onclick=()=>{T.end+=30000;T.tot+=30000;paint()};$("rs").onclick=stopT;paint()}
function paint(){if(!T)return;const r=T.over?0:left();if($("rt")){$("rt").textContent=T.over?"Vai!":mmss(r);$("lv").style.transform=`scaleY(${T.over?1:Math.max(0,(T.end-Date.now())/T.tot).toFixed(3)})`}$("tt").textContent=T.over?"Vai!":mmss(r)}
function bar(){$("timer").hidden=!T||view==="lavoro";if(T){$("tn").textContent=T.work?T.n:"Recupero";paint()}}
function upd(){if(!T)return;if(left()>0)return paint();const w=T.work;clearInterval(tick);beep();if(w&&st.draft&&st.draft.ex[w.id]){T=null;return done(w.id,w.i)}T.over=1;rest();bar()}
function stopT(){T=null;clearInterval(tick);awake(false);rest();bar()}
$("tp").onclick=()=>{if(st.draft)go("lavoro")};$("ts").onclick=stopT;
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(T&&!T.over)upd();if(T)awake(true)}});
/* ---- storico ---- */
function chart(id){const p=st.log.filter(s=>s.ex[id]).map(s=>({at:s.at,v:Math.max(...s.ex[id].s.map(q=>(EX[id].body?q.r:q.k)||0))})),u=EX[id].sec?" s":EX[id].body?" rip":" kg";if(!p.length)return`<p class="mut">Il grafico parte dalla prima seduta con questo esercizio.</p>`;
 const q=p.slice(-12),lo=Math.min(...q.map(a=>a.v)),hi=Math.max(...q.map(a=>a.v)),y=v=>hi===lo?80:128-(v-lo)/(hi-lo)*84,x=i=>q.length===1?175:26+i*(298/(q.length-1)),e=q[q.length-1];
 return`<p class="rec"><b>${it(hi)}</b>${u}, il tuo massimo</p><svg class="chart" viewBox="0 0 350 160" role="img" aria-label="Da ${it(q[0].v)} a ${it(e.v)}${u}"><path d="M${x(0)} 140L${q.map((a,i)=>x(i).toFixed(1)+" "+y(a.v).toFixed(1)).join("L")}L${x(q.length-1)} 140Z" fill="var(--d)"/><polyline points="${q.map((a,i)=>x(i).toFixed(1)+","+y(a.v).toFixed(1)).join(" ")}" fill="none" stroke="#17171A" stroke-width="3.500" stroke-linejoin="round"/>${q.map((a,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(a.v).toFixed(1)}" r="6" fill="${i===q.length-1?"#E23A24":"#fff"}" stroke="#17171A" stroke-width="3"/>`).join("")}${q.map((a,i)=>i===0||i===q.length-1?`<text x="${x(i).toFixed(1)}" y="157" text-anchor="${q.length===1?"middle":i?"end":"start"}">${new Date(a.at).toLocaleDateString("it-IT",{day:"numeric",month:"short"})}</text>`:"").join("")}</svg>`}
function cal(){const w=week(),D=864e5;let h="";for(let r=4;r>=0;r--)for(let g=0;g<7;g++){const a=new Date(w);a.setDate(a.getDate()-r*7+g);const z=new Date(a);z.setDate(z.getDate()+1);const s=st.log.filter(l=>l.at>=a&&l.at<z).map(l=>l.p),fut=a>Date.now(),now=a.toDateString()===new Date().toDateString();h+=`<div class="${now?"now":""} ${fut?"fut":""}" aria-label="${a.toLocaleDateString("it-IT",{day:"numeric",month:"long"})}${s.length?": "+s.map(p=>PLAN[p].n).join(", "):""}">${s.length?s.slice(0,2).map(p=>`<i style="background:${FLD[p]}">${p}</i>`).join(""):a.getDate()}</div>`}return`<div class="cal"><b>L</b><b>M</b><b>M</b><b>G</b><b>V</b><b>S</b><b>D</b>${h}</div>`}
function storico(){const rest_=[...new Set(st.log.flatMap(s=>Object.keys(s.ex)))].filter(i=>EX[i]&&!["1","2","3","P"].some(p=>flat(p).includes(i)));const own=Object.keys(PLAN).find(p=>flat(p).includes(sel));sel=sel||flat("1")[0];const p=own||"1";
 app.innerHTML=`<div class="pg"><h1>Storico</h1>${cal()}</div><section class="prog" style="${field(p)}"><label for="se">Progressi</label><select id="se">${["1","2","3","P"].map(p=>`<optgroup label="${PLAN[p].n}">${flat(p).map(i=>`<option value="${i}" ${i===sel?"selected":""}>${EX[i].n}</option>`).join("")}</optgroup>`).join("")}${rest_.length?`<optgroup label="Altri">${rest_.map(i=>`<option value="${i}" ${i===sel?"selected":""}>${EX[i].n}</option>`).join("")}</optgroup>`:""}</select>${chart(sel)}</section><div class="pg"><h2>Sedute</h2>${st.log.length?`<div class="ses">${st.log.map((s,i)=>`<button data-s="${i}"><i style="background:${FLD[s.p]}">${s.p}</i><span><b>${PLAN[s.p].n}</b>${date(s.at)}</span><em>${Object.values(s.ex).reduce((a,e)=>a+e.s.length,0)} serie</em></button>`).reverse().join("")}</div>`:`<p class="mut">Termina la prima scheda e la ritrovi qui.</p>`}</div>`;
 $("se").onchange=e=>{sel=e.target.value;const y=scrollY;storico();scrollTo(0,y);$("se").focus()};app.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>detail(+b.dataset.s))}
function detail(i){const s=st.log[i],d=$("ask");d.innerHTML=`<div class="in"><h2>${PLAN[s.p].n}, ${date(s.at)}</h2>${Object.keys(s.ex).map(id=>`<h3>${esc((EX[id]||{n:id}).n)}</h3><p>${s.ex[id].s.map(q=>setTx(id,q)+(q.d?" (drop)":"")).join(", ")}</p>`).join("")}<div class="btns"><button class="b" id="dx">Elimina</button><button class="b ink" id="dc">Chiudi</button></div></div>`;d.showModal();$("dc").onclick=()=>d.close();$("dx").onclick=()=>{d.close();ask("Eliminare questa seduta?","Non si può annullare.","Elimina",()=>{st.log.splice(i,1);save();render()})}}
/* ---- modifica schede ---- */
let ep="1";
function edit(p){ep=p;go("modifica")}
/* ogni modifica aggiorna anche la seduta in corso, senza perdere le serie fatte */
function change(ex,drop){const c={ex,drop};if(JSON.stringify(ex)===JSON.stringify(PLAN[ep].ex)&&!drop)delete st.custom[ep];else st.custom[ep]=c;
 const d=st.draft;if(d&&d.p===ep){align();d.pg=0;pick=null}save();const y=scrollY;modifica();scrollTo(0,y)}
const copy=()=>plan(ep).map(e=>Array.isArray(e)?e.slice():e);
function modifica(){clear();const L=plan(ep),used=flat(ep),man=!!(custom(ep)&&custom(ep).drop),busy=st.draft&&st.draft.p===ep;
 const opts=id=>Object.keys(GRP).filter(g=>(g==="Posturale")===(ep==="P")).map(g=>`<optgroup label="${g}">${GRP[g].map(z=>`<option value="${z}" ${z===id?"selected":""} ${z!==id&&used.includes(z)?"disabled":""}>${EX[z].n}${z!==id&&used.includes(z)?" (già in scheda)":""}</option>`).join("")}</optgroup>`).join("");
 app.innerHTML=`<div class="pg"><h1>Modifica schede</h1><div class="tabs">${["1","2","3","P"].map(n=>`<button data-p="${n}" style="${field(n)}" aria-pressed="${ep===n}" aria-label="${PLAN[n].n}">${n}</button>`).join("")}</div>
 ${ep==="P"?"":`<p class="mut">Il drop set va da solo sull'ultimo esercizio di ogni muscolo e segue l'ordine. Con la casella lo sposti tu; se poi cambi ordine o esercizi torna automatico.</p>`}${busy?`<p class="mut">Seduta in corso: le serie già fatte restano salvate.</p>`:""}</div>
 <ol class="edl">${L.map((e,n)=>{const ids=[].concat(e);return`<li><div class="eh"><b>${n+1}${ids.length>1?" · superset":""}</b><button class="b" data-mv="-1" data-n="${n}" ${n?"":"disabled"} aria-label="Sposta su ${esc(EX[ids[0]].n)}">↑</button><button class="b" data-mv="1" data-n="${n}" ${n<L.length-1?"":"disabled"} aria-label="Sposta giù ${esc(EX[ids[0]].n)}">↓</button></div>
 ${ids.map((id,j)=>`<select data-n="${n}" data-j="${j}" aria-label="Esercizio ${n+1}">${opts(id)}</select>${ep!=="P"&&canDrop(id)?`<label class="dt"><input type="checkbox" data-d="${id}" ${hasDrop(id,ep)?"checked":""}> Drop set sull'ultima serie</label>`:""}`).join("")}</li>`}).join("")}</ol>
 <div class="pg">${man?`<button class="b" id="da">Rimetti il drop set automatico</button>`:""} ${custom(ep)?`<button class="lnk" id="or">Torna alla scheda originale</button>`:""}<button class="go" id="fine">Fatto</button></div>`;
 app.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{ep=b.dataset.p;modifica()});
 app.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{const n=+b.dataset.n,m=n+ +b.dataset.mv,ex=copy();[ex[n],ex[m]]=[ex[m],ex[n]];change(ex,null)});
 app.querySelectorAll("select[data-n]").forEach(s=>s.onchange=()=>{const n=+s.dataset.n,ex=copy();if(Array.isArray(ex[n]))ex[n][+s.dataset.j]=s.value;else ex[n]=s.value;change(ex,null)});
 app.querySelectorAll("[data-d]").forEach(c=>c.onchange=()=>{const id=c.dataset.d;let dr=drops(ep).filter(z=>z!==id&&!(c.checked&&grp(z)===grp(id)));if(c.checked)dr.push(id);change(copy(),dr)});
 if($("da"))$("da").onclick=()=>change(copy(),null);if($("or"))$("or").onclick=()=>ask("Tornare alla scheda originale?","Ordine, esercizi e drop set di "+PLAN[ep].n+" tornano come prima.","Ripristina",()=>change(PLAN[ep].ex,null));
 $("fine").onclick=()=>go(st.draft?"lavoro":"home")}
/* ---- opzioni e backup ---- */
function opzioni(){app.innerHTML=`<div class="pg"><h1>Opzioni</h1><section><h2>Prossima scheda</h2><p class="mut">Cambiala se hai saltato un giorno.</p><div class="three">${["1","2","3"].map(n=>`<button data-n="${n}" style="${field(n)}" aria-pressed="${st.next===n}" aria-label="Scheda ${n}">${n}</button>`).join("")}</div></section>
<section><h2>Schede</h2><p class="mut">Cambia ordine, esercizi e drop set.</p><div class="btns"><button class="b ink" id="mod">Modifica schede</button></div></section>
<section><h2>Backup</h2><p class="mut">I dati stanno solo su questo telefono. Se cancelli l'app li perdi: salva una copia ogni tanto. ${st.backup?"Ultima copia: "+date(st.backup)+".":"Non hai ancora una copia."}</p><div class="btns"><button class="b ink" id="exp">Esporta backup</button><button class="b" id="imp">Importa un file</button></div></section>
<section><h2>Senza internet</h2><p id="off" class="${offline?"yes":"mut"}">${offline?"Pronta offline":"Preparazione in corso: resta connesso qualche secondo."}</p></section>
<section><h2>Suono del timer</h2><p class="mut">Suona con l'app aperta e la suoneria attiva. Durante il recupero lo schermo resta acceso, se il telefono lo permette.</p></section><p class="mut">Versione ${VER}</p></div>`;
 app.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{st.next=b.dataset.n;save();render()});$("exp").onclick=exportB;$("mod").onclick=()=>edit(st.next);$("imp").onclick=()=>$("file").click()}
async function exportB(){const nm="palestra-backup-"+new Date().toISOString().slice(0,10)+".json",f=new File([JSON.stringify({app:KEY,type:"backup",data:st})],nm,{type:"application/json"});
 try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=nm;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}st.backup=Date.now();save();if(view==="opzioni")render()}catch(e){if(e.name!=="AbortError")toast("Backup non riuscito")}}
const okSets=a=>Array.isArray(a)&&a.every(s=>s&&typeof s.r==="number"&&(s.k==null||typeof s.k==="number"));
function valid(d){return d&&d.v===1&&["1","2","3"].includes(d.next)&&Array.isArray(d.log)&&d.log.every(s=>PLAN[s.p]&&typeof s.at==="number"&&s.ex&&Object.keys(s.ex).every(i=>EX[i]&&okSets(s.ex[i].s)))}
const validBase=b=>b&&typeof b==="object"&&Object.keys(b).every(i=>EX[i]&&typeof b[i].at==="number"&&(b[i].kg==null||typeof b[i].kg==="number")&&okSets(b[i].s));
$("file").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(x){return toast("File non leggibile")}
 if(j.app===KEY&&j.type==="start"&&validBase(j.base)){st.base=Object.assign({},st.base,j.base);if(!st.log.length&&["1","2","3"].includes(j.next))st.next=j.next;save();render();return toast("Carichi importati")}
 if(j.app===KEY&&j.type==="backup"&&valid(j.data)&&validBase(j.data.base||{}))return ask("Ripristinare il backup?","Sostituisce tutti i dati presenti su questo telefono ("+j.data.log.length+" sedute nel file).","Ripristina",()=>{st=Object.assign(blank(),j.data);clean(st);align();const D=st.draft;if(D&&!(PLAN[D.p]&&D.ex&&flat(D.p).every(i=>D.ex[i]&&Array.isArray(D.ex[i].s)&&Array.isArray(D.ex[i].w))))st.draft=null;save();render();toast("Backup ripristinato")});
 toast("Questo file non è di questa app")};
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));
/* ---- offline ---- */
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker"in navigator){let reload=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reload)location.reload()});
 navigator.serviceWorker.register("sw.js").then(r=>{const nw=w=>{if(w&&navigator.serviceWorker.controller){$("banner").innerHTML=`<span>Nuova versione pronta</span><button class="b" id="up">Aggiorna</button>`;$("up").onclick=()=>{reload=true;w.postMessage("vai")}}};
  if(r.waiting)nw(r.waiting);r.addEventListener("updatefound",()=>{const w=r.installing;w.addEventListener("statechange",()=>{if(w.state==="installed")nw(w)})});return navigator.serviceWorker.ready}).then(()=>{offline=true;if(view==="opzioni")render();if(!localStorage.getItem(KEY+"-off")){localStorage.setItem(KEY+"-off","1");toast("Pronta offline")}}).catch(()=>{})}
clean(st);align();if(st.draft&&count(st.draft))view="lavoro";render();
})();
