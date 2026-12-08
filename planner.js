/* Study OS — Dzisiaj, Plan (kalendarz, serie, korepetycje, lektura), licznik sesji.
   Dane: S.plan (bloki jednorazowe i wyjątki serii), S.series (powtarzalne), S.run (trwająca sesja),
   sesje z polem bk = klucz bloku planu. Wszystko ma id, więc da się to później synchronizować. */
const WD=['Pn','Wt','Śr','Cz','Pt','So','Nd'];
const MON=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const KL={study:'Nauka',tutor:'Korepetycje',read:'Lektura'};
const HH=46; // wysokość godziny w kalendarzu tygodniowym (px)
const dowOf=d=>(pd(d).getDay()+6)%7;
const PL=()=>S.plan=S.plan||[],SER=()=>S.series=S.series||[];
const hm=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60),t2m=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
const nowM=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
const pcs=v=>Math.min(100,Math.round(v*100))+'%';
const dlab=d=>{const x=pd(d);return DAYS[dowOf(d)]+', '+x.getDate()+' '+MON[x.getMonth()]};
const ttl=e=>{if(e.kind=='read'){const b=bookOf(e.top);return b?b.t:'Lektura'}return NAME[e.subj]};
const subN=e=>{if(e.kind=='read'){const b=bookOf(e.top);return b?b.a:''}return topN(e)};
let pw=0,pseg='w',pdy=today(),mdet=null,medit=null,mstop=null;

/* ---------- dane: wydarzenia z bloków i serii ---------- */
function evs(a,b){const out=[],ov=new Set();
 PL().forEach(p=>{if(p.sid&&p.od)ov.add(p.sid+'@'+p.od)});
 PL().forEach(p=>{if(p.d>=a&&p.d<=b)out.push({key:p.id,src:'blk',id:p.id,sid:p.sid||null,od:p.od||null,kind:p.kind||'study',subj:p.subj,top:p.top||'',n:p.n||'',d:p.d,t:p.t,m:p.m})});
 SER().forEach(s=>{if(s.on===false)return;
  for(let d=a;d<=b;d=addD(d,1)){
   if(!s.dows.includes(dowOf(d))||d<s.from||(s.to&&d>s.to)||(s.skip||[]).includes(d)||ov.has(s.id+'@'+d))continue;
   out.push({key:s.id+'@'+d,src:'ser',id:s.id,sid:s.id,od:d,kind:s.kind,subj:s.subj,top:s.top||'',n:s.n||'',d,t:s.t,m:s.m})}});
 return out.sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.t<y.t?-1:x.t>y.t?1:0)}
const evOf=(key,d)=>evs(d,d).find(e=>e.key==key);
const doneMin=key=>S.sessions.filter(s=>s.bk==key).reduce((a,s)=>a+s.m,0);
function normP(){S.series=S.series||[];S.plan=S.plan||[];S.books=S.books||[];S.run=S.run||null;
 if(!S.rdInit){S.rdInit=1;if(!S.series.some(s=>s.id=='rd'))S.series.push({id:'rd',kind:'read',subj:'lek',top:'',n:'',dows:[0,1,2,3,4,5,6],t:'20:00',m:30,from:today(),to:'',skip:[],on:true})}}

/* ---------- licznik sesji ---------- */
const clock=()=>{const s=Math.floor((Date.now()-S.run.t0)/1e3);return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)};
function startEv(key,d){if(S.run){toast('Najpierw zakończ trwającą sesję');return}const e=evOf(key,d);if(!e)return;
 S.run={key:e.key,subj:e.subj,top:e.top,kind:e.kind,t0:Date.now()};mdet=null;save();render()}
function quick(){if(S.run){toast('Najpierw zakończ trwającą sesję');return}const sj=$('#qs').value;
 S.run={key:null,subj:sj,top:(S.cur[sj]||{}).t||'',kind:sj=='lek'?'read':'study',t0:Date.now()};save();render()}
function askStop(){mstop={m:Math.max(1,Math.round((Date.now()-S.run.t0)/6e4))};render()}
function cancelRun(){if(!confirm('Odrzucić trwającą sesję bez zapisywania?'))return;S.run=null;mstop=null;save();render()}
function stopSave(){const m=pdur($('#sm_m').value);if(!m||m<=0){toast('Podaj czas, np. 45 min');return}
 const r=S.run,a0=new Date(r.t0),a1=new Date(+a0+m*6e4);
 const cl=S.sessions.find(s=>s.subj==r.subj&&new Date(s.s)<a1&&a0<new Date(+new Date(s.s)+s.m*6e4));
 if(cl&&!confirm('Ta sesja nakłada się na zapisaną sesję z '+cl.s.replace('T',' ')+' ('+(cl.src=='forest'?'Forest':'inna')+'). Zapisać mimo to?'))return;
 const o={id:'r'+Date.now(),src:'timer',n:'',s:iso(a0),m,subj:r.subj,k:r.kind=='read'?'read':'study',t:NAME[r.subj]};
 if(r.top)o.top=r.top;if(r.key)o.bk=r.key;
 S.sessions.push(o);if(r.top){const t=findT(r.top);if(t)touch(t);const bk=bookOf(r.top);if(bk&&bk.st==0)setBook(bk.id,1,true)}
 S.run=null;mstop=null;save();render();toast('Sesja zapisana w archiwum')}
