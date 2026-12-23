

const DAYS=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const DEFCATS=['Obst & Gemüse','Brot, Nudeln, Teigwaren','Wurst','Fleisch','Tiefkühl','Käse, Butter, Milch','Knabbern','Getränke'];let CATS=DEFCATS.slice();
const KEY='essensplaner-v1';
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.rec)S={...JSON.parse(JSON.stringify(SEED)),useSt:true,done:{}};
const save=()=>{DB.touch();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}DB.later()};
let tab='shop',Q='',VF=false,draft=null,msg='',armed='',view=null,ordMode=false,wErr=null,zq='',zedit=null,zmsg='',colp={},cedit=null,cmsg='',zshow=false,xd=['','','',0],xmsg='',pw=true,pz=true,stDraft=null,showDone=false,menuOpen=false,showAdd=false;
const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(x=='class')e.className=v;else if(x=='list'||x.includes('-'))e.setAttribute(x,v);else e[x]=v}
 k.flat(9).forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
const byName=()=>[...S.rec].sort((a,b)=>a.name.localeCompare(b.name,'de'));
const norm=(q,u)=>u=='kg'?[q*1000,'g']:/^l$/i.test(u)?[q*1000,'ml']:[q,u];
function fmt(q,u){if(q==null)return u&&u!='allg.'?u:'';if(u=='g'&&q>=1000){q/=1000;u='kg'}if(u=='ml'&&q>=1000){q/=1000;u='l'}return (Math.round(q*100)/100+'').replace('.',',')+(u?' '+u:'')}
function shop(){const m={};const add=l=>l.forEach(([n,q,u,c])=>{u=u||'';let nq=null;if(q!=null)[nq,u]=norm(q,u);const k=c+'|'+n.toLowerCase()+'|'+u;const o=m[k]||(m[k]={k,n,u,c,q:null});if(nq!=null)o.q=(o.q||0)+nq});
 if(S.useSt)add(S.st);S.plan.forEach(w=>w.forEach(d=>{const r=d.on&&S.rec.find(x=>x.id==d.rid);if(r)add(r.ing)}));(S.misc?S.misc.rids:[]).forEach(id=>{const r=recOf(id);if(r)add(r.ing)});add(S.extra||[]);
 return Object.values(m).sort((a,b)=>a.c-b.c||a.n.localeCompare(b.n,'de'))}
const recOf=id=>S.rec.find(x=>x.id==id);
const pd=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return null;const d=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));return d.getUTCMonth()==m[2]-1?d:null};
const isMon=s=>{const d=pd(s);return !!d&&d.getUTCDay()==1};
const dstr=d=>d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'});
const plus=(d,n)=>new Date(d.getTime()+n*864e5);
const range=s=>{const a=pd(s);return a?dstr(a)+' – '+dstr(plus(a,6)):''};
function fillDates(){const s=(S.starts||[])[0],d=pd(s);if(!d||!isMon(s)){wErr={i:0,t:'Bitte zuerst für Woche 1 ein Startdatum (Montag) angeben.'};render();return}
 S.starts=S.plan.map((_,i)=>plus(d,7*i).toISOString().slice(0,10));wErr=null;save();render()}
function mondaySel(wi,cur){const t=new Date(),b=new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()));b.setUTCDate(b.getUTCDate()-((b.getUTCDay()+6)%7)-28);
 const iso=d=>d.toISOString().slice(0,10),opts=[];for(let k=0;k<135;k++)opts.push(iso(plus(b,7*k)));if(cur&&!opts.includes(cur)){opts.push(cur);opts.sort()}
 const s=h('select',{'aria-label':'Startdatum Woche '+(wi+1),onchange:e=>{S.starts=S.starts||[];S.starts[wi]=e.target.value;wErr=null;save();render()}},h('option',{value:''},'– kein Datum –'),opts.map(v=>h('option',{value:v},'Mo '+dstr(pd(v)))));s.value=cur;return s}
function weekDate(wi){const cur=(S.starts||[])[wi]||'';
 const inp=h('input',{type:'date',value:cur,min:'2020-06-01',step:7,'aria-label':'Startdatum Woche '+(wi+1),onchange:e=>{const v=e.target.value,d=pd(v);S.starts=S.starts||[];if(v&&!isMon(v)){wErr={i:wi,t:'Der '+dstr(d)+' ist ein '+DAYS[(d.getUTCDay()+6)%7]+'. Als Start ist nur ein Montag möglich.'}}else{wErr=null;S.starts[wi]=v;save()}render()}});
 return h('div',{class:'row'},h('span',{class:'mut'},'Beginnt am Montag'),mondaySel(wi,cur),cur?h('span',{},'bis Sonntag '+dstr(plus(pd(cur),6))):h('span',{class:'mut'},'Datum optional'),wErr&&wErr.i==wi?h('span',{class:'err'},wErr.t):'',wi==0?h('button',{class:'btn sec',onclick:fillDates},'Datum für alle Wochen automatisch ausfüllen'):'')}

