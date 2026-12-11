/* Study OS — synchronizacja z Supabase.
   Warstwa nad istniejącym stanem S: aplikacja działa jak dotąd, a każda zmiana jest rozbijana na rekordy
   (id + JSON + znacznik czasu), wysyłana do Supabase i odbierana z innych urządzeń (Realtime).
   Stare dane z localStorage (klucz studyos.v1) NIE są nigdy usuwane ani zmieniane. */
(function(){
'use strict';
const CFG=window.STUDYOS_CONFIG||{};
const KINDS=['sessions','plan_blocks','series','exams','goal_sets','temp_goals','weekly_goals','quiz_results','sections','topics','settings','books','notes'];
const T=k=>'study_'+k;
const CK='studyos.v2.',LAST='studyos.v2.last',LINK=u=>'studyos.v2.linked.'+u;
const SK=['sets','active','weeks','temp','sessions','tagMap','theme','exams','syl','cur','bak','tests','plan','series','books','notes'];
const mk=()=>{const o={};KINDS.forEach(k=>o[k]={});return o};
const fixKinds=o=>Object.assign(mk(),o||{}); // pamięć podręczna ze starszej wersji nie zna nowych rodzajów danych — uzupełniamy je pustymi
const st={uid:null,email:null,sb:null,snap:mk(),loc:mk(),cursor:null,pv:false,busy:false,again:false,s:'pending',msg:'',fails:0,entering:false,recovery:false,q:[]};
const nat=(a,b)=>{a=String(a);b=String(b);return a.length-b.length||(a<b?-1:a>b?1:0)};
const byP=(a,b)=>((a._p??1e9)-(b._p??1e9))||nat(a.id,b.id);

/* ---------- pomocnicze: kanoniczny JSON i skrót ---------- */
const cj=v=>v===undefined?'null':v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(cj).join(',')+']':'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+cj(v[k])).join(',')+'}';
const hs=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};

/* ---------- S <-> rekordy ---------- */
function normalizeS(){S.syl=S.syl||seedSyl();S.cur=S.cur||{};S.series=S.series||[];S.plan=S.plan||[];S.temp=S.temp||[];S.weeks=S.weeks||{};
 S.tagMap=S.tagMap||{};S.exams=S.exams||[];S.tests=S.tests||[];S.sessions=S.sessions||[];S.sets=S.sets||[];S.books=S.books||[];S.notes=S.notes||[];S.trash=S.trash||[];normP()}
function prep(){ // uzupełnia brakujące id i pozycje (nic widocznego nie zmienia)
 const need=(arr,pre)=>{const seen={};(arr||[]).forEach(r=>{if(!r.id){const b=pre+hs(cj(r));seen[b]=(seen[b]||0)+1;r.id=b+'-'+seen[b]}})};
 need(S.exams,'x');need(S.temp,'g');need(S.tests,'q');
 const uq=(list,set)=>list.forEach(r=>{if(set.has(r.id))r.id=r.id+'-'+hs(cj(r)).slice(0,6);set.add(r.id)});
 ['sessions','plan','series','sets','exams','temp','tests','books','notes'].forEach(k=>uq(S[k]||[],new Set()));
 const pos=l=>{let m=-1;l.forEach(x=>{if(x._p!=null&&x._p>m)m=x._p});l.forEach(x=>{if(x._p==null)x._p=++m})};
 const ss=new Set(),ts=new Set();
 Object.values(S.syl||{}).forEach(secs=>{pos(secs);uq(secs,ss);secs.forEach(s=>{s.t=s.t||[];pos(s.t);uq(s.t,ts)})})}
