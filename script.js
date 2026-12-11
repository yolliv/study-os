/* Study OS — script.js (wersja 5: + edytor kolorów w menu ⋯) */
const KEY='studyos.v1',$=s=>document.querySelector(s);
const SUBJ=[['bio','Biologia',300,'biologia'],['mat','Matematyka',200,'matematyka'],['pol','Język polski',240,'polski'],['ang','Język angielski',210,'angielski'],['che','Chemia',120,'chemia'],['fiz','Fizyka',90,'fizyka'],['his','Hiszpański',0,'hiszpański']];
const NAME=Object.fromEntries(SUBJ.map(x=>[x[0],x[1]]));NAME.lek='Lektury';
const PAL=['#4a6bb8','#a8405a','#8a8d99','#dcdde4','#2f4a8a','#7d2a40','#5b5f6e','#b9bccb'];
const COL=Object.fromEntries([...SUBJ.map(x=>x[0]),'lek'].map(k=>[k,`var(--c-${k})`]));
const KIND={study:'Nauka',tutor:'Korepetycje',sheet:'Arkusz',read:'Czytanie'};
const DAYS=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const wsOf=s=>{const d=pd(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return ymd(d)};
const today=()=>ymd(new Date());
const fmt=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?`${h} h ${r} min`:`${h} h`):`${r} min`};
function pdur(s){s=String(s).trim().replace(',','.');let m;
 if(m=s.match(/^(\d+):(\d{1,2})$/))return+m[1]*60+ +m[2];
 if(m=s.match(/^(\d+)\s*h\s*(\d+)?\s*(min)?$/i))return+m[1]*60+(+m[2]||0);
 if(m=s.match(/^(\d+)\s*min$/i))return+m[1];
 const n=parseFloat(s);return isNaN(n)?null:Math.round(n*60)}
function seed(){const g={};SUBJ.forEach(x=>g[x[0]]=x[2]);
 return{sets:[{id:'s1',name:'Standardowy',g}],active:'s1',weeks:{},temp:[],sessions:[],tagMap:{},theme:'dark',trash:[],
 exams:[['fiz','2026-12-07'],['his','2027-01-29'],['pol','2027-02-15'],['bio','2027-02-17'],['mat','2027-03-18'],['ang','2027-03-29']].map(e=>({subj:e[0],date:e[1],prio:'normalny'}))}}
const legacyRaw=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
let S=seed(); // właściwy stan ładuje start aplikacji (sync.js): z chmury po zalogowaniu albo z localStorage w trybie lokalnym
const save=()=>{const y=window.Sync;if(!y||y.mode==='pending')return;if(y.mode==='sync'){y.changed();return}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Nie można zapisać w przeglądarce — zrób eksport')}};
const SYL={bio:`Chemia życia:Woda i sole mineralne|Węglowodany|Lipidy|Białka i enzymy|Kwasy nukleinowe
Komórka:Budowa komórki prokariotycznej i eukariotycznej|Błony biologiczne i transport|Organella komórkowe|Cykl komórkowy, mitoza i mejoza
Metabolizm:Fotosynteza|Oddychanie komórkowe i fermentacja|Replikacja, transkrypcja i translacja
Genetyka:Dziedziczenie cech (prawa Mendla)|Sprzężenie i dziedziczenie płci|Mutacje|Biotechnologia i inżynieria genetyczna
Ewolucja:Mechanizmy ewolucji|Powstawanie gatunków|Filogeneza i pochodzenie człowieka
Ekologia:Populacje|Ekosystemy i obieg materii|Ochrona przyrody
Fizjologia człowieka:Układ krążenia i oddechowy|Układ pokarmowy i wydalniczy|Układ nerwowy i hormonalny|Odporność|Rozmnażanie i rozwój
Botanika:Tkanki i budowa roślin|Fizjologia roślin|Rozmnażanie roślin
Zoologia i mikrobiologia:Bezkręgowce|Kręgowce|Wirusy i bakterie`,mat:`Liczby i wyrażenia:Liczby rzeczywiste i procenty|Potęgi i pierwiastki|Wyrażenia algebraiczne
Równania i nierówności:Równania i nierówności liniowe i kwadratowe|Układy równań|Wartość bezwzględna
Funkcje:Funkcja liniowa|Funkcja kwadratowa|Wielomiany i funkcje wymierne|Funkcje wykładnicza i logarytmiczna
Ciągi:Ciąg arytmetyczny|Ciąg geometryczny
Trygonometria:Funkcje trygonometryczne|Równania trygonometryczne
Planimetria:Trójkąty i okręgi|Czworokąty i pola
Geometria analityczna:Prosta i okrąg na płaszczyźnie|Wektory
Stereometria:Bryły i ich pola oraz objętości|Kąty w przestrzeni
Kombinatoryka i prawdopodobieństwo:Kombinatoryka|Prawdopodobieństwo|Statystyka
Rachunek różniczkowy:Granice i pochodne|Optymalizacja`,pol:`Epoki literackie:Antyk i Biblia|Średniowiecze|Renesans|Barok|Oświecenie|Romantyzm|Pozytywizm|Młoda Polska|Dwudziestolecie międzywojenne|Wojna i okupacja|Literatura współczesna
Język:Fleksja i składnia|Słownictwo i frazeologia|Stylistyka i środki językowe|Etyka słowa i perswazja
Pisanie:Interpretacja tekstu literackiego|Rozprawka i argumentacja|Streszczenie i analiza tekstu
Motywy i konteksty:Motywy biblijne i antyczne|Kontekst historyczny i filozoficzny`,ang:`Gramatyka:Czasy|Okresy warunkowe|Strona bierna i mowa zależna|Czasowniki modalne|Rodzajniki i przyimki
Słownictwo:Phrasal verbs|Kolokacje i idiomy|Słowotwórstwo|Słownictwo tematyczne
Rozumienie:Czytanie|Słuchanie
Pisanie:E-mail i list|Rozprawka|Transformacje i parafrazy`,che:`Budowa materii:Budowa atomu i układ okresowy|Wiązania chemiczne
Obliczenia:Mol i stechiometria|Stężenia roztworów
Reakcje:Reakcje redoks|Kinetyka i równowaga|Kwasy, zasady i pH|Elektrochemia
Chemia nieorganiczna:Metale i niemetale|Tlenki, wodorotlenki, kwasy, sole
Chemia organiczna:Węglowodory|Związki tlenowe|Związki azotowe|Biocząsteczki`,fiz:`Mechanika:Kinematyka|Dynamika|Praca, moc i energia|Grawitacja
Drgania i fale:Ruch drgający|Fale i dźwięk
Termodynamika:Gaz doskonały|Zasady termodynamiki
Elektryczność i magnetyzm:Elektrostatyka|Prąd elektryczny|Magnetyzm i indukcja
Optyka:Optyka geometryczna|Optyka falowa
Fizyka współczesna:Fizyka atomowa|Fizyka jądrowa`,his:`Gramatyka:Presente|Pretérito indefinido i imperfecto|Futuro i condicional|Subjuntivo|Ser, estar, haber|Zaimki
Słownictwo:Dom, rodzina, szkoła|Podróże i miejsca|Zdrowie i jedzenie|Praca i technologia
Umiejętności:Rozumienie tekstu|Krótkie wypowiedzi pisemne|Wypowiedzi ustne`};
function seedSyl(){const o={};let i=0;for(const[k,txt]of Object.entries(SYL))o[k]=txt.split('\n').map(l=>{const[n,t]=l.split(':');return{id:'d'+(++i),n,t:t.split('|').map(x=>({id:'t'+(++i),n:x.trim(),st:0,d:'',note:'',pr:'normalny',hard:false}))}});return o}
let tab='dash',wo=0,ed=null,pending=null,sub='bio',xp={};S.syl=S.syl||seedSyl();S.cur=S.cur||{};S.series=S.series||[];S.plan=S.plan||[];S.trash=S.trash||[];
function toast(t,ms=2600){const e=$('#toast');e.textContent=t;e.className='s';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',ms)}
const aset=()=>S.sets.find(x=>x.id==S.active)||S.sets[0];
function compGoals(ws){const g={};SUBJ.forEach(x=>{const t=S.temp.find(t=>t.subj==x[0]&&ws>=wsOf(t.from)&&ws<=t.to);g[x[0]]=t?t.min:(aset().g[x[0]]||0)});return g}
function freeze(){const cur=wsOf(today());S.sessions.forEach(s=>{const w=wsOf(s.s.slice(0,10));if(w<cur&&!S.weeks[w])S.weeks[w]=compGoals(w)})}
const goals=ws=>S.weeks[ws]||compGoals(ws);
function wk(ws){const by={},days={};let total=0,count=0,read=0;const end=addD(ws,7);
 S.sessions.forEach(s=>{const d=s.s.slice(0,10);if(d<ws||d>=end)return;count++;(days[d]=days[d]||[]).push(s);
  if(s.subj=='lek')read+=s.m;else{by[s.subj]=(by[s.subj]||0)+s.m;total+=s.m}});
 return{by,days,total,count,read}}
function status(ws,id,d,g){if(g<=0)return'';if(d>=g)return'ok';if(ws!=wsOf(today()))return'';
 const idx=Math.round((pd(today())-pd(ws))/864e5);return idx>=2&&d/g<idx/7-.25?'warn':''}
function cards(ws){const st=wk(ws),g=goals(ws);
 return'<div class="grid">'+SUBJ.map(x=>{const id=x[0],d=st.by[id]||0,t=g[id],p=t?Math.round(d/t*100):0,c=status(ws,id,d,t);
 return`<div class="card ${c}" style="cursor:pointer" onclick="openS('${id}')"><div class="row"><b>${x[1]}</b><span class="pc">${t?p+'%':'—'}</span></div><div class="bar"><i style="width:${Math.min(100,p)}%"></i></div>
 <div class="mu">${fmt(d)} / ${fmt(t)}${t?` · Pozostało: ${d>=t?'0 min ✓':fmt(t-d)}`:' · cel nieaktywny'}</div></div>`}).join('')+'</div>'}
let sesN=40;
function sessions(){const e=ed&&S.sessions.find(s=>s.id==ed),v=e||{s:today()+'T12:00',m:0,subj:'bio',k:'study',n:''};
 const opt=(a,sel)=>a.map(([k,n])=>`<option value="${k}" ${k==sel?'selected':''}>${n}</option>`).join('');
 const src=s=>s.src=='forest'?'Forest':s.src=='timer'?'Licznik':s.src=='plan'?'Z planu':'Ręcznie';
 const all=[...S.sessions].sort((a,b)=>a.s<b.s?1:-1),by={};
 all.slice(0,sesN).forEach(s=>(by[s.s.slice(0,10)]=by[s.s.slice(0,10)]||[]).push(s));
 const hist=Object.entries(by).map(([d,ss])=>`<div class="dayh"><b>${dlab(d)}</b><span class="mu">${fmt(ss.filter(s=>s.subj!='lek').reduce((a,s)=>a+s.m,0))}</span></div>`
  +ss.map(s=>`<div class="srow" style="--sc:${COL[s.subj]}"><span class="mu">${s.s.slice(11)}</span><span><b>${NAME[s.subj]}</b>${topN(s)?' <span class="mu">· '+esc(topN(s))+'</span>':''}</span><span>${fmt(s.m)}</span><span class="mu">${src(s)}</span>
  <span class="f"><button onclick="ed='${s.id}';render();scrollTo(0,0)">Edytuj</button><button onclick="del('${s.id}')">Usuń</button></span></div>`).join('')).join('');
 let imp='';if(pending){const tags=[...new Set(pending.rows.map(r=>r.t))];
  imp=`<div class="mu" style="margin:10px 0">Wykryto ${pending.rows.length} sesji. Przypisz tagi Forest do przedmiotów:</div>`+tags.map((t,i)=>{const cur=S.tagMap[t.toLowerCase()]||guess(t);
  return`<div class="f" style="margin-bottom:6px"><b style="min-width:120px">${esc(t||'(bez tagu)')}</b><select id="m${i}">${opt([...SUBJ.map(x=>[x[0],x[1]]),['lek','Lektury'],['skip','Pomiń']],cur)}</select></div>`}).join('')+`<button class="pr" onclick="doImport()">Importuj</button>`}
 const form=`<div class="card"><h3>${e?'Edytuj sesję':'Dodaj sesję ręcznie'}</h3><div class="f">
 <label>Data<input type="date" id="fd" value="${v.s.slice(0,10)}"></label><label>Godzina<input type="time" id="ft" value="${v.s.slice(11,16)}"></label>
 <label>Czas (np. 1:30, 45 min)<input type="text" id="fm" value="${v.m?fmt(v.m):''}" size="12"></label>
 <label>Przedmiot<select id="fs">${opt([...SUBJ.map(x=>[x[0],x[1]]),['lek','Lektury']],v.subj)}</select></label>
 <label>Rodzaj<select id="fk">${opt([['study','Nauka'],['tutor','Korepetycje'],['sheet','Arkusz']],v.k)}</select></label>
 <button class="pr" onclick="saveS()">${e?'Zapisz':'Dodaj'}</button>${e?'<button onclick="ed=null;render()">Anuluj</button>':''}</div></div>`;
 return`${e?form:''}<div class="card"><h3>Archiwum sesji</h3><div class="mu" style="margin-bottom:8px">Zakończone sesje: z licznika, z Forest i wpisane ręcznie. Sesję zaczniesz bezpośrednio na stronie „Dzisiaj”.</div>${hist||'<div class="mu">Brak sesji</div>'}
 ${all.length>sesN?`<button style="margin-top:10px" onclick="sesN+=40;render()">Pokaż starsze (${all.length-sesN})</button>`:''}</div>
 <div class="card"><h3>Import z Forest (CSV)</h3><div class="mu" style="margin-bottom:8px">Forest nie ma publicznego API — importuj plik CSV z historią. Ponowny import nie dubluje sesji, a sesje nakładające się na zapisane licznikiem lub odznaczone w planie są pomijane.</div>
 <input type="file" accept=".csv,text/csv,text/plain" onchange="readCSV(this.files[0])">${imp}</div>
 ${e?'':form}`}
function guess(t){const n=t.toLowerCase().trim();if(!n)return'skip';if(n.includes('lektur'))return'lek';const x=SUBJ.find(x=>n.includes(x[3])||x[3].includes(n));return x?x[0]:'skip'}
function saveS(){const d=$('#fd').value,t=$('#ft').value||'12:00',m=pdur($('#fm').value),subj=$('#fs').value;
 if(!d||!m||m<=0){toast('Podaj datę i czas, np. 1:30');return}
 const o={s:d+'T'+t,m,subj,k:subj=='lek'?'read':$('#fk').value,t:NAME[subj]};
 const a0=new Date(o.s),a1=new Date(+a0+m*6e4),cl=S.sessions.find(s=>s.id!=ed&&s.subj==subj&&new Date(s.s)<a1&&a0<new Date(+new Date(s.s)+s.m*6e4));
 if(cl){toast('Nakłada się z sesją '+cl.s.replace('T',' ')+' ('+(cl.src=='forest'?'Forest':'ręczna')+') — zmień godzinę lub edytuj tamtą');return}
 if(ed){Object.assign(S.sessions.find(s=>s.id==ed),o);ed=null}else S.sessions.push({id:'m'+Date.now(),src:'manual',n:'',...o});
 save();render();toast('Zapisano')}
function del(id){if(!confirm('Usunąć tę sesję z archiwum?'))return;S.sessions=S.sessions.filter(s=>s.id!=id);save();render()}
function parseCSV(t){t=t.replace(/^\uFEFF/,'');const f=t.split(/\r?\n/)[0],dl=(f.match(/;/g)||[]).length>(f.match(/,/g)||[]).length?';':',',rows=[];let r=[],c='',q=false;
 for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==dl){r.push(c);c=''}
 else if(h=='\n'||h=='\r'){if(h=='\r'&&t[i+1]=='\n')i++;r.push(c);rows.push(r);r=[];c=''}else c+=h}
 if(c||r.length){r.push(c);rows.push(r)}return rows.filter(r=>r.some(x=>x.trim()))}
