/* Study OS — lektury do matury (język polski).
   Źródło listy: podstawa programowa MEN dla liceum ogólnokształcącego i technikum (zpe.gov.pl), rok szkolny 2025/2026.
   [epoka, autor, tytuł, fragmenty?, tylko rozszerzenie?]. Kolejność wierszy = identyfikatory (lk01…) — nie przestawiaj,
   nowe pozycje dopisuj na końcu. Statusy użytkownika: S.books = [{id, st: 1 czytam | 2 przeczytane, d: data}] (+ własne pozycje u:1). */
const LEK_EP=['Starożytność i Biblia','Średniowiecze','Renesans','Barok','Oświecenie','Romantyzm','Pozytywizm','Młoda Polska','Dwudziestolecie','Wojna i okupacja','Po 1945','Po 1989','Poezja – wybrani poeci','Z podstawówki (też na maturze)','Własne lektury'];
const LEK=[
 [0,'','Biblia (Księga Rodzaju, Hioba, Koheleta, Pieśń nad Pieśniami, Psalmy, Apokalipsa)',1],
 [0,'Jan Parandowski','Mitologia, cz. I Grecja'],[0,'Homer','Iliada',1],[0,'Sofokles','Antygona'],[0,'Horacy','wybrane utwory',1],[0,'Homer','Odyseja',1,1],
 [1,'','Bogurodzica'],[1,'','Lament świętokrzyski',1],[1,'','Rozmowa Mistrza Polikarpa ze Śmiercią',1],[1,'','Pieśń o Rolandzie',1],[1,'Dante Alighieri','Boska Komedia',1,1],
 [2,'Jan Kochanowski','wybrane pieśni (I 9, II 5) i treny IX, X, XI',1],[2,'William Szekspir','Makbet'],[2,'Jan Kochanowski','Treny (cały cykl)',0,1],[2,'William Szekspir','Hamlet',0,1],
 [3,'','wybrane wiersze poetów baroku',1],[3,'Molier','Skąpiec'],
 [4,'Ignacy Krasicki','wybrana satyra',1],[4,'Ignacy Krasicki','Hymn do miłości ojczyzny'],
 [5,'Adam Mickiewicz','Dziady cz. III'],[5,'Adam Mickiewicz','wybrane ballady (w tym Romantyczność)',1],[5,'Adam Mickiewicz','Oda do młodości, Sonety krymskie i inne wiersze',1],
 [5,'Juliusz Słowacki','Kordian',0,1],[5,'','wybrane utwory poetyckie europejskiego romantyzmu',1,1],[5,'Cyprian Kamil Norwid','Fortepian Szopena',0,1],
 [6,'Bolesław Prus','Lalka'],[6,'Fiodor Dostojewski','Zbrodnia i kara'],[6,'Henryk Sienkiewicz','Potop',1],
 [6,'','powieść realistyczna do wyboru: Balzac „Ojciec Goriot”, Dickens „Klub Pickwicka”, Gogol „Martwe dusze” lub Flaubert „Pani Bovary”',0,1],
 [7,'Stanisław Wyspiański','Wesele'],[7,'Władysław Reymont','Chłopi',1],
 [8,'Stefan Żeromski','Przedwiośnie'],[8,'Witold Gombrowicz','Ferdydurke',1],[8,'Michaił Bułhakow','Mistrz i Małgorzata',0,1],[8,'Stanisław Ignacy Witkiewicz','Szewcy',0,1],
 [8,'Franz Kafka','Proces',1,1],[8,'Bruno Schulz','Sklepy cynamonowe (wybrane opowiadania)',1,1],
 [9,'Tadeusz Borowski','Proszę państwa do gazu'],[9,'Gustaw Herling-Grudziński','Inny świat',1],[9,'Albert Camus','Dżuma'],
 [10,'Hanna Krall','Zdążyć przed Panem Bogiem'],[10,'George Orwell','Rok 1984'],[10,'Sławomir Mrożek','Tango'],[10,'Marek Nowakowski','Górą „Edek” (z tomu Prawo prerii)',1],
 [10,'Tadeusz Konwicki','Mała apokalipsa',0,1],[10,'Janusz Głowacki','Antygona w Nowym Jorku',0,1],[10,'Sławomir Mrożek','wybrane opowiadanie',1,1],[10,'Herling-Grudziński / Herbert','wybrany esej',1,1],
 [11,'Andrzej Stasiuk','Miejsce (z tomu Opowieści galicyjskie)',1],[11,'Olga Tokarczuk','Profesor Andrews w Warszawie (z tomu Gra na wielu bębenkach)',1],[11,'Ryszard Kapuściński','Podróże z Herodotem',1],
 [12,'Krzysztof Kamil Baczyński','wybrane wiersze',1],[12,'Miron Białoszewski','wybrane wiersze',1],[12,'Józef Czechowicz','wybrane wiersze',1],[12,'Zbigniew Herbert','wybrane wiersze',1],
 [12,'Bolesław Leśmian','wybrane wiersze',1],[12,'Czesław Miłosz','wybrane wiersze',1],[12,'Cyprian Kamil Norwid','wybrane wiersze',1],[12,'Maria Pawlikowska-Jasnorzewska','wybrane wiersze',1],
 [12,'Halina Poświatowska','wybrane wiersze',1],[12,'Kazimierz Przerwa-Tetmajer','wybrane wiersze',1],[12,'Tadeusz Różewicz','wybrane wiersze',1],[12,'Juliusz Słowacki','wybrane wiersze (w tym Testament mój)',1],
 [12,'Leopold Staff','wybrane wiersze',1],[12,'Wisława Szymborska','wybrane wiersze',1],[12,'Julian Tuwim','wybrane wiersze',1],
 [12,'Stanisław Barańczak','wybrane wiersze',1,1],[12,'Czesław Miłosz','Traktat moralny',1,1],[12,'Julian Przyboś','wybrane wiersze',1,1],
 [13,'Adam Mickiewicz','Dziady cz. II'],[13,'Adam Mickiewicz','Pan Tadeusz (księgi I, II, IV, X, XI, XII)',1],[13,'Aleksander Fredro','Zemsta'],[13,'Juliusz Słowacki','Balladyna'],
 [13,'Jan Kochanowski','treny i pieśni (wybór)',1],[13,'Ignacy Krasicki','bajki (wybór)',1]
];
const LEKS=LEK.map((x,i)=>({id:'lk'+String(i+1).padStart(2,'0'),e:x[0],a:x[1],t:x[2],f:!!x[3],r:!!x[4]}));
const LEKM=Object.fromEntries(LEKS.map(b=>[b.id,b]));
const LST=['Do przeczytania','Czytam','Przeczytana'];
const BKS=()=>S.books=S.books||[];
const bookOf=id=>{if(!id)return null;const r=BKS().find(x=>x.id==id);if(LEKM[id])return{...LEKM[id],st:r?r.st:0,d:r?r.d:''};
 return r&&r.u?{id:r.id,e:14,a:r.a||'',t:r.t,f:false,r:false,u:1,st:r.st||0,d:r.d||''}:null};