function flat(){prep();const R={};KINDS.forEach(k=>R[k]={});
 const add=(k,id,o)=>{R[k][id]={o,h:hs(cj(o))}};
 (S.sessions||[]).forEach(x=>add('sessions',x.id,x));(S.plan||[]).forEach(x=>add('plan_blocks',x.id,x));(S.series||[]).forEach(x=>add('series',x.id,x));(S.books||[]).forEach(x=>add('books',x.id,x));(S.notes||[]).forEach(x=>add('notes',x.id,x));
 (S.exams||[]).forEach(x=>add('exams',x.id,x));(S.sets||[]).forEach(x=>add('goal_sets',x.id,x));(S.temp||[]).forEach(x=>add('temp_goals',x.id,x));(S.tests||[]).forEach(x=>add('quiz_results',x.id,x));
 Object.entries(S.weeks||{}).forEach(([w,g])=>add('weekly_goals',w,{g}));
 Object.entries(S.syl||{}).forEach(([sj,secs])=>secs.forEach(s=>{const{t,...rest}=s;add('sections',s.id,{...rest,_subj:sj});(t||[]).forEach(x=>add('topics',x.id,{...x,_sec:s.id,_subj:sj}))}));
 add('settings','theme',{v:S.theme});add('settings','active',{v:S.active});
 Object.entries(S.cur||{}).forEach(([k,v])=>add('settings','cur:'+k,{v}));Object.entries(S.tagMap||{}).forEach(([k,v])=>add('settings','tag:'+k,{v}));
 Object.entries(S.bak||{}).forEach(([k,v])=>add('settings','bak:'+k,{v}));
 Object.keys(S).filter(k=>!SK.includes(k)).forEach(k=>add('settings','x:'+k,{v:S[k]}));
 return R}
function unflat(R){const vals=k=>Object.values(R[k]).map(x=>x.o),srt=(a,f)=>a.sort(f);
 S.sessions=srt(vals('sessions'),(a,b)=>(a.s||'')<(b.s||'')?-1:(a.s||'')>(b.s||'')?1:nat(a.id,b.id));
 S.plan=srt(vals('plan_blocks'),(a,b)=>(a.d||'')<(b.d||'')?-1:(a.d||'')>(b.d||'')?1:nat(a.id,b.id));
 S.series=srt(vals('series'),(a,b)=>nat(a.id,b.id));S.books=srt(vals('books'),(a,b)=>nat(a.id,b.id));S.notes=srt(vals('notes'),(a,b)=>nat(a.id,b.id));
 S.exams=srt(vals('exams'),(a,b)=>(a.date||'')<(b.date||'')?-1:(a.date||'')>(b.date||'')?1:nat(a.id,b.id));
 S.sets=srt(vals('goal_sets'),(a,b)=>nat(a.id,b.id));S.temp=srt(vals('temp_goals'),(a,b)=>(a.from||'')<(b.from||'')?-1:(a.from||'')>(b.from||'')?1:nat(a.id,b.id));
 S.tests=srt(vals('quiz_results'),(a,b)=>(a.d||'')<(b.d||'')?-1:(a.d||'')>(b.d||'')?1:nat(a.id,b.id));
 S.weeks={};Object.entries(R.weekly_goals).forEach(([w,x])=>S.weeks[w]=x.o.g);
 const syl={},by={};
 vals('sections').forEach(s=>{const{_subj,...o}=s;const n={...o,t:[]};(syl[_subj]=syl[_subj]||[]).push(n);by[n.id]=n});
 vals('topics').forEach(x=>{const{_sec,_subj,...o}=x;let s=by[_sec];if(!s){s=by[_sec]={id:_sec,n:'Odzyskane tematy',_p:9999,t:[]};(syl[_subj]=syl[_subj]||[]).push(s)}s.t.push(o)});
 Object.values(syl).forEach(a=>{a.sort(byP);a.forEach(s=>s.t.sort(byP))});
 Object.keys(seedSyl()).forEach(k=>{if(!syl[k])syl[k]=[]});S.syl=syl;
 const se=R.settings;S.cur={};S.tagMap={};S.bak={};
 Object.entries(se).forEach(([id,x])=>{const v=x.o.v;
  if(id=='theme'){if(v!==undefined)S.theme=v}else if(id=='active'){if(v!==undefined)S.active=v}
  else if(id.startsWith('cur:'))S.cur[id.slice(4)]=v;else if(id.startsWith('tag:'))S.tagMap[id.slice(4)]=v;else if(id.startsWith('bak:'))S.bak[id.slice(4)]=v;else if(id.startsWith('x:'))S[id.slice(2)]=v});
 if(!S.sets.length){const d=seed();S.sets=d.sets;S.active=d.active}
 if(!S.sets.some(x=>x.id==S.active))S.active=S.sets[0].id}
