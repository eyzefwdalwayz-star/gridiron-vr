// enters VR in the emulated headset, opens the menu with the real button and walks through its pages
const fs=require('fs');const UA='Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 Chrome/128.0 VR Safari/537.36';
(async()=>{const {chromium}=require('playwright');const o=chromium.launch.bind(chromium);
 chromium.launch=async a=>{const b=await o(a);const nc=b.newContext.bind(b);b.newContext=async x=>{const c=await nc(x);
  await c.addInitScript({content:fs.readFileSync(__dirname+'/node_modules/iwer/build/iwer.min.js','utf8')+`;(()=>{const I=window.IWER||globalThis.IWER;const d=new I.XRDevice(I.metaQuest3);d.installRuntime({forceInstall:true});d.position.set(0,1.7,0);window.__xr=d;const m={};window.__EM=m;window.__E=e=>{const k=(e&&e.stack||String(e)).split('\\n').slice(0,3).join(' | ').replace(/http\\S*\\/js/g,'');m[k]=(m[k]||0)+1}})()`});return c};return b};
 const {b,p,errs}=await require('./boot.js')({url:process.env.URL,ua:UA});
 const T=c=>p.evaluate(c=>{try{return String(window.__T(c))}catch(e){return 'ERR '+e.message}},c);
 await p.waitForFunction(()=>window.__T&&!document.getElementById('ldGo').classList.contains('hide'),null,{timeout:150000});
 console.log('btn',await p.evaluate(()=>[ldGoVR.textContent,ldGo.textContent].join(' / ')));
 const POS=process.argv[2]||'WR',WHO=process.argv[3]||'match';
 const st=()=>T(`JSON.stringify({xr:xrOn,pres:renderer.xr.isPresenting,m:G.mode,s:G.state,poss:G.poss,dn:G.down,los:Math.round(G.los),clk:Math.round(G.clock||0),hp:headPos().toArray().map(v=>+v.toFixed(1)),fade:+fade.toFixed(2),n:window.__n|0,msg:(window.__msgs||[]).splice(0).join(' ; ').slice(0,300)})`);
 const shot=async n=>{await T('draw=window.__draw;1');await p.waitForTimeout(1500);await p.screenshot({path:n});await T('draw=()=>{window.__n=(window.__n|0)+1};1')};
 await T(`PROF.player={pos:'WR',arch:Object.keys(POSDEF.WR.arch)[0],body:'bal',r:baseR('WR',Object.keys(POSDEF.WR.arch)[0],'bal'),spent:0,best:60,xp:0,last:null};PROF.tut=true;PROF.onboarded=true;tutDone=true;CAL.eye=1.7;CAL.hand=0.7;window.__draw=draw;1`);await p.click('#ldGoVR');await p.waitForTimeout(2500);await T('draw=()=>{window.__n=(window.__n|0)+1};1');await p.waitForTimeout(3000);console.log('IN VR',await st());

 await p.evaluate(()=>{const d=window.__xr,sl=ms=>new Promise(r=>setTimeout(r,ms));window.sl=sl;window.E=c=>window.__T(c);window.R=()=>d.controllers.right;window.L=()=>d.controllers.left;window.rest=()=>{R().position.set(0.25,1.2,-0.35);L().position.set(-0.25,1.2,-0.35)};rest();window.until=async(c,ms)=>{const t=performance.now();while(performance.now()-t<ms){if(E(c))return true;await sl(20)}return false}});
 p.on('console',m=>{if(m.text().startsWith('LG '))console.log(m.text())});

 const info=()=>T("JSON.stringify([VM.open,VM.page,G.mode,G.state,vmRows().map(r=>(r.off?'-':'')+r.label).join(' | ')])");
 const press=async(h,b)=>p.evaluate(async([h,b])=>{const c=window.__xr.controllers[h];c.updateButtonValue(b,1);await new Promise(r=>setTimeout(r,250));c.updateButtonValue(b,0);await new Promise(r=>setTimeout(r,500))},[h,b]);
 await T('homeOpen();1');await p.waitForTimeout(500);console.log('HOME',await info());
 await T(`VM.open&&setPause(false);DU.solo=false;$('sMode').value='quick';startGame();G.ko=null;G.wait=null;G.los=50;setPoss('home');setupPlay();1`);await p.waitForTimeout(1500);
 await press('left','y-button');console.log('GAME via Y',await info());await shot('m_game.png');
 for(const k of['set','h_boards','h_social','h_tasks','h_learn','h_shop']){await T(`vmDo(vmRows().find(r=>r.k==='${k}'));1`);await p.waitForTimeout(400);const a=await T('VM.page');await T(`VM.page==='set'?vmDo({k:'back'}):vmBack();1`);await p.waitForTimeout(200);console.log(k,a,'->',await T("VM.page+' '+VM.open+' '+G.state+' '+G.paused"))}
 await T('VM.scroll=9999;vmDraw();1');await shot('m_game2.png');
 await press('left','y-button');console.log('Y again',await T("JSON.stringify([VM.open,G.paused,G.state])"));
 await T(`setPause(true);1`);await p.waitForTimeout(200);await T(`vmDo(vmRows()[0]);1`);console.log('resume',await T("JSON.stringify([VM.open,G.paused,G.state])"));
 await T(`setPause(true);vmDo(vmRows().find(r=>r.k==='menu'));1`);await p.waitForTimeout(5000);console.log('left game',await info());
 await T(`setPause(false);enterPractice();1`);await p.waitForTimeout(3500);await press('left','y-button');console.log('PRACTICE via Y',await info());
 await T(`setPause(false);startTutorial();1`);await p.waitForTimeout(3000);await T('setPause(true);1');console.log('LESSON',await info());console.log('EM',await T('JSON.stringify(window.__EM||0)'));
 console.log(errs.filter(e=>!/GL Driver|GPU/.test(e)).slice(0,4));await b.close()})().catch(e=>{console.log(e.message);process.exit()});
