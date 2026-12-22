// host and friend in a private room: menu rows, switching teams, starting the match
(async()=>{const M=await require('./online.js')({lag:120}),Lb=require('./online-helpers.js');const [A,C]=await Promise.all([M.open(),M.open({pos:'WR'})]);
const J=`NET.kind='game';NET.venue='hs';NET.entry='1234';phJoin();1`;await A.T(J);await A.p.waitForTimeout(1000);await C.T(J);await C.p.waitForTimeout(1600);
await C.T(`PROF.lbid='friendtwo';mpMyName.last=null;mpMyName();1`);await A.T(`PROF.lbid='hostone';mpMyName.last=null;mpMyName();PROF.riv={friendtwo:{w:3,l:7,t:0}};mpSetCfg('du',1);1`);await C.p.waitForTimeout(800);
for(const X of[A,C])await X.T(`window.TP=[];{const f=tip;tip=a=>{TP.push(a);return f(a)}};1`);

const rows=X=>X.T("vmDrawHome();JSON.stringify([vmCtx(),VM.page,vmRows().map(r=>(r.off?'-':'')+r.label).join(' | ')])");
for(const X of[A,C])await X.T("VM.page='home';1");
console.log('ROOM host',await rows(A));console.log('ROOM friend',await rows(C));
await C.T("vmDo(vmRows().find(r=>r.k==='team'));1");await C.p.waitForTimeout(700);console.log('switched',await A.T('JSON.stringify(MATCH.teams)'));
await A.T("mpSetCfg('du',0);vmDrawHome();1");
await A.T("vmDo(vmRows()[0]);1");console.log('in',await A.run(()=>until("NET.match&&NM.asg&&Object.keys(NM.in).length>0",40000)));await C.p.waitForTimeout(3000);
for(const X of[A,C])await X.T("VM.page='home';1");
console.log('MATCH host',await rows(A));console.log('MATCH friend',await rows(C));
await M.done()})().catch(e=>{console.log(e.message);process.exit()});