function planView(){const recs=byName();return [...S.plan.map((w,wi)=>h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Woche '+(wi+1)),S.plan.length>1?(armed=='w'+wi?h('button',{class:'btn del',onclick:()=>{S.plan.splice(wi,1);(S.starts||[]).splice(wi,1);wErr=null;armed='';save();render()}},'Wirklich entfernen'):h('button',{class:'btn sec',onclick:()=>{armed='w'+wi;render()}},'Woche entfernen')):''),weekDate(wi),
 w.map((d,di)=>{const r=recOf(d.rid);const sel=h('select',{'aria-label':'Rezept '+DAYS[di],onchange:e=>{d.rid=e.target.value;save();render()}},h('option',{value:''},'– kein Rezept –'),recs.map(x=>h('option',{value:x.id},x.name)));sel.value=d.rid||'';
  return h('div',{class:'day'+(d.on?'':' off')},h('label',{class:'chk'},h('input',{type:'checkbox',checked:d.on,onchange:e=>{d.on=e.target.checked;save();render()}}),h('b',{},DAYS[di])),sel,r&&r.veg?h('span',{class:'v',title:'vegetarisch'},'V'):'')}))),S.misc?miscCard():'',h('div',{class:'row'},h('button',{class:'btn',onclick:()=>{S.plan.push(DAYS.map(()=>({on:true,rid:''})));save();render()}},'Woche hinzufügen'),S.misc?'':h('button',{class:'btn sec',onclick:()=>{S.misc={rids:[]};save();render()}},'Sonstiges hinzufügen'))]}

const qtxt=i=>{const o=(S.qov||{})[i.k],f=fmt(i.q,i.u);return o&&o.b==f?o.t:f};
const qin=i=>{const f=fmt(i.q,i.u),cur=qtxt(i);return h('input',{type:'text','aria-label':'Menge '+i.n,placeholder:'Menge',class:'q'+(cur!=f?' ov':''),style:'width:7.5em;text-align:right;padding:4px 6px;margin-left:auto',value:cur,onclick:e=>e.stopPropagation(),onchange:e=>{const v=e.target.value.trim();S.qov=S.qov||{};if(!v||v==f)delete S.qov[i.k];else S.qov[i.k]={t:v,b:f};save();render()}})};
function listBlock(items,print){const out=[];(S.order||CATS.map((_,i)=>i)).forEach(ci=>{const c=CATS[ci],it=items.filter(i=>i.c==ci);if(!it.length)return;
 out.push(h('div',{class:'cat'},h('h3',{},c),it.map(i=>print?h('div',{class:'item'},'☐ '+i.n,h('em',{},qtxt(i))):
  h('label',{class:'item'+(S.done[i.k]?' done':'')},h('input',{type:'checkbox',checked:!!S.done[i.k],onchange:e=>{S.done[i.k]=e.target.checked;save();render()}}),h('span',{},i.n),qin(i)))))});return out}

function orderPanel(){const o=S.order=S.order||CATS.map((_,i)=>i);const mv=(i,d)=>{const j=i+d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];save();render()};
 return h('div',{class:'card'},h('p',{class:'mut'},'Reihenfolge der Kategorien, z. B. wie im Supermarkt. Oben beginnt die Liste.'),o.map((ci,i)=>h('div',{class:'row'},h('span',{style:'flex:1'},CATS[ci]),h('button',{class:'btn sec','aria-label':'nach oben',onclick:()=>mv(i,-1)},'▲'),h('button',{class:'btn sec','aria-label':'nach unten',onclick:()=>mv(i,1)},'▼'))))}
function shopHead(){const act=f=>()=>{menuOpen=false;f();render()},nd=shop().filter(i=>S.done[i.k]).length;
 return h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Einkaufsliste'),
  h('div',{class:'menu'},h('button',{class:'btn sec','aria-label':'Menü','aria-haspopup':'true','aria-expanded':menuOpen,style:'font-size:1.2rem;line-height:1;padding:8px 12px',onclick:()=>{menuOpen=!menuOpen;render()}},'☰'),
   menuOpen?h('div',{class:'menu-pop',role:'menu'},
    h('button',{class:'btn sec',role:'menuitem',onclick:act(()=>{showAdd=true})},'Artikel hinzufügen'),
    h('button',{class:'btn sec',role:'menuitem',disabled:!nd&&!showDone,onclick:act(()=>{showDone=!showDone})},(showDone?'Erledigte ausblenden':'Erledigte anzeigen')+' ('+nd+')'),
    h('button',{class:'btn sec',role:'menuitem',onclick:act(()=>{S.done={};save()})},'Haken zurücksetzen'),
    h('button',{class:'btn sec',role:'menuitem',onclick:act(()=>{ordMode=!ordMode})},ordMode?'Sortierung beenden':'Kategorien sortieren')):''))}
function shopView(){const it=shop();return h('section',{class:'card'},shopHead(),
 h('div',{class:'row'},h('label',{class:'chk'},h('input',{type:'checkbox',checked:S.useSt,onchange:e=>{S.useSt=e.target.checked;save();render()}}),'Dauerartikel (Allgemeines) einbeziehen'),
  ),ordMode?orderPanel():'',showAdd?extraPanel():'',
 it.length?h('div',{},h('p',{class:'mut'},it.filter(i=>!S.done[i.k]).length+' von '+it.length+' Artikeln offen. Mengen antippen zum Ändern, leeres Feld stellt den berechneten Wert wieder her.'),listBlock(it.filter(i=>!S.done[i.k])),showDone&&it.some(i=>S.done[i.k])?h('div',{},h('p',{class:'mut',style:'margin-top:14px'},'Erledigt'),listBlock(it.filter(i=>S.done[i.k]))):''):h('p',{class:'mut'},'Noch nichts geplant. Markiere im Wochenplan Tage und wähle Rezepte.'))}