function dedupeForest(R){const g={};Object.keys(R.sessions).forEach(id=>{const h=R.sessions[id].o.h;if(h)(g[h]=g[h]||[]).push(id)});
 Object.values(g).forEach(ids=>{if(ids.length>1){ids.sort(nat);ids.slice(1).forEach(id=>delete R.sessions[id])}})}
const skeleton=()=>({sets:[],active:null,weeks:{},temp:[],sessions:[],tagMap:{},theme:'dark',exams:[],plan:[],tests:[],syl:{},cur:{},series:[],books:[],notes:[]});

/* ---------- znaczniki czasu, różnice, kolejka ---------- */
function stamp(R){const now=Date.now();st.snap=fixKinds(st.snap);st.loc=fixKinds(st.loc);
 for(const k of KINDS){const L=st.loc[k],Sn=st.snap[k];
  for(const id in R[k]){const h=R[k][id].h,l=L[id],s=Sn[id];
   if(l&&!l.d&&l.h===h)continue;
   if(!l&&s&&!s.d&&s.h===h){L[id]={h,ua:s.ua};continue}
   L[id]={h,ua:Math.max(now,(s?s.ua:0)+1,(l?l.ua:0)+1)}}
  for(const id in L){if(!R[k][id]&&!L[id].d){if(Sn[id]&&!Sn[id].d)L[id]={d:1,ua:Math.max(now,Sn[id].ua+1,L[id].ua+1)};else delete L[id]}}}}
function dirty(){const out=[];st.snap=fixKinds(st.snap);st.loc=fixKinds(st.loc);for(const k of KINDS)for(const id in st.loc[k]){const l=st.loc[k][id],s=st.snap[k][id];
 if(l.d){if(s&&!s.d)out.push([k,id,l])}else if(!s||s.d||s.h!==l.h)out.push([k,id,l])}return out}
const cacheSave=()=>{if(!st.uid)return true;try{localStorage.setItem(CK+st.uid,JSON.stringify({S,snap:st.snap,loc:st.loc,cursor:st.cursor,pv:st.pv}));return true}
 catch(e){setSt('err','Brak miejsca w pamięci przeglądarki — zrób eksport');return false}};
let cst=0;const cacheSoon=()=>{clearTimeout(cst);cst=setTimeout(cacheSave,400)};

/* ---------- status ---------- */
const pend=()=>{const n=st.uid?dirty().length:0;return n?` (${n} do wysłania)`:''};
const LBL={ok:'● Zsynchronizowano',sync:'● Synchronizowanie…',off:'● Brak połączenia',err:'● Błąd synchronizacji',local:'● Tryb lokalny',pending:''};
function setSt(s,msg){st.s=s;st.msg=msg||'';const e=document.getElementById('syncst');if(e){e.textContent=LBL[s]+(s=='off'?pend():'');e.title=st.msg;e.className='sy sy-'+s}}
function fail(e){let m=String((e&&e.message)||e||'');if(/study_|schema cache|does not exist|PGRST205/i.test(m))m='Brakuje tabeli w Supabase — uruchom ponownie plik supabase/schema.sql (SQL Editor → Run)';const net=!navigator.onLine||/fetch|network|load failed|timeout|offline/i.test(m);
 setSt(net?'off':'err',net?'Zmiany czekają w pamięci urządzenia i wyślą się po odzyskaniu połączenia':m);st.fails++;clearTimeout(st.rt);
 st.rt=setTimeout(syncNow,Math.min(120,5*2**Math.min(st.fails,5))*1000);if(!net&&st.fails===1)toast('Błąd synchronizacji: '+m.slice(0,90))}

