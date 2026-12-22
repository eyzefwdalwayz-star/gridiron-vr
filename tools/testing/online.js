// two or more linked headset pages with a stand-in for the Photon server and added delay
const fs=require('fs');const S=__dirname;const UAQ='Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 Chrome/128.0 VR Safari/537.36';
const MOCK=`(()=>{const P=window.Photon.LoadBalancing;const S={Uninitialized:0,ConnectingToMasterserver:1,ConnectedToMaster:2,JoinedLobby:3,ConnectingToGameserver:4,ConnectedToGameserver:5,Joining:6,Joined:7,Leaving:8,Disconnecting:9,Disconnected:10,Error:11};
 class M{static State=S;constructor(){this.region='eu';this.j=false;this.actors=new Map();this.room={};this.master=0;this.me=0}
  connectToRegionMaster(r){this.region=r||'eu';setTimeout(()=>{this.onStateChange&&this.onStateChange(S.ConnectedToMaster)},5)}
  joinLobby(){} availableRooms(){return[]} updateRtt(){} getRtt(){return 40}
  createRoom(name){window.__lbc=this;window.__relay(JSON.stringify({op:'join',name,create:1}))}
  joinRoom(name,o){if(this.region!=='eu'&&!(o&&o.createIfNotExists)){setTimeout(()=>this.onOperationResponse&&this.onOperationResponse(32758,'',226),20);return}window.__lbc=this;window.__relay(JSON.stringify({op:'join',name,create:o&&o.createIfNotExists?1:0}))}
  disconnect(){if(this.j)window.__relay(JSON.stringify({op:'leave'}));this.j=false;setTimeout(()=>this.onStateChange&&this.onStateChange(S.Disconnected),0)}
  isJoinedToRoom(){return this.j} myRoomActorCount(){return this.actors.size} myRoomMasterActorNr(){return this.master}
  _a(nr){const self=this;const a=this.actors.get(nr);return{actorNr:nr,getCustomProperty:k=>a&&a.p[k],setCustomProperty(k,v){if(nr!==self.me)return;a.p[k]=v;window.__relay(JSON.stringify({op:'aprop',k,v}))}}}
  myActor(){return this._a(this.me)} myRoomActorsArray(){return[...this.actors.keys()].map(n=>this._a(n))}
  myRoom(){const self=this;return{getCustomProperty:k=>self.room[k],setCustomProperty(k,v){self.room[k]=v;window.__relay(JSON.stringify({op:'rprop',k,v}))}}}
  raiseEvent(code,data,opt){if(!this.j)return;const RG=P.Constants.ReceiverGroup;let to;
    if(opt&&opt.targetActors)to=opt.targetActors;else if(opt&&opt.receivers===RG.MasterClient)to=[this.master];else to=[...this.actors.keys()].filter(n=>n!==this.me);
    window.__relay(JSON.stringify({op:'ev',code,data,to}))}
  _in(m){if(m.op==='joined'){this.j=true;this.me=m.me;this.master=m.master;this.actors=new Map(m.actors.map(([n,p])=>[n,{p}]));this.room=m.room;this.onJoinRoom&&this.onJoinRoom(!!m.created)}
   else if(m.op==='ajoin'){this.actors.set(m.nr,{p:m.p||{}});this.onActorJoin&&this.onActorJoin(this._a(m.nr))}
   else if(m.op==='aleave'){const a=this._a(m.nr);this.actors.delete(m.nr);this.master=m.master;this.onActorLeave&&this.onActorLeave(a)}
   else if(m.op==='aprop'){const a=this.actors.get(m.nr);if(a)a.p[m.k]=m.v}
   else if(m.op==='rprop'){this.room[m.k]=m.v}
   else if(m.op==='ev'){this.onEvent&&this.onEvent(m.code,m.data,m.from)}
   else if(m.op==='err'){this.onOperationResponse&&this.onOperationResponse(m.err,'',226)}}}
 P.LoadBalancingClient=M;window.__deliver=s=>{try{window.__lbc&&window.__lbc._in(JSON.parse(s))}catch(e){console.error('deliver',e.stack)}};
 window.RTCPeerConnection=undefined;})()`;