function listView(){const q=Q.toLowerCase();const l=byName().filter(r=>r.name.toLowerCase().includes(q)&&(!VF||r.veg));
 return h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Rezepte ('+S.rec.length+')'),h('button',{class:'btn',onclick:()=>{view=null;draft={id:'r'+Date.now(),name:'',veg:false,link:'',ing:[],isNew:true};msg='';render()}},'Neues Rezept')),
  h('div',{class:'row'},h('input',{id:'q',type:'text',placeholder:'Rezept suchen …',value:Q,oninput:e=>{Q=e.target.value;render();const i=document.getElementById('q');i.focus();i.setSelectionRange(Q.length,Q.length)}}),
   h('label',{class:'chk'},h('input',{type:'checkbox',checked:VF,onchange:e=>{VF=e.target.checked;render()}}),'nur vegetarisch')),
  (!q||'dauerartikel allgemeines'.includes(q))?h('button',{class:'rec',style:'font-weight:600',onclick:()=>{stDraft=S.st.map(i=>[i[0],i[1]==null?'':(i[1]+'').replace('.',','),i[2]||'',i[3]]);render()}},h('span',{},'Dauerartikel (Allgemeines)'),h('span',{class:'mut'},S.st.length+' Artikel')):'',
  l.map(r=>h('button',{class:'rec',onclick:()=>{view=r.id;render()}},h('span',{},r.name),r.veg?h('span',{class:'v'},'V'):h('span',{class:'mut'},r.ing.length?r.ing.length+' Zutaten':'ohne Zutaten'))),
  l.length?'':h('p',{class:'mut'},'Kein Rezept gefunden.'))}

function detailView(){const r=recOf(view);if(!r){view=null;return listView()}const u=r.link&&(/^https?:\/\//i.test(r.link)?r.link:'https://'+r.link);
 return h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},r.name),r.veg?h('span',{class:'v'},'V'):''),
  u?h('p',{},h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},'Zum Rezept: '+u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])):'',
  r.ing.length?(S.order||CATS.map((_,i)=>i)).map(ci=>{const l=r.ing.filter(i=>i[3]==ci);return l.length?h('div',{},h('h3',{},CATS[ci]),l.map(i=>h('div',{class:'item'},i[0],h('em',{},fmt(i[1],i[2]))))):''}):h('p',{class:'mut'},'Noch keine Zutaten.'),
  r.prep?h('div',{},h('h3',{},'Zubereitung'),h('p',{style:'white-space:pre-wrap;margin:4px 0'},r.prep)):'',h('div',{class:'row'},h('button',{class:'btn',onclick:()=>{draft=JSON.parse(JSON.stringify(r));draft.ing=draft.ing.map(i=>[i[0],i[1]==null?'':(i[1]+'').replace('.',','),i[2],i[3]]);msg='';armed='';render()}},'Bearbeiten'),h('button',{class:'btn sec',onclick:()=>{view=null;render()}},'Zur Liste')))}
function editView(){const d=draft;const names=[...new Set(S.rec.flatMap(r=>r.ing.map(i=>i[0])))].sort();const units=unitList();
 const rows=d.ing.map((i,x)=>h('div',{class:'ing'},(()=>{const s=h('select',{'aria-label':'Kategorie',onchange:e=>{i[3]=+e.target.value;render()}},S.order.map(ci=>h('option',{value:ci},CATS[ci])));s.value=i[3];return s})(),prodCtl(i),h('input',{type:'text',inputMode:'decimal',placeholder:'Menge',value:i[1],oninput:e=>i[1]=e.target.value}),
  unitCtl(i,2),
  
  h('button',{class:'btn sec','aria-label':'Zutat entfernen',onclick:()=>{d.ing.splice(x,1);render()}},'×')));
 return h('section',{class:'card'},h('h2',{},d.isNew?'Neues Rezept':'Rezept bearbeiten'),
  CATS.map((c,ci)=>h('datalist',{id:'zl'+ci},Z().filter(z=>z.c==ci).map(z=>z.n).sort().map(n=>h('option',{value:n})))),h('datalist',{id:'ul'},units.map(n=>h('option',{value:n}))),
  h('div',{class:'row'},h('input',{type:'text',placeholder:'Name des Rezepts',value:d.name,oninput:e=>d.name=e.target.value})),
  h('div',{class:'row'},h('label',{class:'chk'},h('input',{type:'checkbox',checked:d.veg,onchange:e=>d.veg=e.target.checked}),'vegetarisch')),
  h('div',{class:'row'},h('input',{type:'text',placeholder:'Link (optional)',value:d.link||'',oninput:e=>d.link=e.target.value})),
  h('h3',{},'Zutaten'),rows,
  h('button',{class:'btn sec',onclick:()=>{d.ing.push(['','','',d.ing.length?d.ing[d.ing.length-1][3]:0]);render()}},'Zutat hinzufügen'),h('h3',{},'Zubereitung'),h('textarea',{style:'min-height:120px;font:inherit',placeholder:'Schritte, Hinweise, Garzeiten …',value:d.prep||'',oninput:e=>d.prep=e.target.value}),
  msg?h('p',{class:'err'},msg):'',
  h('div',{class:'row'},h('button',{class:'btn',onclick:saveRec},'Speichern'),h('button',{class:'btn sec',onclick:()=>{draft=null;render()}},'Abbrechen'),
   d.isNew?'':armed==d.id?h('button',{class:'btn del',onclick:()=>{(S.del=S.del||{})[d.id]=Date.now();S.rec=S.rec.filter(r=>r.id!=d.id);if(S.misc)S.misc.rids=S.misc.rids.filter(i=>i!=d.id);S.plan.forEach(w=>w.forEach(x=>{if(x.rid==d.id)x.rid=''}));save();draft=null;view=null;armed='';render()}},'Wirklich löschen'):h('button',{class:'btn sec',onclick:()=>{armed=d.id;render()}},'Löschen')))}
