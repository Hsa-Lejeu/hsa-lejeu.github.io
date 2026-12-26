/* v1152 : scintillement des salles après « Continuer ».
   Usage : NODE_PATH=$(npm root -g) node outils/salles-lancement.js URL [secondes]      (objectif : 0 et 0)
   1) images où une salle est à l'écran alors que le dernier dessin du plan l'avait sautée (caméra plus rapide que le dessin) ;
   2) clignotements : une salle, sans les personnages, qui revient à un aspect qu'elle avait quitté moins de 3 s plus tôt.
   Portrait et paysage, parties de test an 2 et an 3, enregistrées puis reprises par « Continuer ». */
const {chromium}=require('playwright');
(async()=>{const U=process.argv[2]||'http://localhost:8765/index.html',SEC=+(process.argv[3]||14);const b=await chromium.launch();let T1=0,T2=0;
for(const [an,W,H] of [[2,390,844],[3,844,390],[3,390,844]]){const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});let p=await c.newPage();
 await p.goto(U+'?an='+an);await p.waitForTimeout(4500);await p.evaluate(()=>{window.chgShow=()=>{};document.getElementById('mrt')?.remove();document.getElementById('m').hidden=true;document.getElementById('fmo')?.remove()});await p.waitForTimeout(1200);await p.evaluate(()=>saveNow(1));await p.close();
 p=await c.newPage();await p.goto(U);const bt=p.locator('#splash button',{hasText:'Continuer'}).first();await bt.waitFor();
 await p.evaluate(()=>{window.chgShow=()=>{};window.popWin=()=>{};const o=window.__roomOut,C={},Q=window.__SL={f:0,m:0,c:{}};window.__roomOut=function(r,i){const q=o?o.apply(this,arguments):false;C[i]=q;return q};
  const k=document.createElement('canvas');k.width=28;k.height=24;const g=k.getContext('2d',{willReadFrequently:true}),S={},df=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)n++;return n};
  let nu=0;(function f(){requestAnimationFrame(()=>setTimeout(()=>{f();if(!GAMEON||document.getElementById('entl'))return;if(!nu){nu=1;['pc','pcA','pcX','wcDraw','drawDog'].forEach(n=>window[n]=function(){})}Q.f++;const cr=x.canvas.getBoundingClientRect(),fx=cr.width/x.canvas.width,now=performance.now();
   R.forEach((r,i)=>{if(!built[i])return;const X=(OX+r[2])*2,Y=(OY+r[3])*2,w=(RW[i]||56)*2,h=96,vu=Math.min(innerWidth,cr.left+(X+w)*fx)-Math.max(0,cr.left+X*fx)>1&&Math.min(innerHeight,cr.top+(Y+h)*fx)-Math.max(0,cr.top+Y*fx)>1;if(vu&&C[i])Q.m++;let al=0;try{al=!!roomClosed(i)}catch(_){}if(!vu||C[i]||al){delete S[i];return}/* salle fermée : son triangle d'alerte rebondit, c'est voulu */
    g.drawImage(x.canvas,X,Y+20,w,h-20,0,0,28,24);const d=new Uint8ClampedArray(g.getImageData(0,0,28,24).data),s=S[i]||(S[i]={l:d,h:[]});const j=df(d,s.l);if(j>45){if(s.h.some(e=>now-e.t<3000&&df(e.d,d)<j*.35))Q.c[i]=(Q.c[i]||0)+1;s.h.push({d:s.l,t:now});if(s.h.length>10)s.h.shift()}s.l=d})},0))})()});
 await bt.evaluate(e=>e.click());await p.waitForTimeout(SEC*1000);const r=await p.evaluate(()=>__SL);const n=Object.values(r.c).reduce((a,b)=>a+b,0);T1+=r.m;T2+=n;console.log(`an ${an} ${W}x${H} : ${r.f} images, ${r.m} salle(s) visible(s) non dessinée(s), ${n} clignotement(s) ${n?JSON.stringify(r.c):''}`);await c.close()}
await b.close();console.log(`TOTAL : ${T1} non dessinée(s), ${T2} clignotement(s)`)})();