function pdt(s){s=String(s).trim();let m=s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})[ T](\d{1,2}):(\d{2})/);if(m)return new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);
 m=s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})[ T](\d{1,2}):(\d{2})/);return m?new Date(+m[3],m[2]-1,+m[1],+m[4],+m[5]):null}
const iso=d=>ymd(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
async function readCSV(f){if(!f)return;const rows=parseCSV(await f.text()),h=rows[0].map(x=>x.toLowerCase());
 const find=(re,not)=>h.findIndex(x=>re.test(x)&&!(not&&not.test(x)));
 const cs=find(/start|rozpocz|date|data/,/end|koniec/),ce=find(/end|koniec|zako/),cd=find(/duration|czas trwania|minut|długo/),ct=find(/tag|etykiet/),ck=find(/success|sukces/);
 if(cs<0||(ce<0&&cd<0)){toast('Nie rozpoznano kolumn daty i czasu trwania');return}
 const out=[];rows.slice(1).forEach(r=>{const a=pdt(r[cs]);if(!a)return;let m;
  if(cd>=0){const v=String(r[cd]).trim();m=v.includes(':')?pdur(v):Math.round(parseFloat(v.replace(',','.')))}
  else{const b=pdt(r[ce]);m=b?Math.round((b-a)/6e4):0}
  if(!m||m<=0)return;if(ck>=0&&/^(false|0|nie|fail)/i.test(String(r[ck]).trim()))return;
  out.push({s:iso(a),m,t:ct>=0?String(r[ct]).trim():''})});
 pending={rows:out};render();toast('Wczytano '+out.length+' sesji')}
function doImport(){const tags=[...new Set(pending.rows.map(r=>r.t))];const map={};
 tags.forEach((t,i)=>{map[t]=$('#m'+i).value;S.tagMap[t.toLowerCase()]=map[t]});
 const have=new Set(S.sessions.map(s=>s.h).filter(Boolean));let add=0,dup=0,ovl=0;
 pending.rows.forEach(r=>{const sub=map[r.t];if(sub=='skip')return;const h=r.s+'|'+r.m+'|'+r.t;if(have.has(h)){dup++;return}
  {const a0=new Date(r.s),a1=new Date(+a0+r.m*6e4);if(S.sessions.some(s=>(s.src=='timer'||s.src=='plan')&&s.subj==sub&&new Date(s.s)<a1&&a0<new Date(+new Date(s.s)+s.m*6e4))){ovl++;return}}have.add(h);
  S.sessions.push({id:'f'+Date.now()+add,s:r.s,m:r.m,t:r.t,h,subj:sub,k:sub=='lek'?'read':'study',src:'forest',n:''});add++});
 pending=null;freeze();save();render();toast(`Dodano ${add}, duplikaty: ${dup}${ovl?', nakładające się na sesje z licznika/planu: '+ovl:''}`)}
function goalsV(){const ws=wsOf(today()),a=aset(),cur=goals(ws);
 const rows=SUBJ.map(x=>`<tr><td>${x[1]}</td><td><input type="text" size="7" value="${fmt(a.g[x[0]]||0)}" onchange="setG('${x[0]}',this.value,0)"></td>
 <td><input type="text" size="7" value="${fmt(cur[x[0]])}" onchange="setG('${x[0]}',this.value,1)"></td></tr>`).join('');
 const tl=S.temp.map((t,i)=>`<tr><td>${NAME[t.subj]}</td><td>${fmt(t.min)}</td><td>${t.from} → ${t.to}</td><td><button onclick="if(confirm('Usunąć ten cel tymczasowy?')){S.temp.splice(${i},1);save();render()}">Usuń</button></td></tr>`).join('');
 return`<div class="card"><h3>Zestaw celów</h3><div class="f"><select onchange="S.active=this.value;save();render()">${S.sets.map(s=>`<option value="${s.id}" ${s.id==S.active?'selected':''}>${esc(s.name)}</option>`).join('')}</select>
 <button onclick="newSet()">Nowy zestaw (kopia)</button></div></div>
 <div class="card"><h3>Cele tygodniowe</h3><div class="mu" style="margin-bottom:8px">Format: 3:20, 5 h, 45 min. „Domyślny” zmienia zestaw dla przyszłych tygodni; „Ten tydzień” zmienia tylko bieżący tydzień. Minione tygodnie zachowują swoje cele.</div>
 <table><tr><th></th><th>Domyślny</th><th>Ten tydzień</th></tr>${rows}</table></div>
 <div class="card"><h3>Tymczasowy cel (np. przed egzaminem)</h3><div class="f"><label>Przedmiot<select id="tp">${SUBJ.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>
 <label>Godziny/tydz.<input type="text" id="th" size="7" placeholder="9"></label><label>Od<input type="date" id="tf" value="${ws}"></label><label>Do<input type="date" id="tt" value="${addD(ws,13)}"></label>
 <button class="pr" onclick="addT()">Dodaj</button></div><table style="margin-top:8px">${tl}</table><div class="mu">Po zakończeniu okresu cel wraca do domyślnego automatycznie.</div></div>`}
function setG(id,v,wkOnly){const m=pdur(v);if(m==null||m<0){toast('Nieprawidłowy czas');render();return}
 if(wkOnly){const ws=wsOf(today());S.weeks[ws]={...goals(ws),[id]:m}}else aset().g[id]=m;save();render()}
function newSet(){const n=prompt?null:null;const name='Zestaw '+(S.sets.length+1);S.sets.push({id:'s'+Date.now(),name,g:{...aset().g}});S.active=S.sets[S.sets.length-1].id;save();render()}
function addT(){const m=pdur($('#th').value),f=$('#tf').value,t=$('#tt').value;if(m==null||!f||!t){toast('Uzupełnij pola');return}
 S.temp.push({subj:$('#tp').value,min:m,from:f,to:t});save();render()}
function exams(){const dd=e=>Math.round((pd(e.date)-pd(today()))/864e5);
 const l=S.exams.map((e,i)=>({e,i})).sort((a,b)=>a.e.date<b.e.date?-1:1).map(({e,i})=>`<div class="card row"><div><b>${NAME[e.subj]}</b><div class="mu">${dd(e)>=0?'za '+dd(e)+' dni':'po terminie — przedmiot nadal aktywny'}</div></div>
 <div class="f"><input type="date" value="${e.date}" onchange="S.exams[${i}].date=this.value;save();render()"><select onchange="S.exams[${i}].prio=this.value;save()">${['niski','normalny','wysoki'].map(p=>`<option ${p==e.prio?'selected':''}>${p}</option>`).join('')}</select></div></div>`).join('');
 return l+'<div class="mu">Egzamin nie kończy nauki przedmiotu. Cel egzaminacyjny ustawisz w zakładce Cele.</div>'}
function exportD(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='study-os-backup-'+today()+'.json';a.click()}
async function importD(f){if(!f)return;if(window.Sync&&Sync.mode==='sync'&&!confirm('Przywrócenie kopii zastąpi dane także w chmurze i na innych urządzeniach. Kontynuować?'))return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.sessions)||!d.sets)throw 0;S=d;S.syl=S.syl||seedSyl();S.cur=S.cur||{};S.series=S.series||[];S.plan=S.plan||[];S.trash=S.trash||[];S.run=null;S.rdInit=S.rdInit||0;normP();save();render();toast('Przywrócono kopię')}catch(e){toast('Nieprawidłowy plik kopii')}}
const MS=['Nie rozpoczęto','W trakcie nauki','Wymaga powtórki','W większości opanowany','Opanowany'],MW=[0,.3,.4,.75,1];
const prog=a=>a.length?Math.round(a.reduce((x,t)=>x+MW[t.st],0)/a.length*100):0;
const DZ={I:'Wymagania przekrojowe',II:'Mechanika',III:'Mechanika bryły sztywnej',IV:'Grawitacja i elementy astronomii',V:'Drgania',VI:'Termodynamika',VII:'Elektrostatyka',VIII:'Prąd elektryczny',IX:'Magnetyzm',X:'Fale i optyka',XI:'Fizyka atomowa',XII:'Elementy fizyki relatywistycznej i fizyka jądrowa'};
const CNT={I:19,II:26,III:8,IV:10,V:8,VI:17,VII:12,VIII:15,IX:15,X:18,XI:8,XII:19},FAK=['I:16','VII:11','VIII:11','IX:3','X:10','X:17','XI:1','XII:14','XII:16','XII:18','XII:19'];
const PH=`I|Jednostki, wektory i obliczenia|1-5,15|jednostki wielkości fizycznych, wyrażanie ich przez jednostki podstawowe, przeliczanie wielokrotności;tablice fizyczne i chemiczne oraz karta wzorów;obliczenia szacunkowe i analiza wyniku;obliczenia na kalkulatorze;wielkości wektorowe i skalarne, działania graficzne na wektorach;zaokrąglanie do zadanej liczby cyfr znaczących
I|Wykresy, dane i modele|6-9,18,19|tworzenie tabel, wykresów i schematów (skalowanie, oznaczanie i dobór osi);wyodrębnianie informacji z tekstów, tabel i wykresów;zależność rosnąca i malejąca, proporcjonalność prosta;dopasowanie prostej, interpretacja nachylenia i punktów przecięcia;wyodrębnianie zjawiska z kontekstu;modele fizyczne i matematyczne oraz ich założenia
I|Doświadczenia i niepewności pomiarowe|10-14|planowanie i modyfikowanie doświadczeń, hipoteza i jej weryfikacja;opis przebiegu doświadczenia, rola przyrządów i ich rozdzielczość;zasady bezpieczeństwa;średnia z pomiarów;niepewność pomiaru, zapis wyniku z jednostką, niepewności na wykresach
I|Historia fizyki i teksty popularnonaukowe|16,17|historia odkryć kluczowych dla fizyki (fakultatywne);główne tezy tekstu popularnonaukowego
II|Opis ruchu|1-7|układy odniesienia;położenie, tor, droga;przemieszczenie, prędkość, przyspieszenie;ruch jednostajny i jednostajnie zmienny;wykresy zależności parametrów ruchu od czasu;odczyt wielkości z tabel i wykresów;ruchy złożone, rzut poziomy
II|Ruch po okręgu|8-11|okres, częstotliwość, prędkość liniowa i kątowa, przemieszczenie kątowe;przyspieszenie dośrodkowe i związki między wielkościami;siła dośrodkowa;ruch niejednostajny po okręgu
II|Dynamika|12-19|siła wypadkowa, wyznaczanie graficzne;zasady dynamiki;pęd i II zasada jako zmiana pędu;zasada zachowania pędu;zderzenia sprężyste i niesprężyste;opory ruchu, tarcie statyczne i kinetyczne;układy inercjalne i nieinercjalne, siła bezwładności;zasada względności Galileusza
II|Praca, moc i energia|20-23|praca, moc, energia kinetyczna i potencjalna;praca siły wypadkowej a zmiana energii kinetycznej;zasada zachowania energii mechanicznej;sprawność urządzeń;pole pod wykresami F(s) i P(t);ruch po równi pochyłej
II|Hydrostatyka|24,25|ciśnienie hydrostatyczne;naczynia połączone;prawo Archimedesa i warunki pływania ciał
II|Doświadczenia z mechaniki|26|ciała w układach przyspieszających;zderzenia i zasada zachowania pędu;siła dośrodkowa;współczynnik tarcia statycznego na równi
III|Środek masy i statyka bryły|1-3|środek masy układu ciał;bryła sztywna, ruch obrotowy wokół osi;warunki statyki bryły, moment siły
III|Dynamika ruchu obrotowego|4-8|zasady dynamiki dla ruchu obrotowego, przyspieszenie kątowe, moment bezwładności;energia kinetyczna ruchu obrotowego i złożonego;moment pędu i zasada jego zachowania;doświadczenia z momentem pędu i bezwładności
IV|Oddziaływanie grawitacyjne|1-4|prawo powszechnego ciążenia;przyspieszenie grawitacyjne a masa i promień planety;ruch planet i księżyców (jakościowo);grawitacja jako siła dośrodkowa, prędkość na orbicie kołowej, satelity
IV|Prawa Keplera i energia grawitacji|5-7|III prawo Keplera (orbity kołowe i eliptyczne);II prawo Keplera a moment pędu;energia potencjalna grawitacji, druga prędkość kosmiczna
IV|Nieważkość i astronomia|8-10|stan nieważkości i przeciążenia;Układ Słoneczny, Galaktyka, jednostka astronomiczna, rok świetlny;Wielki Wybuch, rozszerzanie Wszechświata, prawo Hubble'a
V|Ruch harmoniczny|1-4|siła sprężystości, współczynnik sprężystości;ruch harmoniczny, wychylenie, amplituda, częstość kołowa, faza;zależności x(t), v(t), a(t) i ich wykresy
V|Wahadło, sprężyna i rezonans|5-8|okres wahadła matematycznego i ciężarka na sprężynie;energia potencjalna sprężystości;rezonans mechaniczny;doświadczenia z drganiami i wyznaczanie g wahadłem
VI|Ciepło i przemiany fazowe|1-7|rozszerzalność cieplna;ciepło a praca, energia wewnętrzna, I zasada termodynamiki;współistnienie faz;ciepło właściwe, ciepło przemiany fazowej, bilans cieplny;własności wody i ich konsekwencje dla życia
VI|Gaz doskonały|8-13|I zasada termodynamiki w przemianach gazowych (izotermiczna, izobaryczna, izochoryczna, adiabatyczna);teoria kinetyczno-molekularna;temperatura Kelvina a energia cząsteczek;wykresy przemian;równanie Clapeyrona;ciepło molowe
VI|Silniki cieplne i II zasada|14-17|przepływ ciepła i pracy w silnikach i pompach cieplnych;cykle termodynamiczne, sprawność;II zasada termodynamiki, procesy odwracalne i nieodwracalne;doświadczenia z termodynamiki
VII|Pole elektryczne|1-6|zasada zachowania ładunku;prawo Coulomba;natężenie pola, linie pola, pole centralne i jednorodne;pole układu ładunków punktowych;pole sferycznie symetryczne;ładunki w przewodnikach, klatka Faradaya
VII|Energia i potencjał pola|7-9|ruch cząstek naładowanych w polu;energia potencjalna, napięcie, potencjał;zmiana energii w polu centralnym i jednorodnym, U=E·d
VII|Kondensator i dielektryki|10-12|kondensator jako magazyn energii, pole w kondensatorze płaskim;polaryzacja dielektryków (fakultatywne);doświadczenia z polem elektrycznym
VIII|Podstawy prądu elektrycznego|1-6|przewodnictwo w metalach, elektrolitach i gazach;natężenie, napięcie, opór, moc;opór właściwy;metale a półprzewodniki;prawo Ohma;charakterystyki prądowo-napięciowe
VIII|Źródła napięcia i moc|7-11|opór wewnętrzny i SEM;ciepło Joule'a-Lenza;dane znamionowe urządzeń;I prawo Kirchhoffa;sieć domowa, bezpieczniki, uziemienie (fakultatywne)
VIII|Obwody i dioda|12-15|II prawo Kirchhoffa;opór zastępczy (szeregowo, równolegle);dioda półprzewodnikowa;doświadczenia z obwodami
IX|Pole magnetyczne i siły|1-8|linie pola magnetycznego;indukcja magnetyczna, siła elektrodynamiczna i Lorentza;pole magnetyczne Ziemi (fakultatywne);tor cząstki w polu;silnik elektryczny;indukcja w pobliżu przewodnika i zwojnicy;oddziaływanie przewodników;ferromagnetyki
IX|Indukcja elektromagnetyczna|9-15|strumień pola magnetycznego;zjawisko indukcji, reguła Lenza, prądnica;SEM indukcji;prąd przemienny, wartości skuteczne;transformator;fale elektromagnetyczne (jakościowo);doświadczenia z magnetyzmem
X|Fale i światło|1-5|fale na wodzie i dźwięk, powierzchnie falowe;natężenie fali;fala kulista;widmo światła białego;światło laserowe
X|Odbicie i załamanie|6,7|prawo odbicia i załamania, współczynnik załamania, kąt graniczny;światłowód
X|Dyfrakcja i interferencja|8-11|dyfrakcja na szczelinie;superpozycja i interferencja fal, warunki wzmocnienia i wygaszenia;interferencja w cienkiej warstwie (fakultatywne);obraz interferencji a długość fali i odległość źródeł
X|Doppler, polaryzacja, siatka|12-14|efekt Dopplera;fale poprzeczne i podłużne, polaryzacja światła;siatka dyfrakcyjna i obliczenia
X|Soczewki i doświadczenia|15-18|ogniskowa a krzywizna i współczynnik załamania, zdolność skupiająca;konstrukcje obrazów, równanie soczewki;zjawiska optyczne w przyrodzie (fakultatywne);doświadczenia z falami i optyką
XI|Kwantowy opis światła i atomu|1-4|promieniowanie termiczne (fakultatywne);dualizm korpuskularno-falowy, foton;widma emisyjne i absorpcyjne, poziomy energetyczne;widmo wodoru, różnice energii
XI|Fotony, efekt fotoelektryczny, fale materii|5-8|pęd fotonu, odrzut atomu;jonizacja i zjawisko fotoelektryczne;dyfrakcja i interferencja cząstek, długość fali de Broglie'a;obserwacja widm siatką
XII|Fizyka relatywistyczna|1-4|stałość prędkości światła;energia całkowita, masa, prędkość, energia spoczynkowa;równoważność masy i energii;prędkość światła jako graniczna
XII|Jądro atomowe i promieniotwórczość|5-13|skład jądra, izotopy;reakcje jądrowe;energia wiązania, deficyt masy;rozpady alfa, beta, gamma, jądra stabilne;przypadkowość rozpadu, czas połowicznego rozpadu, datowanie 14C;wpływ promieniowania na organizmy
XII|Zastosowania i astrofizyka jądrowa|14-19|zastosowania promieniotwórczości (fakultatywne);rozszczepienie 235U, reakcja łańcuchowa;elektrownia jądrowa (fakultatywne);reakcje termojądrowe w gwiazdach;ewolucja gwiazd, supernowe, czarne dziury (fakultatywne);kreacja i anihilacja par (fakultatywne)`;
function phSyl(){const m={},o=[];PH.split('\n').forEach((l,i)=>{const[r,n,q,z]=l.split('|');if(!m[r]){m[r]={id:'p'+r,n:r+'. '+DZ[r],t:[]};o.push(m[r])}m[r].t.push({id:'pf'+i,n,st:0,d:'',note:'',pr:'normalny',hard:false,q:r+':'+q,z:z.split(';')})});return o}
const qSet=q=>{const[r,l]=q.split(':'),s=[];l.split(',').forEach(p=>{const[a,b]=p.split('-').map(Number);for(let i=a;i<=(b||a);i++)s.push(r+':'+i)});return s};
function zRef(t){if(!t.q)return'';const[r,l]=t.q.split(':'),fk=qSet(t.q).filter(x=>FAK.includes(x));return`<ul class="mu" style="margin:6px 0 4px;padding-left:18px">${(t.z||[]).map(z=>`<li>${esc(z)}</li>`).join('')}</ul><div class="mu" style="font-size:12px">Źródło: Dz.U. 2024 poz. 1019, zał. 1, fizyka (zakres rozszerzony), wym. ${r}.${l.replace(/,/g,', '+r+'.')}${fk.length?' · fakultatywne (bez egzaminu): '+fk.map(x=>x.replace(':','.')).join(', '):''}</div>`}
const covV=()=>covV2();
const ensure=()=>{S.syl=S.syl||seedSyl();S.cur=S.cur||{};if(!S.fizV2){S.bak=S.bak||{};S.bak.fiz=S.syl.fiz;S.syl.fiz=phSyl();S.fizV2=1;save()}if(!S.bioV2){S.bak=S.bak||{};S.bak.bio=S.syl.bio;S.syl.bio=bioSyl();S.bioV2=1;save()}};
const BIO=`I. Chemizm życia|Składniki nieorganiczne|I.1:1-3|makroelementy i pierwiastki biogenne;mikroelementy Fe, I, F;rola wody (właściwości fizyczne i chemiczne)
I. Chemizm życia|Węglowodany i białka|I.2:1-2|mono-, di- i polisacharydy, wiązania glikozydowe α i β;znaczenie węglowodanów;doświadczenie: skrobia;wiązanie peptydowe, białka proste i złożone;struktura I–IV-rzędowa;koagulacja i denaturacja;albuminy, globuliny, histony, kolagen, keratyna, hemoglobina, mioglobina
I. Chemizm życia|Lipidy i kwasy nukleinowe|I.2:3-4|wiązania estrowe, lipidy proste i złożone;właściwości i znaczenie lipidów;porównanie DNA i RNA (skład, wiązania);znaczenie kwasów nukleinowych
II. Komórka|Błona komórkowa i transport|II:1-4|elementy komórki eukariotycznej na preparacie i schemacie;budowa błony a funkcje;dyfuzja prosta i wspomagana, transport aktywny, endo- i egzocytoza;osmoza, rola błony i tonoplastu;doświadczenia: osmoza i plazmoliza
II. Komórka|Jądro, rybosomy i system błon|II:5-7|budowa i rola jądra;rybosomy: budowa, powstawanie, lokalizacja;błony wewnątrzkomórkowe jako system, kompartmentacja
II. Komórka|Mitochondria, plastydy, endosymbioza|II:8-9|budowa mitochondriów i chloroplastów;obserwacje plastydów;argumenty za endosymbiozą
II. Komórka|Ściana komórkowa, wakuola, cytoszkielet|II:10-12|ściana komórkowa: funkcja i grupy organizmów;wakuola w komórce roślinnej;cytoszkielet: ruch, transport, podziały, stabilizacja;obserwacja ruchu cytoplazmy
II. Komórka|Porównanie typów komórek|II:13-14|komórka prokariotyczna a eukariotyczna;komórka roślinna, grzybowa i zwierzęca
III. Energia i metabolizm|Zasady metabolizmu i przenośniki|III.1:1-2+III.2:1-2|szlak i cykl metaboliczny;anabolizm i katabolizm;ATP: budowa a rola;NAD+, FAD, NADP+
III. Energia i metabolizm|Enzymy|III.3:1-5|budowa enzymu, swoistość substratowa, kataliza;aktywacja i inhibicja;sprzężenie zwrotne ujemne;wpływ temperatury, pH i stężenia substratu;doświadczenie: katalaza, proteinaza
III. Energia i metabolizm|Fotosynteza|III.4:1-5|budowa chloroplastu a fotosynteza;barwniki i fotosystemy;faza zależna i niezależna od światła, substraty i produkty;siła asymilacyjna;chemiosmoza i fotofosforylacja niecykliczna
III. Energia i metabolizm|Oddychanie komórkowe|III.5:1-7|budowa mitochondrium a oddychanie;glikoliza, reakcja pomostowa, cykl Krebsa;fosforylacja substratowa i oksydacyjna;fermentacje a oddychanie tlenowe;dlaczego tlenowe daje więcej energii;glukoneogeneza i glikogenoliza
IV. Podziały komórkowe|Replikacja DNA i cykl komórkowy|IV:1-3|organizacja materiału genetycznego;replikacja: helikaza, prymaza, polimeraza DNA, ligaza;cykl komórkowy, ilość DNA w etapach
IV. Podziały komórkowe|Mitoza, mejoza, apoptoza|IV:4-8|kariokineza w mitozie i mejozie;rozpoznawanie etapów na preparacie i schemacie;znaczenie mitozy i mejozy;crossing-over i niezależna segregacja;apoptoza
V. Klasyfikacja organizmów|Kladogramy i rangi taksonomiczne|V:1-3|wnioskowanie z kladogramów;grupy mono-, para- i polifiletyczne;hierarchia rang taksonomicznych
VI. Bakterie i archeowce|Bakterie i archeowce|VI:1-5|budowa komórki prokariotycznej, ściana Gram+ i Gram−;archeowce a bakterie, formy morfologiczne;odżywianie, oddychanie, rozmnażanie;procesy płciowe bakterii;znaczenie i choroby (gruźlica, tężec, borelioza, salmonelloza, kiła, rzeżączka)
VII. Grzyby|Grzyby|VII:1-5|różnorodność morfologiczna;odżywianie, oddychanie, rozmnażanie;doświadczenie: fermentacja drożdży;porosty;grzybice: zarażenie i profilaktyka;znaczenie grzybów
VIII. Protisty|Protisty|VIII:1-6|formy morfologiczne;odżywianie, ruch, rozmnażanie, osmoregulacja;hodowla protistów;budowa a środowisko;cykle rozwojowe i fazy jądrowe;malaria, toksoplazmoza, lamblioza, rzęsistkowica;znaczenie protistów
IX. Różnorodność roślin|Rośliny wodne i lądowe|IX.1:1-2+IX.2:1-2,6,8|zielenice i krasnorosty;woda a ląd;mchy, widłaki, skrzypy, paprocie, nasienne;cechy umożliwiające zasiedlenie lądu;znaczenie roślin dla człowieka
IX. Różnorodność roślin|Tkanki i organy roślin|IX.2:3-5,7|tkanki roślinne na preparacie;połączenia międzykomórkowe;budowa organów wegetatywnych (pierwotna i wtórna);modyfikacje organów jako adaptacje
IX. Różnorodność roślin|Gospodarka wodna i mineralna|IX.3:1-7|pobieranie i transport wody i soli;tkanka przewodząca wodę (obserwacja);szparki a potencjał wody;czynniki a transpiracja (doświadczenie);susza fizjologiczna;formy N i S;znaczenie N, S, Mg, K, P
IX. Różnorodność roślin|Odżywianie się roślin|IX.4:1-5|dostarczanie substratów fotosyntezy;transport produktów fotosyntezy;adaptacje do wymiany gazowej;czynniki fotosyntezy, doświadczenie;bakterie glebowe, symbiotyczne i grzyby
IX. Różnorodność roślin|Rozmnażanie roślin|IX.5:1-6|przemiana pokoleń (mchy do okrytonasiennych);rozmnażanie bezpłciowe;budowa kwiatów;kwiat a zapylanie;zapłodnienie, nasiona i owoce;owoc a rozprzestrzenianie
IX. Różnorodność roślin|Wzrost, rozwój i reakcje na bodźce|IX.6:1-4+IX.7:1-2|nasienie bielmowe;kiełkowanie (czynniki, doświadczenie);rola liścieni;auksyny i etylen;nastie i tropizmy, geotropizm korzenia i pędu
X. Różnorodność zwierząt|Różnorodność zwierząt|X:1-4|dwu- i trójwarstwowe, owodniowce, łożyskowe, skrzelo- i płucodyszne, stało- i zmiennocieplne;symetria ciała;cechy typów od parzydełkowców po szkarłupnie;cechy ryb, płazów, gadów, ssaków, ptaków
XI. Funkcjonowanie zwierząt|Budowa organizmu i homeostaza|XI.1:1-7|tkanki człowieka na preparacie;połączenia międzykomórkowe;narząd i funkcja, powiązania w układzie i między układami;homeostaza: termoregulacja, osmoregulacja, ciśnienie krwi;wielkość ciała a zapotrzebowanie energetyczne
XI. Funkcjonowanie zwierząt|Odżywianie: budowa i trawienie|XI.2.1:1-8|adaptacje układów pokarmowych;trawienie wewnątrz- i zewnątrzkomórkowe;składniki pokarmowe (białka pełnowartościowe, NNKT, błonnik, witaminy);odcinki przewodu pokarmowego;wydzieliny gruczołów;trawienie składników, doświadczenie: skrobia;mikrobiom;wchłanianie
XI. Funkcjonowanie zwierząt|Odżywianie: żywienie i profilaktyka|XI.2.1:9-14|rola wątroby;ośrodek głodu i sytości;racjonalne żywienie;anoreksja i bulimia;otyłość;gastroskopia, kolonoskopia, USG
XI. Funkcjonowanie zwierząt|Odporność|XI.2.2:1-7|odporność nieswoista i swoista, komórkowa i humoralna;nabywanie czynne i bierne;narządy i komórki układu odpornościowego;białka ostrej fazy i cytokiny;zgodność tkankowa;konflikt serologiczny i anty-Rh;nadmierna i osłabiona odpowiedź, immunosupresja
XI. Funkcjonowanie zwierząt|Wymiana gazowa|XI.2.3:1-10|warunki dyfuzji gazów;powierzchnie wymiany a środowisko;narządy wymiany gazowej;płuca kręgowców;skrzela, mechanizm przeciwprądowy;wentylacja płuc;układ oddechowy człowieka;hemoglobina, pH, temperatura, ciśnienie parcjalne;czynniki szkodliwe;RTG, spirometria, bronchoskopia
XI. Funkcjonowanie zwierząt|Krew i krążenie|XI.2.3:11-19|transport gazów przez krew;krzepnięcie;układy krążenia otwarte i zamknięte;naczynia krwionośne;serca kręgowców;serce człowieka, obiegi;automatyzm serca;choroby układu krążenia i badania (EKG, ciśnienie);układ limfatyczny
XI. Funkcjonowanie zwierząt|Wydalanie i osmoregulacja|XI.2.4:1-8|osmoregulacja w różnych środowiskach;istota wydalania;azotowy produkt przemiany a środowisko;układy wydalnicze zwierząt;układ moczowy człowieka;tworzenie moczu, regulacja hormonalna;badanie moczu;dializa
XI. Funkcjonowanie zwierząt|Regulacja hormonalna|XI.2.5:1-9|hormony steroidowe i niesteroidowe;gruczoły dokrewne i hormony;podwzgórze i przysadka;sprzężenie zwrotne na osiach hormonalnych;glukoza i wapń (antagonizm);stres;wzrost i metabolizm;gastryna, erytropoetyna, histamina;tarczyca
XI. Funkcjonowanie zwierząt|Regulacja nerwowa: neurony i ośrodki|XI.2.6:1-6|powstawanie i przewodzenie impulsu;synapsa chemiczna, neuroprzekaźniki;łuk odruchowy;odruchy warunkowe i uczenie się;mózg, rdzeń, nerwy;autonomiczny układ nerwowy
XI. Funkcjonowanie zwierząt|Receptory, zmysły i zdrowie psychiczne|XI.2.6:7-13|rodzaje receptorów;lokalizacja receptorów a funkcja;oko i ucho, higiena;smak i węch;sen;substancje psychoaktywne, dopalacze;depresja, Alzheimer, Parkinson
XI. Funkcjonowanie zwierząt|Szkielet i środowisko|XI.2.7:1-5,10,11|ruch a środowisko;ruch rzęskowy i mięśniowy;szkielet hydrauliczny, zewnętrzny, wewnętrzny;adaptacje szkieletu;współdziałanie mięśni, ścięgien, stawów i kości;połączenia kości;kości szkieletu człowieka
XI. Funkcjonowanie zwierząt|Mięśnie, ATP i doping|XI.2.7:6-9,12,13|budowa mięśnia szkieletowego;mechanizm skurczu (aktyna, miozyna);ATP w skurczu;antagonizm mięśni;odżywianie, suplementacja, aktywność;doping
XI. Funkcjonowanie zwierząt|Pokrycie ciała i termoregulacja|XI.2.8:1-4|rodzaje pokrycia ciała;skóra kręgowców;endotermia i ektotermia;prowitamina D, UV i starzenie skóry
XI. Funkcjonowanie zwierząt|Rozmnażanie i rozwój zwierząt|XI.2.9:1-9|rozmnażanie bezpłciowe i płciowe a zmienność;zapłodnienie zewnętrzne i wewnętrzne;budowa jaja;cykle pasożytów, żywiciele;rozwój prosty i złożony;przeobrażenie zupełne i niezupełne;błony płodowe
XI. Funkcjonowanie zwierząt|Rozmnażanie człowieka i ontogeneza|XI.2.9:10-15|układy rozrodcze człowieka;gametogeneza;cykl menstruacyjny;hormony syntetyczne;ciąża, łożysko, badania prenatalne;etapy ontogenezy i starość
XII. Wirusy|Wirusy|XII:1-7|budowa wirusów;różnorodność morfologiczna i genetyczna;budowa a infekowanie;cykl lityczny i lizogeniczny;odwrotna transkrypcja;choroby wirusowe i profilaktyka (wścieklizna, AIDS, HPV, grypa, odra, ospa, różyczka, świnka, WZW A, B, C);znaczenie wirusów
XIII. Ekspresja informacji genetycznej|Ekspresja informacji genetycznej|XIII:1-7|struktura genu pro- i eukariotycznego;transkrypcja, polimeraza RNA;obróbka potranskrypcyjna;kod genetyczny;translacja, modyfikacje potranslacyjne;porównanie ekspresji pro- i eukariota;regulacja ekspresji genów
XIV. Genetyka klasyczna|Dziedziczenie cech|XIV.1:1-8|krzyżówki, krzyżówki testowe, allele wielokrotne;dominacja pełna i niepełna, kodominacja, geny współdziałające;teoria Morgana;cechy sprzężone, odległość między genami;dziedziczenie pozajądrowe;determinacja i dziedziczenie płci;cechy sprzężone z płcią;analiza rodowodów
XIV. Genetyka klasyczna|Zmienność i mutacje|XIV.2:1-9|zmienność fenotypowa;rekombinacyjna i mutacyjna;zmienność ciągła i nieciągła;źródła rekombinacji;mutacje genowe;aberracje chromosomowe;choroby genetyczne (mukowiscydoza, fenyloketonuria, Huntington, hemofilia, daltonizm, Klinefelter, Turner, Down);mutageny;transformacja nowotworowa
XV. Biotechnologia|Narzędzia i techniki inżynierii genetycznej|XV:1-5|biotechnologia tradycyjna i molekularna;zastosowania tradycyjnej;polimerazy, ligazy, enzymy restrykcyjne;hybrydyzacja, restrykcja, elektroforeza, PCR, sekwencjonowanie Sangera;medycyna sądowa, kryminalistyka, diagnostyka
XV. Biotechnologia|GMO, klonowanie, komórki macierzyste, etyka|XV:6-13|organizmy transgeniczne i GMO;korzyści i zagrożenia GMO;klonowanie;komórki macierzyste;poradnictwo genetyczne;terapia genowa;szanse i zagrożenia;problemy etyczne i własne opinie
XVI. Ewolucja|Mechanizmy ewolucji|XVI:1-9|źródła wiedzy o ewolucji;drzewa filogenetyczne;zmienność w ewolucji;dobór naturalny (stabilizujący, kierunkowy, różnicujący);adaptacje;dryf genetyczny;zmiany częstości alleli;prawo Hardy'ego–Weinberga i obliczenia
XVI. Ewolucja|Specjacja i filogeneza człowieka|XVI:10-16|gatunek jako pula genowa;specjacja allopatryczna i sympatryczna;radiacja adaptacyjna, ewolucja zbieżna;konwergencja i dywergencja;formy kopalne człowiekowatych;pokrewieństwo człowieka;człowiek a naczelne
XVII. Ekologia|Organizmy i populacje|XVII.1:1-6+XVII.2:1-2|czynniki biotyczne i abiotyczne;nisza ekologiczna a siedlisko;tolerancja ekologiczna, bioindykacja;formy ekologiczne roślin;metapopulacje i migracje;cechy populacji, obserwacje
XVII. Ekologia|Ekosystem|XVII.3:1-9|mutualizm, komensalizm;konkurencja;układ zjadający–zjadany;adaptacje drapieżników, pasożytów, roślinożerców i ich ofiar;sieci i łańcuchy pokarmowe;przepływ energii i obieg materii;obieg węgla i azotu;sukcesja
XVIII. Różnorodność biologiczna|Różnorodność biologiczna i ochrona|XVIII:1-7|typy różnorodności;czynniki geograficzne, endemity, biomy;wpływ człowieka;restytucja i reintrodukcja;formy ochrony, Natura 2000;CITES, Konwencja o Różnorodności Biologicznej, Agenda 21;zrównoważony rozwój`;
const CB=[['I.1',3,'Składniki nieorganiczne'],['I.2',4,'Składniki organiczne'],['II',14,'Komórka'],['III.1',2,'Zasady metabolizmu'],['III.2',2,'Przenośniki'],['III.3',5,'Enzymy'],['III.4',5,'Fotosynteza'],['III.5',7,'Pozyskiwanie energii'],['IV',8,'Podziały komórkowe'],['V',3,'Klasyfikacja'],['VI',5,'Bakterie i archeowce'],['VII',5,'Grzyby'],['VIII',6,'Protisty'],['IX.1',2,'Rośliny pierwotnie wodne'],['IX.2',8,'Rośliny lądowe'],['IX.3',7,'Gospodarka wodna i mineralna'],['IX.4',5,'Odżywianie roślin'],['IX.5',6,'Rozmnażanie roślin'],['IX.6',4,'Wzrost i rozwój roślin'],['IX.7',2,'Reakcja na bodźce'],['X',4,'Różnorodność zwierząt'],['XI.1',7,'Zasady budowy zwierząt'],['XI.2.1',14,'Odżywianie się'],['XI.2.2',7,'Odporność'],['XI.2.3',19,'Wymiana gazowa i krążenie'],['XI.2.4',8,'Wydalanie'],['XI.2.5',9,'Regulacja hormonalna'],['XI.2.6',13,'Regulacja nerwowa'],['XI.2.7',13,'Poruszanie się'],['XI.2.8',4,'Pokrycie ciała'],['XI.2.9',15,'Rozmnażanie i rozwój'],['XII',7,'Wirusy'],['XIII',7,'Ekspresja informacji genetycznej'],['XIV.1',8,'Dziedziczenie cech'],['XIV.2',9,'Zmienność'],['XV',13,'Biotechnologia'],['XVI',16,'Ewolucja'],['XVII.1',6,'Ekologia organizmów'],['XVII.2',2,'Ekologia populacji'],['XVII.3',9,'Ekologia ekosystemu'],['XVIII',7,'Różnorodność biologiczna']];
function bioSyl(){const m={},o=[];BIO.split('\n').forEach((l,i)=>{const[d,n,q,z]=l.split('|');if(!m[d]){m[d]={id:'b'+o.length,n:d,t:[]};o.push(m[d])}m[d].t.push({id:'bf'+i,n,st:0,d:'',note:'',pr:'normalny',hard:false,q,z:z.split(';')})});return o}
const lt=(g,i)=>/^XI\.2\.\d$/.test(g)?String.fromCharCode(96+i):i;
const qAll=q=>q.split('+').flatMap(qSet);
function zRef2(t){if(sub=='fiz')return zRef(t);if(!t.q)return'';const r=t.q.split('+').map(p=>{const[g,l]=p.split(':');return g+' pkt '+l.split(',').map(x=>x.split('-').map(n=>lt(g,+n)).join('–')).join(', ')}).join('; ');
 return`<ul class="mu" style="margin:6px 0 4px;padding-left:18px">${(t.z||[]).map(z=>`<li>${esc(z)}</li>`).join('')}</ul><div class="mu" style="font-size:12px">Źródło: Dz.U. 2024 poz. 1019, zał. 1, biologia (zakres rozszerzony), wym. ${r}</div>`}