/* odznaczenie bloku jako zrobionego bez licznika (nauka i lektura); drugie kliknięcie cofa */
const planDone=key=>S.sessions.some(s=>s.bk==key&&s.src=='plan');
function markDone(key,d,m){const e=evOf(key,d);if(!e||e.kind=='tutor')return;
 if(planDone(key)){S.sessions=S.sessions.filter(s=>!(s.bk==key&&s.src=='plan'));save();render();toast('Cofnięto zaznaczenie');return}
 if(doneMin(key)){toast('Ten blok ma już zapisany czas (licznik lub Forest). Usuń sesję w zakładce Sesje, by to zmienić.');return}
 const o={id:'p'+Date.now(),src:'plan',n:'',s:d+'T'+e.t,m:m>0?m:e.m,subj:e.subj,k:e.kind=='read'?'read':'study',t:NAME[e.subj],bk:key};
 if(e.top)o.top=e.top;S.sessions.push(o);
 if(e.top){const t=findT(e.top);if(t)touch(t);const bk=bookOf(e.top);if(bk&&bk.st==0)setBook(bk.id,1,true)}
 save();render();toast('Zaznaczono jako zrobione')}

/* ---------- dashboard „Dzisiaj" ---------- */
function nowLine(now){return`<div class="nowline"><span>${hm(now)}</span></div>`}
function evCard(e,now,nxt){const s=t2m(e.t),end=s+e.m,td=e.d==today(),run=S.run&&S.run.key==e.key,dn=doneMin(e.key),tn=subN(e);
 const live=td&&now>=s&&now<end,past=td&&end<=now&&!dn&&!run;
 const cls=[run?'going':dn?'done':live?'live':'',nxt==e.key?'next':'',past?'past':''].join(' ');
 const chip=run?'<span class="pill on">● W trakcie</span>':dn?`<span class="pill">✓ ${fmt(dn)}${e.kind=='study'?' / '+fmt(e.m):''}</span>`:live?'<span class="pill on">Teraz</span>':nxt==e.key?`<span class="pill">Za ${fmt(s-now)}</span>`:'';
 const act=[];
 if(e.kind!='tutor'){act.push(run?`<button class="pr" onclick="event.stopPropagation();askStop()">■ Zakończ</button>`:
   `<button class="${live&&!dn?'pr':''}" onclick="event.stopPropagation();startEv('${e.key}','${e.d}')">▶ ${e.kind=='read'?'Start':'Rozpocznij sesję'}</button>`);
  if(!run){if(planDone(e.key))act.push(`<button onclick="event.stopPropagation();markDone('${e.key}','${e.d}')">↺ Cofnij</button>`);else if(!dn)act.push(`<button onclick="event.stopPropagation();markDone('${e.key}','${e.d}')">✓ Zrobione</button>`)}}
 return`<div class="evrow"><div class="et"><b>${e.t}</b><span>${hm(end)}</span></div>
 <div class="ev k-${e.kind} ${cls}" style="--sc:${COL[e.subj]}" onclick="openDm('${e.key}','${e.d}')">
  <div class="row"><div><b class="evt">${ttl(e)}</b> <span class="bd">${KL[e.kind]}</span></div>${chip}</div>
  ${tn||e.n?`<div class="mu evs">${tn?esc(tn):''}${tn&&e.n?' · ':''}${e.n?esc(e.n):''}</div>`:''}
  ${act.length?`<div class="f evact">${act.join('')}</div>`:''}</div></div>`}
