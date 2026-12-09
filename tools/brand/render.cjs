// Marka görsellerini SVG'den üretir: node tools/brand/render.cjs
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname, R=path.join(D,'../..');
const svg=f=>fs.readFileSync(path.join(D,f),'utf8');
const jobs=[
 ['icon-full.svg',192,'public/icon-192.png'],['icon-full.svg',512,'public/icon-512.png'],['icon-full.svg',180,'public/apple-touch-icon.png'],
 ['icon-full.svg',1024,'assets/icon-only.png'],['icon-fg.svg',1024,'assets/icon-foreground.png',true],['icon-bg.svg',1024,'assets/icon-background.png'],
 ...[48,72,96,128,192,256,512].map(s=>['icon.svg',s,`tools/brand/out/icon-${s}.png`,true]),
];
(async()=>{const b=await chromium.launch();fs.mkdirSync(path.join(D,'out'),{recursive:true});
for(const [f,s,o,tr] of jobs){const p=await b.newPage({viewport:{width:s,height:s}});
 await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${s}px;height:${s}px}</style>${svg(f)}`);
 await p.screenshot({path:path.join(R,o),omitBackground:!!tr});await p.close()}
for(const [o,dark] of [['assets/splash.png',0],['assets/splash-dark.png',1]]){const p=await b.newPage({viewport:{width:2732,height:2732}});
 await p.setContent(`<style>html,body{margin:0}body{width:2732px;height:2732px;background:radial-gradient(circle at 50% 42%,#2a2e36,#14161b 45%,#08090b);display:grid;place-items:center}svg{width:720px;height:720px}</style>${svg('logo.svg')}`);
 await p.screenshot({path:path.join(R,o)});await p.close()}
await b.close()})();