function saveRec(){const d=draft;if(!d.name.trim()){msg='Bitte einen Namen eingeben.';render();return}
 const r={id:d.id,name:d.name.trim(),veg:d.veg,link:(d.link||'').trim(),prep:(d.prep||'').trim(),ing:d.ing.filter(i=>i[0].trim()).map(i=>{const q=parseFloat((i[1]+'').replace(',','.'));return[i[0].trim(),isNaN(q)?null:q,(i[2]||'').trim(),+i[3]]})};
 r.ing.forEach(i=>{if(!Z().some(z=>z.c==i[3]&&z.n.toLowerCase()==i[0].toLowerCase()))Z().push({n:i[0],c:i[3],u:i[2]})});
 const x=S.rec.findIndex(y=>y.id==r.id);x<0?S.rec.push(r):S.rec[x]=r;save();draft=null;view=r.id;render()}

function sheetView(){const it=shop();return h('section',{class:'card',id:'sheet'},h('div',{class:'noprint row'},h('label',{class:'chk'},h('input',{type:'checkbox',checked:pw,onchange:e=>{pw=e.target.checked;render()}}),'Wochenpläne'),h('label',{class:'chk'},h('input',{type:'checkbox',checked:pz,onchange:e=>{pz=e.target.checked;render()}}),'Zutaten (Einkaufsliste)')),pw||pz?h('h1',{},pw?'Essensplan':'Einkaufsliste'):h('p',{class:'mut noprint'},'Bitte mindestens eine Auswahl treffen.'),
 !pw?'':h('div',{class:'weeks'},S.plan.map((w,wi)=>h('table',{},h('thead',{},h('tr',{},h('th',{colSpan:2,style:'text-align:left;border-bottom:2px solid currentColor;padding:4px 6px'},'Woche '+(wi+1)+((S.starts||[])[wi]?' · '+range(S.starts[wi]):'')))),DAYS.map((d,di)=>{const x=w[di],r=x.on&&recOf(x.rid);return h('tr',{},h('td',{style:'width:34%'},h('b',{},d)),h('td',{},r?r.name+(r.veg?' (V)':''):'–'))})))),
 pw&&S.misc&&S.misc.rids.length?h('div',{style:'margin-top:14px'},h('b',{},'Sonstiges'),h('table',{},S.misc.rids.map(id=>{const r=recOf(id);return r?h('tr',{},h('td',{},r.name+(r.veg?' (V)':''))):''}))):'',pz&&pw?h('h2',{style:'margin-top:18px'},'Einkaufsliste'):'',pz?h('div',{class:'cols'},listBlock(it,true)):'',
 h('button',{class:'btn noprint',onclick:()=>window.print()},'Drucken / als PDF speichern'))}

function dataView(){const ta=h('textarea',{spellcheck:false});ta.value=JSON.stringify({rec:S.rec,st:S.st,plan:S.plan,order:S.order,starts:S.starts,zut:Z(),cats:S.cats,misc:S.misc,extra:S.extra},null,1);const note=h('p',{class:'mut'},'');
 return h('section',{class:'card'},h('h2',{},'Daten sichern und übertragen'),h('p',{class:'mut'},'Im Prototyp liegen die Daten nur in diesem Browser. Text kopieren = Sicherung. Text einfügen und laden = Wiederherstellen.'),ta,
  h('div',{class:'row'},h('button',{class:'btn',onclick:()=>{try{const o=JSON.parse(ta.value);if(!Array.isArray(o.rec)||!Array.isArray(o.plan))throw 0;S={...S,rec:o.rec,st:o.st||[],plan:o.plan,order:o.order,starts:o.starts,zut:o.zut,cats:o.cats,misc:o.misc,extra:o.extra};save();tab='plan';render()}catch(e){note.textContent='Der Text ist keine gültige Sicherung.';note.className='err'}}},'Aus Text laden'),
  armed=='reset'?h('button',{class:'btn del',onclick:()=>{S={...JSON.parse(JSON.stringify(SEED)),useSt:true,done:{}};save();armed='';tab='plan';render()}},'Wirklich zurücksetzen'):h('button',{class:'btn sec',onclick:()=>{armed='reset';render()}},'Auf Ausgangsdaten zurücksetzen')),note)}