function dash(){const d=today(),ws=wsOf(d),st=wk(ws),g=goals(ws),tg=SUBJ.reduce((a,x)=>a+g[x[0]],0),p=tg?Math.round(st.total/tg*100):0;
 const list=evs(d,d),now=nowM(),nxt=(list.find(e=>t2m(e.t)>now&&!doneMin(e.key))||{}).key;
 let rail='',nl=false;
 list.forEach(e=>{if(!nl&&t2m(e.t)>now){rail+=nowLine(now);nl=true}rail+=evCard(e,now,nxt)});if(list.length&&!nl)rail+=nowLine(now);
 if(!list.length)rail=`<div class="card empty"><b>Nic nie zaplanowano na dziś</b><div class="mu">Dodaj blok nauki albo uruchom szybką sesję.</div><button class="pr" onclick="newEv('${d}')">+ Zaplanuj blok</button></div>`;
 const free=S.sessions.filter(s=>s.s.slice(0,10)==d&&!list.some(e=>e.key==s.bk)).sort((a,b)=>a.s<b.s?-1:1),ft=free.filter(s=>s.subj!='lek').reduce((a,s)=>a+s.m,0);
 const fr=free.length?`<details class="free"><summary>Zrobione dziś poza planem · ${free.length} ${ft?'· '+fmt(ft):''}</summary>${free.map(s=>`<div class="srow" style="--sc:${COL[s.subj]}"><span class="mu">${s.s.slice(11)}</span><span><b>${NAME[s.subj]}</b>${topN(s)?' <span class="mu">· '+esc(topN(s))+'</span>':''}</span><span>${fmt(s.m)}</span></div>`).join('')}</details>`:'';
 const ex=S.exams.filter(e=>e.date>=d).sort((a,b)=>a.date<b.date?-1:1),exT=ex.filter(e=>e.date==d),exN=ex.filter(e=>e.date>d).slice(0,3),tu=list.filter(e=>e.kind=='tutor');
 const dl=e=>{const n=Math.round((pd(e.date)-pd(d))/864e5);return n==1?'jutro':'za '+n+' dni'};
 const side=exT.length||exN.length||tu.length?`<aside>
  ${exT.length?`<div class="card alert dsk">${exT.map(e=>`<b>Dziś egzamin: ${NAME[e.subj]}</b>`).join('<br>')}</div>`:''}
  ${tu.length?`<div class="card"><h3>Korepetycje dziś</h3>${tu.map(e=>`<div class="row sd" style="--sc:${COL[e.subj]}" onclick="openDm('${e.key}','${e.d}')"><span><b>${NAME[e.subj]}</b>${e.n?' <span class="mu">· '+esc(e.n)+'</span>':''}</span><span>${e.t}–${hm(t2m(e.t)+e.m)}</span></div>`).join('')}</div>`:''}
  ${exN.length?`<div class="card"><h3>Najbliższe egzaminy</h3>${exN.map(e=>`<div class="row sd" style="--sc:${COL[e.subj]}"><span><b>${NAME[e.subj]}</b></span><span class="mu">${dl(e)} · ${e.date.slice(5).split('-').reverse().join('.')}</span></div>`).join('')}</div>`:''}</aside>`:'';
 return`<div class="dh1"><div style="flex:1;min-width:220px"><h1>${dlab(d)}</h1>
  <div class="mu wkp" onclick="tab='plan';pseg='w';render()">Ten tydzień: ${fmt(st.total)} z ${fmt(tg)} · ${p}%</div><div class="bar thin"><i style="width:${Math.min(100,p)}%"></i></div></div>
  <div class="f quick"><select id="qs">${[...SUBJ.map(x=>[x[0],x[1]]),['lek','Lektury']].map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button class="pr" onclick="quick()">▶ Szybka sesja</button></div></div>
  ${exT.length?`<div class="card alert mob slim"><b>Dziś egzamin: ${exT.map(e=>NAME[e.subj]).join(', ')}</b></div>`:''}<div class="dgrid ${side?'two':''}"><section>${rail}${fr}</section>${side}</div>`}

/* ---------- Plan: tydzień ---------- */
function lanes(list){list.sort((a,b)=>a.s-b.s||b.e-a.e);const out=[];let grp=[],gEnd=-1;
 const flush=()=>{const cols=[];grp.forEach(x=>{let c=cols.findIndex(end=>end<=x.s);if(c<0){c=cols.length;cols.push(0)}cols[c]=x.e;x.c=c});grp.forEach(x=>x.n=cols.length);out.push(...grp);grp=[]};
 list.forEach(x=>{if(grp.length&&x.s>=gEnd){flush();gEnd=-1}grp.push(x);gEnd=Math.max(gEnd,x.e)});flush();return out}
function calGrid(ws){const days=[...Array(7)].map((_,i)=>addD(ws,i)),all=evs(ws,addD(ws,6));
 let a=7,b=22;all.forEach(e=>{a=Math.min(a,Math.floor(t2m(e.t)/60));b=Math.max(b,Math.min(24,Math.ceil((t2m(e.t)+e.m)/60)))});
 const hrs=[...Array(b-a)].map((_,i)=>`<span style="top:${i*HH}px">${pad(a+i)}:00</span>`).join(''),td=today(),now=nowM();
 const colH=days.map((d,i)=>{const items=lanes(all.filter(e=>e.d==d).map(ev=>({ev,s:t2m(ev.t),e:Math.min(t2m(ev.t)+ev.m,1440)})));
  const tot=all.filter(e=>e.d==d&&e.kind!='read').reduce((x,e)=>x+e.m,0),xs=S.exams.filter(x=>x.date==d);
  const head=`<div class="dh ${d==td?'today':''}"><small>${WD[i]}</small><b>${pd(d).getDate()}</b>${xs.map(x=>`<span class="xchip">Egzamin: ${NAME[x.subj]}</span>`).join('')}<small>${tot?fmt(tot):''}</small></div>`;
  const evh=items.map(({ev,s,e,c,n})=>{const dn=doneMin(ev.key);return`<div class="gev k-${ev.kind}" draggable="true" ondragstart="dragEv(event,'${ev.key}','${ev.d}')" onclick="event.stopPropagation();openDm('${ev.key}','${ev.d}')" style="--sc:${COL[ev.subj]};top:${(s-a*60)/60*HH}px;height:${Math.max((e-s)/60*HH-2,20)}px;left:calc(${c/n*100}% + 1px);width:calc(${100/n}% - 3px);${ev.kind=='tutor'?'':'padding-right:22px;'}${dn?'opacity:.7;':''}"><b>${ev.t}</b> ${ttl(ev)}${subN(ev)?'<br><span>'+esc(subN(ev))+'</span>':''}${ev.kind=='tutor'?'':`<span onclick="event.stopPropagation();markDone('${ev.key}','${ev.d}')" title="${dn?(planDone(ev.key)?'Cofnij zaznaczenie':'Czas już zapisany'):'Zaznacz jako zrobione'}" style="pointer-events:auto;position:absolute;right:3px;top:3px;width:17px;height:17px;border-radius:50%;border:1.5px solid var(--sc);${dn?'background:var(--sc);color:#fff;':''}font-size:11px;line-height:14px;text-align:center;cursor:pointer">${dn?'✓':''}</span>`}</div>`}).join('');
  const nl=d==td&&now>=a*60&&now<=b*60?`<div class="gnow" style="top:${(now-a*60)/60*HH}px"></div>`:'';
  return{head,body:`<div class="dcol" ondragover="event.preventDefault()" ondrop="dropEv(event,'${d}',${a})" onmousedown="selStart(event,'${d}',${a})" style="height:${(b-a)*HH}px">${evh}${nl}</div>`}});
 return`<div class="cal" style="--hh:${HH}px"><div class="dh"></div>${colH.map(c=>c.head).join('')}<div class="tcol" style="height:${(b-a)*HH}px">${hrs}</div>${colH.map(c=>c.body).join('')}</div>`}