const baseSyl=s=>s=='bio'?bioSyl():s=='fiz'?phSyl():seedSyl()[s]||[];
const reqsOf=(s,q)=>!q?[]:s=='bio'?qAll(q):s=='fiz'?qSet(q):[];
function sylGaps(s){
 const cur=S.syl[s]||[],base=baseSyl(s),have=new Set(),topIds=new Set();
 cur.forEach(d=>d.t.forEach(t=>{topIds.add(t.id);reqsOf(s,t.q).forEach(x=>have.add(x))}));
 const reqs=[];let tot=0,ok=0;
 if(s=='bio')CB.forEach(([g,n,lb])=>{const m=[];for(let i=1;i<=n;i++)if(!have.has(g+':'+i))m.push(lt(g,i));tot+=n;ok+=n-m.length;reqs.push({k:g+' '+lb,n,m})});
 else if(s=='fiz')Object.entries(CNT).forEach(([r,n])=>{const m=[];for(let i=1;i<=n;i++)if(!have.has(r+':'+i))m.push(i);tot+=n;ok+=n-m.length;reqs.push({k:r+'. '+DZ[r],n,m})});
 const missSec=[],missTop=[];
 base.forEach(b=>{
  const ex=cur.find(d=>d.id==b.id||d.n==b.n);
  const mt=b.t.filter(bt=>!topIds.has(bt.id)&&(s=='bio'||s=='fiz'?reqsOf(s,bt.q).some(r=>!have.has(r)):!ex||!ex.t.some(t=>t.n==bt.n)));
  if(!ex){if(mt.length||!b.t.length)missSec.push({b,mt:mt.length?mt:b.t})}
  else if((s=='bio'||s=='fiz')&&mt.length)missTop.push({b,ex,mt});
 });
 const badReqs=reqs.filter(r=>r.m.length);
 return{tot,ok,reqs,badReqs,missSec,missTop,gap:badReqs.length>0||missSec.length>0||missTop.length>0};
}
const findTrashFor=(s,b)=>(S.trash||[]).find(x=>x.subj==s&&(x.sec.id==b.id||x.sec.n==b.n));
function insertSec(s,sec){
 const list=S.syl[s]=S.syl[s]||[],base=baseSyl(s),bIdx=base.findIndex(b=>b.id==sec.id||b.n==sec.n);
 if(list.some(d=>d.id==sec.id))sec.id='d'+Date.now()+Math.random().toString(36).slice(2,5);
 sec.t=(sec.t||[]).map(t=>findT(t.id)?{...t,id:'t'+Date.now()+Math.random().toString(36).slice(2,5)}:t);
 let idx=-1;
 if(bIdx>=0)idx=list.findIndex(d=>base.findIndex(b=>b.id==d.id||b.n==d.n)>bIdx);
 else if(sec._p!=null)idx=list.findIndex(d=>(d._p??1e9)>sec._p);
 if(idx>=0)list.splice(idx,0,sec);else list.push(sec);
 list.forEach((d,i)=>d._p=i);
}
function restoreTrash(tid,silent){
 const it=(S.trash||[]).find(x=>x.tid==tid);if(!it)return;
 S.trash=S.trash.filter(x=>x.tid!=tid);
 insertSec(it.subj,JSON.parse(JSON.stringify(it.sec)));
 if(!silent){save();render();toast('Przywrócono dział „'+it.sec.n+'”',3500)}
}
function purgeTrash(tid){
 const it=(S.trash||[]).find(x=>x.tid==tid);if(!it)return;
 const nn=it.sec.t.filter(t=>(S.notes||[]).some(n=>n.id==t.id&&n.h)).length;
 if(!confirm('Trwale usunąć dział „'+it.sec.n+'”'+(nn?' i '+nn+' powiązanych notatek':'')+'?\n\nTej operacji nie można cofnąć.'))return;
 const ids=it.sec.t.map(t=>t.id).filter(id=>!findT(id));
 S.trash=(S.trash||[]).filter(x=>x.tid!=tid);
 if(typeof NT!='undefined')NT.purge(ids);
 save();render();toast('Usunięto trwale');
}
function restoreBaseOne(s,bid){
 const g=sylGaps(s),ms=g.missSec.find(x=>x.b.id==bid),mt=g.missTop.find(x=>x.b.id==bid);
 if(ms){
  const tr=findTrashFor(s,ms.b);
  if(tr){restoreTrash(tr.tid,true);return ms.b.n}
  const cl=JSON.parse(JSON.stringify(ms.b));cl.t=JSON.parse(JSON.stringify(ms.mt));
  insertSec(s,cl);return ms.b.n;
 }
 if(mt){
  const cur=mt.ex,order=mt.b.t.map(t=>t.id);
  mt.mt.forEach(t=>{const c=JSON.parse(JSON.stringify(t));if(findT(c.id))c.id='t'+Date.now()+Math.random().toString(36).slice(2,5);cur.t.push(c)});
  cur.t.sort((a,b)=>{const ia=order.indexOf(a.id),ib=order.indexOf(b.id);return(ia<0?1e9:ia)-(ib<0?1e9:ib)});
  cur.t.forEach((t,i)=>t._p=i);
  return mt.b.n;
 }
 return null;
}
function restoreBaseDz(s,bid){const n=restoreBaseOne(s,bid);if(!n)return;save();render();toast('Przywrócono „'+n+'”',3500)}
function restoreAllBase(s){
 const g=sylGaps(s),ids=[...g.missSec.map(x=>x.b.id),...g.missTop.map(x=>x.b.id)];
 let cnt=0;ids.forEach(id=>{if(restoreBaseOne(s,id))cnt++});
 if(cnt){save();render();toast('Przywrócono brakujące działy ('+cnt+')',3500)}
}
function covV2(){
 const g=sylGaps(sub),isPod=sub=='bio'||sub=='fiz';
 if(!isPod&&!g.gap)return'';
 const missItems=[
  ...g.missSec.map(({b,mt})=>{const tr=findTrashFor(sub,b);return`<div class="row" style="padding:4px 0;border-top:1px solid var(--line)"><span><b>${esc(b.n)}</b> <span class="mu">(${mt.length} tem.${tr?' · w usuniętych, zachowa postęp':''})</span></span><button class="pr" onclick="restoreBaseDz('${sub}','${b.id}')">Przywróć dział</button></div>`}),
  ...g.missTop.map(({b,mt})=>`<div class="row" style="padding:4px 0;border-top:1px solid var(--line)"><span><b>${esc(b.n)}</b> — brak ${mt.length} tem.: <span class="mu">${mt.map(t=>esc(t.n)).join(', ')}</span></span><button onclick="restoreBaseDz('${sub}','${b.id}')">Przywróć tematy</button></div>`)
 ];
 const missCount=g.missSec.length+g.missTop.length;
 const missBlock=missCount?`<div style="margin-top:8px"><div class="row" style="margin-bottom:4px"><b>${isPod?'Brakujące działy/tematy z podstawy:':'Brakujące działy z domyślnego zakresu:'}</b>${missCount>1?`<button class="pr" onclick="restoreAllBase('${sub}')">Przywróć wszystkie (${missCount})</button>`:''}</div>${missItems.join('')}</div>`:'';
 if(!isPod)return`<div class="card alert" id="covbox"><h3>⚠ Niespójność z domyślnym zakresem</h3><div class="mu">W tym przedmiocie brakuje działów z domyślnego zestawu.</div>${missBlock}</div>`;
 const extra=(S.syl[sub]||[]).flatMap(d=>d.t).filter(t=>!t.q).length;
 const reqRows=g.reqs.map(r=>`<div class="row"><span>${esc(r.k)}</span><span>${r.n-r.m.length}/${r.n}${r.m.length?' · brak: '+r.m.join(', '):' ✓'}</span></div>`).join('');
 const badRows=g.badReqs.map(r=>`<div class="row"><span>${esc(r.k)}</span><span>${r.n-r.m.length}/${r.n} · brak: ${r.m.join(', ')}</span></div>`).join('');
 const srcNote=sub=='bio'
  ?`Tematy własne/uzupełniające: ${extra}. Wymagania odczytałem z kopii wydawcy (Nowa Era) załącznika do Dz.U. 2024 poz. 1019. Nie sprawdziłem jeszcze, czy zakres podstawowy biologii zawiera wymagania nieobecne w rozszerzonym.`
  :`Tematy własne/uzupełniające: ${extra}. Fakultatywne (${FAK.length}) są w bazie, ale nie są sprawdzane na maturze. Tekst wymagań odczytałem z kopii wydawcy załącznika do rozporządzenia (str. 309–323); oficjalny PDF CKE był dla mnie niedostępny.`;
 if(g.gap){
  return`<div class="card alert" id="covbox"><h3>⚠ Niespójność z podstawą programową</h3>
  <div class="row"><b>Pokryte wymagania: ${g.ok}/${g.tot}</b><span style="color:var(--wn)">brakuje ${g.tot-g.ok} ${g.tot-g.ok==1?'wymagania':'wymagań'}</span></div>
  ${missBlock}
  ${g.badReqs.length?`<details style="margin-top:8px"><summary class="mu" style="cursor:pointer">Brakujące wymagania szczegółowe (${g.badReqs.length})</summary><div style="margin-top:6px">${badRows}</div></details>`:''}
  <div class="mu" style="margin-top:6px">${srcNote}</div></div>`;
 }
 return`<div class="card" id="covbox"><h3>Kontrola kompletności — wymagania z podstawy</h3>
 <div class="row"><b>Pokryte wymagania: ${g.ok}/${g.tot} ✓</b><span class="mu">${sub=='bio'?CB.length+' grup':Object.keys(CNT).length+' działów'}</span></div>
 ${sub=='fiz'?`<details style="margin-top:6px"><summary class="mu" style="cursor:pointer">Pokaż wszystkie działy</summary><div style="margin-top:6px">${reqRows}</div></details>`:'<div class="mu" style="margin-top:4px">Każde wymaganie zakresu rozszerzonego ma przypisany temat.</div>'}
 <div class="mu" style="margin-top:6px">${srcNote}</div></div>`;
}
function trashV(){
 const list=(S.trash||[]).filter(x=>x.subj==sub);if(!list.length)return'';
 return`<div class="card" id="trashbox" style="margin-top:12px"><h3>Usunięte działy (${list.length})</h3>
 <div class="mu" style="margin-bottom:8px">Usunięte działy możesz przywrócić razem z postępem i notatkami albo usunąć trwale.</div>
 ${list.map(x=>{
  const nn=x.sec.t.filter(t=>(S.notes||[]).some(n=>n.id==t.id&&n.h)).length,dn=x.sec.t.filter(t=>t.st>0).length;
  return`<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><div><b>${esc(x.sec.n)}</b> <span class="mu">· ${x.sec.t.length} tem.${dn?' · '+dn+' z postępem':''}${nn?' · '+nn+' not.':''} · usunięto ${esc(x.at)}</span></div>
  <div class="f"><button class="pr" onclick="restoreTrash('${x.tid}')">Przywróć</button><button onclick="purgeTrash('${x.tid}')">Usuń trwale</button></div></div>`;
 }).join('')}</div>`;
}
const findT=id=>{for(const k in S.syl)for(const d of S.syl[k])for(const t of d.t)if(t.id==id)return t};
function openS(id){sub=id;tab='subj';render()}
function curW(){ensure();const l=SUBJ.map(x=>{const t=findT((S.cur[x[0]]||{}).t);return t?`<div class="row" style="cursor:pointer" onclick="openS('${x[0]}')"><span>${x[1]}</span><b>${esc(t.n)}</b></div>`:''}).join('');return`<div class="card" style="margin-top:12px"><h3>Aktualnie się uczę</h3>${l||'<div class="mu">Wybierz temat na stronie przedmiotu (karta przedmiotu na dashboardzie).</div>'}</div>`}
function touch(t){t.d=today();if(t.st==0)t.st=1}
function setT(id,k,v){const t=findT(id);t[k]=v;if(k=='st'){t.d=today();if(v==4){if(!t.u)t.u=today()}else delete t.u}save();render()}
function delT(id){const t=findT(id);if(!t)return;const hasN=(S.notes||[]).some(x=>x.id==id&&x.h);
 if(!confirm('Usunąć temat „'+t.n+'”?'+(hasN?' Zostanie usunięta także Twoja notatka do tego tematu.':'')+'\n\nTej operacji nie można cofnąć.'))return;
 S.syl[sub].forEach(d=>d.t=d.t.filter(t=>t.id!=id));save();render();
 if((sub=='bio'||sub=='fiz')&&sylGaps(sub).gap)toast('Usunięto temat „'+t.n+'” — niespójność z podstawą programową (możesz przywrócić poniżej)',4000)}
