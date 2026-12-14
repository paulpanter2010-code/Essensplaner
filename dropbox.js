// Dropbox-Abgleich: speichert rezepte.json und plan.json im App-Ordner (Apps/<App-Name>/)
const DB=(()=>{
const K='ep-dbx',API='https://api.dropboxapi.com/',CT='https://content.dropboxapi.com/';
const A=['rec','del','zut','cats','st','order'],B=['plan','starts','misc','extra','done','useSt','qov'];
let st=JSON.parse(localStorage.getItem(K)||'{}'),busy=false,tm=null,msg='';
const keep=()=>localStorage.setItem(K,JSON.stringify(st)),pick=k=>Object.fromEntries(k.map(x=>[x,S[x]]));
const redirect=location.origin+location.pathname.replace(/index\.html$/,'');
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const on=()=>!!st.rt;
const say=t=>{msg=t;const e=document.getElementById('dbs');if(e)e.textContent=on()&&t?'☁ '+(t.length>40?t.slice(0,40)+'…':t):''};
async function login(){const v=b64(crypto.getRandomValues(new Uint8Array(32)));st.v=v;keep();
 const c=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 location.href='https://www.dropbox.com/oauth2/authorize?'+new URLSearchParams({client_id:CONFIG.DROPBOX_APP_KEY,response_type:'code',code_challenge:c,code_challenge_method:'S256',token_access_type:'offline',redirect_uri:redirect})}
async function token(p){const r=await fetch(API+'oauth2/token',{method:'POST',body:new URLSearchParams({client_id:CONFIG.DROPBOX_APP_KEY,...p})});
 if(!r.ok)throw new Error('Anmeldung fehlgeschlagen ('+r.status+'): '+(await r.text()).slice(0,160));const j=await r.json();
 st.at=j.access_token;st.exp=Date.now()+j.expires_in*1000-60000;if(j.refresh_token)st.rt=j.refresh_token;keep()}
async function at(){if(!st.rt)throw new Error('nicht verbunden');if(!st.at||Date.now()>st.exp)await token({grant_type:'refresh_token',refresh_token:st.rt});return st.at}
async function get(f){const h={Authorization:'Bearer '+await at(),'Dropbox-API-Arg':JSON.stringify({path:'/'+f})};
 let r=await fetch(CT+'2/files/download',{method:'POST',headers:h});
 if(r.status==400)r=await fetch(CT+'2/files/download',{method:'POST',headers:{...h,'Content-Type':'text/plain; charset=dropbox-cors-hack'}});
 if(r.status==409){const t=await r.text();if(t.includes('not_found'))return null;throw new Error('Download 409: '+t.slice(0,160))}
 if(!r.ok)throw new Error('Download '+r.status+': '+(await r.text()).slice(0,160));
 return{rev:JSON.parse(r.headers.get('dropbox-api-result')).rev,data:await r.json()}}
async function put(f,data,rev){const r=await fetch(CT+'2/files/upload',{method:'POST',headers:{Authorization:'Bearer '+await at(),'Content-Type':'application/octet-stream','Dropbox-API-Arg':JSON.stringify({path:'/'+f,mode:rev?{'.tag':'update',update:rev}:'add',autorename:false,mute:true})},body:JSON.stringify(data)});
 if(r.status==409){const t=await r.text();if(t.includes('conflict'))return null;throw new Error('Upload 409: '+t.slice(0,160))}
 if(!r.ok)throw new Error('Upload '+r.status+': '+(await r.text()).slice(0,160));return (await r.json()).rev}
function rebase(){S.hr=Object.fromEntries(S.rec.map(r=>[r.id,JSON.stringify({...r,ts:0})]));S.hA=JSON.stringify(pick(A));S.hB=JSON.stringify(pick(B))}
function touch(){S.hr=S.hr||{};S.rec.forEach(r=>{const j=JSON.stringify({...r,ts:0});if(S.hr[r.id]!==undefined&&S.hr[r.id]!==j)r.ts=Date.now();S.hr[r.id]=j});
 const a=JSON.stringify(pick(A)),b=JSON.stringify(pick(B));
 if(S.hA!==undefined&&a!==S.hA)S.tsA=Date.now();if(S.hB!==undefined&&b!==S.hB)S.tsB=Date.now();S.hA=a;S.hB=b}
function mergeA(l,r,first){const m={};[...r.rec,...l.rec].forEach(x=>{const o=m[x.id];if(!o||(x.ts||0)>(o.ts||0))m[x.id]=x});
 const del={...(r.del||{}),...(l.del||{})},rec=Object.values(m).filter(x=>!(del[x.id]>(x.ts||0)));
 return{...((first||(r.ts||0)>=(l.ts||0))?r:l),rec,del,ts:Math.max(l.ts||0,r.ts||0)}}
async function sync(){if(busy||!on())return;busy=true;say('gleiche ab …');let changed=false;
 try{for(const[f,ks,tk]of[['rezepte.json',A,'tsA'],['plan.json',B,'tsB']]){
  for(let n=0;n<3;n++){const rm=await get(f),loc={ts:S[tk]||0,...pick(ks)},first=!(st.rev&&st.rev[f]);let m=loc;
   if(rm)m=f[0]=='r'?mergeA(loc,rm.data,first):(first||(rm.data.ts||0)>=loc.ts?rm.data:loc);
   if(JSON.stringify(m)!==JSON.stringify(loc)){ks.forEach(k=>S[k]=m[k]);S[tk]=m.ts;changed=true}
   if(rm&&JSON.stringify(m)===JSON.stringify(rm.data)){(st.rev=st.rev||{})[f]=rm.rev;break}
   if(rm&&m.ts<=(rm.data.ts||0)){m={...m,ts:Date.now()};S[tk]=m.ts}
   const nr=await put(f,m,rm&&rm.rev);if(nr){(st.rev=st.rev||{})[f]=nr;break}}}
  keep();rebase();localStorage.setItem('essensplaner-v1',JSON.stringify(S));
  say('synchron '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
  if(changed&&!draft&&!zedit&&!cedit&&!stDraft&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName))render()}
 catch(e){say('Fehler: '+e.message)}busy=false}
function later(){if(on()){clearTimeout(tm);tm=setTimeout(sync,1500)}}
async function init(){touch();const q=new URLSearchParams(location.search);
 if(q.get('code')){try{await token({grant_type:'authorization_code',code:q.get('code'),code_verifier:st.v,redirect_uri:redirect});say('verbunden')}catch(e){say('Fehler: '+e.message)}history.replaceState(null,'',location.pathname)}
 if(on()){sync();setInterval(sync,120000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})}}
const out=()=>{st={};keep();say('')};
return{init,login,sync,touch,later,out,on,status:()=>msg,mergeA}})();
