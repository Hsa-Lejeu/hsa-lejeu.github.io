#!/usr/bin/env python3
"""Zip du jeu pour itch.io : python3 outils/mkitch.py sortie.zip   (depuis la racine du site)
Le jeu est celui du site, avec quatre différences :
- window.HSAITCH=1, et les compteurs anonymes activés avec la source « itch » (le site n'envoie que « web » et « app ») ;
- le lien Confidentialité mène au site (la page n'est pas dans le zip) ;
- pas de sw.js (itch sert lui-même les fichiers), pas de stats.html ;
- seules les images, musiques et polices vraiment appelées par la page sont prises.
itch refuse un zip de plus de 1 000 fichiers ou 500 Mo."""
import re,sys,zipfile,os
s=open('index.html',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
r("<script>window.HSAV=","<script>window.HSAITCH=1;window.HSAV=")
r("if(!test&&(!/github\\.io$/.test(H)||","if(!test&&(!window.HSAITCH||")
r("/HSAApp\\//.test(navigator.userAgent))?'app':'web';","/HSAApp\\//.test(navigator.userAgent))?'app':'itch';")
r('href="confidentialite.html"','target="_blank" rel="noopener" href="https://hsa-lejeu.github.io/confidentialite.html"')
r("<script>if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}</script>","")
F=set(re.findall(r'a/[0-9a-f]{12}\.(?:webp|png)',s))
F|={'musique/'+f for f in os.listdir('musique') if f in s or f[:-4] in s}
F|={'fonts/'+f for f in os.listdir('fonts')}
F|={'three-r128.min.js','manifest.webmanifest','icon-192-v2.png','icon-512-v2.png','icon-maskable-512-v2.png','apple-touch-icon-v2.png'}
bad=[f for f in F if not os.path.isfile(f)]
assert not bad,bad
out=sys.argv[1]
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    z.writestr('index.html',s)
    for f in sorted(F): z.write(f)
print(out,len(F)+1,'fichiers',round(os.path.getsize(out)/1e6,1),'Mo',re.search(r"HSAV='(v\d+)",s).group(1))