function Z(){if(!S.zut){const m={};[...S.rec.flatMap(r=>r.ing),...S.st].forEach(([n,q,u,c])=>{const k=c+'|'+n.toLowerCase();if(!m[k])m[k]={n,c,u:u||''};else if(!m[k].u&&u)m[k].u=u});S.zut=Object.values(m)}return S.zut}
const unitList=()=>[...new Set([...Z().map(z=>z.u),...S.rec.flatMap(r=>r.ing.map(i=>i[2]))].filter(Boolean))].sort();
function saveZ(){const e=zedit,n=e.n.trim(),L=Z();if(!n){zmsg='Bitte einen Produktnamen eingeben.';render();return}
 if(L.some(z=>z!==e.old&&z.c==e.c&&z.n.toLowerCase()==n.toLowerCase())){zmsg='Diese Zutat gibt es in der Kategorie bereits.';render();return}
 const u=e.u.trim();
 if(e.old){const o=e.old;[...S.rec.flatMap(r=>r.ing),...S.st,...(S.extra||[])].forEach(i=>{if(i[3]==o.c&&i[0].toLowerCase()==o.n.toLowerCase()){i[0]=n;i[3]=e.c}});o.n=n;o.c=e.c;o.u=u}else L.push({n,c:e.c,u});
 zedit=null;zmsg='';save();render()}
function zutViewOld(){const L=Z(),q=zq.toLowerCase();const used=z=>S.rec.filter(r=>r.ing.some(i=>i[3]==z.c&&i[0].toLowerCase()==z.n.toLowerCase())).length;
 if(zedit){const e=zedit,o=e.old;const cs=h('select',{'aria-label':'Kategorie',onchange:x=>e.c=+x.target.value},S.order.map(ci=>h('option',{value:ci},CATS[ci])));cs.value=e.c;
  return h('section',{class:'card'},h('h2',{},o?'Zutat bearbeiten':'Neue Zutat'),h('div',{class:'row'},cs),h('div',{class:'row'},h('input',{type:'text',placeholder:'Produkt',value:e.n,oninput:x=>e.n=x.target.value})),
   h('div',{class:'row'},h('input',{type:'text',list:'ul',placeholder:'Standardeinheit (optional)',value:e.u,oninput:x=>e.u=x.target.value})),h('datalist',{id:'ul'},unitList().map(n=>h('option',{value:n}))),
   o?h('p',{class:'mut'},'In '+used(o)+' Rezepten verwendet. Umbenennen oder Kategorie ändern gilt auch dort. Löschen lässt die Rezepte unverändert.'):'',zmsg?h('p',{class:'err'},zmsg):'',
   h('div',{class:'row'},h('button',{class:'btn',onclick:saveZ},'Speichern'),h('button',{class:'btn sec',onclick:()=>{zedit=null;zmsg='';armed='';render()}},'Abbrechen'),
    o?(armed=='z'?h('button',{class:'btn del',onclick:()=>{S.zut=L.filter(x=>x!==o);zedit=null;armed='';save();render()}},'Wirklich löschen'):h('button',{class:'btn sec',onclick:()=>{armed='z';render()}},'Löschen')):''))}
 return h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Zutaten ('+L.length+')'),h('button',{class:'btn',onclick:()=>{zedit={old:null,n:'',c:0,u:''};zmsg='';render()}},'Neue Zutat')),
  h('div',{class:'row'},h('input',{id:'zq',type:'text',placeholder:'Zutat suchen …',value:zq,oninput:x=>{zq=x.target.value;render();const i=document.getElementById('zq');i.focus();i.setSelectionRange(zq.length,zq.length)}})),
  (S.order||CATS.map((_,i)=>i)).map(ci=>{const l=L.filter(z=>z.c==ci&&z.n.toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n,'de'));return l.length?h('div',{},h('h3',{},CATS[ci]),l.map(z=>h('button',{class:'rec',onclick:()=>{zedit={old:z,n:z.n,c:z.c,u:z.u};zmsg='';armed='';render()}},h('span',{},z.n),h('span',{class:'mut'},(z.u?z.u+' · ':'')+used(z)+' Rez.')))):''}))}
function fixCats(){if(!S.cats)S.cats=DEFCATS.slice();CATS=S.cats;S.order=(S.order||[]).filter(i=>CATS[i]!=null);CATS.forEach((c,i)=>{if(c!=null&&!S.order.includes(i))S.order.push(i)})}
const catCount=ci=>Z().filter(z=>z.c==ci).length;
function saveC(){const e=cedit,n=e.n.trim();if(!n){cmsg='Bitte einen Namen eingeben.';render();return}
 if(CATS.some((c,i)=>c!=null&&i!=e.id&&c.toLowerCase()==n.toLowerCase())){cmsg='Diese Kategorie gibt es bereits.';render();return}
 if(e.id==null)CATS.push(n);else CATS[e.id]=n;cedit=null;cmsg='';save();render()}