function addTopic(did){const v=$('#nt'+did).value.trim();if(!v)return;S.syl[sub].find(d=>d.id==did).t.push({id:'t'+Date.now(),n:v,st:0,d:'',note:'',pr:'normalny',hard:false});save();render()}
function addDz(){const v=$('#nd').value.trim();if(!v)return;S.syl[sub].push({id:'d'+Date.now(),n:v,t:[]});save();render()}
function delDz(id){const list=S.syl[sub]||[],d=list.find(x=>x.id==id);if(!d)return;const nn=d.t.filter(t=>(S.notes||[]).some(n=>n.id==t.id&&n.h)).length;
 if(!confirm('Usunąć dział „'+d.n+'” ('+d.t.length+' tematów'+(nn?', '+nn+' notatek':'')+')?\n\nDział trafi do usuniętych — będziesz mógł go przywrócić.'))return;
 S.trash=S.trash||[];S.trash.unshift({tid:'tr'+Date.now(),subj:sub,at:today(),sec:JSON.parse(JSON.stringify(d))});
 S.syl[sub]=list.filter(x=>x.id!=id);save();render();
 toast(sylGaps(sub).gap?'Usunięto dział „'+d.n+'” — niespójność z podstawą programową (możesz przywrócić)':'Usunięto dział „'+d.n+'” — możesz go przywrócić poniżej',4200)}
