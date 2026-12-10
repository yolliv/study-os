/* Study OS — pełne notatki do tematów (Przedmioty → temat → „📝 Notatki”).
   Edytor tekstu: formatowanie, kolory tekstu i zakreślacza, zwijane podpunkty, listy z wcięciami, zdjęcia, linki, cofanie/ponawianie.
   Zapis: S.notes = [{id: id tematu, h: HTML, u: czas zapisu}]. HTML jest czyszczony (whitelist) przy zapisie i wyświetlaniu.
   Zdjęcia są zmniejszane (max 1000 px, JPEG) i trzymane w notatce jako data: URL — stąd limit rozmiaru NT.MAX. */
const NT_TXT=[['c1','#d9534f','czerwony'],['c2','#d9822b','pomarańczowy'],['c3','#3f9d67','zielony'],['c4','#4a8bd6','niebieski'],['c5','#9b6fd1','fioletowy']];
const NT_HL=[['h1','#e3c34a','żółty'],['h2','#5fb77f','zielony'],['h3','#5b9bd5','niebieski'],['h4','#d77aa7','różowy'],['h5','#a58bd6','fioletowy']];
const NT={mode:false,edit:false,sel:null,tm:0,sn:0,dirty:false,MAX:2.5e6,hist:[],hp:-1,imgs:new Map(),imgList:[],
 notes(){return S.notes=S.notes||[]},
 find(id){return this.notes().find(x=>x.id==id)},
 subjOf(id){for(const k in S.syl)for(const sec of S.syl[k])if(sec.t.some(t=>t.id==id))return{k,sec};return null},
 kb(n){return n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB'},
 total(){return this.notes().reduce((a,x)=>a+(x.h||'').length,0)},
 resetHist(){this.hist=[];this.hp=-1;this.imgs=new Map();this.imgList=[]},
 open(id){const w=this.subjOf(id);if(!w)return;this.flush(true);sub=w.k;xp[w.sec.id]=true;ct=id;this.mode=true;const n=this.find(id);this.edit=!(n&&n.h);tab='topic';render();scrollTo(0,0)},
 back(){this.flush(true);this.mode=false;const w=this.subjOf(ct);if(w)sub=w.k;tab='subj';render();scrollTo(0,0)},
 setEdit(on){this.flush(true);this.edit=on;render()},
 purge(ids){if(!ids.length)return;const L=this.notes();if(L.some(n=>ids.includes(n.id))){S.notes=L.filter(n=>!ids.includes(n.id));save()}},
 /* jednorazowo: dawne krótkie pole „Notatka” przy temacie (t.note) staje się pierwszą pełną notatką — nic nie ginie */
 migrate(){if(S.noteMig)return;let n=0;for(const k in S.syl)for(const sec of S.syl[k])for(const t of sec.t){const txt=(t.note||'').trim();
  if(txt&&!this.find(t.id)){this.notes().push({id:t.id,h:'<p>'+esc(txt).replace(/\n/g,'<br>')+'</p>',u:''});n++}}
  S.noteMig=1;save();if(n)toast('Dawne krótkie notatki ('+n+') przeniesiono do nowych notatek')},

 /* ---------- bezpieczne HTML ---------- */
 clean(html){const doc=new DOMParser().parseFromString('<body>'+(html||'')+'</body>','text/html'),out=document.createElement('div');NT.walk(doc.body,out);return out.innerHTML},
 walk(src,dst){const TAG={H1:'h2',H2:'h2',H3:'h3',H4:'h3',H5:'h3',H6:'h3',P:'p',DIV:'div',B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',UL:'ul',OL:'ol',LI:'li',BLOCKQUOTE:'blockquote',CODE:'code',PRE:'pre',SUB:'sub',SUP:'sup'};
  const DROP=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SELECT|TEXTAREA|SVG|CANVAS|VIDEO|AUDIO|LINK|META|NOSCRIPT|TEMPLATE|HEAD|TITLE)$/;
  for(const n of src.childNodes){
   if(n.nodeType==3){dst.appendChild(document.createTextNode(n.nodeValue));continue}if(n.nodeType!=1)continue;const tg=n.tagName;if(DROP.test(tg))continue;
   if(tg=='IMG'){const s=(n.getAttribute('src')||'').trim();if(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]+$/i.test(s)||/^https:\/\//i.test(s)){const i=document.createElement('img');i.setAttribute('src',s);const a=n.getAttribute('alt');if(a)i.setAttribute('alt',a.slice(0,200));dst.appendChild(i)}continue}
   if(tg=='BR'||tg=='HR'){dst.appendChild(document.createElement(tg.toLowerCase()));continue}
   if(tg=='A'){const h=(n.getAttribute('href')||'').trim();if(/^(https?:|mailto:)/i.test(h)){const a=document.createElement('a');a.setAttribute('href',h);a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer');NT.walk(n,a);dst.appendChild(a)}else NT.walk(n,dst);continue}
   if(tg=='DETAILS'){const e=document.createElement('details');if(n.hasAttribute('open'))e.setAttribute('open','');NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='SUMMARY'){const e=document.createElement('summary');NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='MARK'){const e=document.createElement('mark'),c=n.getAttribute('class')||'';if(/^h[1-5]$/.test(c))e.className=c;NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='SPAN'||tg=='FONT'){const c=n.getAttribute('class')||'';
    if(tg=='SPAN'&&/^c[1-5]$/.test(c)){const e=document.createElement('span');e.className=c;NT.walk(n,e);dst.appendChild(e);continue}
    const st=(n.getAttribute('style')||'').toLowerCase();let cur=dst;const wrap=t=>{const e=document.createElement(t);cur.appendChild(e);cur=e};
    if(/font-weight:\s*(bold|[6-9]00)/.test(st))wrap('b');if(/font-style:\s*italic/.test(st))wrap('i');if(/text-decoration[^;]*underline/.test(st))wrap('u');if(/text-decoration[^;]*line-through/.test(st))wrap('s');
    NT.walk(n,cur);continue}
   const t=TAG[tg];if(t){const e=document.createElement(t);NT.walk(n,e);dst.appendChild(e)}else NT.walk(n,dst)}},
 isEmpty(h){const d=document.createElement('div');d.innerHTML=h;return !d.textContent.trim()&&!d.querySelector('img,hr,details')},

 /* ---------- zapis ---------- */
 input(){this.dirty=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.flush(),700);clearTimeout(this.sn);this.sn=setTimeout(()=>this.snap(),450);const s=document.getElementById('ntst');if(s)s.textContent='Zapisywanie…'},
 /* final=true: wyjście z edytora. Pusta treść NIGDY nie kasuje zapisanej notatki bez potwierdzenia. */
 flush(final){clearTimeout(this.tm);const ed=document.getElementById('ned');if(!ed||!this.dirty)return;
  const id=ed.dataset.tid,h=this.clean(ed.innerHTML),L=this.notes(),r=L.find(x=>x.id==id),st=document.getElementById('ntst');
  if(this.isEmpty(h)){if(!r){this.dirty=false;return}
   if(!final){if(st)st.textContent='Notatka jest pusta — zapisana wersja zostaje, dopóki jej nie usuniesz';return}
   this.dirty=false;if(confirm('Notatka jest pusta. Usunąć zapisaną notatkę do tego tematu?\n\nTej operacji nie można cofnąć.')){S.notes=L.filter(x=>x!==r);save()}return}
  this.dirty=false;if(r){if(r.h===h)return;r.h=h;r.u=new Date().toISOString()}else L.push({id,h,u:new Date().toISOString()});
  save();if(st)st.textContent='Zapisano ✓ · '+this.kb(h.length)},
 del(){const ed=document.getElementById('ned');if(!ed)return;if(!confirm('Usunąć całą notatkę do tego tematu?\n\nTej operacji nie można cofnąć.'))return;
  const id=ed.dataset.tid;S.notes=this.notes().filter(x=>x.id!=id);save();ed.innerHTML='';this.dirty=false;this.resetHist();this.snap();const st=document.getElementById('ntst');if(st)st.textContent='Notatka usunięta';toast('Notatka usunięta')},

 /* ---------- historia zmian (cofnij / ponów) ---------- */
 hEnc(h){return h.replace(/src="(data:image\/[^"]+)"/g,(m,s)=>{let i=this.imgs.get(s);if(i===undefined){i=this.imgList.push(s)-1;this.imgs.set(s,i)}return'src="#'+i+'"'})},
 hDec(h){return h.replace(/src="#(\d+)"/g,(m,i)=>'src="'+this.imgList[+i]+'"')},
 caretOff(){const ed=document.getElementById('ned'),s=getSelection();if(!ed||!s.rangeCount||!ed.contains(s.anchorNode))return null;const r=document.createRange();r.setStart(ed,0);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length},
 setCaret(off){const ed=document.getElementById('ned');if(!ed||off==null)return;const tw=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let n,left=off;
  while(n=tw.nextNode()){if(left<=n.nodeValue.length){const r=document.createRange();r.setStart(n,left);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);return}left-=n.nodeValue.length}},
 snap(){const ed=document.getElementById('ned');if(!ed)return;const h=this.hEnc(ed.innerHTML);if(this.hp>=0&&this.hist[this.hp].h===h)return;
  this.hist=this.hist.slice(0,this.hp+1);this.hist.push({h,c:this.caretOff()});if(this.hist.length>80)this.hist.shift();this.hp=this.hist.length-1},
 applyHist(e){const ed=document.getElementById('ned');if(!ed)return;ed.innerHTML=this.hDec(e.h);ed.focus();this.setCaret(e.c);this.dirty=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.flush(),700)},
 undo(){this.snap();if(this.hp>0){this.hp--;this.applyHist(this.hist[this.hp])}else toast('Nie ma już zmian do cofnięcia')},
 redo(){if(this.hp<this.hist.length-1){this.hp++;this.applyHist(this.hist[this.hp])}else toast('Nie ma zmian do ponowienia')},
 key(e){const m=e.ctrlKey||e.metaKey;
  if(m&&!e.altKey&&/^z$/i.test(e.key)){e.preventDefault();e.shiftKey?this.redo():this.undo();return}
  if(m&&!e.altKey&&/^y$/i.test(e.key)){e.preventDefault();this.redo();return}
  const s=getSelection();let n=s.anchorNode;n=n&&(n.nodeType==3?n.parentNode:n);if(!n||!n.closest)return;
  if(e.key=='Tab'&&n.closest('#ned li')){e.preventDefault();this.indent(e.shiftKey);return}
  const sm=n.closest('summary');if(e.key=='Enter'&&!e.shiftKey&&sm){e.preventDefault();const d=sm.parentNode;d.open=true;let nx=sm.nextElementSibling;
   if(!nx){nx=document.createElement('p');nx.innerHTML='<br>';d.appendChild(nx)}const r=document.createRange();r.setStart(nx,0);r.collapse(true);s.removeAllRanges();s.addRange(r);this.input()}},
 /* klik w tekst tytułu zwijanego punktu ma ustawiać kursor, a nie zwijać; zwija tylko trójkąt po lewej */
 edClick(e){const sm=e.target.closest&&e.target.closest('summary');if(!sm)return;if(e.clientX-sm.getBoundingClientRect().left>26)e.preventDefault()},

 /* ---------- polecenia edytora ---------- */
 /* przywraca zaznaczenie TYLKO jeśli edytor je zgubił (lista stylów, okienko linku, dotyk) */
 prep(){const ed=document.getElementById('ned');if(!ed)return null;const s=getSelection(),ok=document.activeElement===ed&&s.rangeCount&&ed.contains(s.anchorNode);
  if(!ok){ed.focus();if(this.sel){s.removeAllRanges();s.addRange(this.sel.cloneRange())}}return ed},
 /* polecenia zmieniające blok potrafią przenieść kursor na początek wiersza — odtwarzamy jego miejsce w tekście */
 keepCaret(fn){const s=getSelection(),ed=document.getElementById('ned');if(!ed||!s.rangeCount||!s.isCollapsed){fn();return}
  const r=s.getRangeAt(0),BL='p,div,li,h2,h3,blockquote,pre';let b=r.startContainer;b=b.nodeType==3?b.parentNode:b;b=b.closest(BL);if(!b||!ed.contains(b))b=ed;
  const rr=document.createRange();rr.setStart(r.startContainer,r.startOffset);rr.setEnd(b,b.childNodes.length);const after=rr.toString().length;
  fn();const s2=getSelection();if(!s2.rangeCount)return;let n=s2.getRangeAt(0).startContainer;n=n.nodeType==3?n.parentNode:n;let nb=n.closest(BL);if(!nb||!ed.contains(nb))nb=ed;
  const tw=document.createTreeWalker(nb,NodeFilter.SHOW_TEXT),tx=[];let tot=0;while(tw.nextNode()){tx.push(tw.currentNode);tot+=tw.currentNode.nodeValue.length}
  let want=Math.max(0,tot-after);for(const t of tx){if(want<=t.nodeValue.length){const nr=document.createRange();nr.setStart(t,want);nr.collapse(true);s2.removeAllRanges();s2.addRange(nr);return}want-=t.nodeValue.length}},
 cmd(c,v){const ed=this.prep();if(!ed)return;this.snap();try{document.execCommand('styleWithCSS',false,false)}catch(e){}
  const run=()=>document.execCommand(c,false,v==null?null:v);if(/^(insertUnorderedList|insertOrderedList|formatBlock|indent|outdent)$/.test(c))this.keepCaret(run);else run();this.input();this.snap()},
 block(tag){this.cmd('formatBlock','<'+tag+'>')},
 indent(out){const ed=this.prep();if(!ed)return;const s=getSelection();let n=s.anchorNode;n=n&&(n.nodeType==3?n.parentNode:n);
  if(!n||!n.closest||!n.closest('#ned li')){toast('Wcięcie działa na listach — zamień wiersz w listę punktowaną lub numerowaną');return}this.cmd(out?'outdent':'indent')},
 /* kolory: kind 'mark' (zakreślacz, klasy h1–h5) albo 'span' (kolor tekstu, klasy c1–c5); cls=null usuwa kolor z zaznaczenia */
 paint(kind,cls){const ed=this.prep();if(!ed)return;const s=getSelection();if(!s.rangeCount||s.isCollapsed){toast('Zaznacz tekst, który chcesz '+(cls?'pokolorować':'odbarwić'));return}
  this.snap();const r=s.getRangeAt(0),SEL=kind=='mark'?'mark':'span[class]',tagN=kind=='mark'?'mark':'span';
  const un=el=>{while(el.firstChild)el.parentNode.insertBefore(el.firstChild,el);el.remove()};
  let a=r.commonAncestorContainer;a=a.nodeType==3?a.parentNode:a;const host=a.closest(SEL);let first,last,el;
  if(host&&host!==ed&&ed.contains(host)){ // zaznaczenie w całości wewnątrz istniejącego koloru: wydziel środek
   const before=host.cloneNode(false),after=host.cloneNode(false);
   const rb=document.createRange();rb.setStart(host,0);rb.setEnd(r.startContainer,r.startOffset);before.appendChild(rb.extractContents());
   const ra=document.createRange();ra.setStart(r.endContainer,r.endOffset);ra.setEnd(host,host.childNodes.length);after.appendChild(ra.extractContents());
   if(before.textContent||before.querySelector('img'))host.parentNode.insertBefore(before,host);if(after.textContent||after.querySelector('img'))host.parentNode.insertBefore(after,host.nextSibling);
   host.querySelectorAll(SEL).forEach(un);
   if(cls){host.className=cls;el=host;first=last=host}else{first=host.firstChild;last=host.lastChild;un(host)}}
  else{const frag=r.extractContents();frag.querySelectorAll(SEL).forEach(un);
   if(cls){el=document.createElement(tagN);el.className=cls;el.appendChild(frag);r.insertNode(el);first=last=el}else{first=frag.firstChild;last=frag.lastChild;r.insertNode(frag)}}
  ed.normalize();const nr=document.createRange();
  if(el&&cls)nr.selectNodeContents(el);else if(first&&last&&first.parentNode&&last.parentNode){nr.setStartBefore(first);nr.setEndAfter(last)}else nr.collapse(false);
  s.removeAllRanges();s.addRange(nr);this.sel=nr.cloneRange();this.input();this.snap()},
 clear(){const ed=this.prep();if(!ed)return;const s=getSelection();if(!s.rangeCount||s.isCollapsed){toast('Zaznacz tekst, z którego usunąć formatowanie');return}
  this.snap();this.paint('mark',null);this.paint('span',null);try{document.execCommand('removeFormat',false,null)}catch(e){}this.input();this.snap()},
 details(){const ed=this.prep();if(!ed)return;this.snap();const s=getSelection();const t=s.rangeCount&&!s.isCollapsed?s.toString().trim().replace(/\s+/g,' ').slice(0,200):'';
  document.execCommand('insertHTML',false,`<details open data-new="1"><summary>${esc(t||'Podpunkt')}</summary><p><br></p></details><p><br></p>`);
  const d=ed.querySelector('details[data-new]');if(d){d.removeAttribute('data-new');const r=document.createRange();r.selectNodeContents(d.querySelector('summary'));s.removeAllRanges();s.addRange(r)}this.input();this.snap()},
 link(){const ed=document.getElementById('ned');if(!ed)return;const txt=this.sel?this.sel.toString():'';let u=prompt('Adres linku (http://, https:// lub mailto:)','https://');if(!u)return;u=u.trim();
  if(!/^(https?:|mailto:)/i.test(u)){if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;else{toast('Nieprawidłowy adres linku');return}}
  this.snap();this.prep();if(txt)document.execCommand('createLink',false,u);else document.execCommand('insertHTML',false,`<a href="${esc(u)}">${esc(u)}</a>`);this.input();this.snap()},
 pick(){const f=document.getElementById('ntf');if(f)f.click()},
 toData(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=1000;let w=im.naturalWidth,h=im.naturalHeight;if(w>M){h=Math.round(h*M/w);w=M}const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.72))};
  im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Nie udało się wczytać zdjęcia'))};im.src=url})},
 async files(list){for(const f of [...list])if(/^image\//.test(f.type))await this.addImg(f)},
 async addImg(f){const ed=document.getElementById('ned');if(!ed)return;let d;try{d=await this.toData(f)}catch(e){toast('Nie udało się wczytać zdjęcia');return}
  if(ed.innerHTML.length+d.length>this.MAX){toast('Ta notatka jest już bardzo duża — nie dodaję kolejnego zdjęcia. Podziel treść na kilka tematów.');return}
  this.snap();const s=getSelection();let r=this.sel&&ed.contains(this.sel.startContainer)?this.sel.cloneRange():null;if(!r){r=document.createRange();r.selectNodeContents(ed);r.collapse(false)}
  r.collapse(false);const im=document.createElement('img'),br=document.createElement('br');im.setAttribute('src',d);im.setAttribute('alt','');r.insertNode(br);r.insertNode(im);r.setStartAfter(br);r.collapse(true);
  s.removeAllRanges();s.addRange(r);this.sel=r.cloneRange();this.input();this.snap()},
 paste(e){const cd=e.clipboardData;if(!cd)return;const im=[...(cd.files||[])].filter(f=>/^image\//.test(f.type));
  if(im.length){e.preventDefault();this.files(im);return}
  e.preventDefault();this.snap();const h=cd.getData('text/html');if(h)document.execCommand('insertHTML',false,this.clean(h));else document.execCommand('insertText',false,cd.getData('text/plain'));this.input();this.snap()},
 drop(e){const im=[...((e.dataTransfer&&e.dataTransfer.files)||[])].filter(f=>/^image\//.test(f.type));if(im.length){e.preventDefault();this.files(im)}},

 /* ---------- widok ---------- */
 zoom(src){const o=document.createElement('div');o.id='ntz';o.className='ov';o.setAttribute('onclick','this.remove()');o.innerHTML='<img style="max-width:96vw;max-height:92vh;border-radius:10px" src="'+src.replace(/"/g,'&quot;')+'">';document.body.appendChild(o)},
 viewClick(e){if(e.target.tagName=='IMG')this.zoom(e.target.src)},
 all(on){document.querySelectorAll('.nt-view details').forEach(d=>d.open=on)},
 view(){const t=findT(ct),w=t&&this.subjOf(ct);if(!t||!w){this.mode=false;return'<div class="card">Nie znaleziono tematu.</div>'}
  const n=this.find(ct),html=n?n.h:'',tot=this.total();
  const head=`<div class="row" style="margin-bottom:10px"><button onclick="NT.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>`;
  const info=`<div class="mu" style="margin-top:8px">Rozmiar tej notatki: ${this.kb(html.length)} · wszystkie notatki: ${this.kb(tot)}${tot>3.5e6?' — <b style="color:var(--wn)">zbliżasz się do limitu pamięci przeglądarki (ok. 5 MB na wszystkie dane)</b>':''}</div>`;
  if(!this.edit){const body=html?this.clean(html).replace(/<details open="">/g,'<details>'):'',hasD=/<details/.test(body);
   return head+(html?`${hasD?'<div class="f" style="margin-bottom:8px"><button onclick="NT.all(true)">Rozwiń wszystko</button><button onclick="NT.all(false)">Zwiń wszystko</button></div>':''}<div class="nt-doc nt-view" onclick="NT.viewClick(event)">${body}</div>`:'<div class="card mu">Brak notatek do tego tematu.</div>')
    +`<div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">${html?'Edytuj':'Napisz notatkę'}</button></div>`+info}
  this.resetHist();setTimeout(()=>this.snap(),0);
  const B=(l,ti,c,cls)=>`<button type="button" class="${cls||''}" title="${ti}" onmousedown="event.preventDefault()" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  const sw=(arr,kind,label,cls)=>`<span class="mu nt-lbl">${label}</span>`+arr.map(([k,c,n])=>`<button type="button" class="sw ${cls}" style="--swc:${c}" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: ${n}" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}','${k}')">${cls=='hl'?'':'A'}</button>`).join('')
   +`<button type="button" class="sw rs" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: usuń kolor z zaznaczenia" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}',null)">⊘</button>`;
  return head+`<div class="nt-bar" id="ntbar">
   <select onchange="NT.block(this.value);this.selectedIndex=0" title="Styl akapitu"><option value="" selected>Styl…</option><option value="p">Zwykły tekst</option><option value="h2">Nagłówek</option><option value="h3">Podnagłówek</option><option value="blockquote">Cytat</option></select>${sep}
   ${B('<b>B</b>','Pogrubienie (Ctrl+B)',"NT.cmd('bold')")}${B('<i>I</i>','Kursywa (Ctrl+I)',"NT.cmd('italic')")}${B('<u>U</u>','Podkreślenie (Ctrl+U)',"NT.cmd('underline')")}${B('<s>S</s>','Przekreślenie',"NT.cmd('strikeThrough')")}${sep}
   ${sw(NT_TXT,'span','Tekst','tc')}${sep}${sw(NT_HL,'mark','Zakreślacz','hl')}${sep}
   ${B('• Lista','Lista punktowana',"NT.cmd('insertUnorderedList')")}${B('1. Lista','Lista numerowana',"NT.cmd('insertOrderedList')")}${B('⇥','Wcięcie listy — podpunkt (Tab)',"NT.indent(false)")}${B('⇤','Cofnij wcięcie listy (Shift+Tab)',"NT.indent(true)")}${B('▸ Zwijany punkt','Wstaw zwijany podpunkt (zaznaczony tekst zostanie tytułem)',"NT.details()")}${B('―','Linia pozioma',"NT.cmd('insertHorizontalRule')")}${sep}
   ${B('🔗','Wstaw link',"NT.link()")}${B('⛓✕','Usuń link',"NT.cmd('unlink')")}${B('🖼 Zdjęcie','Dodaj zdjęcie (możesz też wkleić lub przeciągnąć)',"NT.pick()")}${sep}
   ${B('↶','Cofnij (Ctrl+Z)',"NT.undo()")}${B('↷','Ponów (Ctrl+Y)',"NT.redo()")}${B('Tx','Usuń formatowanie zaznaczenia',"NT.clear()")}</div>
  <div id="ned" class="nt-doc nt-ed" contenteditable="true" spellcheck="true" data-tid="${t.id}" data-ph="Zacznij pisać notatkę… Wklej lub przeciągnij tu zdjęcia, użyj paska narzędzi powyżej." oninput="NT.input()" onblur="NT.flush()" onkeydown="NT.key(event)" onclick="NT.edClick(event)" onpaste="NT.paste(event)" ondrop="NT.drop(event)">${this.clean(html)}</div>
  <input type="file" id="ntf" accept="image/*" multiple hidden onchange="NT.files(this.files);this.value=''">
  <div class="row" style="margin-top:10px"><span id="ntst" class="mu">${n?'Zapisano ✓ · '+this.kb(html.length):'Notatka zapisuje się automatycznie'}</span><span class="f">${n?'<button onclick="NT.del()">🗑 Usuń notatkę</button>':''}<button class="pr" onclick="NT.setEdit(false)">Gotowe</button></span></div>`+info}};

/* style edytora (wstrzyknięte, żeby nie zmieniać style.css) */
if(document.head){let css=`
.nt-bar{display:flex;gap:4px;flex-wrap:wrap;align-items:center;position:sticky;top:8px;z-index:6;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;margin-bottom:10px}
.nt-bar button,.nt-bar select{padding:5px 10px;min-width:34px}.nt-bar .sep{width:1px;height:22px;background:var(--line);margin:0 4px}.nt-lbl{font-size:11px;margin:0 2px}
.nt-bar .sw{width:26px;height:26px;min-width:26px;padding:0;border-radius:50%;border:2px solid var(--swc);background:transparent;color:var(--swc);font-weight:700;line-height:1;font-size:14px}
.nt-bar .sw.hl{background:var(--swc);border-color:transparent}.nt-bar .sw.rs{--swc:var(--mu);font-weight:400;font-size:13px;border-color:var(--line)}
.nt-doc{line-height:1.6;font-size:16px;overflow-wrap:anywhere}.nt-view{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.nt-ed{min-height:320px;outline:none;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}.nt-ed:focus{border-color:var(--ac)}
.nt-ed:empty:before{content:attr(data-ph);color:var(--mu);pointer-events:none}
.nt-doc h2{font-size:20px;margin:16px 0 8px}.nt-doc h3{font-size:17px;margin:14px 0 6px}.nt-doc p,.nt-doc div{margin:0 0 8px}
.nt-doc ul,.nt-doc ol{margin:6px 0 10px;padding-left:24px}.nt-doc blockquote{margin:10px 0;padding:4px 14px;border-left:3px solid var(--ac);color:var(--mu)}
.nt-doc mark{background:color-mix(in srgb,#e3c34a 48%,transparent);color:inherit;border-radius:3px;padding:0 2px}
.nt-doc a{color:var(--ac);text-decoration:underline}.nt-doc code{font-family:ui-monospace,monospace;background:var(--line);border-radius:4px;padding:0 4px}
.nt-doc img{max-width:100%;height:auto;border-radius:10px;display:block;margin:10px 0}.nt-view img{cursor:zoom-in}.nt-doc hr{border:0;border-top:1px solid var(--line);margin:14px 0}
.nt-doc details{border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:6px 12px}.nt-doc summary{cursor:pointer;font-weight:600;padding:2px 0}.nt-doc details[open]>summary{margin-bottom:6px}
@media(max-width:760px){.nt-bar{flex-wrap:nowrap;overflow-x:auto}.nt-bar button,.nt-bar select,.nt-bar span{flex:none}.nt-ed{min-height:240px;padding:12px}}`;
 NT_TXT.forEach(([k,c])=>css+=`.nt-doc .${k}{color:${c}}`);NT_HL.forEach(([k,c])=>css+=`.nt-doc mark.${k}{background:color-mix(in srgb,${c} 48%,transparent)}`);
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

/* zapamiętanie zaznaczenia w edytorze, zwijanie punktów, zapis przy wyjściu */
document.addEventListener('selectionchange',()=>{const ed=document.getElementById('ned');if(!ed)return;const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))NT.sel=s.getRangeAt(0).cloneRange()});
document.addEventListener('toggle',e=>{if(e.target.tagName=='DETAILS'&&e.target.closest&&e.target.closest('#ned'))NT.input()},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const z=document.getElementById('ntz');if(z)z.remove()}});
window.addEventListener('pagehide',()=>NT.flush());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')NT.flush()});

/* podpięcie do istniejącej aplikacji (bez zmian w ich kodzie poza script.js) */
{const b=topicRow;topicRow=function(t){const h=b(t),has=(S.notes||[]).some(x=>x.id==t.id);
 return h.replace('<button onclick="delT(',`<button onclick="NT.open('${t.id}')" title="Pełne notatki: tekst, zdjęcia, linki">📝 Notatki${has?' •':''}</button><button onclick="delT(`)}}
{const b=topicV;topicV=function(){if(NT.mode)return NT.view();const h=b(),t=findT(ct);
 return t&&OPR[t.q]?h+`<div class="card"><button onclick="NT.open('${t.id}')">📝 Notatki do tego tematu${(S.notes||[]).some(x=>x.id==t.id)?' •':''}</button></div>`:h}}
{const b=openTop;openTop=function(id){NT.mode=false;b(id)}}
{const b=delT;delT=function(id){b(id);if(!findT(id))NT.purge([id])}}   /* po potwierdzeniu i usunięciu tematu znika też jego notatka */
{const b=delDz;delDz=function(id){const d=(S.syl[sub]||[]).find(x=>x.id==id),ids=d?d.t.map(t=>t.id):[];b(id);NT.purge(ids.filter(i=>!findT(i)))}}
{const b=render;render=function(){if(!S.noteMig&&S.syl&&window.Sync&&Sync.mode!=='pending')NT.migrate();NT.flush(true);b()}}