function agendaDay(d){const list=evs(d,d),now=nowM(),td=d==today();let rail='',nl=false;
 list.forEach(e=>{if(td&&!nl&&t2m(e.t)>now){rail+=nowLine(now);nl=true}rail+=evCard(e,td?now:-1,null)});
 const xs=S.exams.filter(x=>x.date==d).map(x=>`<div class="card alert"><b>Egzamin: ${NAME[x.subj]}</b></div>`).join('');
 return xs+(rail||'<div class="card empty"><div class="mu">Brak wydarzeń tego dnia</div></div>')+`<button onclick="newEv('${d}')">+ Dodaj na ten dzień</button>`}
function sumTbl(ws){const st=wk(ws),g=goals(ws),all=evs(ws,addD(ws,6)),P={},tu={};let rd=0,rdA=0,stT=0,tuT=0;
 all.forEach(e=>{if(e.kind=='study'){P[e.subj]=(P[e.subj]||0)+e.m;stT+=e.m}else if(e.kind=='tutor'){tu[e.subj]=(tu[e.subj]||0)+e.m;tuT+=e.m}else rd+=e.m});
 let tg=0,ta=0;
 const rows=SUBJ.map(x=>{const id=x[0],G=g[id]||0,Pl=P[id]||0,A=st.by[id]||0;if(!G&&!Pl&&!A)return'';tg+=G;ta+=A;const df=Pl-G,p=G?A/G:0;
  return`<tr><td><i class="dot" style="background:${COL[id]}"></i>${x[1]}</td><td>${G?fmt(G):'—'}</td><td>${fmt(Pl)}</td><td>${fmt(A)}</td><td class="${G&&df<0?'neg':''}">${G?(df>=0?'+':'−')+fmt(Math.abs(df)):'—'}</td>
  <td class="pc2"><div class="bar thin"><i style="width:${pcs(p)}"></i></div><span class="mu">${G?Math.round(p*100)+'%':''}</span></td></tr>`}).join('');
 const tuRows=Object.entries(tu).map(([k,v])=>`${NAME[k]} ${fmt(v)}`).join(' · ');
 return`<div class="card"><h3>Cele i podsumowanie tygodnia</h3><div style="overflow-x:auto"><table class="sum"><tr><th></th><th>Cel</th><th>Plan</th><th>Zrobione</th><th>Plan − cel</th><th>Realizacja</th></tr>${rows||'<tr><td class="mu" colspan="6">Brak celów i bloków w tym tygodniu</td></tr>'}
 <tr class="tot"><td>Nauka razem</td><td>${fmt(tg)}</td><td>${fmt(stT)}</td><td>${fmt(ta)}</td><td>${tg?(stT-tg>=0?'+':'−')+fmt(Math.abs(stT-tg)):'—'}</td><td></td></tr></table></div>
 <div class="mu" style="margin-top:10px">Osobno, poza celami: korepetycje <b>${fmt(tuT)}</b>${tuRows?' ('+tuRows+')':''} · lektura zaplanowana <b>${fmt(rd)}</b>, wykonana <b>${fmt(st.read)}</b></div>
 <div class="row" style="margin-top:8px"><span><b>Łącznie zaplanowano na tydzień: ${fmt(stT+tuT+rd)}</b></span><button onclick="pseg='g';render()">Zmień cele →</button></div></div>`}
function planWeek(ws){const days=[...Array(7)].map((_,i)=>addD(ws,i));if(!days.includes(pdy))pdy=days[0];
 const chips=days.map((d,i)=>{const n=evs(d,d).length;return`<button class="${d==pdy?'on':''}" onclick="pdy='${d}';render()"><small>${WD[i]}</small><b>${pd(d).getDate()}</b><i class="${n?'has':''}"></i></button>`}).join('');
 return`<div class="wdesk">${calGrid(ws)}<div class="mu" style="margin:6px 2px 14px">Przeciągnij po pustej kolumnie, by zaznaczyć godziny (np. 10–12 = 2 h); samo kliknięcie dodaje blok na 1 h. Przeciągnij istniejący blok, by go przenieść (seria: tylko to wystąpienie).</div></div>
 <div class="wmob"><div class="dchips">${chips}</div><div class="rail">${agendaDay(pdy)}</div></div>${sumTbl(ws)}`}
