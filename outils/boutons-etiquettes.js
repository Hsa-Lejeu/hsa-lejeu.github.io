// Contrôle (v854) : dans les panneaux des onglets, tout bouton d'action doit avoir son étiquette à droite (.ptb + .ptg).
// Usage : node outils/boutons-etiquettes.js URL   (ouvre les parties de test an=1, 2, 3, parcourt onglets et sous-onglets)
const {chromium}=require('playwright');const U=process.argv[2]||'http://localhost:8767/index.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812}});let tot=0;const seen=new Set();
for(const an of ['1','2','3']){await p.goto(U+'?an='+an+'#nointro');await p.waitForTimeout(5000);
 for(const t of [0,1,2,3,4]){await p.evaluate(t=>{try{tab(t)}catch(_){}},t);await p.waitForTimeout(400);
  const ns=await p.evaluate(()=>[...document.querySelectorAll('#side .subt button')].length);
  for(let s=0;s<Math.max(1,ns);s++){if(ns)await p.evaluate(s=>{const x=document.querySelectorAll('#side .subt button')[s];x&&x.click()},s);await p.waitForTimeout(350);
   const r=await p.evaluate(()=>[...document.querySelectorAll('#side button')].filter(b=>b.offsetParent&&!b.closest('#staff,.subt,#tabs,#rtabs')&&!b.classList.contains('ptb')&&b.getAttribute('onclick')&&b.querySelector('i')&&!/^(tab|closeSide|\$\(|buy\(|selT|roomEdit|rmod|editR)/.test(b.getAttribute('onclick'))&&!/modifier ›$/.test(txa(b))).map(b=>txa(b).replace(/\s+/g,' ').slice(0,90)));
   r.forEach(x=>{const k=an+t+x;if(seen.has(k))return;seen.add(k);tot++;console.log('an'+an+' onglet'+t+' : '+x)})}}}
console.log(tot+' bouton(s) sans étiquette');await b.close()})();