function setCur(k,v){S.cur[sub]=S.cur[sub]||{};S.cur[sub][k]=v;if(k=='t'&&v){const t=findT(v);if(t.st==0)t.st=1}save();render()}
function saveTop(){const c=S.cur[sub]||{},m=pdur($('#sm').value);if(!c.t||!m||m<=0){toast('Wybierz temat i podaj czas, np. 45 min');return}
 const n=new Date();S.sessions.push({id:'m'+Date.now(),src:'manual',n:'',s:ymd(n)+'T'+pad(n.getHours())+':'+pad(n.getMinutes()),m,subj:sub,k:'study',t:NAME[sub],top:c.t});touch(findT(c.t));save();render();toast('Sesja zapisana — wlicza się do celu tygodniowego')}
function topicRow(t){const id=t.id,tm=S.sessions.filter(s=>s.top==id).reduce((a,s)=>a+s.m,0);
 return`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="f">${t.hard?'★ ':''}<input type="text" style="flex:1;min-width:140px;font-weight:600" value="${esc(t.n)}" onchange="setT('${id}','n',this.value)"><select onchange="setT('${id}','st',+this.value)">${MS.map((m,i)=>`<option value="${i}" ${i==t.st?'selected':''}>${m}</option>`).join('')}</select></div>
 <div class="f mu" style="margin-top:6px"><label>Ostatnia nauka<input type="date" value="${t.d}" onchange="setT('${id}','d',this.value)"></label><label>Priorytet<select onchange="setT('${id}','pr',this.value)">${['niski','normalny','wysoki'].map(p=>`<option ${p==t.pr?'selected':''}>${p}</option>`).join('')}</select></label>
 <label style="flex-direction:row;align-items:center"><input type="checkbox" ${t.hard?'checked':''} onchange="setT('${id}','hard',this.checked)">&nbsp;trudne</label><span>Czas: ${fmt(tm)}</span>${OPR[t.q]?`<button class="pr" onclick="openTop('${id}')">Opracowanie i test</button>`:''}<button onclick="delT('${id}')">Usuń</button></div>
 ${zRef2(t)}</div>`}