function delC(id,t){S.zut=Z().filter(z=>z.c!=id||!Z().some(y=>y.c==t&&y.n.toLowerCase()==z.n.toLowerCase())).map(z=>z.c==id?{...z,c:t}:z);
 [...S.rec.flatMap(r=>r.ing),...S.st,...(S.extra||[])].forEach(i=>{if(i[3]==id)i[3]=t});CATS[id]=null;cedit=null;armed='';save();render()}
function zutView(){const L=Z(),q=zq.toLowerCase(),byN=(a,b)=>a.name.localeCompare(b.name,'de');
 const usedBy=z=>S.rec.filter(r=>r.ing.some(i=>i[3]==z.c&&i[0].toLowerCase()==z.n.toLowerCase())).sort(byN);
 const catSel=(v,f,list)=>{const s=h('select',{'aria-label':'Kategorie',onchange:x=>f(+x.target.value)},list.map(ci=>h('option',{value:ci},CATS[ci])));s.value=v;return s};
 if(cedit){const e=cedit,n=e.id==null?0:catCount(e.id),others=S.order.filter(i=>i!=e.id);
  return h('section',{class:'card'},h('h2',{},e.id==null?'Neue Kategorie':'Kategorie bearbeiten'),
   h('div',{class:'row'},h('input',{type:'text',placeholder:'Name der Kategorie',value:e.n,oninput:x=>e.n=x.target.value})),cmsg?h('p',{class:'err'},cmsg):'',
   h('div',{class:'row'},h('button',{class:'btn',onclick:saveC},'Speichern'),h('button',{class:'btn sec',onclick:()=>{cedit=null;cmsg='';armed='';render()}},'Abbrechen'),
    e.id!=null&&others.length&&armed!='c'?h('button',{class:'btn sec',onclick:()=>{e.mv=others[0];armed='c';render()}},'Löschen'):''),
   armed=='c'?h('div',{class:'row'},h('span',{},n?n+' Zutaten verschieben nach:':'Die Kategorie ist leer.'),n?catSel(e.mv,v=>e.mv=v,others):'',h('button',{class:'btn del',onclick:()=>delC(e.id,e.mv)},'Wirklich löschen')):'')}
 if(zedit){const e=zedit,o=e.old,us=o?usedBy(o):[];
  return h('section',{class:'card'},h('h2',{},o?'Zutat bearbeiten':'Neue Zutat'),h('div',{class:'row'},catSel(e.c,v=>e.c=v,S.order)),
   h('div',{class:'row'},h('input',{type:'text',placeholder:'Produkt',value:e.n,oninput:x=>e.n=x.target.value})),
   h('div',{class:'row'},unitCtl(e,'u')),
   o?h('div',{},h('p',{class:'mut'},'In '+us.length+' Rezepten verwendet. Eine andere Kategorie verschiebt die Zutat. Umbenennen und Verschieben gelten auch in den Rezepten, Löschen lässt die Rezepte unverändert.'),
    us.length?h('button',{class:'btn sec',onclick:()=>{zshow=!zshow;render()}},zshow?'Rezepte ausblenden':'Rezepte anzeigen'):'',
    zshow?us.map(r=>h('button',{class:'rec',onclick:()=>{tab='rec';view=r.id;draft=null;zedit=null;zshow=false;render();scrollTo(0,0)}},h('span',{},r.name),r.veg?h('span',{class:'v'},'V'):'')):''):'',
   zmsg?h('p',{class:'err'},zmsg):'',
   h('div',{class:'row'},h('button',{class:'btn',onclick:saveZ},'Speichern'),h('button',{class:'btn sec',onclick:()=>{zedit=null;zmsg='';armed='';zshow=false;render()}},'Abbrechen'),
    o?(armed=='z'?h('button',{class:'btn del',onclick:()=>{S.zut=L.filter(x=>x!==o);zedit=null;armed='';save();render()}},'Wirklich löschen'):h('button',{class:'btn sec',onclick:()=>{armed='z';render()}},'Löschen')):''))}
 const allShut=S.order.every(c=>colp[c]);
 return h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Zutaten ('+L.length+')'),h('button',{class:'btn',onclick:()=>{zedit={old:null,n:'',c:S.order[0],u:''};zmsg='';zshow=false;render()}},'Neue Zutat'),h('button',{class:'btn sec',onclick:()=>{cedit={id:null,n:''};cmsg='';armed='';render()}},'Neue Kategorie')),
  h('div',{class:'row'},h('input',{id:'zq',type:'text',placeholder:'Zutat suchen …',value:zq,oninput:x=>{zq=x.target.value;render();const i=document.getElementById('zq');i.focus();i.setSelectionRange(zq.length,zq.length)}}),h('button',{class:'btn sec',onclick:()=>{S.order.forEach(c=>colp[c]=!allShut);render()}},allShut?'Alle ausklappen':'Alle einklappen')),
  S.order.map(ci=>{const all=L.filter(z=>z.c==ci),l=all.filter(z=>z.n.toLowerCase().includes(q)).sort((a,b)=>a.n.localeCompare(b.n,'de'));if(q&&!l.length)return '';const open=q?true:!colp[ci];
   return h('div',{},h('div',{class:'row',style:'margin:14px 0 2px'},h('button',{class:'btn sec','aria-expanded':open,style:'flex:1;text-align:left',onclick:()=>{colp[ci]=open;render()}},(open?'▾ ':'▸ ')+CATS[ci]+' ('+all.length+')'),h('button',{class:'btn sec','aria-label':'Kategorie bearbeiten',onclick:()=>{cedit={id:ci,n:CATS[ci]};cmsg='';armed='';render()}},'Bearbeiten')),
    open?l.map(z=>h('button',{class:'rec',onclick:()=>{zedit={old:z,n:z.n,c:z.c,u:z.u};zmsg='';armed='';zshow=false;render()}},h('span',{},z.n),h('span',{class:'mut'},(z.u?z.u+' · ':'')+usedBy(z).length+' Rez.'))):'')}))}
