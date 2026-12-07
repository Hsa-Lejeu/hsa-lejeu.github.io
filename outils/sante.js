// Contrôle de santé (v1000) : attrape les défauts graves qui passent inaperçus quand on ajoute
// des couches en fin de page (v923 : ui() qui plante à chaque appel ; v948 : variable --st écrasée ;
// v959 : corrections d'interface qui se renvoient la balle ; v946 : fonction remplacée jamais appelée).
//
// Usage : node outils/sante.js URL   (ex. http://localhost:8767/index.html)
// Objectif : « 0 défaut ».
//
// 1. Lecture du code (sans navigateur)
//    - variables CSS posées par script sur <html> (setProperty('--x') sur documentElement) alors que
//      :root les déclare déjà dans une feuille : le script écrase une valeur dont d'autres règles dépendent.
//    - identifiants d'éléments présents dans le HTML d'origine.
// 2. Dans le navigateur, pour les parties de test an=2 et an=3 (an=1 n'existe pas : c'est l'accueil), en portrait (390 × 844) et en paysage (844 × 390) :
//    - erreurs JavaScript (pageerror) et compte d'erreurs avalées (window.__ERRS) ;
//    - uiNow() appelé directement : il ne doit rien lever ;
//    - chaque onglet ouvert (Équipe, Soins, Quartier, Locaux) et chacun de ses sous-onglets visibles :
//      erreurs, puis 3 s sans rien toucher : nombre de changements dans la page (une boucle de
//      corrections qui se répondent en fait des centaines) ;
//    - identifiants du HTML d'origine disparus de la page (un innerHTML qui détruit un élément lu par le jeu) ;
//    - vrais touchers : le nom d'une salle ouvre la fiche #rfi, l'éphéméride ouvre son menu.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const URL=process.argv[2]||'http://localhost:8767/index.html';
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const D=[];const bad=(k,m)=>{D.push(k+' : '+m);console.log('  ✗ '+k+' : '+m)};