function subjV(){ensure();const ws=wsOf(today()),st=wk(ws),g=goals(ws)[sub],d=st.by[sub]||0,p=g?Math.round(d/g*100):0,all=S.syl[sub].flatMap(x=>x.t),mp=prog(all),c=S.cur[sub]||{},cur=findT(c.t),
 ex=S.exams.filter(e=>e.subj==sub&&e.date>=today()).sort((a,b)=>a.date<b.date?-1:1)[0],dz=cur&&S.syl[sub].find(x=>x.t.includes(cur));
 const chips=SUBJ.map(x=>`<button class="${x[0]==sub?'on':''}" onclick="sub='${x[0]}';render()">${x[1]}</button>`).join(' ');
 const sel=`<select onchange="setCur('t',this.value)" style="max-width:100%"><option value="">— wybierz temat —</option>${S.syl[sub].map(x=>`<optgroup label="${esc(x.n)}">${x.t.map(t=>`<option value="${t.id}" ${t.id==c.t?'selected':''}>${esc(t.n)}</option>`).join('')}</optgroup>`).join('')}</select>`;
 const tree=S.syl[sub].map(x=>{const pr=prog(x.t),op=xp[x.id];return`<div class="card"><div class="row" style="cursor:pointer" onclick="xp['${x.id}']=!xp['${x.id}'];render()"><b>${op?'▾':'▸'} ${esc(x.n)}</b><span class="mu">${pr}% · ${x.t.length} tem.</span></div><div class="bar"><i style="width:${pr}%"></i></div>
 ${op?x.t.filter(fl).map(topicRow).join('')+`<div class="f" style="margin-top:8px"><input type="text" id="nt${x.id}" placeholder="Własny temat"><button onclick="addTopic('${x.id}')">Dodaj temat</button><button onclick="delDz('${x.id}')">Usuń dział</button></div>`:''}</div>`}).join('');
 const sg=sylGaps(sub);
 return`<div class="f" style="margin-bottom:12px">${chips}</div><div class="f" style="margin-bottom:12px"><span class="mu">Filtr:</span>${[['all','Wszystkie'],['0','Nie zaczęte'],['1','W trakcie'],['4','Umiem']].map(([k,n])=>`<button class="${sf==k?'on':''}" onclick="sf='${k}';render()">${n}</button>`).join(' ')}</div>
 <div class="card"><div class="row"><b>${NAME[sub]}</b><span class="big">${mp}%</span></div><div class="mu">ogólne opanowanie materiału (wg statusów tematów)</div><div class="bar"><i style="width:${mp}%"></i></div>
 <div class="mu">Ten tydzień: ${fmt(d)} / ${fmt(g)} (${p}%) · Egzamin: ${ex?ex.date+' (za '+Math.round((pd(ex.date)-pd(today()))/864e5)+' dni)':'brak'} · Przerabiany dział: ${dz?esc(dz.n):'—'} · Umiem: ${all.filter(t=>t.st==4).length}/${all.length} (${all.length?Math.round(all.filter(t=>t.st==4).length/all.length*100):0}%)</div>
 ${sg.gap?`<div style="margin-top:6px;color:var(--wn);font-size:13px">⚠ ${sub=='bio'||sub=='fiz'?`Niespójność z podstawą programową (${sg.ok}/${sg.tot} wymagań)`:'Brakuje działów z domyślnego zakresu'} — <a href="#covbox" style="color:inherit;text-decoration:underline" onclick="event.preventDefault();document.getElementById('covbox').scrollIntoView({behavior:'smooth'})">zobacz i przywróć</a></div>`:''}</div>
 <div class="card"><h3>Aktualnie się uczę</h3><div class="f"><label>Temat${sel}</label><label>Cel nauki<input type="text" value="${esc(c.g||'')}" onchange="setCur('g',this.value)"></label><label>Notatki<input type="text" value="${esc(c.n||'')}" onchange="setCur('n',this.value)"></label></div>
 <div class="f" style="margin-top:10px"><label>Zapisz sesję do tematu<input type="text" id="sm" size="10" placeholder="45 min"></label><button class="pr" onclick="saveTop()">Zapisz sesję</button><button onclick="setCur('t','')">Zakończ temat</button></div></div>
 <h3 style="margin:16px 0 8px">Zakres materiału</h3>${covV2()}${tree}<div class="f"><input type="text" id="nd" placeholder="Nowy dział"><button onclick="addDz()">Dodaj dział</button></div>${trashV()}`}