const colNames=c=>Z().filter(z=>z.c==c).map(z=>z.n).sort((a,b)=>a.localeCompare(b,'de'));
function prodCtl(i){const ns=colNames(i[3]);
 if(i.nw||(i[0]&&!ns.some(n=>n.toLowerCase()==i[0].toLowerCase())))return h('div',{class:'pc'},h('input',{type:'text',placeholder:'Neues Produkt',value:i[0],oninput:e=>i[0]=e.target.value}),h('button',{class:'btn sec','aria-label':'Aus Liste wählen',onclick:()=>{i.nw=false;i[0]='';render()}},'▾'));
 const s=h('select',{'aria-label':'Produkt',onchange:e=>{const v=e.target.value;if(v=='__neu'){i.nw=true;i[0]=''}else{i[0]=v;const z=Z().find(z=>z.c==i[3]&&z.n==v);if(z&&z.u&&!i[2])i[2]=z.u}render()}},h('option',{value:''},'– Produkt –'),ns.map(n=>h('option',{value:n},n)),h('option',{value:'__neu'},'+ Neue Zutat …'));s.value=i[0]||'';return h('div',{class:'pc'},s)}
function unitCtl(o,k){const us=unitList();
 if(o.nu||(o[k]&&!us.includes(o[k])))return h('div',{class:'pc'},h('input',{type:'text',placeholder:'Einheit',value:o[k],oninput:e=>o[k]=e.target.value}),h('button',{class:'btn sec','aria-label':'Aus Liste wählen',onclick:()=>{o.nu=false;o[k]='';render()}},'▾'));
 const s=h('select',{'aria-label':'Einheit',onchange:e=>{if(e.target.value=='__neu'){o.nu=true;o[k]=''}else o[k]=e.target.value;render()}},h('option',{value:''},'– Einheit –'),us.map(n=>h('option',{value:n},n)),h('option',{value:'__neu'},'+ Andere …'));s.value=o[k]||'';return h('div',{class:'pc'},s)}
function miscCard(){const m=S.misc;const sel=h('select',{'aria-label':'Rezept hinzufügen',onchange:e=>{if(e.target.value){m.rids.push(e.target.value);save();render()}}},h('option',{value:''},'+ Rezept hinzufügen …'),byName().map(x=>h('option',{value:x.id},x.name)));
 return h('section',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Sonstiges'),armed=='m'?h('button',{class:'btn del',onclick:()=>{S.misc=null;armed='';save();render()}},'Wirklich entfernen'):h('button',{class:'btn sec',onclick:()=>{armed='m';render()}},'Sonstiges entfernen')),
  h('p',{class:'mut'},'Rezepte ohne festen Wochentag. Ihre Zutaten stehen in der Einkaufsliste.'),
  m.rids.map((id,x)=>{const r=recOf(id);return r?h('div',{class:'day',style:'grid-template-columns:1fr 26px 44px'},h('span',{},r.name),r.veg?h('span',{class:'v'},'V'):h('span',{}),h('button',{class:'btn sec','aria-label':'Rezept entfernen',onclick:()=>{m.rids.splice(x,1);save();render()}},'×')):''}),sel)}
function addX(){const i=xd,n=(i[0]||'').trim();if(!n){xmsg='Bitte ein Produkt wählen oder eingeben.';render();return}
 const q=parseFloat((i[1]+'').replace(',','.')),u=(i[2]||'').trim();S.extra=S.extra||[];S.extra.push([n,isNaN(q)?null:q,u,+i[3]]);
 if(!Z().some(z=>z.c==i[3]&&z.n.toLowerCase()==n.toLowerCase()))Z().push({n,c:+i[3],u});xd=['','','',i[3]];xmsg='';save();render()}
function extraPanel(){const i=xd;if(CATS[i[3]]==null)i[3]=S.order[0];const ex=S.extra||[];
 return h('div',{class:'card'},h('div',{class:'row'},h('h3',{style:'margin:0;flex:1'},'Artikel ohne Rezept'),h('button',{class:'btn sec',onclick:()=>{showAdd=false;render()}},'Schließen')),
  h('div',{class:'ing xa'},(()=>{const s=h('select',{'aria-label':'Kategorie',onchange:e=>{i[3]=+e.target.value;i[0]='';i.nw=false;render()}},S.order.map(ci=>h('option',{value:ci},CATS[ci])));s.value=i[3];return s})(),prodCtl(i),
   h('input',{type:'text',inputMode:'decimal',placeholder:'Menge',value:i[1],oninput:e=>i[1]=e.target.value}),unitCtl(i,2),h('button',{class:'btn','aria-label':'Artikel hinzufügen',onclick:addX},'+')),
  xmsg?h('p',{class:'err'},xmsg):'',
  ex.map((x,k)=>h('div',{class:'item'},h('span',{},x[0]),h('em',{},fmt(x[1],x[2])),h('button',{class:'btn sec','aria-label':'Artikel entfernen',onclick:()=>{S.extra.splice(k,1);save();render()}},'×'))))}
