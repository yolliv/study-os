/* Study OS — pełne notatki do tematów (Przedmioty → temat → „📝 Notatki”).
   Edytor tekstu z formatowaniem, zdjęciami i linkami. Zapis: S.notes = [{id: id tematu, h: HTML, u: czas zapisu}].
   HTML jest czyszczony (whitelist znaczników) przy zapisie i przy wyświetlaniu. Zdjęcia są zmniejszane (max 1000 px, JPEG)
   i trzymane w notatce jako data: URL — dlatego notatka ma limit rozmiaru (patrz NT.MAX). */
const NT={mode:false,edit:false,sel:null,tm:0,dirty:false,MAX:2.5e6,
 notes(){return S.notes=S.notes||[]},
 find(id){return this.notes().find(x=>x.id==id)},
 subjOf(id){for(const k in S.syl)for(const sec of S.syl[k])if(sec.t.some(t=>t.id==id))return{k,sec};return null},
 kb(n){return n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB'},
 total(){return this.notes().reduce((a,x)=>a+(x.h||'').length,0)},
 open(id){const w=this.subjOf(id);if(!w)return;this.flush();sub=w.k;xp[w.sec.id]=true;ct=id;this.mode=true;const n=this.find(id);this.edit=!(n&&n.h);tab='topic';render();scrollTo(0,0)},
 back(){this.flush();this.mode=false;const w=this.subjOf(ct);if(w)sub=w.k;tab='subj';render();scrollTo(0,0)},
 setEdit(on){this.flush();this.edit=on;render()},

 /* ---------- bezpieczne HTML ---------- */
 clean(html){const doc=new DOMParser().parseFromString('<body>'+(html||'')+'</body>','text/html'),out=document.createElement('div');NT.walk(doc.body,out);return out.innerHTML},
 walk(src,dst){const TAG={H1:'h2',H2:'h2',H3:'h3',H4:'h3',H5:'h3',H6:'h3',P:'p',DIV:'div',B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',MARK:'mark',UL:'ul',OL:'ol',LI:'li',BLOCKQUOTE:'blockquote',CODE:'code',PRE:'pre',SUB:'sub',SUP:'sup'};
  const DROP=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SELECT|TEXTAREA|SVG|CANVAS|VIDEO|AUDIO|LINK|META|NOSCRIPT|TEMPLATE|HEAD|TITLE)$/;
  for(const n of src.childNodes){
   if(n.nodeType==3){dst.appendChild(document.createTextNode(n.nodeValue));continue}if(n.nodeType!=1)continue;const tg=n.tagName;if(DROP.test(tg))continue;
   if(tg=='IMG'){const s=(n.getAttribute('src')||'').trim();if(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]+$/i.test(s)||/^https:\/\//i.test(s)){const i=document.createElement('img');i.setAttribute('src',s);const a=n.getAttribute('alt');if(a)i.setAttribute('alt',a.slice(0,200));dst.appendChild(i)}continue}
   if(tg=='BR'||tg=='HR'){dst.appendChild(document.createElement(tg.toLowerCase()));continue}
   if(tg=='A'){const h=(n.getAttribute('href')||'').trim();if(/^(https?:|mailto:)/i.test(h)){const a=document.createElement('a');a.setAttribute('href',h);a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer');NT.walk(n,a);dst.appendChild(a)}else NT.walk(n,dst);continue}
   if(tg=='SPAN'||tg=='FONT'){ // styl z wklejonego tekstu -> proste znaczniki
    const st=(n.getAttribute('style')||'').toLowerCase();let cur=dst;const wrap=t=>{const e=document.createElement(t);cur.appendChild(e);cur=e};
    if(/font-weight:\s*(bold|[6-9]00)/.test(st))wrap('b');if(/font-style:\s*italic/.test(st))wrap('i');if(/text-decoration[^;]*underline/.test(st))wrap('u');if(/text-decoration[^;]*line-through/.test(st))wrap('s');
    NT.walk(n,cur);continue}
   const t=TAG[tg];if(t){const e=document.createElement(t);NT.walk(n,e);dst.appendChild(e)}else NT.walk(n,dst)}},
 isEmpty(h){const d=document.createElement('div');d.innerHTML=h;return !d.textContent.trim()&&!d.querySelector('img,hr')},

 /* ---------- zapis ---------- */
 input(){this.dirty=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.flush(),700);const s=document.getElementById('ntst');if(s)s.textContent='Zapisywanie…'},
 flush(){clearTimeout(this.tm);const ed=document.getElementById('ned');if(!ed||!this.dirty)return;this.dirty=false;
  const id=ed.dataset.tid,h=this.clean(ed.innerHTML),L=this.notes(),r=L.find(x=>x.id==id);
  if(this.isEmpty(h)){if(r)S.notes=L.filter(x=>x!==r)}else if(r){if(r.h===h)return;r.h=h;r.u=new Date().toISOString()}else L.push({id,h,u:new Date().toISOString()});
  save();const s=document.getElementById('ntst');if(s)s.textContent='Zapisano ✓ · '+this.kb(h.length)},

 /* ---------- polecenia edytora ---------- */
 /* przygotowanie edytora do polecenia: przywraca zaznaczenie TYLKO jeśli edytor je zgubił (lista stylów, okienko linku, dotyk) */
 prep(){const ed=document.getElementById('ned');if(!ed)return null;const s=getSelection(),ok=document.activeElement===ed&&s.rangeCount&&ed.contains(s.anchorNode);
  if(!ok){ed.focus();if(this.sel){s.removeAllRanges();s.addRange(this.sel.cloneRange())}}return ed},
 /* polecenia zmieniające blok (lista, nagłówek, cytat) potrafią przenieść kursor na początek wiersza — odtwarzamy jego miejsce w tekście */
 keepCaret(fn){const s=getSelection(),ed=document.getElementById('ned');if(!ed||!s.rangeCount||!s.isCollapsed){fn();return}
  const r=s.getRangeAt(0),BL='p,div,li,h2,h3,blockquote,pre';let b=r.startContainer;b=b.nodeType==3?b.parentNode:b;b=b.closest(BL);if(!b||!ed.contains(b))b=ed;
  const rr=document.createRange();rr.setStart(r.startContainer,r.startOffset);rr.setEnd(b,b.childNodes.length);const after=rr.toString().length;
  fn();const s2=getSelection();if(!s2.rangeCount)return;let n=s2.getRangeAt(0).startContainer;n=n.nodeType==3?n.parentNode:n;let nb=n.closest(BL);if(!nb||!ed.contains(nb))nb=ed;
  const tw=document.createTreeWalker(nb,NodeFilter.SHOW_TEXT),tx=[];let tot=0;while(tw.nextNode()){tx.push(tw.currentNode);tot+=tw.currentNode.nodeValue.length}
  let want=Math.max(0,tot-after);for(const t of tx){if(want<=t.nodeValue.length){const nr=document.createRange();nr.setStart(t,want);nr.collapse(true);s2.removeAllRanges();s2.addRange(nr);return}want-=t.nodeValue.length}},
 cmd(c,v){const ed=this.prep();if(!ed)return;try{document.execCommand('styleWithCSS',false,false)}catch(e){}
  const run=()=>document.execCommand(c,false,v==null?null:v);if(/^(insertUnorderedList|insertOrderedList|formatBlock)$/.test(c))this.keepCaret(run);else run();this.input()},
 block(tag){this.cmd('formatBlock','<'+tag+'>')},
 mark(){const ed=this.prep();if(!ed)return;const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0);
  let n=r.commonAncestorContainer;n=n.nodeType==3?n.parentNode:n;const m=n.closest&&n.closest('mark');
  if(m&&ed.contains(m)){while(m.firstChild)m.parentNode.insertBefore(m.firstChild,m);m.remove()}
  else if(s.isCollapsed){toast('Zaznacz tekst, który chcesz wyróżnić');return}
  else{const mk=document.createElement('mark');try{mk.appendChild(r.extractContents());r.insertNode(mk)}catch(e){return}}
  s.removeAllRanges();this.sel=null;this.input()},
 link(){const ed=document.getElementById('ned');if(!ed)return;const txt=this.sel?this.sel.toString():'';let u=prompt('Adres linku (http://, https:// lub mailto:)','https://');if(!u)return;u=u.trim();
  if(!/^(https?:|mailto:)/i.test(u)){if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;else{toast('Nieprawidłowy adres linku');return}}
  this.prep();if(txt)document.execCommand('createLink',false,u);else document.execCommand('insertHTML',false,`<a href="${esc(u)}">${esc(u)}</a>`);this.input()},
 pick(){const f=document.getElementById('ntf');if(f)f.click()},
 toData(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=1000;let w=im.naturalWidth,h=im.naturalHeight;if(w>M){h=Math.round(h*M/w);w=M}const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.72))};
  im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Nie udało się wczytać zdjęcia'))};im.src=url})},
 async files(list){for(const f of [...list])if(/^image\//.test(f.type))await this.addImg(f)},
 async addImg(f){const ed=document.getElementById('ned');if(!ed)return;let d;try{d=await this.toData(f)}catch(e){toast('Nie udało się wczytać zdjęcia');return}
  if(ed.innerHTML.length+d.length>this.MAX){toast('Ta notatka jest już bardzo duża — nie dodaję kolejnego zdjęcia. Podziel treść na kilka tematów.');return}
  const s=getSelection();let r=this.sel&&ed.contains(this.sel.startContainer)?this.sel.cloneRange():null;if(!r){r=document.createRange();r.selectNodeContents(ed);r.collapse(false)}
  r.collapse(false);const im=document.createElement('img'),br=document.createElement('br');im.setAttribute('src',d);im.setAttribute('alt','');r.insertNode(br);r.insertNode(im);r.setStartAfter(br);r.collapse(true);
  s.removeAllRanges();s.addRange(r);this.sel=r.cloneRange();this.input()},
 paste(e){const cd=e.clipboardData;if(!cd)return;const im=[...(cd.files||[])].filter(f=>/^image\//.test(f.type));
  if(im.length){e.preventDefault();this.files(im);return}
  e.preventDefault();const h=cd.getData('text/html');if(h)document.execCommand('insertHTML',false,this.clean(h));else document.execCommand('insertText',false,cd.getData('text/plain'));this.input()},
 drop(e){const im=[...((e.dataTransfer&&e.dataTransfer.files)||[])].filter(f=>/^image\//.test(f.type));if(im.length){e.preventDefault();this.files(im)}},

 /* ---------- widok ---------- */
 zoom(src){const o=document.createElement('div');o.id='ntz';o.className='ov';o.setAttribute('onclick','this.remove()');o.innerHTML='<img style="max-width:96vw;max-height:92vh;border-radius:10px" src="'+src.replace(/"/g,'&quot;')+'">';document.body.appendChild(o)},
 viewClick(e){if(e.target.tagName=='IMG')this.zoom(e.target.src)},
 view(){const t=findT(ct),w=t&&this.subjOf(ct);if(!t||!w){this.mode=false;return'<div class="card">Nie znaleziono tematu.</div>'}
  const n=this.find(ct),html=n?n.h:'',tot=this.total();
  const head=`<div class="row" style="margin-bottom:10px"><button onclick="NT.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>`;
  const info=`<div class="mu" style="margin-top:8px">Rozmiar tej notatki: ${this.kb(html.length)} · wszystkie notatki: ${this.kb(tot)}${tot>3.5e6?' — <b style="color:var(--wn)">zbliżasz się do limitu pamięci przeglądarki (ok. 5 MB na wszystkie dane)</b>':''}</div>`;
  if(!this.edit)return head+(html?`<div class="nt-doc nt-view" onclick="NT.viewClick(event)">${this.clean(html)}</div>`:'<div class="card mu">Brak notatek do tego tematu.</div>')+`<div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">${html?'Edytuj':'Napisz notatkę'}</button></div>`+info;
  const B=(l,ti,c)=>`<button type="button" title="${ti}" onmousedown="event.preventDefault()" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  return head+`<div class="nt-bar" id="ntbar">
   <select onchange="NT.block(this.value);this.selectedIndex=0" title="Styl akapitu"><option value="" selected>Styl…</option><option value="p">Zwykły tekst</option><option value="h2">Nagłówek</option><option value="h3">Podnagłówek</option><option value="blockquote">Cytat</option></select>${sep}
   ${B('<b>B</b>','Pogrubienie (Ctrl+B)',"NT.cmd('bold')")}${B('<i>I</i>','Kursywa (Ctrl+I)',"NT.cmd('italic')")}${B('<u>U</u>','Podkreślenie (Ctrl+U)',"NT.cmd('underline')")}${B('<s>S</s>','Przekreślenie',"NT.cmd('strikeThrough')")}${B('🖍','Wyróżnienie (zaznacz tekst; kliknij ponownie, by usunąć)',"NT.mark()")}${sep}
   ${B('• Lista','Lista punktowana',"NT.cmd('insertUnorderedList')")}${B('1. Lista','Lista numerowana',"NT.cmd('insertOrderedList')")}${B('―','Linia pozioma',"NT.cmd('insertHorizontalRule')")}${sep}
   ${B('🔗','Wstaw link',"NT.link()")}${B('⛓✕','Usuń link',"NT.cmd('unlink')")}${B('🖼 Zdjęcie','Dodaj zdjęcie (możesz też wkleić lub przeciągnąć)',"NT.pick()")}${sep}
   ${B('↶','Cofnij',"NT.cmd('undo')")}${B('↷','Ponów',"NT.cmd('redo')")}${B('Tx','Usuń formatowanie zaznaczenia',"NT.cmd('removeFormat')")}</div>
  <div id="ned" class="nt-doc nt-ed" contenteditable="true" spellcheck="true" data-tid="${t.id}" data-ph="Zacznij pisać notatkę… Wklej lub przeciągnij tu zdjęcia, użyj paska narzędzi powyżej." oninput="NT.input()" onblur="NT.flush()" onpaste="NT.paste(event)" ondrop="NT.drop(event)">${this.clean(html)}</div>
  <input type="file" id="ntf" accept="image/*" multiple hidden onchange="NT.files(this.files);this.value=''">
  <div class="row" style="margin-top:10px"><span id="ntst" class="mu">${n?'Zapisano ✓ · '+this.kb(html.length):'Notatka zapisuje się automatycznie'}</span><button class="pr" onclick="NT.setEdit(false)">Gotowe</button></div>`+info}};

/* style edytora (wstrzyknięte, żeby nie zmieniać style.css) */
if(document.head){const st=document.createElement('style');st.textContent=`
.nt-bar{display:flex;gap:4px;flex-wrap:wrap;align-items:center;position:sticky;top:8px;z-index:6;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;margin-bottom:10px}
.nt-bar button,.nt-bar select{padding:5px 10px;min-width:34px}.nt-bar .sep{width:1px;height:22px;background:var(--line);margin:0 4px}
.nt-doc{line-height:1.6;font-size:16px;overflow-wrap:anywhere}.nt-view{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.nt-ed{min-height:320px;outline:none;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}.nt-ed:focus{border-color:var(--ac)}
.nt-ed:empty:before{content:attr(data-ph);color:var(--mu);pointer-events:none}
.nt-doc h2{font-size:20px;margin:16px 0 8px}.nt-doc h3{font-size:17px;margin:14px 0 6px}.nt-doc p,.nt-doc div{margin:0 0 8px}
.nt-doc ul,.nt-doc ol{margin:6px 0 10px;padding-left:24px}.nt-doc blockquote{margin:10px 0;padding:4px 14px;border-left:3px solid var(--ac);color:var(--mu)}
.nt-doc mark{background:color-mix(in srgb,var(--c-fiz) 45%,transparent);color:inherit;border-radius:3px;padding:0 2px}
.nt-doc a{color:var(--ac);text-decoration:underline}.nt-doc code{font-family:ui-monospace,monospace;background:var(--line);border-radius:4px;padding:0 4px}
.nt-doc img{max-width:100%;height:auto;border-radius:10px;display:block;margin:10px 0}.nt-view img{cursor:zoom-in}.nt-doc hr{border:0;border-top:1px solid var(--line);margin:14px 0}
@media(max-width:760px){.nt-bar{flex-wrap:nowrap;overflow-x:auto}.nt-bar button,.nt-bar select{flex:none}.nt-ed{min-height:240px;padding:12px}}`;document.head.appendChild(st)}

/* zapamiętanie zaznaczenia w edytorze (przyciski paska nie mogą go gubić) i zapis przy wyjściu */
document.addEventListener('selectionchange',()=>{const ed=document.getElementById('ned');if(!ed)return;const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))NT.sel=s.getRangeAt(0).cloneRange()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const z=document.getElementById('ntz');if(z)z.remove()}});
window.addEventListener('pagehide',()=>NT.flush());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')NT.flush()});

/* podpięcie do istniejącej aplikacji (bez zmian w script.js) */
{const b=topicRow;topicRow=function(t){const h=b(t),has=(S.notes||[]).some(x=>x.id==t.id);
 return h.replace('<button onclick="delT(',`<button onclick="NT.open('${t.id}')" title="Pełne notatki: tekst, zdjęcia, linki">📝 Notatki${has?' •':''}</button><button onclick="delT(`)}}
{const b=topicV;topicV=function(){if(NT.mode)return NT.view();const h=b(),t=findT(ct);
 return t&&OPR[t.q]?h+`<div class="card"><button onclick="NT.open('${t.id}')">📝 Notatki do tego tematu${(S.notes||[]).some(x=>x.id==t.id)?' •':''}</button></div>`:h}}
{const b=openTop;openTop=function(id){NT.mode=false;b(id)}}
{const b=render;render=function(){NT.flush();b()}}