const OPR={'III.3:1-5':{
 intro:['Enzymy to biokatalizatory: przyspieszają reakcje, obniżając energię aktywacji, a same nie zużywają się w reakcji. Większość to białka, ale istnieją też rybozymy, czyli cząsteczki RNA o właściwościach katalitycznych.','Enzymy wyznaczają tempo metabolizmu, więc temat łączy się z białkami (I.2), szlakami metabolicznymi (III.1), fotosyntezą i oddychaniem (III.4–5) oraz biotechnologią (enzymy restrykcyjne, polimerazy, ligazy: XV.3).','Zanim zaczniesz: struktury białek, pojęcia substratu i produktu, energia aktywacji.'],
 cele:['opisujesz budowę enzymu (centrum aktywne, apoenzym, kofaktor)','wyjaśniasz swoistość substratową i katalizę (indukcyjne dopasowanie)','wymieniasz sposoby regulacji: aktywacja, inhibicja, sprzężenie zwrotne ujemne','przewidujesz wpływ temperatury, pH i stężenia substratu na szybkość reakcji','planujesz doświadczenie z próbą kontrolną i badawczą (katalaza; proteinaza tylko w zakresie rozszerzonym, wg ZPE)'],
 poj:[['Substrat','cząsteczka, na którą działa enzym; w reakcji przekształca się w produkt'],['Centrum aktywne','miejsce, do którego przyłącza się substrat; tworzą je grupy funkcyjne kilku aminokwasów, wiążące substrat słabymi wiązaniami (wodorowe, jonowe, hydrofobowe)'],['Apoenzym','część białkowa enzymu złożonego'],['Koenzym / grupa prostetyczna','niebiałkowe kofaktory: koenzym jest związany luźno, grupa prostetyczna trwale'],['Energia aktywacji','energia potrzebna do zapoczątkowania reakcji; enzym ją obniża'],['Swoistość substratowa','enzym działa na określony substrat dzięki dopasowaniu centrum aktywnego'],['Indukcyjne dopasowanie','centrum aktywne zmienia kształt, dopasowując się do zbliżającego się substratu'],['Inhibitor kompetycyjny','podobny do substratu, konkuruje z nim o centrum aktywne'],['Regulacja allosteryczna','regulator wiąże się poza centrum aktywnym i zmienia aktywność enzymu'],['Sprzężenie zwrotne ujemne','produkt końcowy szlaku hamuje enzym wcześniejszego etapu'],['Denaturacja','utrata struktury przestrzennej białka (np. wysoka temperatura, skrajne pH), co niszczy centrum aktywne'],['Optimum','temperatura lub pH, przy których aktywność enzymu jest największa']],
 dośw:'Katalaza rozkłada nadtlenek wodoru do wody i tlenu (pienienie od pęcherzyków O2). W doświadczeniu zmieniasz jeden czynnik (temperatura, pH, ilość enzymu), a resztę utrzymujesz stałą; próba kontrolna pozwala wykluczyć inne przyczyny zmiany.',
 mat:[['Budowa i działanie enzymów','e-podręcznik ZPE (Z biologią na ty, rozszerzony)','Budowa enzymu, swoistość substratowa, kataliza, model indukcyjnego dopasowania, apoenzym i kofaktory.','https://zpe.gov.pl/watek/LP6JF4B5G1/12/a/budowa-i-dzialanie-enzymow/DATBCU82S','podstawowy','budowa enzymu; swoistość i kataliza'],['Kataliza enzymatyczna','e-materiał ZPE (PDF), zawiera zadanie z arkusza CKE z maja 2017, poziom rozszerzony','Energia aktywacji i mechanizm działania enzymu.','https://zpe.gov.pl/pdf/PJ9ublPA0','podstawowy','swoistość i kataliza'],['Regulacja aktywności enzymów','e-materiał ZPE (PDF)','Regulacja allosteryczna, kinaza i fosfataza, regulacja szlaków; ćwiczenia ze schematami.','https://zpe.gov.pl/pdf/P56l6YyQi','podstawowy','aktywacja i inhibicja; sprzężenie zwrotne ujemne'],['Czynniki wpływające na aktywność enzymów','strona ZPE Dla nauczyciela (scenariusz lekcji z odnośnikami do materiału)','Wpływ temperatury, pH i stężenia substratu oraz doświadczenia (katalaza, proteinaza).','https://zpe.gov.pl/a/dla-nauczyciela/DNHtgtKQR','uzupełniający','wpływ temperatury, pH i stężenia substratu; doświadczenie: katalaza, proteinaza'],['Budowa, działanie i funkcje enzymów','e-materiał ZPE (PDF)','Funkcje głównych klas enzymów, przykład dehydrogenazy alkoholowej i NAD.','https://zpe.gov.pl/pdf/PUIxfIiq7','uzupełniający','budowa enzymu'],['Rybozymy – RNA o właściwościach katalitycznych','e-materiał ZPE (PDF), zakres rozszerzony','Rybozymy jako wyjątek od zasady, że enzymy są białkami.','https://zpe.gov.pl/pdf/PmfnVWswH','uzupełniający','budowa enzymu']],
 qs:[
 {lv:'p',z:'budowa enzymu',t:'one',q:'Którą cechę budowy mają wszystkie enzymy?',o:['centrum aktywne','niebiałkowy kofaktor','wyłącznie budowę białkową','trwałe wiązania kowalencyjne z substratem'],a:[0],e:'Wspólna jest obecność centrum aktywnego. Rybozymy są zbudowane z RNA, enzymy proste nie mają kofaktora, a substrat wiąże się słabymi, nietrwałymi wiązaniami.'},
 {lv:'p',z:'swoistość i kataliza',t:'one',q:'Enzym przyspiesza reakcję, ponieważ:',o:['obniża jej energię aktywacji','przesuwa stan równowagi w stronę produktów','dostarcza jej energii','zużywa się w trakcie reakcji'],a:[0],e:'Katalizator obniża energię aktywacji, nie zmienia stanu równowagi i nie zużywa się.'},
 {lv:'p',z:'budowa enzymu',t:'multi',q:'Zaznacz wszystkie zdania prawdziwe.',o:['Rybozymy są cząsteczkami RNA o aktywności katalitycznej.','Wszystkie enzymy są białkami.','Apoenzym to część białkowa enzymu złożonego.','Koenzym jest trwale związany z apoenzymem i nazywa się grupą prostetyczną.'],a:[0,2],e:'Prawdziwe: 1 i 3. Rybozymy pokazują, że nie wszystkie enzymy to białka. Koenzym jest związany luźno, a trwale związany kofaktor to grupa prostetyczna.'},
 {lv:'p',z:'swoistość i kataliza',t:'one',q:'Model indukcyjnego dopasowania zakłada, że:',o:['centrum aktywne zmienia kształt, dopasowując się do substratu','centrum aktywne ma sztywny kształt jak zamek do klucza','substrat zmienia kształt, aby pasować do enzymu','substrat może się przyłączyć w dowolnym miejscu enzymu'],a:[0],e:'W modelu indukcyjnego dopasowania zmienia się kształt centrum aktywnego. Wersja ze sztywnym kształtem to starszy model klucza i zamka.'},
 {lv:'p',z:'sprzężenie zwrotne ujemne',t:'one',q:'Na czym polega sprzężenie zwrotne ujemne w szlaku metabolicznym?',o:['produkt końcowy hamuje enzym wcześniejszego etapu','substrat aktywuje wszystkie enzymy szlaku','produkt końcowy zwiększa produkcję własnego substratu','enzymy szlaku przestają się zużywać'],a:[0],e:'Produkt końcowy hamuje wcześniejszy etap, co zapobiega jego nadmiernemu gromadzeniu.'},
 {lv:'z',z:'wpływ temperatury, pH i stężenia substratu',t:'one',q:'Do stałej ilości enzymu dodawano coraz większe stężenia substratu. Jak zmieniała się początkowa szybkość reakcji?',o:['rosła proporcjonalnie bez ograniczeń','rosła, a potem osiągnęła wartość maksymalną, bo enzym został wysycony substratem','malała, ponieważ substrat hamuje enzym','nie zmieniała się'],a:[1],e:'Przy stałej ilości enzymu szybkość rośnie, aż wszystkie centra aktywne są zajęte. Wtedy osiąga plateau.'},
 {lv:'z',z:'aktywacja i inhibicja',t:'one',q:'Inhibitor kompetycyjny obniża szybkość reakcji, ponieważ:',o:['jest podobny do substratu i zajmuje centrum aktywne','trwale niszczy strukturę I-rzędową białka','wiąże się wyłącznie z produktem reakcji','zwiększa temperaturę reakcji'],a:[0],e:'Inhibitor kompetycyjny konkuruje z substratem o centrum aktywne. Zwiększenie stężenia substratu może osłabić jego działanie.'},
 {lv:'z',z:'doświadczenie: katalaza, proteinaza',t:'one',q:'Surowa wątroba wywołała intensywne pienienie w roztworze nadtlenku wodoru. Wątroba wcześniej zagotowana prawie go nie wywołała. Który wniosek jest poprawny?',o:['wysoka temperatura zdenaturowała białko enzymu i centrum aktywne utraciło właściwą strukturę','gotowanie usunęło substrat reakcji','katalaza jest rybozymem, więc ulega zniszczeniu w wysokiej temperaturze','wysoka temperatura zwiększyła energię aktywacji reakcji'],a:[0],e:'Katalaza jest białkiem. Wysoka temperatura prowadzi do denaturacji i utraty centrum aktywnego.'},
 {lv:'z',z:'wpływ temperatury, pH i stężenia substratu',t:'multi',q:'Które czynniki mogą obniżyć aktywność enzymu?',o:['zbyt wysoka temperatura','pH znacznie odbiegające od optimum','obecność inhibitora','dodanie kofaktora niezbędnego do działania enzymu'],a:[0,1,2],e:'Aktywność obniżają: denaturacja w wysokiej temperaturze, pH poza optimum i inhibitory. Brakujący kofaktor jej przywraca.'},
 {lv:'z',z:'budowa enzymu',t:'one',q:'Po dializie preparat enzymu złożonego tracił aktywność, a po dodaniu małocząsteczkowego składnika niebiałkowego aktywność wracała. Co to oznacza?',o:['składnik jest koenzymem, związanym luźno i niezbędnym do aktywności','składnik jest grupą prostetyczną związaną trwale','apoenzym jest cząsteczką RNA','enzym działa bez kofaktora'],a:[0],e:'Dializa usuwa małe cząsteczki, więc składnik był luźno związany, czyli był koenzymem. Grupa prostetyczna zostałaby przy białku.'}]}};