const {chromium}=require('playwright');const NMD=S+'/node_modules/three';
const IW=fs.readFileSync(S+'/node_modules/iwer/build/iwer.min.js','utf8')+`;(()=>{const I=window.IWER||globalThis.IWER;const d=new I.XRDevice(I.metaQuest3);d.installRuntime({forceInstall:true});d.position.set(0,1.7,0);window.__xr=d;
 window.sl=ms=>new Promise(r=>setTimeout(r,ms));window.R=()=>d.controllers.right;window.L=()=>d.controllers.left;window.rest=()=>{R().position.set(0.25,1.2,-0.35);L().position.set(-0.25,1.2,-0.35)};
 window.until=async(c,ms)=>{const t=performance.now();while(performance.now()-t<ms){let r;try{r=window.__T(c)}catch(e){}if(r)return r;await sl(20)}return false};
 // put a hand (R or L) at a world point: needs rig transform
 window.handAt=(w,x,y,z)=>{const v=window.__T('(()=>{rig.updateMatrixWorld(true);return [...rig.matrixWorld.elements]})()');const m=v,ox=x-m[12],oy=y-m[13],oz=z-m[14];w.position.set(m[0]*ox+m[1]*oy+m[2]*oz,m[4]*ox+m[5]*oy+m[6]*oz,m[8]*ox+m[9]*oy+m[10]*oz)};
})()`;
module.exports=async function(n,opts={}){const t0=Date.now();const el=()=>((Date.now()-t0)/1000).toFixed(1);
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});const pages=[];const R={actors:new Map(),room:{}};let nextNr=1;
 const send=(B,m)=>B.p.evaluate(s=>window.__deliver&&window.__deliver(s),JSON.stringify(m)).catch(()=>{});const master=()=>{const k=[...R.actors.keys()];return k.length?Math.min(...k):0};
 const log={ev:{}};
 function handle(B,m){
  if(m.op==='join'){B.nr=nextNr++;R.actors.set(B.nr,{B,p:{}});send(B,{op:'joined',me:B.nr,master:master(),actors:[...R.actors].map(([k,v])=>[k,v.p]),room:R.room,created:R.actors.size===1});for(const[k,v]of R.actors)if(k!==B.nr)send(v.B,{op:'ajoin',nr:B.nr,p:{}})}
  else if(m.op==='leave'){R.actors.delete(B.nr);for(const[k,v]of R.actors)send(v.B,{op:'aleave',nr:B.nr,master:master()})}
  else if(m.op==='aprop'){const a=R.actors.get(B.nr);if(a)a.p[m.k]=m.v;for(const[k,v]of R.actors)if(k!==B.nr)send(v.B,{op:'aprop',nr:B.nr,k:m.k,v:m.v})}
  else if(m.op==='rprop'){R.room[m.k]=m.v;for(const[k,v]of R.actors)if(k!==B.nr)send(v.B,{op:'rprop',k:m.k,v:m.v})}
  else if(m.op==='ev'){let d=m.data;if(typeof d==='string')try{d=JSON.parse(d)}catch(e){}const key=B.nr+':'+(d&&d.t);const q=log.ev[key]||(log.ev[key]={n:0,b:0});q.n++;q.b+=JSON.stringify(m.data).length;if(opts.tap)opts.tap(B,d,m);for(const t of m.to){const a=R.actors.get(t);if(a)setTimeout(()=>send(a.B,{op:'ev',code:m.code,data:m.data,from:B.nr}),opts.lag||0)}}}
 async function open(o={}){const ctx=await b.newContext({viewport:{width:320,height:200},userAgent:UAQ});await ctx.addInitScript({content:IW});await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://127.0.0.1:'))return r.continue();const m=u.match(/three@0\.160\.0\/(build|examples\/jsm)\/(.*)$/);if(m){const f=m[1]==='build'?NMD+'/build/'+m[2]:NMD+'/examples/jsm/'+m[2];if(fs.existsSync(f))return r.fulfill({body:fs.readFileSync(f),contentType:'application/javascript'})}if(/\.css/.test(u))return r.fulfill({body:'',contentType:'text/css'});return r.abort()});
  const p=await ctx.newPage(),B={p,errs:[],nr:0,id:pages.length};pages.push(B);p.on('pageerror',e=>B.errs.push('PAGEERR '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')));p.on('console',m=>{const t=m.text();if(t.startsWith('LG '))console.log(el(),'P'+B.id,t.slice(3));else if((m.type()==='error'||m.type()==='warning')&&!/Failed to load|ERR_FAILED|GL Driver|GPU stall|CORS|Unable to preload/.test(t))B.errs.push(t.slice(0,300))});
  await p.exposeFunction('__relay',s=>handle(B,JSON.parse(s)));
  await p.goto(process.env.URL);B.T=c=>p.evaluate(c=>{try{const r=window.__T(c);return typeof r==='object'?JSON.stringify(r):String(r)}catch(e){return 'ERR '+e.stack.slice(0,300)}},c);B.run=(f,a)=>p.evaluate(f,a).catch(e=>'RUNERR '+e.message.slice(0,300));
  await p.waitForFunction(()=>window.__T&&!document.getElementById('ldGo').classList.contains('hide'),null,{timeout:80000});await p.evaluate(MOCK);
  const pos=o.pos||'WR';await B.T(`PROF.name='P${B.id}';PROF.player={pos:'${pos}',arch:Object.keys(POSDEF.${pos}.arch)[0],body:'bal',r:baseR('${pos}',Object.keys(POSDEF.${pos}.arch)[0],'bal'),spent:0,best:60,xp:0,last:null};PROF.tut=true;PROF.onboarded=true;tutDone=true;CAL.eye=1.7;CAL.hand=0.7;renderer.render=function(){};renderer.initTexture=()=>{};renderer.compile=()=>{};renderer.compileAsync=async()=>{};renderer.shadowMap.enabled=false;draw=()=>{window.__n=(window.__n|0)+1};
   window.__msgs=[];{const f=flash;flash=(...a)=>{window.__msgs.push(((performance.now()/1000)|0)+' F '+a.filter(Boolean).join(' / '));return f(...a)};const t=tip;tip=(...a)=>{window.__msgs.push(((performance.now()/1000)|0)+' T '+a[0]);return t(...a)}}1`);
  if(o.vr!==false){await p.click('#ldGoVR');await p.waitForFunction(()=>window.__T('xrOn&&renderer.xr.isPresenting'),null,{timeout:20000});await p.evaluate(()=>rest())}else await p.click('#ldGo').catch(()=>{});
  console.log(el(),'P'+B.id,'ready',o.vr===false?'flat':'vr');return B}
 const st=B=>B.T(`JSON.stringify({m:G.mode,s:G.state,poss:G.poss,dn:G.down,los:Math.round(G.los||0),q:G.qtr,clk:Math.round(G.clock||0),sc:G.home+'-'+G.away,b:ball.state,net:[NET.match,NET.client,NET.spec],hp:headPos().toArray().map(v=>+v.toFixed(1)),n:window.__n|0,mine:NM.mine})`);
 const msgs=B=>B.T('window.__msgs.splice(0).join("\\n   ")');
 const done=async()=>{for(const B of pages)console.log('ERRS P'+B.id,[...new Set(B.errs)].slice(0,8));await b.close()};
 return{b,pages,open,st,msgs,done,log,el,handle,kill:B=>handle(B,{op:'leave'})}};