let dragK=null;
function dragEv(ev,key,d){dragK={key,d,off:ev.offsetY};ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',key)}
function dropEv(ev,d,a){ev.preventDefault();if(!dragK)return;const y=ev.clientY-ev.currentTarget.getBoundingClientRect().top-dragK.off;
 let m=Math.round((a*60+y/HH*60)/15)*15;m=Math.max(0,Math.min(m,1425));moveEv(dragK.key,dragK.d,d,hm(m));dragK=null}
function moveEv(key,od,nd,nt){const e=evOf(key,od);if(!e)return;
 if(e.src=='blk'){const b=PL().find(x=>x.id==e.id);b.d=nd;b.t=nt}
 else PL().push({id:'b'+Date.now(),sid:e.sid,od:e.od,kind:e.kind,subj:e.subj,top:e.top,n:e.n,d:nd,t:nt,m:e.m});
 save();render();toast(e.src=='ser'?'Przeniesiono tylko to wystąpienie':'Przeniesiono')}
/* zaznaczanie godzin: przeciągnij po pustej kolumnie (np. 10:00–12:00 = 2 h); samo kliknięcie = blok 1 h */
let sel=null;
const mAt=(s,y)=>Math.round((s.a*60+y/HH*60)/15)*15;
function selStart(ev,d,a){if(ev.button!==0||ev.target!==ev.currentTarget)return;const col=ev.currentTarget,r=col.getBoundingClientRect(),y=ev.clientY-r.top;
 sel={d,a,col,top:r.top,h:col.clientHeight,y0:y,y1:y,moved:false,el:null};ev.preventDefault()}
document.addEventListener('mousemove',e=>{if(!sel)return;sel.y1=Math.max(0,Math.min(e.clientY-sel.top,sel.h));
 if(!sel.moved&&Math.abs(sel.y1-sel.y0)<6)return;sel.moved=true;
 if(!sel.el){sel.el=document.createElement('div');sel.el.className='gsel';sel.col.appendChild(sel.el)}
 const s=mAt(sel,Math.min(sel.y0,sel.y1)),en=Math.max(mAt(sel,Math.max(sel.y0,sel.y1)),s+15);
 sel.el.style.top=((s-sel.a*60)/60*HH)+'px';sel.el.style.height=((en-s)/60*HH)+'px';sel.el.textContent=hm(s)+'–'+hm(en)+' · '+fmt(en-s)});
document.addEventListener('mouseup',()=>{if(!sel)return;const s=sel;sel=null;if(s.el)s.el.remove();
 if(!s.moved){newEv(s.d,hm(Math.min(Math.round((s.a*60+s.y0/HH*60)/30)*30,1380)));return}
 const st=Math.min(mAt(s,Math.min(s.y0,s.y1)),1425),en=Math.max(mAt(s,Math.max(s.y0,s.y1)),st+15);
 newEv(s.d,hm(st));medit.m=en-st;render()});

/* ---------- Plan: stały plan ---------- */
function serRow(s){const tn=subN(s);
 return`<div class="card srow2 ${s.on===false?'off':''}" style="--sc:${COL[s.subj]}"><div><b>${s.dows.length==7?'Codziennie':s.dows.map(i=>WD[i]).join(', ')}</b> · ${s.t}–${hm(t2m(s.t)+s.m)} <span class="bd">${KL[s.kind]}</span>
 <div>${ttl(s)}${tn?' · '+esc(tn):''} <span class="mu">${s.n?esc(s.n)+' · ':''}od ${s.from}${s.to?' do '+s.to:''}${s.on===false?' · wstrzymana':''}</span></div></div>
 <div class="f"><button onclick="serToggle('${s.id}')">${s.on===false?'Wznów':'Wstrzymaj'}</button><button onclick="serEdit('${s.id}')">Edytuj</button>${s.kind=='read'?'':`<button onclick="serDel('${s.id}')">Usuń</button>`}</div></div>`}
function planSeries(){const L=[...SER()].sort((a,b)=>(a.kind=='read'?-1:0)-(b.kind=='read'?-1:0)||a.dows[0]-b.dows[0]||(a.t<b.t?-1:1));
 return`<div class="f" style="margin-bottom:12px"><button class="pr" onclick="serNew('study')">+ Stały blok nauki</button><button onclick="serNew('tutor')">+ Stałe korepetycje</button><button onclick="serNew('read')">+ Stała lektura</button></div>
 ${L.map(serRow).join('')||'<div class="card mu">Brak stałych bloków.</div>'}
 <div class="mu">Edycja serii zmienia wszystkie wystąpienia. Pojedyncze wystąpienie zmienisz lub usuniesz w kalendarzu — seria pozostanie nietknięta.</div>`}
function serNew(kind){medit={sm:1,id:null,kind,subj:'bio',top:'',n:'',t:kind=='read'?'20:00':'16:00',m:kind=='read'?30:60,dows:[dowOf(today())],from:today(),to:''};render()}
function serEdit(id){const s=SER().find(x=>x.id==id);medit={sm:1,id,kind:s.kind,subj:s.subj,top:s.top||'',n:s.n||'',t:s.t,m:s.m,dows:[...s.dows],from:s.from,to:s.to||''};render()}
function serToggle(id){const s=SER().find(x=>x.id==id);s.on=s.on===false;save();render()}
function serDel(id){if(!confirm('Usunąć całą serię (wszystkie wystąpienia i zmienione terminy)?'))return;S.series=SER().filter(x=>x.id!=id);S.plan=PL().filter(b=>b.sid!=id);save();render()}
function rdReset(){S.series.push({id:'rd',kind:'read',subj:'lek',top:'',n:'',dows:[0,1,2,3,4,5,6],t:'20:00',m:30,from:today(),to:'',skip:[],on:true});save();render()}

/* ---------- Plan: widok główny ---------- */
function planV(){ensure();const ws=addD(wsOf(today()),pw*7);
 const seg=[['w','Tydzień'],['s','Stały plan'],['g','Cele i egzaminy']].map(([k,n])=>`<button class="${pseg==k?'on':''}" onclick="pseg='${k}';render()">${n}</button>`).join('');
 const nav=pseg=='w'?`<div class="f wn"><button onclick="pw--;pdy=addD(pdy,-7);render()">←</button><button onclick="pw=0;pdy=today();render()">Dziś</button><button onclick="pw++;pdy=addD(pdy,7);render()">→</button><b>${pd(ws).getDate()} ${MON[pd(ws).getMonth()].slice(0,3)} – ${pd(addD(ws,6)).getDate()} ${MON[pd(addD(ws,6)).getMonth()].slice(0,3)}</b></div><button class="pr" onclick="newEv('${pw==0?today():ws}')">+ Dodaj</button>`:'';
 const body=pseg=='w'?planWeek(ws):pseg=='s'?planSeries():goalsV()+'<h3 class="sh">Egzaminy</h3>'+exams();
 return`<div class="row planhead"><div class="seg2">${seg}</div>${nav}</div>${body}`}

/* ---------- modale ---------- */
const sheet=h=>`<div class="ov" onclick="if(event.target==this)closeM()"><div class="sheet">${h}<button class="x" onclick="closeM()" aria-label="Zamknij">✕</button></div></div>`;
function closeM(){mdet=medit=mstop=null;render()}
function openDm(key,d){mdet={key,d};render()}
function newEv(d,t,kind){medit={sm:0,key:null,src:null,sid:null,od:null,kind:kind||'study',subj:'bio',top:'',n:'',d:d||today(),t:t||'16:00',m:60,rep:0,rto:''};mdet=null;render()}
function editEv(){const e=evOf(mdet.key,mdet.d);if(!e)return;mdet=null;medit={sm:0,key:e.key,src:e.src,sid:e.sid,od:e.od,id:e.id,kind:e.kind,subj:e.subj,top:e.top,n:e.n,d:e.d,t:e.t,m:e.m};render()}
function dmHtml(){const e=evOf(mdet.key,mdet.d);if(!e){mdet=null;return''}
 const t=findT(e.top),bk=e.kind=='read'?bookOf(e.top):null,ss=S.sessions.filter(s=>s.bk==e.key),run=S.run&&S.run.key==e.key,dn=ss.reduce((a,s)=>a+s.m,0);
 return sheet(`<div class="mh" style="--sc:${COL[e.subj]}"><span class="bd">${KL[e.kind]}</span><h2>${ttl(e)}</h2><div class="mu">${dlab(e.d)} · ${e.t}–${hm(t2m(e.t)+e.m)} · ${fmt(e.m)}</div></div>
 ${t?`<div class="kv"><span>Temat</span><b>${esc(t.n)}</b><span class="mu">${MS[t.st]}</span></div>`:''}${bk?`<div class="kv"><span>Lektura</span><b>${esc(bookLabel(bk))}</b><span class="mu">${LST[bk.st].toLowerCase()}</span></div>`:''}${e.n?`<div class="kv"><span>Notatka</span><b>${esc(e.n)}</b></div>`:''}
 ${e.sid?'<div class="mu">Wydarzenie z serii powtarzalnej</div>':''}${dn?`<div class="kv"><span>Zrobione</span><b>${fmt(dn)}</b><span class="mu">${ss.length} ${ss.length==1?'sesja':'sesje'}</span></div>`:''}
 <div class="f" style="margin-top:16px">${e.kind=='tutor'?'':run?'<button class="pr" onclick="mdet=null;askStop()">■ Zakończ sesję</button>':`<button class="pr" onclick="startEv('${e.key}','${e.d}')">▶ Rozpocznij sesję</button>`}
 ${e.kind=='tutor'?'':planDone(e.key)?`<button onclick="markDone('${e.key}','${e.d}');mdet=null;render()">↺ Cofnij zaznaczenie</button>`:dn?'':`<span class="f" style="align-items:center"><label style="font-size:12px;color:var(--mu);flex-direction:row;gap:6px;align-items:center">Czas <input id="dm_m" type="text" size="6" value="${fmt(e.m)}"></label><button onclick="markDone('${e.key}','${e.d}',pdur($('#dm_m').value));mdet=null;render()">✓ Zrobione</button></span>`}${bk?`<button onclick="setBook('${bk.id}',${bk.st==2?1:2})">${bk.st==2?'↺ Nie przeczytana':'✓ Przeczytana'}</button>`:''}<button onclick="editEv()">Edytuj</button>
 ${e.kind=='read'?'':`<button onclick="mdet=null;openS('${e.subj}')">Otwórz przedmiot</button>`}</div>`)}
function bookOpts(sel){const all=allBooks(),o=b=>`<option value="${b.id}" ${b.id==sel?'selected':''}>${esc(bookLabel(b))}</option>`;
 const cz=all.filter(b=>b.st==1),td=all.filter(b=>b.st==0),dn=all.filter(b=>b.st==2&&b.id==sel);
 return'<option value="">— bez wybranej lektury —</option>'+(cz.length?`<optgroup label="Czytam">${cz.map(o).join('')}</optgroup>`:'')+`<optgroup label="Do przeczytania">${td.map(o).join('')}</optgroup>`+dn.map(o).join('')}
function efHtml(){const f=medit,rd=f.kind=='read',isRd=f.sm&&f.id=='rd',ser=!f.sm&&(f.src=='ser'||f.sid),canRep=!f.sm&&(!f.key||(f.src=='blk'&&!f.sid));
 const so=SUBJ.map(x=>`<option value="${x[0]}" ${x[0]==f.subj?'selected':''}>${x[1]}</option>`).join('');
 const to='<option value="">— bez tematu —</option>'+(S.syl[f.subj]||[]).map(d=>`<optgroup label="${esc(d.n)}">${d.t.map(t=>`<option value="${t.id}" ${t.id==f.top?'selected':''}>${esc(t.n)}</option>`).join('')}</optgroup>`).join('');
 const kind=isRd?'':`<div class="seg2" style="margin-bottom:12px">${[['study','Nauka'],['tutor','Korepetycje'],['read','Lektura']].map(([k,n])=>`<button class="${f.kind==k?'on':''}" onclick="medit.kind='${k}';medit.top='';render()">${n}</button>`).join('')}</div>`;
 const what=rd?(isRd?'':`<div class="f" style="margin-bottom:10px"><label style="flex:1;min-width:220px">Lektura (opcjonalnie — lista jest w Przedmioty → Język polski)<select onchange="medit.top=this.value">${bookOpts(f.top)}</select></label></div>`)
  :`<div class="f" style="margin-bottom:10px"><label>Przedmiot<select onchange="medit.subj=this.value;medit.top='';render()">${so}</select></label><label style="flex:1;min-width:160px">Temat (opcjonalnie)<select onchange="medit.top=this.value">${to}</select></label></div>`;
 const when=f.sm?`<div class="chips" style="margin-bottom:10px">${WD.map((n,i)=>`<button class="${f.dows.includes(i)?'on':''}" onclick="efDow(${i})">${n}</button>`).join('')}</div>
  <div class="f"><label>Start<input type="time" value="${f.t}" onchange="medit.t=this.value"></label><label>Czas<input type="text" size="7" value="${fmt(f.m)}" onchange="medit.m=pdur(this.value)||medit.m"></label>
  <label>Od<input type="date" value="${f.from}" onchange="medit.from=this.value"></label><label>Do (opcj.)<input type="date" value="${f.to||''}" onchange="medit.to=this.value"></label></div>`
  :`<div class="f"><label>Dzień<input type="date" value="${f.d}" onchange="medit.d=this.value"></label><label>Start<input type="time" value="${f.t}" onchange="medit.t=this.value"></label><label>Czas<input type="text" size="7" value="${fmt(f.m)}" onchange="medit.m=pdur(this.value)||medit.m"></label></div>`;
 const rep=canRep?`<label class="chk"><input type="checkbox" ${f.rep?'checked':''} onchange="medit.rep=this.checked;render()"> Powtarzaj co tydzień${f.rep?` (${DAYS[dowOf(f.d)]})`:''}</label>${f.rep?`<div class="f" style="margin-top:6px"><label>Do (opcjonalnie)<input type="date" value="${f.rto||''}" onchange="medit.rto=this.value"></label></div>${f.key?'<div class="mu" style="margin-top:4px">Ten blok stanie się serią, zaczynając od tego dnia.</div>':''}`:''}`:'';
 const btn=f.sm?`<button class="pr" onclick="efSave('all')">Zapisz serię</button>${f.id&&f.id!='rd'?'<button onclick="efDel()">Usuń serię</button>':''}`
  :ser?`<button class="pr" onclick="efSave('one')">Tylko to wystąpienie</button><button onclick="efSave('all')">Cała seria</button>`:`<button class="pr" onclick="efSave('one')">Zapisz</button>`;
 const del=!f.sm&&f.key?(ser?`<div class="mu" style="margin-top:14px">Usuń:</div><div class="f"><button onclick="efDel('one')">tylko to</button><button onclick="efDel('next')">to i następne</button><button onclick="efDel('all')">całą serię</button></div>`:`<div class="f" style="margin-top:14px"><button onclick="efDel('one')">Usuń blok</button></div>`):'';
 return sheet(`<h2>${f.sm?(f.id?'Edytuj serię':'Nowy stały blok'):f.key?'Edytuj blok':'Nowy blok'}</h2>${kind}${what}${when}<div class="f" style="margin-top:10px"><label style="flex:1">Notatka<input type="text" value="${esc(f.n)}" onchange="medit.n=this.value"></label></div>
 <div style="margin-top:10px">${rep}</div><div class="f" style="margin-top:16px">${btn}<button onclick="closeM()">Anuluj</button></div>${del}`)}
const efDow=i=>{const a=medit.dows;medit.dows=a.includes(i)?a.filter(x=>x!=i):[...a,i].sort();render()};
function efFields(){const f=medit,r=f.kind=='read';return{kind:f.kind,subj:r?'lek':f.subj,top:f.top||'',n:f.n||'',t:f.t,m:f.m}}
function efSave(scope){const f=medit;
 if(!f.t||!f.m||f.m<=0||(f.sm?!f.from||!f.dows.length:!f.d)){toast(f.sm&&!f.dows.length?'Wybierz dni tygodnia':'Uzupełnij dzień, godzinę i czas');return}
 const o=efFields();
 if(f.sm){if(f.id)Object.assign(SER().find(x=>x.id==f.id),o,{dows:f.dows,from:f.from,to:f.to||''});else SER().push({id:'sr'+Date.now(),...o,dows:f.dows,from:f.from,to:f.to||'',skip:[],on:true})}
 else if(!f.key){if(f.rep)SER().push({id:'sr'+Date.now(),...o,dows:[dowOf(f.d)],from:f.d,to:f.rto||'',skip:[],on:true});else PL().push({id:'b'+Date.now(),...o,d:f.d})}
 else if(f.src=='blk'&&!f.sid&&f.rep){const id='sr'+Date.now();S.plan=PL().filter(b=>b.id!=f.id);SER().push({id,...o,dows:[dowOf(f.d)],from:f.d,to:f.rto||'',skip:[],on:true});S.sessions.forEach(s=>{if(s.bk==f.id)s.bk=id+'@'+f.d})}
 else if(scope=='all'&&f.sid){const s=SER().find(x=>x.id==f.sid);if(s){Object.assign(s,o);if(f.od&&dowOf(f.d)!=dowOf(f.od))s.dows=[...new Set(s.dows.map(x=>x==dowOf(f.od)?dowOf(f.d):x))]}}
 else if(f.src=='blk')Object.assign(PL().find(b=>b.id==f.id),o,{d:f.d});
 else PL().push({id:'b'+Date.now(),sid:f.sid,od:f.od,...o,d:f.d});
 medit=null;save();render();toast('Zapisano')}
function efDel(scope){const f=medit;if(!confirm('Na pewno usunąć?'))return;
 const ser=SER().find(x=>x.id==(f.sm?f.id:f.sid)),rmOv=(sid,from)=>S.plan=PL().filter(b=>!(b.sid==sid&&(from==null||b.od>=from)));
 if(f.sm){S.series=SER().filter(x=>x.id!=f.id);rmOv(f.id)}
 else if(!f.sid)S.plan=PL().filter(b=>b.id!=f.id);
 else if(scope=='one'){if(f.src=='blk')S.plan=PL().filter(b=>b.id!=f.id);if(ser)ser.skip=[...(ser.skip||[]),f.od]}
 else if(scope=='next'){if(ser){if(f.od<=ser.from){S.series=SER().filter(x=>x!=ser);rmOv(ser.id)}else{ser.to=addD(f.od,-1);rmOv(ser.id,f.od)}}}
 else{S.series=SER().filter(x=>x.id!=f.sid);rmOv(f.sid)}
 medit=null;save();render();toast('Usunięto')}
function smHtml(){const r=S.run,tn=subN(r);
 return sheet(`<h2>Zakończ sesję</h2><div class="mh" style="--sc:${COL[r.subj]}"><b>${ttl(r)}</b><div class="mu">${tn?esc(tn)+' · ':''}od ${hm(new Date(r.t0).getHours()*60+new Date(r.t0).getMinutes())}, minęło ${fmt(mstop.m)}</div></div>
 <div class="f" style="margin-top:12px"><label>Zapisany czas (popraw, jeśli licznik działał za długo)<input type="text" id="sm_m" size="10" value="${fmt(mstop.m)}"></label></div>
 <div class="f" style="margin-top:16px"><button class="pr" onclick="stopSave()">Zapisz sesję</button><button onclick="mstop=null;render()">Wróć do sesji</button><button onclick="cancelRun()">Odrzuć</button></div>`)}
const modals=()=>mstop&&S.run?smHtml():medit?efHtml():mdet?dmHtml():'';
function runBar(){if(!S.run)return'';const r=S.run,tn=subN(r);
 return`<div class="run" style="--sc:${COL[r.subj]}"><span class="pulse"></span><div style="flex:1;min-width:0"><b>${ttl(r)}</b><span class="mu">${tn?' · '+esc(tn):''}</span></div><b id="runt">${clock()}</b><button class="pr" onclick="askStop()">■ Zakończ</button></div>`}

setInterval(()=>{if(S.run){const e=document.getElementById('runt');if(e)e.textContent=clock()}},1000);
setInterval(()=>{const a=document.activeElement;if(tab=='dash'&&!medit&&!mdet&&!mstop&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()},60000);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&(mdet||medit||mstop))closeM()});

/* ---------- start ---------- */
function startApp(){normP();ensure();freeze();save();render()}
/* awaryjnie: gdyby sync.js się nie załadował, aplikacja startuje lokalnie jak dotychczas */
window.addEventListener('load',()=>{if(!window.Sync){window.Sync={mode:'local',badge:()=>'',menu:()=>''};S=legacyRaw()||seed();S.syl=S.syl||seedSyl();S.cur=S.cur||{};startApp()}});