const bookLabel=b=>(b.a?b.a+' — ':'')+b.t;
const allBooks=()=>[...LEKS.map(b=>bookOf(b.id)),...BKS().filter(x=>x.u).map(x=>bookOf(x.id))];
/* nazwa tematu albo lektury powiązanej z blokiem/sesją (pole top) */
const topN=e=>{const t=findT(e.top);if(t)return t.n;const b=bookOf(e.top);return b?bookLabel(b):''};
function setBook(id,st,quiet){const L=BKS();let r=L.find(x=>x.id==id);
 if(!r){if(!st)return;r={id,st:0,d:''};L.push(r)}
 r.st=st;r.d=today();if(!st&&!r.u)S.books=L.filter(x=>x!==r);
 save();if(!quiet)render()}
const lekCycle=id=>setBook(id,((bookOf(id)||{st:0}).st+1)%3);
function lekAdd(){const a=$('#lk_a').value.trim(),t=$('#lk_t').value.trim();if(!t){toast('Podaj tytuł lektury');return}
 BKS().push({id:'lc'+Date.now(),u:1,a,t,st:0,d:''});save();render();toast('Dodano do „Własne lektury”')}
function lekDel(id){if(!confirm('Usunąć tę lekturę z listy? Zaplanowane bloki stracą powiązanie z nią.'))return;S.books=BKS().filter(x=>x.id!=id);save();render()}
function planBook(id){newEv(today(),'20:00','read');medit.top=id;render()}