/* ---------- komunikacja z Supabase ---------- */
async function pullTable(k,since){const out=[];
 for(let a=0;;a+=1000){let q=st.sb.from(T(k)).select('id,data,deleted,updated_at,synced_at').eq('user_id',st.uid).order('synced_at',{ascending:true}).order('id',{ascending:true}).range(a,a+999);
  if(since)q=q.gt('synced_at',since);const{data,error}=await q;if(error)throw error;out.push(...data);if(data.length<1000)break}return out}
async function pullAll(full){const since=full?null:st.cursor,rows={};let max=null;
 for(const k of KINDS){rows[k]=await pullTable(k,since);rows[k].forEach(r=>{if(!max||r.synced_at>max)max=r.synced_at})}
 if(max){const c=new Date(Date.parse(max)-12e4).toISOString();if(!st.cursor||c>st.cursor)st.cursor=c}return rows}
function fromRows(rows){const R={},snap=mk();KINDS.forEach(k=>{R[k]={};rows[k].forEach(r=>{const ua=Date.parse(r.updated_at);
 if(r.deleted)snap[k][r.id]={d:1,ua};else{const h=hs(cj(r.data));R[k][r.id]={o:r.data,h};snap[k][r.id]={h,ua}}})});return{R,snap}}
async function push(){const R=flat();stamp(R);cacheSave();const d=dirty();if(!d.length)return;
 for(const k of KINDS){const rows=d.filter(x=>x[0]==k);
  for(let i=0;i<rows.length;i+=200){const part=rows.slice(i,i+200);
   const body=part.map(([k,id,l])=>({user_id:st.uid,id,data:l.d?{}:R[k][id].o,deleted:!!l.d,updated_at:new Date(l.ua).toISOString()}));
   const{error}=await st.sb.from(T(k)).upsert(body,{onConflict:'user_id,id'});if(error)throw error;
   part.forEach(([k,id,l])=>{st.snap[k][id]=l.d?{d:1,ua:l.ua}:{h:l.h,ua:l.ua}});cacheSave()}}}
/* przyjmuje rekordy z chmury; starszy nigdy nie nadpisze nowszego (last-write-wins per rekord) */
function applyRows(items){if(!items.length)return false;st.snap=fixKinds(st.snap);st.loc=fixKinds(st.loc);const R=flat();stamp(R);let ch=false;
 for(const{k,row}of items){const id=row.id,ua=Date.parse(row.updated_at),del=!!row.deleted,s=st.snap[k][id],l=st.loc[k][id];
  if(s&&s.ua===ua&&!!s.d===del)continue;if(s&&ua<s.ua)continue;
  const dirt=l&&(l.d?!(s&&s.d):(!s||s.d||s.h!==l.h));if(dirt&&l.ua>=ua)continue;
  if(del){if(R[k][id]){delete R[k][id];ch=true}st.loc[k][id]={d:1,ua};st.snap[k][id]={d:1,ua}}
  else{const o=row.data,h=hs(cj(o));if(!R[k][id]||R[k][id].h!==h)ch=true;R[k][id]={o,h};st.loc[k][id]={h,ua};st.snap[k][id]={h,ua}}}
 if(ch){dedupeForest(R);unflat(R)}return ch}
