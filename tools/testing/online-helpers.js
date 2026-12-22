// shared scenario helpers
exports.start=async(M,A,C,o={})=>{const J=`NET.kind='game';NET.venue='hs';NET.entry='1234';phJoin();1`;await A.T(J);await A.p.waitForTimeout(1000);await C.T(J);await C.p.waitForTimeout(1600);
 if(o.team)await C.T(`mpPickTeam('${o.team}');1`),await C.p.waitForTimeout(300);
 await A.T(`${o.pre||''};netMatchStart();1`);const ok=await A.run(()=>until("NET.match&&NM.asg&&Object.keys(NM.in).length>0",40000));console.log(M.el(),'friend in',ok);
 await A.T(`window.HF=()=>[...O,...D].find(p=>p.net&&!p.ghost);
 window.setup=(poss,los=50)=>{G.ko=null;G.kickR=null;G.wait=null;G.pat=false;G.tryK=null;if(G.poss!==poss)setPoss(poss);G.los=los;G.down=1;G.firstY=Math.min(100,los+10);G.next=poss;G.clock=200;G.clockRun=false;setupPlay();window.__msgs.length=0;return 1};
 window.clearF=keep=>{for(const q of[...O,...D])if(!q.net&&!keep?.includes(q)){q.x=(q.team==='O'?-24:24);q.z=zOf(5)+rnd()*4;q.vx=q.vz=0;q.stun=60;q.eng=null}ENG.length=0;return 1};
 window.aimAt=(back=12,dir=1)=>{const t=NM.in[2],x=(t.hd[0]+t.hd[3])/2,y=(t.hd[1]+t.hd[4])/2,z=(t.hd[2]+t.hd[5])/2;ball.state='held';ball.carrier=QB;QB.pick=null;const sp=16;let best=0,bd=9;for(let a=-0.3;a<0.8;a+=0.005){const f=flightTo(sp,a,1.8,back,0.0045);if(f&&Math.abs(f.y-y)<bd){bd=Math.abs(f.y-y);best=a}}throwBall(0,5,-10,x,1.8,z+back*dir);ball.q=0.9;ball.x=x;ball.y=1.8;ball.z=z+back*dir;ball.vx=0;ball.vy=sp*Math.sin(best);ball.vz=-dir*sp*Math.cos(best);return JSON.stringify([+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+bd.toFixed(2),best])};1`)};
// friend: hands out in front, squeeze when the ball gets close
exports.grab=()=>{};