function dbxCard(){const ok=CONFIG.DROPBOX_APP_KEY&&!/HIER/.test(CONFIG.DROPBOX_APP_KEY);
 return h('section',{class:'card'},h('h2',{},'Dropbox'),!ok?h('p',{class:'err'},'In config.js ist noch kein Dropbox-App-Key eingetragen.'):DB.on()?h('div',{},h('p',{},'Verbunden. '+(DB.status()||'')),h('div',{class:'row'},h('button',{class:'btn',onclick:()=>DB.sync()},'Jetzt abgleichen'),h('button',{class:'btn sec',onclick:()=>{DB.out();render()}},'Trennen'))):h('div',{},h('p',{class:'mut'},'Rezepte und Plan werden im Dropbox-Ordner der App abgelegt und zwischen deinen Geräten abgeglichen.'),h('button',{class:'btn',onclick:DB.login},'Mit Dropbox verbinden')))}
function stView(){const d=stDraft;
 const rows=d.map((i,x)=>h('div',{class:'ing'},(()=>{const s=h('select',{'aria-label':'Kategorie',onchange:e=>{i[3]=+e.target.value;render()}},S.order.map(ci=>h('option',{value:ci},CATS[ci])));s.value=i[3];return s})(),prodCtl(i),h('input',{type:'text',inputMode:'decimal',placeholder:'Menge',value:i[1],oninput:e=>i[1]=e.target.value}),unitCtl(i,2),h('button',{class:'btn sec','aria-label':'Artikel entfernen',onclick:()=>{d.splice(x,1);render()}},'×')));
 return h('section',{class:'card'},h('h2',{},'Dauerartikel (Allgemeines)'),h('p',{class:'mut'},'Diese Artikel stehen auf jeder Einkaufsliste, solange dort „Dauerartikel einbeziehen“ aktiv ist.'),rows,
  h('button',{class:'btn sec',onclick:()=>{d.push(['','','',d.length?d[d.length-1][3]:S.order[0]]);render()}},'Artikel hinzufügen'),
  h('div',{class:'row'},h('button',{class:'btn',onclick:saveSt},'Speichern'),h('button',{class:'btn sec',onclick:()=>{stDraft=null;render()}},'Abbrechen')))}
function saveSt(){S.st=stDraft.filter(i=>i[0].trim()).map(i=>{const q=parseFloat((i[1]+'').replace(',','.'));return[i[0].trim(),isNaN(q)?null:q,(i[2]||'').trim(),+i[3]]});
 S.st.forEach(i=>{if(!Z().some(z=>z.c==i[3]&&z.n.toLowerCase()==i[0].toLowerCase()))Z().push({n:i[0],c:i[3],u:i[2]})});stDraft=null;save();render()}
function render(){fixCats();if(tab!='shop')menuOpen=false;const T=[['shop','Einkaufsliste'],['plan','Wochenplan'],['print','Drucken'],['rec','Rezepte'],['zut','Zutaten'],['data','Daten']];
 const v=tab=='plan'?planView():tab=='shop'?shopView():tab=='rec'?(stDraft?stView():draft?editView():view?detailView():listView()):tab=='print'?sheetView():tab=='zut'?zutView():[dbxCard(),dataView()];
 document.getElementById('app').replaceChildren(h('nav',{},h('span',{id:'dbs',class:'mut',style:'order:9;margin-left:auto;align-self:center;white-space:nowrap;font-size:.8rem'},DB.on()&&DB.status()?'☁ '+DB.status():''),T.map(([k,l])=>h('button',{class:tab==k?'on':'',onclick:()=>{tab=k;armed='';view=null;wErr=null;zedit=null;cedit=null;stDraft=null;render();scrollTo(0,0)}},l))),...[].concat(v))}
(()=>{const T=['shop','plan','print','rec','zut','data'];let x0=0,y0=0,t0=0,ok=false;
 document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();ok=e.touches.length==1&&!(e.target.closest&&e.target.closest('nav,input,textarea,select'))},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;if(draft||zedit||cedit||stDraft)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;
  if(Date.now()-t0>700||Math.abs(dx)<60||Math.abs(dx)<1.5*Math.abs(dy))return;
  const i=T.indexOf(tab)+(dx<0?1:-1);if(i<0||i>=T.length)return;
  tab=T[i];armed='';view=null;wErr=null;zedit=null;cedit=null;stDraft=null;render();scrollTo(0,0);
  const b=document.querySelector('nav button.on');if(b&&b.scrollIntoView)b.scrollIntoView({inline:'center',block:'nearest'})},{passive:true})})();
document.addEventListener('click',e=>{if(menuOpen&&!(e.target.closest&&e.target.closest('.menu'))){menuOpen=false;render()}});
render();DB.init();