let ct=null,qz={lvl:'all',ans:{},res:null};
function openTop(id){ct=id;qz={lvl:'all',ans:{},res:null};tab='topic';render()}
function setLv(l){qz={lvl:l,ans:{},res:null};render()}
function setA(i,j,m,on){const a=qz.ans[i]||[];qz.ans[i]=m?(on?[...new Set([...a,j])]:a.filter(x=>x!=j)):[j]}
const qsOf=D=>D.qs.filter(q=>qz.lvl=='all'||q.lv==qz.lvl);
function finishQ(){const t=findT(ct),qs=qsOf(OPR[t.q]);let ok=0;const items=qs.map((q,i)=>{const r=(qz.ans[i]||[]).slice().sort().join()==q.a.slice().sort().join();if(r)ok++;return r});
 const pct=Math.round(ok/qs.length*100),wrong=[...new Set(qs.filter((q,i)=>!items[i]).map(q=>q.z))],old=t.st;
 const prev=(S.tests||[]).filter(x=>x.t==t.id&&x.lvl!='p'&&x.pct>=85&&x.d!=today()).length;
 if(pct<60)t.st=2;else if(pct>=85&&qz.lvl!='p')t.st=prev?4:Math.max(t.st==2?3:t.st,3);else if(t.st==0)t.st=1;
 t.d=today();if(t.st==4&&old!=4)t.u=today();S.tests=S.tests||[];S.tests.push({t:t.id,d:today(),lvl:qz.lvl,pct,wrong});save();qz.res={pct,ok,n:qs.length,items,wrong,old,nw:t.st};render()}
function topicV(){const t=findT(ct),D=t&&OPR[t.q];if(!D)return'<div class="card">Brak opracowania</div>';const qs=qsOf(D),R=qz.res;
 const sec=(h,b,o)=>`<details class="card" ${o?'open':''}><summary style="cursor:pointer;font-weight:600">${h}</summary><div style="margin-top:10px">${b}</div></details>`;
 const ul=a=>`<ul style="margin:0;padding-left:18px">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 const lvb=[['all','Wszystkie'],['p','Podstawowy'],['z','Zastosowanie']].map(([k,n])=>`<button class="${qz.lvl==k?'on':''}" onclick="setLv('${k}')">${n}</button>`).join(' ');
 const quiz=qs.map((q,i)=>{const m=q.t=='multi',ch=qz.ans[i]||[];return`<div style="margin-bottom:16px"><b>${i+1}. ${esc(q.q)}</b> <span class="mu">${m?'(wielokrotny wybór)':''} ${q.lv=='p'?'podstawowe':'zastosowanie'}</span>`+q.o.map((o,j)=>`<label style="display:flex;gap:8px;margin:6px 0"><input type="${m?'checkbox':'radio'}" name="q${i}" ${R?'disabled':''} ${ch.includes(j)?'checked':''} onchange="setA(${i},${j},${m},this.checked)"><span>${esc(o)}${R&&q.a.includes(j)?' ✓':''}</span></label>`).join('')+(R?`<div class="mu" style="border-left:3px solid var(--${R.items[i]?'ok':'wn'});padding-left:8px">${R.items[i]?'Dobrze.':'Źle.'} ${esc(q.e)}</div>`:'')+'</div>'}).join('');
 const res=R?`<div class="card"><div class="row"><b>Wynik: ${R.pct}% (${R.ok}/${R.n})</b><span class="mu">status tematu: ${MS[R.old]}${R.old!=R.nw?' → '+MS[R.nw]:' (bez zmiany)'}</span></div>${R.wrong.length?`<div class="mu" style="margin-top:6px">Do powtórki: ${R.wrong.map(esc).join('; ')}</div>`:'<div class="mu">Brak błędów.</div>'}</div>`:'';
 const hist=(S.tests||[]).filter(x=>x.t==t.id).slice(-5).reverse().map(x=>`${x.d}: ${x.pct}% (${{all:'wszystkie',p:'podstawowy',z:'zastosowanie'}[x.lvl]})`).join(' · ');
 return`<div class="f" style="margin-bottom:12px"><button onclick="tab='subj';render()">← Przedmiot</button><b>${esc(t.n)}</b><span class="mu">status: ${MS[t.st]}</span></div>
 ${sec('Wprowadzenie',D.intro.map(p=>`<p style="margin:0 0 8px">${esc(p)}</p>`).join('')+'<div class="mu">Po opanowaniu tematu:</div>'+ul(D.cele),1)}
 ${sec('Pojęcia',`<table>${D.poj.map(p=>`<tr><td style="width:34%"><b>${esc(p[0])}</b></td><td>${esc(p[1])}</td></tr>`).join('')}</table><p class="mu">${esc(D.dośw)}</p>`)}
 ${sec('Materiały do nauki',D.mat.map(m=>`<div style="padding:8px 0;border-top:1px solid var(--line)"><a href="${m[3]}" target="_blank" rel="noopener" style="color:var(--ac)"><b>${esc(m[0])}</b></a> <span class="mu">· ${m[4]}</span><div class="mu">${esc(m[1])}</div><div>${esc(m[2])}</div><div class="mu">Zagadnienia: ${esc(m[5])}</div></div>`).join('')+'<div class="mu">Adresy i tytuły potwierdziłem w wynikach wyszukiwania ZPE; nie otwierałem każdego w przeglądarce.</div>')}
 <div class="card"><h3>Sprawdź wiedzę</h3><div class="f" style="margin-bottom:12px">${lvb}</div>${quiz}${R?'':'<button class="pr" onclick="finishQ()">Zakończ i sprawdź</button>'}${R?`<button onclick="setLv('${qz.lvl}')">Spróbuj ponownie</button>`:''}</div>${res}
 <div class="mu">Zasady statusu: wynik poniżej 60% ustawia „Wymaga powtórki”. Status „Opanowany” wymaga dwóch wyników co najmniej 85% w testach z zadaniami na zastosowanie, z różnych dni.${hist?'<br>Ostatnie wyniki: '+hist:''}</div>`}
let sf='all';
const fl=t=>sf=='all'||(sf=='0'?t.st==0:sf=='1'?t.st>=1&&t.st<=3:t.st==4);
/* ---------- kolory użytkownika (menu ⋯ → Kolory…) ----------
   Zapis: S.colors = {dark:{bg:'#rrggbb',…}, light:{…}} — osobno dla motywu ciemnego i jasnego; synchronizuje się z resztą danych. */
const COLV=[['bg','Tło','--bg'],['card','Karty i panele','--card'],['line','Linie i ramki','--line'],['tx','Tekst','--tx'],['mu','Tekst pomocniczy','--mu'],['ac','Akcent (przyciski, aktywne elementy)','--ac']];
const COLS=[...SUBJ.map(x=>[x[0],x[1],'--c-'+x[0]]),['lek','Lektury','--c-lek']];
const hexOk=v=>{v=String(v||'').trim().replace(/^#?/,'#');if(!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v))return null;return(v.length==4?'#'+[...v.slice(1)].map(c=>c+c).join(''):v).toLowerCase()};
const colCur=()=>((S.colors||{})[S.theme])||{};
function applyColors(){const r=document.documentElement.style,o=colCur();[...COLV,...COLS].forEach(c=>{r.removeProperty(c[2]);const v=hexOk(o[c[0]]);if(v)r.setProperty(c[2],v)})}
function colDefaults(){const r=document.documentElement.style,all=[...COLV,...COLS],keep={},d={};
 all.forEach(c=>{keep[c[2]]=r.getPropertyValue(c[2]);r.removeProperty(c[2])});const cs=getComputedStyle(document.documentElement);
 all.forEach(c=>d[c[0]]=hexOk(cs.getPropertyValue(c[2]))||'#000000');all.forEach(c=>{if(keep[c[2]])r.setProperty(c[2],keep[c[2]])});return d}
const colLum=h=>{const f=i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(1)+.7152*f(3)+.0722*f(5)};
function colWarn(){const el=document.getElementById('colwarn');if(!el)return;const d=colDefaults(),o=colCur(),g=k=>hexOk(o[k])||d[k];
 const a=colLum(g('tx')),b=colLum(g('bg')),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 el.textContent=ratio<3?`Uwaga: tekst na tym tle może być słabo widoczny (kontrast ${ratio.toFixed(1)}:1).`:''}
function colSet(key,v){S.colors=S.colors||{};S.colors[S.theme]=S.colors[S.theme]||{};S.colors[S.theme][key]=v;applyColors();colWarn()}
function colLive(key,val,el){const v=hexOk(val);if(!v)return;colSet(key,v);const row=el.parentNode;row.querySelector('input[type=color]').value=v;if(el.type=='color')row.querySelector('input[type=text]').value=v}
function colTxt(key,el){const v=hexOk(el.value);if(!v){toast('Nieprawidłowy kolor — wpisz np. #3a3b40');el.value=el.parentNode.querySelector('input[type=color]').value;return}
 el.value=v;colSet(key,v);el.parentNode.querySelector('input[type=color]').value=v;save()}
const colCommit=()=>save();
function colReset(){if(!confirm('Przywrócić domyślne kolory dla motywu '+(S.theme=='dark'?'ciemnego':'jasnego')+'?'))return;if(S.colors)delete S.colors[S.theme];applyColors();save();colorsPanel()}
function colClose(){const p=document.getElementById('colpanel');if(p)p.remove()}
function colorsPanel(){colClose();const m=document.querySelector('.menu');if(m)m.removeAttribute('open');const def=colDefaults(),cur=colCur();
 const row=c=>{const v=hexOk(cur[c[0]])||def[c[0]];
  return`<div style="display:flex;align-items:center;gap:10px;padding:5px 0"><input type="color" value="${v}" style="width:42px;height:32px;padding:2px;flex:none" oninput="colLive('${c[0]}',this.value,this)" onchange="colCommit()">
  <input type="text" value="${v}" maxlength="7" spellcheck="false" style="width:94px;font-family:monospace" oninput="colLive('${c[0]}',this.value,this)" onchange="colTxt('${c[0]}',this)">
  <span style="flex:1;min-width:0">${esc(c[1])}</span><small class="mu" title="kolor domyślny">${def[c[0]]}</small></div>`};
 const p=document.createElement('div');p.id='colpanel';p.className='ov';p.setAttribute('onclick','if(event.target==this)colClose()');
 p.innerHTML=`<div class="sheet"><h2>Kolory</h2><div class="mu" style="margin-bottom:10px">Motyw ${S.theme=='dark'?'ciemny':'jasny'} (drugi motyw ma osobne ustawienia). Wybierz próbnik albo wpisz kod HEX, np. <b>#3a3b40</b>. Zmiany działają od razu i zapisują się razem z danymi.</div>
 <h3 style="margin:12px 0 4px">Interfejs</h3>${COLV.map(row).join('')}<h3 style="margin:16px 0 4px">Przedmioty (kolory w planie i na liście)</h3>${COLS.map(row).join('')}
 <div id="colwarn" class="mu" style="margin-top:10px;min-height:18px;color:var(--wn)"></div>
 <div class="f" style="margin-top:12px"><button onclick="colReset()">Przywróć domyślne</button><button class="pr" onclick="colClose()">Gotowe</button></div><button class="x" onclick="colClose()" aria-label="Zamknij">✕</button></div>`;
 document.body.appendChild(p);colWarn()}
document.addEventListener('keydown',e=>{if(e.key=='Escape')colClose()});
const TABS=[['dash','Dzisiaj','◷'],['plan','Plan','▦'],['subj','Przedmioty','☰'],['sessions','Sesje','⟲']];
const views={dash:()=>dash(),plan:()=>planV(),sessions:()=>sessions(),subj:()=>subjV(),topic:()=>topicV()};
function go(t){tab=t;render();scrollTo(0,0)}
function render(){document.documentElement.dataset.theme=S.theme;applyColors();const act=tab=='topic'?'subj':tab;
 $('#app').innerHTML=`<header class="top"><b class="brand">Study OS</b>
 <nav class="tabs">${TABS.map(t=>`<button class="${act==t[0]?'on':''} ${t[0]=='sessions'?'minor':''}" onclick="go('${t[0]}')"><i>${t[2]}</i><span>${t[1]}</span></button>`).join('')}</nav><span class="sp"></span>${window.Sync?Sync.badge():''}
 <details class="menu"><summary>⋯</summary><div><button onclick="S.theme=S.theme=='dark'?'light':'dark';save();render()">Motyw: jasny / ciemny</button><button onclick="colorsPanel()">Kolory…</button><button onclick="exportD()">Eksport kopii</button>
 <button onclick="document.getElementById('bk').click()">Import kopii</button>${window.Sync?Sync.menu():''}</div></details><input id="bk" type="file" accept=".json" hidden onchange="importD(this.files[0])"></header>`+runBar()+`<main>${views[tab]()}</main>`+modals()}