// ---- 1. lecture du code
const rootVars=new Set();for(const m of src.matchAll(/:root\s*\{([^}]*)\}/g))for(const v of m[1].matchAll(/(--[\w-]+)\s*:/g))rootVars.add(v[1]);
const setOnRoot=new Set();for(const m of src.matchAll(/documentElement\.style\.setProperty\(\s*['"](--[\w-]+)['"]/g))setOnRoot.add(m[1]);
for(const v of setOnRoot)if(rootVars.has(v))bad('variable :root écrasée',v+' est déclarée dans :root et réécrite par un script');
// identifiants du HTML d'origine (hors scripts et styles)
const html=src.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'');
const IDS=[...new Set([...html.matchAll(/\sid="([\w-]+)"/g)].map(m=>m[1]))];
// éléments de l'écran de chargement et de l'accueil : retirés exprès quand la partie démarre
const PRE=new Set(['boot','ldfact','splash','splbg','logo','lgc','ttl','plate','ribc','props','splcont','splnew','splsh','splmail','splhint','splsnd','splm']);
console.log('Lecture du code : '+rootVars.size+' variables :root, '+setOnRoot.size+' posées par script, '+IDS.length+' identifiants d’origine');

(async()=>{const b=await chromium.launch();
 for(const an of [2,3])for(const [w,h,o] of [[390,844,'portrait'],[844,390,'paysage']]){
  const tag='an'+an+' '+o;console.log('— '+tag);
  const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];
  p.on('pageerror',e=>errs.push(e.message.split('\n')[0]));
  // l'hommage de la partie de test an=2 tient la pause et cache les fenêtres : on le retire dès qu'il paraît
  await p.addInitScript(()=>{localStorage.setItem('hsa-tab-intro','1');localStorage.setItem('hsa-eph-op','1')});
  await p.goto(URL+'?an='+an+'#nointro',{waitUntil:'load'});await p.waitForTimeout(6500);
  await p.evaluate(()=>{try{window.chgShow=()=>{}}catch(_){}try{const m=document.getElementById('mrt');if(m)m.remove()}catch(_){}try{const m=document.getElementById('m');if(m)m.hidden=true;paused=false}catch(_){}});
  await p.waitForTimeout(800);
  // uiNow ne doit rien lever
  const ue=await p.evaluate(()=>{try{(window.uiNow||ui)();return ''}catch(e){return e.message}});
  if(ue)bad(tag,'uiNow() lève : '+ue);
  const run=async(lab,fn)=>{const n0=errs.length;await p.evaluate(()=>{try{const m=document.getElementById('m');if(m)m.hidden=true}catch(_){}});await fn();await p.waitForTimeout(700);
   // 3 s sans rien toucher : nombre de changements dans la page
   const MU=await p.evaluate(()=>new Promise(r=>{let n=0;const C={};const ob=new MutationObserver(l=>{n+=l.length;l.forEach(m=>{const t=m.target.nodeType==1?m.target:m.target.parentElement;const k=(t&&(t.id?'#'+t.id:(t.className&&typeof t.className=='string'?'.'+t.className.split(' ')[0]:t.tagName)))+' '+m.type+(m.attributeName?':'+m.attributeName:'');C[k]=(C[k]||0)+1})});ob.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});setTimeout(()=>{ob.disconnect();r([n,Object.entries(C).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]+'×'+x[1]).join(', ')])},3000)}));const mut=MU[0];
   const pz=await p.evaluate(()=>!!(window.paused||document.body.classList.contains('gpz')));
   if(pz&&mut>60)bad(tag,lab+' : '+mut+' changements en 3 s sans rien toucher (jeu en pause) : '+MU[1]);
   const ue2=await p.evaluate(()=>{try{(window.uiNow||ui)();return ''}catch(e){return e.message}});if(ue2)bad(tag,lab+' : uiNow() lève : '+ue2);
   if(errs.length>n0)bad(tag,lab+' : '+errs.slice(n0).join(' | '));};
  // onglets et sous-onglets
  for(const t of [0,1,3,4]){
   await run('onglet '+t,async()=>{await p.evaluate(t=>{try{tab(t)}catch(_){}},t)});
   const subs=await p.evaluate(t=>{const s=document.querySelector('#t'+t+' .subt');if(!s)return 0;return [...s.querySelectorAll('button')].filter(x=>x.getClientRects().length).length},t);
   for(let i=0;i<subs;i++)await run('onglet '+t+' › sous-onglet '+i,async()=>{await p.evaluate(([t,i])=>{const s=document.querySelector('#t'+t+' .subt');const L=[...s.querySelectorAll('button')].filter(x=>x.getClientRects().length);L[i]&&L[i].click()},[t,i])});
   await p.evaluate(()=>{try{tab(-1)}catch(_){}});}
  // identifiants d'origine disparus
  const gone=await p.evaluate(ids=>ids.filter(i=>!document.getElementById(i)),IDS.filter(i=>!PRE.has(i)));
  if(gone.length)bad(tag,'identifiants d’origine disparus : '+gone.join(', '));
  // vrais touchers
  let eph=await p.evaluate(()=>{const e=document.getElementById('eph');if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  await p.evaluate(()=>{try{const m=document.getElementById('m');if(m)m.hidden=true;paused=false}catch(_){}});await p.waitForTimeout(200);
  const cov=async(x,y,sel)=>await p.evaluate(([x,y,sel])=>{const e=document.elementFromPoint(x,y);return e&&!e.closest(sel)?(e.id||e.className||e.tagName)+'':''},[x,y,sel]);
  if(eph){const c_=await cov(eph[0],eph[1],'#eph');if(c_){console.log('  (éphéméride recouverte par '+c_+' : toucher non essayé)');eph=null}}
  if(eph){await p.mouse.click(eph[0],eph[1]);await p.waitForTimeout(400);
   const op=await p.evaluate(()=>document.body.classList.contains('ephop'));if(!op)bad(tag,'toucher l’éphéméride n’ouvre pas son menu');
   await p.keyboard.press('Escape');await p.waitForTimeout(500);}
  // centre du nom de l'accueil sur le plan (même calcul que le guide de Camille, gdLab)
  const rm=await p.evaluate(()=>{try{if(typeof gdLab!='function'||!built[0])return null;const r=gdLab(0);return [(r.l+r.r)/2,(r.t+r.b)/2]}catch(_){return null}});
  if(!rm)console.log('  (nom de l’accueil introuvable : toucher non essayé)');
  await p.evaluate(()=>{try{const m=document.getElementById('m');if(m)m.hidden=true;paused=false}catch(_){}});
  let rm2=rm;if(rm2){const c_=await cov(rm2[0],rm2[1],'canvas');if(c_){console.log('  (nom de l’accueil recouvert par '+c_+' : toucher non essayé)');rm2=null}}
  if(rm2){await p.mouse.click(rm2[0],rm2[1]);await p.waitForTimeout(500);const ok=await p.evaluate(()=>{const f=document.getElementById('rfi');return !!(f&&f.getClientRects().length)});if(!ok)bad(tag,'toucher l’accueil n’ouvre pas sa fiche (#rfi)')}
  const ec=await p.evaluate(()=>{const E=window.__ERRS||{};return Object.entries(E).filter(([k,v])=>v>0&&k!='fenêtre fantôme').map(([k,v])=>k+'×'+v)});
  if(ec.length)bad(tag,'erreurs avalées (__ERRS) : '+ec.join(', '));
  if(errs.length)console.log('  erreurs JS : '+errs.length);
  await p.close();}
 await b.close();
 console.log(D.length?'\n'+D.length+' défaut(s)':'\n0 défaut');process.exit(D.length?1:0)})();