let lekF='all',lekR=true,lekOpen={};
function lekRow(b,nxt){const e=nxt[b.id];
 return`<div class="lk st${b.st}"><button class="lks" onclick="lekCycle('${b.id}')" title="Kliknij, by zmienić status: do przeczytania → czytam → przeczytana">${['○','◐','●'][b.st]}</button>
 <div class="lkt"><div>${b.a?'<span class="mu">'+esc(b.a)+'</span> ':''}<b>${esc(b.t)}</b>${b.r?' <span class="bd">R</span>':''}${b.f?' <span class="mu">(fragm.)</span>':''}</div>
 <div class="mu">${LST[b.st]}${b.st==2&&b.d?' · '+b.d:''}${e?' · plan: '+dlab(e.d)+', '+e.t:''}</div></div>
 <div class="f"><button onclick="planBook('${b.id}')" title="Zaplanuj czytanie w kalendarzu">▦</button>${b.u?`<button onclick="lekDel('${b.id}')" title="Usuń z listy">✕</button>`:''}</div></div>`}
function lekPanel(){const all=allBooks().filter(b=>lekR||!b.r),n=all.length,dn=all.filter(b=>b.st==2).length,rd=all.filter(b=>b.st==1).length;
 const nxt={};evs(today(),addD(today(),60)).forEach(e=>{if(e.kind=='read'&&e.top&&!nxt[e.top])nxt[e.top]=e});
 const flt=[['all','Wszystkie'],[0,'Do przeczytania'],[1,'Czytam'],[2,'Przeczytane']];
 const groups=LEK_EP.map((name,i)=>{const inG=all.filter(b=>b.e==i),items=inG.filter(b=>lekF==='all'||b.st===lekF);if(!items.length)return'';
  return`<details class="lg" ${lekOpen[i]===false?'':'open'} ontoggle="lekOpen[${i}]=this.open"><summary><b>${name}</b><span class="mu">${inG.filter(b=>b.st==2).length}/${inG.length}</span></summary>${items.map(b=>lekRow(b,nxt)).join('')}</details>`}).join('');
 return`<aside class="card lek"><h3>Lektury do matury</h3><div class="mu">Przeczytane ${dn} z ${n} · czytam ${rd}</div><div class="bar thin"><i style="width:${n?Math.round(dn/n*100):0}%"></i></div>
 <div class="chips" style="margin:8px 0">${flt.map(([k,t])=>`<button class="${lekF===k?'on':''}" onclick="lekF=${typeof k=='string'?`'${k}'`:k};render()">${t}</button>`).join('')}</div>
 <label class="chk"><input type="checkbox" ${lekR?'checked':''} onchange="lekR=this.checked;render()"> pokaż też pozycje tylko z rozszerzenia (R)</label>
 <div style="margin-top:8px">${groups||'<div class="mu">Brak pozycji dla tego filtra</div>'}</div>
 <details class="lg"><summary><b>+ Dodaj własną lekturę</b></summary><div class="f" style="margin-top:8px"><label>Autor<input id="lk_a" type="text"></label><label>Tytuł<input id="lk_t" type="text"></label><button class="pr" onclick="lekAdd()">Dodaj</button></div></details>
 <div class="mu" style="margin-top:10px">Źródło: podstawa programowa MEN dla liceum i technikum (zpe.gov.pl), rok szkolny 2025/2026. R — tylko zakres rozszerzony. Jeśli Twoja szkoła lub rocznik ma inną listę, dodaj własne pozycje.</div></aside>`}

/* strona „Język polski” w Przedmiotach: dotychczasowy widok + z boku lektury */
{const base=subjV;subjV=function(){const h=base();return sub=='pol'?`<div class="polgrid"><div>${h}</div>${lekPanel()}</div>`:h}}
