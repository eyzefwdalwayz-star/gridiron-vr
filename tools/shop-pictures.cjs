// Draws the shop's ready-made pictures: one sheet per category into assets/, and their names into js/game.js.
// Run it after adding or changing anything sold in the shop:  node tools/shop-pictures.cjs [folder holding three@0.160.0]
// Only some categories:  ONLY=hcap,mask node tools/shop-pictures.cjs ...  (the other sheets are left as they are)
// Needs Playwright. Items missing from the sheets still work, they are just drawn live in the headset, which costs frames.
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),{chromium}=require('playwright');
const ROOT=path.join(__dirname,'..'),NM=process.argv[2],GAME=path.join(ROOT,'js/game.js'),MIME={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.jpg':'image/jpeg'};
(async()=>{
  const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
    let b=fs.readFileSync(f);if(f===GAME){let s=b.toString().replace(/\/\*SHOPA\*\/[\s\S]*?\/\*END\*\//,'{}');const i=s.lastIndexOf('\nboot();');b=s.slice(0,i)+'\nwindow.__T=c=>eval(c);'+s.slice(i)}
    r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(b)}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:900,height:600}});
  if(NM)await p.route(/three@0\.160\.0/,r=>{const f=path.join(NM,r.request().url().split('three@0.160.0/')[1]);return fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:'text/javascript'}):r.abort()});
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction(()=>window.__T&&!document.getElementById('ldGo').classList.contains('hide'),null,{timeout:90000});
  const T=c=>p.evaluate(c=>window.__T(c),c);
  await T(`renderer.setAnimationLoop(null);shopS.px=SHOPAP;shopS.cap=2000;shopStudio();window.__K=[...new Set(SHOPG.flatMap(g=>g[2]))].filter(k=>k!=='feat'&&k!=='nfont');1`);
  let s=fs.readFileSync(GAME,'utf8');const out={},old=fs.readdirSync(path.join(ROOT,'assets')).filter(f=>/^shop-.*\.webp$/.test(f)),made=[];
  const only=(process.env.ONLY||'').split(',').filter(Boolean),had=/\/\*SHOPA\*\/([\s\S]*?)\/\*END\*\//.exec(s);
  if(only.length&&had)for(const[k,v]of Object.entries(JSON.parse(had[1])))if(!only.includes(k)){out[k]=v;made.push(`shop-${k}.${v[0]}.webp`)}
  for(const k of (await T('window.__K')).filter(k=>!only.length||only.includes(k))){
    const r=await p.evaluate(async k=>{const T=window.__T;T(`window.__I=shopItems('${k}').filter(it=>!(shopNone(it)&&'${k}'==='cfx'));for(const it of __I)shopPic('${k}',it);1`);
      const t=Date.now();while(T('shopS.q.length+shopS.jobs.length+(shopS.job?1:0)')){T('shopS.gap=0;G.now+=0.016;shopPoll();shopMake();1');await new Promise(r=>setTimeout(r,4));if(Date.now()-t>90000)throw Error('stuck on '+k)}
      return T(`(()=>{const n=__I.length,P=SHOPAP,c=document.createElement('canvas');c.width=P*SHOPAC;c.height=P*Math.ceil(n/SHOPAC);const x=c.getContext('2d');__I.forEach((it,i)=>{const q=shopPic('${k}',it);x.drawImage(q,i%SHOPAC*P,(i/SHOPAC|0)*P)});return[__I.map(i=>i.id).join(' '),c.toDataURL('image/webp',0.84)]})()`)},k);
    const buf=Buffer.from(r[1].split(',')[1],'base64'),h=crypto.createHash('sha1').update(buf).digest('hex').slice(0,8),f=`shop-${k}.${h}.webp`;fs.writeFileSync(path.join(ROOT,'assets',f),buf);made.push(f);out[k]=[h,r[0]];console.log(k,r[0].split(' ').length,(buf.length/1024|0)+' KB')}
  for(const f of old)if(!made.includes(f))fs.unlinkSync(path.join(ROOT,'assets',f));
  s=s.replace(/\/\*SHOPA\*\/[\s\S]*?\/\*END\*\//,()=>'/*SHOPA*/'+JSON.stringify(out)+'/*END*/');fs.writeFileSync(GAME,s);await b.close();srv.close();process.exit()
})().catch(e=>{console.error(e);process.exit(1)});