let needR=false;const typing=()=>{const a=document.activeElement;return a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)};
function softRender(){if(!st.started)return;if(typing()){needR=true;return}render()}
async function pullDelta(){const rows=await pullAll(false),items=[];KINDS.forEach(k=>rows[k].forEach(row=>items.push({k,row})));if(applyRows(items))softRender();cacheSoon()}
async function verify(){const rows=await pullAll(true),{R:Rr}=fromRows(rows),R=flat();let bad=0,n=0;
 for(const k of KINDS){const a=Object.keys(R[k]),b=Object.keys(Rr[k]);n+=a.length;bad+=Math.abs(a.length-b.length);for(const id of a)if(Rr[k][id]&&Rr[k][id].h!==R[k][id].h)bad++}return{n,bad}}
async function syncNow(){if(!st.uid||!st.sb)return;if(st.busy){st.again=true;return}
 if(!navigator.onLine){setSt('off','Zmiany czekają w pamięci urządzenia i wyślą się po odzyskaniu połączenia');return}
 st.busy=true;setSt('sync');
 try{await push();await pullDelta();
  if(st.pv&&!dirty().length){const v=await verify();if(v.bad===0){st.pv=false;localStorage.setItem(LINK(st.uid),JSON.stringify({at:new Date().toISOString(),n:v.n}));cacheSave();toast(`Migracja zakończona i sprawdzona (${v.n} rekordów)`)}else toast('Weryfikacja migracji: rozbieżności '+v.bad+' — ponowię')}
  st.fails=0;setSt('ok');cacheSoon()}
 catch(e){fail(e)}finally{st.busy=false;if(st.again){st.again=false;setTimeout(syncNow,50)}}}
