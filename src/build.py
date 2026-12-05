import json,re,sys,os
import os
H=os.path.dirname(os.path.abspath(__file__))+'/'; B=H; R=H+'../'
app=open(B+'app.src.html',encoding='utf-8').read()
import hashlib
BUILD=hashlib.sha256(b''.join(open(H+f,'rb').read() for f in ['app.src.html','gita.json','stories.json'])).hexdigest()[:7]
legacy=open(H+'legacy.js',encoding='utf-8').read()
gita=open(H+'gita.json',encoding='utf-8').read()
stories=open(H+'stories.json',encoding='utf-8').read()
voice=open(H+'voice.js',encoding='utf-8').read()
pal_css=open(B+'palettes.css').read(); pal_json=open(B+'palettes.json').read()
# ---------- data: split into small files that the app loads on demand ----------
import shutil,hashlib
def dump(o): return json.dumps(o,ensure_ascii=False,separators=(',',':'))
gita_data=json.loads(gita); story_data=json.loads(stories)
gita_index=dump([{'n':c['n'],'name':c['name'],'tr':c.get('tr',''),'en':c.get('en',''),'count':len(c['v'])} for c in gita_data])
library=dump([{k:v for k,v in b.items() if k!='pg'} for b in story_data])
D=R+'data/'
shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'gita'); os.makedirs(D+'story')
for c in gita_data: open(D+'gita/%d.json'%c['n'],'w',encoding='utf-8').write(dump(c['v']))
for b in story_data:
    assert re.fullmatch(r'[a-z0-9_-]+',b['id']),b['id']
    open(D+'story/%s.json'%b['id'],'w',encoding='utf-8').write(dump({'pg':b['pg']}))
def fill(t,paths):
    return (t.replace('/*__LEGACY__*/',legacy).replace('/*__GITA_INDEX__*/',gita_index).replace('/*__LIBRARY__*/',library).replace('/*__VOICE__*/',voice).replace('/*__PALETTES__*/',pal_css)
             .replace('/*__PALJSON__*/',pal_json).replace('/*__PATHS__*/',json.dumps(paths)).replace('__BUILD__',BUILD))
EARLY='''<script>try{var _p=JSON.parse(localStorage.getItem('vachak.palette')||'null')||'mayur',_m=JSON.parse(localStorage.getItem('vachak.mode')||'null')||'system',_d=_m==='dark'||(_m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),_r=document.documentElement;_r.setAttribute('data-palette',_p);_r.setAttribute('data-theme',_d?'dark':'light')}catch(e){}
(function(){var u=navigator.userAgent||'',p=navigator.platform||'',t=navigator.maxTouchPoints||0;window.__plat=function(o){if(o&&o!=='auto')return o;if(/iPhone|iPad|iPod/.test(u)||(p==='MacIntel'&&t>1))return'ios';if(/Android/.test(u))return'android';if(/Mac/.test(p))return'mac';if(/Win/.test(p))return'windows';return'desktop'};var o='auto';try{o=JSON.parse(localStorage.getItem('vachak.ui')||'"auto"')}catch(e){}document.documentElement.setAttribute('data-platform',window.__plat(o))})()</script>'''
# ---------- PWA build ----------
head='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Vachak Voice</title>
<meta name="description" content="Open a Hindi, Sanskrit or English PDF and listen to it in a natural voice. Works offline.">
<meta name="theme-color" content="#DCE8E8">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Vachak Voice">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="stylesheet" href="vendor/fonts/fonts.css">
'''+EARLY+'''
<style>body{margin:0}[hidden]{display:none!important}</style>
</head>
<body>
'''
pwa=head+fill(app,{'pdfLib':'vendor/pdfjs/pdf.min.mjs','pdfWorker':'vendor/pdfjs/pdf.worker.min.mjs','pdfWasm':'vendor/pdfjs/wasm/','pack':True,'sw':True})+'\n</body>\n</html>\n'
import hashlib,base64
def csp_for(html):
    hs=[]
    for m in re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>',html,re.S):
        hs.append("'sha256-"+base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode()+"'")
    pol=("default-src 'none'; script-src 'self' 'wasm-unsafe-eval' "+' '.join(hs)+"; worker-src 'self' blob:; "
         "style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; "
         "connect-src 'self' blob: data: https://huggingface.co https://*.huggingface.co https://*.hf.co; "
         "manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'")
    return '<meta http-equiv="Content-Security-Policy" content="'+pol+'">\n<meta name="referrer" content="no-referrer">\n'
pwa=pwa.replace('<style>body{margin:0}','<script>if(window.top!==window.self){document.documentElement.innerHTML=""}</script>\n<style>body{margin:0}',1)
pwa=pwa.replace('<meta name="viewport"',csp_for(pwa)+'<meta name="viewport"',1)
open(R+'index.html','w',encoding='utf-8').write(pwa)
# ---------- service worker: precache list and version come from the files themselves ----------
def files_under(sub):
    out=[]
    for root,_,names in os.walk(R+sub):
        for n in names: out.append(os.path.relpath(os.path.join(root,n),R).replace(os.sep,'/'))
    return sorted(out)
pre=['./','index.html','manifest.webmanifest']+files_under('data')+files_under('vendor/fonts')+['vendor/pdfjs/pdf.min.mjs','vendor/pdfjs/pdf.worker.min.mjs']+files_under('icons')
h=hashlib.sha256()
for f in sorted(set(pre+files_under('vendor/pdfjs'))):
    if f=='./': continue
    h.update(f.encode()); h.update(open(R+f,'rb').read())
ver=h.hexdigest()[:12]
sw=open(H+'sw.template.js',encoding='utf-8').read().replace('__VERSION__',ver).replace('__PRECACHE__',json.dumps(pre,indent=1))
open(R+'sw.js','w',encoding='utf-8').write(sw)
print('pwa',len(pwa),'bytes in index.html; precache',len(pre),'files; version',ver)