function sub(){unsub();const ch=st.sb.channel('so-'+st.uid);
 KINDS.forEach(k=>ch.on('postgres_changes',{event:'*',schema:'public',table:T(k),filter:'user_id=eq.'+st.uid},p=>{if(p.new&&p.new.id){st.q.push({k,row:p.new});clearTimeout(st.qt);st.qt=setTimeout(flushQ,150)}}));
 ch.subscribe(s=>{if(s==='SUBSCRIBED')syncNow();else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')console.warn('Realtime:',s)});st.ch=ch}
function flushQ(){const items=st.q.splice(0);if(!st.uid||!items.length)return;if(applyRows(items))softRender();cacheSoon();setSt(st.s=='sync'?'sync':'ok')}
function unsub(){try{if(st.ch)st.sb.removeChannel(st.ch)}catch(e){}st.ch=null}

/* ---------- łączenie danych lokalnych z chmurą ---------- */
const pick=(k,id,l,r)=>k=='topics'?((l.o.d||'')>(r.o.d||'')?l:r):(k=='settings'&&id.startsWith('x:')&&l.o.v&&!r.o.v)?l:r;
function mergeR(Rl,Rr){const F={};KINDS.forEach(k=>F[k]={});
 const ver=(R,key)=>R.settings[key]&&R.settings[key].o.v?2:1;
 const drop=(side,k,o)=>{if(k!='sections'&&k!='topics')return false;const f={fiz:'x:fizV2',bio:'x:bioV2'}[o._subj];if(!f)return false;const a=ver(Rl,f),b=ver(Rr,f);return side=='l'?b>a:a>b};
 for(const k of KINDS){const ids=new Set([...Object.keys(Rl[k]),...Object.keys(Rr[k])]);
  for(const id of ids){let l=Rl[k][id],r=Rr[k][id];if(l&&drop('l',k,l.o))l=null;if(r&&drop('r',k,r.o))r=null;
   const x=l&&r?pick(k,id,l,r):(l||r);if(x)F[k][id]=x}}
 dedupeForest(F);return F}
const sumR=R=>({sessions:Object.keys(R.sessions).length,topics:Object.keys(R.topics).length,plan:Object.keys(R.plan_blocks).length+Object.keys(R.series).length,exams:Object.keys(R.exams).length});
function fillFrom(Rr){S=skeleton();unflat(Rr);normalizeS()}
async function firstLoad(){setSt('sync','Pobieranie danych…');ov('<div class="abox card">Pobieranie danych z chmury…</div>');
 const rows=await pullAll(true),{R:Rr,snap}=fromRows(rows),hasRemote=KINDS.some(k=>Object.keys(Rr[k]).length>0);
 const leg=localStorage.getItem(LINK(st.uid))?null:legacyRaw();let how='none';
 if(leg){S=leg;normalizeS();const Rl=flat();
  how=await Sync.ask({n:sumR(Rl),remote:hasRemote?sumR(Rr):null});
  if(how=='merge'){const F=mergeR(Rl,Rr);unflat(F);normalizeS()}else if(how=='cloud'){fillFrom(Rr)}else if(how=='skip'){S=seed();normalizeS()}}
 else if(hasRemote)fillFrom(Rr);else{S=seed();normalizeS()}
 st.snap=snap;st.loc=mk();st.pv=(how=='migrate'||how=='merge');
 if(!st.pv)localStorage.setItem(LINK(st.uid),JSON.stringify({at:new Date().toISOString(),mode:how}));
 const R=flat();stamp(R);cacheSave()}

/* ---------- interfejs: logowanie i pytania ---------- */
function ov(h){let d=document.getElementById('authov');if(!d){d=document.createElement('div');d.id='authov';d.className='aov';document.body.appendChild(d)}d.innerHTML=h;d.style.display='flex'}
const ovOff=()=>{const d=document.getElementById('authov');if(d)d.style.display='none'};
function showAuth(mode,msg){Sync.mode='pending';const m=mode,esc2=s=>String(s||'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const title={login:'Zaloguj się',signup:'Załóż konto',reset:'Odzyskiwanie hasła',newpass:'Ustaw nowe hasło'}[m],btn={login:'Zaloguj',signup:'Utwórz konto',reset:'Wyślij link',newpass:'Zapisz hasło'}[m];
 ov(`<div class="abox card"><h2>Study OS</h2><div class="mu" style="margin-bottom:14px">${title}</div>
 <form onsubmit="Sync.auth('${m}');return false" class="aform">
 ${m=='newpass'?'':'<label>E-mail<input id="ae" type="email" autocomplete="email" required></label>'}
 ${m=='reset'?'':`<label>${m=='newpass'?'Nowe hasło (min. 8 znaków)':'Hasło'}<input id="ap" type="password" autocomplete="${m=='login'?'current-password':'new-password'}" required></label>`}
 <button class="pr" type="submit">${btn}</button></form><div id="am" class="mu" style="min-height:22px;margin-top:10px">${esc2(msg)}</div>
 <div class="alinks">${m=='login'?'<a onclick="Sync.show(\'signup\')">Załóż konto</a><a onclick="Sync.show(\'reset\')">Nie pamiętam hasła</a>':m=='newpass'?'':'<a onclick="Sync.show(\'login\')">← Wróć do logowania</a>'}</div></div>`)}
const trErr=e=>{const m=String(e&&e.message||e);return/Invalid login/i.test(m)?'Nieprawidłowy e-mail lub hasło':/not confirmed/i.test(m)?'Potwierdź adres e-mail (link w wiadomości)':/already registered/i.test(m)?'Konto z tym adresem już istnieje':/at least|weak|password/i.test(m)?'Hasło jest za słabe (min. 8 znaków)':/rate limit|too many/i.test(m)?'Za dużo prób — poczekaj chwilę':m};
function cnt(n){return`${n.sessions} sesji, ${n.topics} tematów, ${n.plan} pozycji planu, ${n.exams} egzaminów`}
function askUI(i){return new Promise(res=>{Sync._res=res;const b=(k,t,pr)=>`<button class="${pr?'pr':''}" onclick="Sync._pick('${k}')">${t}</button>`;
 ov(`<div class="abox card"><h2>Dane z tego urządzenia</h2><div style="margin:8px 0">Znaleziono dotychczasowe dane: <b>${cnt(i.n)}</b>.</div>
 ${i.remote?`<div style="margin:8px 0">Konto w chmurze ma już dane: <b>${cnt(i.remote)}</b>. Żadne dane nie zostaną nadpisane ani usunięte — połączenie dodaje brakujące rekordy, a przy tym samym rekordzie wybiera nowszy.</div>
 <div class="f">${b('merge','Połącz (zalecane)',1)}${b('cloud','Użyj tylko danych z chmury')}</div>`
 :`<div style="margin:8px 0">Konto w chmurze jest puste. Dane zostaną przeniesione do chmury, a potem sprawdzone rekord po rekordzie.</div>
 <div class="f">${b('migrate','Przenieś dane do chmury',1)}${b('skip','Zacznij od nowa')}</div>`}
 <div class="mu" style="margin-top:12px">Dane na tym urządzeniu pozostają nietknięte w każdym wariancie. <a onclick="Sync.backup()">Pobierz kopię zapasową (JSON)</a></div></div>`)})}

/* ---------- logowanie / sesja ---------- */
async function enter(user,offline){if(st.uid===user.id||st.entering)return;st.entering=true;
 try{st.uid=user.id;st.email=user.email;
  const raw=localStorage.getItem(CK+st.uid);let c=null;try{c=raw&&JSON.parse(raw)}catch(e){}
  if(c&&c.S){S=c.S;st.snap=fixKinds(c.snap);st.loc=fixKinds(c.loc);st.cursor=c.cursor||null;st.pv=!!c.pv;normalizeS()}
  else{if(offline)throw new Error('Przy pierwszym logowaniu na tym urządzeniu potrzebne jest połączenie z internetem');await firstLoad()}
  localStorage.setItem(LAST,JSON.stringify({uid:st.uid,email:st.email}));
  ovOff();Sync.mode='sync';st.started=true;startApp();if(st.sb&&!offline)sub();syncNow()}
 catch(e){const m=String(e&&e.message||e);st.uid=null;st.started=false;Sync.mode='pending';
  ov(`<div class="abox card"><h2>Nie udało się wczytać danych</h2><div class="mu" style="margin:8px 0 14px">${m.replace(/[<>&]/g,'')}</div><div class="f"><button class="pr" onclick="location.reload()">Spróbuj ponownie</button></div></div>`)}
 finally{st.entering=false}}
function leave(){unsub();st.uid=null;st.started=false;st.snap=mk();st.loc=mk();st.cursor=null;Sync.mode='pending';const a=document.getElementById('app');if(a)a.innerHTML='';showAuth('login')}

const Sync=window.Sync={mode:'pending',
 badge(){return`<span id="syncst" class="sy sy-${st.s}" title="${(st.msg||'').replace(/"/g,'')}">${LBL[st.s]+(st.s=='off'?pend():'')}</span>`},
 menu(){return st.uid?`<button onclick="Sync.logout()">Wyloguj (${String(st.email||'').replace(/[<>&"]/g,'')})</button>`:''},
 changed(){if(!st.uid)return;const R=flat();stamp(R);cacheSave();clearTimeout(st.dt);st.dt=setTimeout(syncNow,300);if(st.s!=='off')setSt('sync')},
 show:showAuth,ask:askUI,_pick(k){ovOff();const r=Sync._res;Sync._res=null;r&&r(k)},
 backup(){const l=legacyRaw();if(!l)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(l)],{type:'application/json'}));a.download='study-os-kopia-lokalna-'+today()+'.json';a.click()},
 async auth(mode){const e=(document.getElementById('ae')||{}).value,p=(document.getElementById('ap')||{}).value,m=t=>{const x=document.getElementById('am');if(x)x.textContent=t};
  if(!st.sb)return m('Biblioteka Supabase nie załadowała się — sprawdź połączenie i odśwież stronę');
  try{
   if(mode=='login'){m('Logowanie…');const{error}=await st.sb.auth.signInWithPassword({email:e.trim(),password:p});if(error)return m(trErr(error))}
   else if(mode=='signup'){if(!p||p.length<8)return m('Hasło: minimum 8 znaków');m('Tworzenie konta…');
    const{data,error}=await st.sb.auth.signUp({email:e.trim(),password:p,options:{emailRedirectTo:location.origin+location.pathname}});if(error)return m(trErr(error));
    if(!data.session)m('Konto utworzone. Kliknij link potwierdzający w e-mailu, a potem się zaloguj.')}
   else if(mode=='reset'){const{error}=await st.sb.auth.resetPasswordForEmail(e.trim(),{redirectTo:location.origin+location.pathname});m(error?trErr(error):'Jeśli konto istnieje, wysłaliśmy link do zmiany hasła.')}
   else if(mode=='newpass'){if(!p||p.length<8)return m('Hasło: minimum 8 znaków');const{error}=await st.sb.auth.updateUser({password:p});if(error)return m(trErr(error));
    st.recovery=false;history.replaceState(null,'',location.pathname);const{data}=await st.sb.auth.getSession();if(data.session)enter(data.session.user)}
  }catch(x){m(navigator.onLine?trErr(x):'Brak połączenia z internetem')}},
 async logout(){if(st.uid){try{await push()}catch(e){}
   if(dirty().length&&!confirm('Część zmian nie została jeszcze wysłana do chmury. Zostaną w pamięci tego urządzenia i wyślą się po ponownym zalogowaniu. Wylogować?'))return}
  localStorage.removeItem(LAST);try{await st.sb.auth.signOut()}catch(e){}leave()},
 async init(){
  if(!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY||/TWOJ|YOUR|xxxx/i.test(CFG.SUPABASE_URL+CFG.SUPABASE_KEY)){ // Supabase nieskonfigurowany: działa jak dotychczas
   Sync.mode='local';S=legacyRaw()||seed();normalizeS();setSt('local','Supabase nieskonfigurowany — dane tylko w tej przeglądarce');startApp();return}
  const last=(()=>{try{return JSON.parse(localStorage.getItem(LAST)||'null')}catch(e){return null}})();
  if(window.supabase){st.sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
   st.sb.auth.onAuthStateChange((ev,session)=>{setTimeout(()=>{
    if(ev=='PASSWORD_RECOVERY'){st.recovery=true;showAuth('newpass');return}
    if(ev=='SIGNED_OUT'){if(st.uid)leave();return}
    if((ev=='SIGNED_IN'||ev=='INITIAL_SESSION')&&session&&!st.recovery){if(!st.uid)enter(session.user);else syncNow()}},0)})}
  let sess=null,neterr=false;
  if(st.sb){try{const r=await st.sb.auth.getSession();sess=r.data&&r.data.session;if(r.error&&/fetch|network/i.test(r.error.message))neterr=true}catch(e){neterr=true}}
  if(st.recovery)return;
  if(sess){enter(sess.user)}
  else if(last&&(!navigator.onLine||neterr||!st.sb)&&localStorage.getItem(CK+last.uid)){enter({id:last.uid,email:last.email},true)}
  else showAuth('login')}
};
window.addEventListener('online',()=>{if(!st.sb&&window.Sync.mode==='sync')location.reload();else syncNow()});
window.addEventListener('offline',()=>{if(st.uid)setSt('off','Zmiany czekają w pamięci urządzenia i wyślą się po odzyskaniu połączenia')});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow()});
window.addEventListener('pagehide',()=>{if(st.uid)cacheSave()});
document.addEventListener('focusout',()=>{if(needR)setTimeout(()=>{if(!typing()){needR=false;render()}},50)});
Sync._t={st,flat,unflat,dirty,syncNow,verify,mergeR,applyRows,push,cj,hs};
Sync.init();
})();
