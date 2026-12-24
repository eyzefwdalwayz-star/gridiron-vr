// Sculpts the mascot costume and the kids at the wall and writes assets/models/figures.bin.
// Every part is a smooth solid (a distance function) turned into a mesh, so shapes flow into each other.
// Run: node tools/bake-figures.mjs [path to the meshoptimizer package, to thin the meshes out]
import fs from 'fs';
const MO=process.argv[2]?(await import(process.argv[2]+'/index.js')).MeshoptSimplifier:null;if(MO)await MO.ready;
const thin=(P,T,e)=>{if(!MO||!T.length)return T;const[i]=MO.simplify(new Uint32Array(T.flat()),new Float32Array(P.flatMap(p=>p.slice(0,3))),3,30,e,['ErrorAbsolute']),o=[];for(let k=0;k<i.length;k+=3)o.push([i[k],i[k+1],i[k+2]]);return o};
const V=(x,y,z)=>[x,y,z],len=(x,y,z)=>Math.hypot(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v;
const ell=(p,c,r)=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],k0=len(x/r[0],y/r[1],z/r[2]),k1=len(x/r[0]**2,y/r[1]**2,z/r[2]**2);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
const seg=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];return cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2),0,1)};
const cap=(p,a,b,r,q=r)=>{const t=seg(p,a,b);return len(p[0]-a[0]-(b[0]-a[0])*t,p[1]-a[1]-(b[1]-a[1])*t,p[2]-a[2]-(b[2]-a[2])*t)-(r+(q-r)*t)};
const chain=(p,L)=>{let d=9;for(let i=0;i<L.length-1;i++)d=Math.min(d,cap(p,L[i],L[i+1],L[i][3],L[i+1][3]));return d};
const sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},smax=(a,b,k)=>-sm(-a,-b,k);
const mir=p=>[Math.abs(p[0]),p[1],p[2]];
const rot=(p,c,ax,a)=>{const s=Math.sin(a),k=Math.cos(a),q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],i=(ax+1)%3,j=(ax+2)%3,u=q[i]*k+q[j]*s,v=-q[i]*s+q[j]*k;q[i]=u;q[j]=v;return[q[0]+c[0],q[1]+c[1],q[2]+c[2]]};
// surface nets
function mesh(f,b,h){const n=[0,1,2].map(i=>Math.ceil((b[i+3]-b[i])/h)+3),o=[0,1,2].map(i=>b[i]-h),N=n[0]*n[1]*n[2],g=new Float32Array(N),id=(i,j,k)=>i+n[0]*(j+n[1]*k);
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)g[id(i,j,k)]=f([o[0]+i*h,o[1]+j*h,o[2]+k*h]);
  const vi=new Int32Array(N).fill(-1),P=[],T=[];const gr=p=>{const e=h*0.15,a=[0,1,2].map(i=>{const q=[...p],r=[...p];q[i]+=e;r[i]-=e;return f(q)-f(r)}),l=len(...a)||1;return[a.map(v=>v/l),l/(2*e)]};
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let c=0,s=[0,0,0];const G=(a,b,c)=>g[id(i+a,j+b,k+c)];for(const[a,b]of E){const u=G(...a),v=G(...b);if(u<0===v<0)continue;const t=u/(u-v);c++;for(let q=0;q<3;q++)s[q]+=a[q]+(b[q]-a[q])*t}if(!c)continue;
    let p=[o[0]+(i+s[0]/c)*h,o[1]+(j+s[1]/c)*h,o[2]+(k+s[2]/c)*h];for(let q=0;q<2;q++){const[nn,m]=gr(p),d=cl(f(p)/Math.max(0.5,m),-h*0.5,h*0.5);p=p.map((v,i)=>v-nn[i]*d)}vi[id(i,j,k)]=P.length;P.push([...p,...gr(p)[0]])}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;const D=(u,v)=>len(P[u][0]-P[v][0],P[u][1]-P[v][1],P[u][2]-P[v][2]);let q=fl?[a,d,c,b]:[a,b,c,d];if(D(q[0],q[2])<=D(q[1],q[3]))T.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);else T.push([q[0],q[1],q[3]],[q[1],q[2],q[3]])};
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const a=g[id(i,j,k)]<0;if(a!==g[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!a);if(a!==g[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!a);if(a!==g[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!a)}
  return{P,T}}
const E=[];for(let a=0;a<8;a++)for(let q=0;q<3;q++)if(!(a>>q&1)){const u=[a&1,a>>1&1,a>>2&1],v=[...u];v[q]=1;E.push([u,v])}
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* which bones carry a point: a sleeve belongs to the arm only close round the arm, so the shirt's side stays put when the arm goes up */
function weigh(def,q,p){const J=def.J,m=mir(p),k=def.z,s=p[0]<0?0:2,W=[[0,0],[1,0]],b=ss(J[0][1]+.0,J[1][1]+.06*k,p[1]);W[1][1]=b;W[0][1]=1-b;let body=1;const pr=(A,B)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=len(...d),u=d.map(v=>v/l),r=[m[0]-A[0],m[1]-A[1],m[2]-A[2]],t=r[0]*u[0]+r[1]*u[1]+r[2]*u[2];return[t,Math.sqrt(Math.max(0,r[0]**2+r[1]**2+r[2]**2-t*t)),l]};
  if(p[1]>J[0][1]-.02){const[t,r]=pr(J[5],J[6]),[t2]=pr(J[6],def.wr),far=ss(def.ar*1.0,def.ar*1.22,r)*(1-ss(.2*k,.32*k,t2)),a=ss(-.03*k,.11*k,t)*(1-far),e=ss(-.05*k,.05*k,t2);W.push([3+s,a*(1-e)],[4+s,a*e]);body-=a}
  if(!q.noleg&&p[1]<J[9][1]+.06*k){const a=ss(J[9][1]+.05*k,J[9][1]-.09*k,p[1]),e=ss(J[10][1]+.06*k,J[10][1]-.06*k,p[1]);W.push([7+s,a*(1-e)],[8+s,a*e]);body-=a}
  W[0][1]*=Math.max(0,body);W[1][1]*=Math.max(0,body);W.sort((a,b)=>b[1]-a[1]);const n=W[0][1]+W[1][1]||1;return[W[0][0],W[1][0],W[0][1]/n]}
/* bones: 0 hips 1 chest 2 head 3/4 left arm 5/6 right arm (right is +x here) 7/8 left leg 9/10 right leg */
function figure(def){const out={P:[],I:[],F:[],parts:[],J:def.J};
  for(const q of def.parts){const{P,T:T0}=mesh(q.f,q.b,q.h),hid=q.hide?P.map(p=>q.hide(p)):null,used=new Int32Array(P.length).fill(-1),i0=out.I.length,TS=T0.filter(t=>!(hid&&hid[t[0]]&&hid[t[1]]&&hid[t[2]])),T=thin(P,TS,(q.e||1)*def.e),f0=out.F.length;
    for(const[TT,dst]of[[T,out.I],[thin(P,T,def.e*7),out.F]])for(const t of TT){for(const v of t){if(used[v]<0){used[v]=out.P.length;const p=P[v];let w;if(q.bone!=null){let bn=q.bone;if(q.side&&p[0]<0)bn-=2;w=[bn,bn,1]}else w=weigh(def,q,p);
        out.P.push([...p,q.c,...w])}dst.push(used[v])}}
    out.parts.push([q.n,i0,out.I.length-i0,f0,out.F.length-f0]);console.log(def.n,q.n,(out.I.length-i0)/3|0)}
  // cloth patches for numbers and names: a grid laid on the shirt, front and back
  out.dec=[];for(const d of def.dec){const V0=[],n=d.n||10;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,x=(u-0.5)*d.w*(d.s<0?-1:1),y=d.y+(v-0.5)*d.h;let z=d.s*0.7;for(let k=0;k<80;k++){const e=d.f([x,y,z]);if(e<0.0005)break;z-=d.s*e*0.8}z+=d.s*0.004;V0.push([x,y,z,u,v])}out.dec.push({n,V:V0})}
  return out}

// ---------- the mascot: a bull in a full plush suit, big head to big shoes
const M=(()=>{const J=[[0,.82,0],[0,1.02,0],[0,1.44,0],[-.28,1.33,0],[-.47,1.13,0],[.28,1.33,0],[.47,1.13,0],[-.15,.74,0],[-.17,.43,0],[.15,.74,0],[.17,.43,0]],wr=[.66,.93,-.01],an=[.18,.14,0];
  const torso=p=>{let d=ell(p,[0,1.0,-.05],[.335,.33,.3]);d=sm(d,ell(p,[0,1.27,0],[.275,.22,.215]),.16);return sm(d,ell(p,[0,.8,.01],[.29,.19,.25]),.12)},arm=(p,g=0)=>{const m=mir(p);return sm(cap(m,J[5],J[6],.115+g,.108+g),cap(m,J[6],wr,.108+g,.098+g),.05)},leg=(p,g=0)=>{const m=mir(p);return sm(cap(m,J[9],J[10],.165+g,.135+g),cap(m,J[10],an,.132+g,.125+g),.06)};
  const at=p=>{const m=mir(p);return seg(m,J[5],J[6])},ax=p=>{const m=mir(p),d=[J[6][0]-J[5][0],J[6][1]-J[5][1]],l=Math.hypot(...d);return((m[0]-J[5][0])*d[0]+(m[1]-J[5][1])*d[1])/l};
  const body=p=>sm(sm(torso(p),arm(p),.09),leg(p),.09);
  const shirt=(p,g=0)=>{const s=smax(cap(mir(p),J[5],J[6],.142+g,.152+g),ax(p)-.165-g*.5,.015);let d=sm(torso(p)-.026-g,s,.045);d=smax(d,.735-.03*Math.cos(p[0]*7)-p[1]-g,.018);return smax(d,p[1]-1.475+Math.abs(p[0])*.1,.02)};
  const hc=[0,1.75,-.01];const skull=p=>{let d=ell(p,hc,[.295,.265,.265]);d=sm(d,ell(mir(p),[.15,1.64,-.1],[.17,.15,.17]),.1);return sm(d,ell(p,[0,1.5,.01],[.19,.13,.18]),.1)};
  const muz=p=>{let d=ell(p,[0,1.625,-.27],[.215,.135,.165]);const m=mir(p);d=sm(d,ell(m,[.085,1.675,-.37],[.082,.062,.062]),.05);return sm(d,ell(p,[0,1.545,-.24],[.15,.075,.13]),.06)};
  const mc=[0,1.585,-.40];const bent=p=>[p[0],p[1]-p[0]*p[0]*1.5,p[2]];const cav=p=>ell(bent(p),mc,[.135,.05,.13]);
  const eyeC=[.103,1.835,-.235],eye=(p,g=0)=>ell(rot(mir(p),eyeC,2,-.12),eyeC,[.073+g,.092+g,.05+g]);
  const hornK=[[.2,1.93,.0,.062],[.31,1.965,.0,.06],[.4,2.03,-.01,.052],[.435,2.12,-.03,.038],[.41,2.21,-.06,.022],[.385,2.25,-.075,.01]];
  const horn=(()=>{const o=[],K=hornK;for(let i=0;i<K.length-1;i++)for(let q=0;q<5;q++){const t=q/5,a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(K[K.length-1]);return o})();
  const ear=(p,g=0)=>{const m=rot(mir(p),[.33,1.8,.03],2,.35);return ell(m,[.39,1.8,.03],[.135-g,.07-g*.7,.05-g*.2])};
  const hand=p=>{const m=mir(p);let d=ell(m,[.74,.845,-.015],[.092,.098,.068]);for(const[a,b]of[[[.80,.835,-.055],[.875,.76,-.075]],[[.785,.80,-.012],[.855,.715,-.018]],[[.75,.785,.03],[.805,.705,.04]]])d=sm(d,cap(m,a,b,.043,.039),.028);return sm(d,cap(m,[.70,.86,-.065],[.735,.80,-.125],.041,.036),.035)};
  const cuff=p=>{const m=mir(p),d=[wr[0]-J[6][0],wr[1]-J[6][1]],l=Math.hypot(...d),t=((m[0]-wr[0])*d[0]+(m[1]-wr[1])*d[1])/l;return smax(cap(m,J[6],[.75,.837,-.01],.117),Math.abs(t-.005)-.022,.018)};
  const shoe=p=>{const m=mir(p);let d=ell(m,[.19,.10,-.13],[.125,.115,.2]);d=sm(d,cap(m,[.18,.12,.02],[.18,.23,.02],.125,.135),.09);return smax(smax(d,.05-m[1],.01),m[1]-.245,.02)},sole=p=>{const m=mir(p);const d=sm(Math.hypot((m[0]-.19)/.145,(m[2]+.14)/.215)-1,Math.hypot((m[0]-.182)/.14,(m[2]-.02)/.15)-1,.5)*.14;return smax(d,Math.abs(m[1]-.033)-.03,.014)};
  const full=[-1,0,-.6,1,2.35,.6],HB=[-.52,1.35,-.5,.52,2.3,.35];
  const curl=[[0,2.0,-.02,.085],[-.09,2.0,-.07,.07],[.09,2.0,-.07,.07],[0,1.985,-.15,.068],[-.06,1.96,-.19,.05],[.065,1.955,-.185,.05],[.0,1.925,-.235,.04],[-.13,1.97,.02,.06],[.13,1.97,.02,.06],[0,1.99,.08,.07]];
  return{n:'mascot',J,wr,an,z:1,ar:.158,e:.0016,parts:[
    {n:'fur',c:0,h:.021,b:[-.8,.1,-.45,.8,1.5,.45],f:body,hide:p=>shirt(p)<-.012||shoe(p)<-.01||(p[1]>1.43)},
    {n:'head',c:0,h:.018,b:HB,f:p=>smax(skull(p),-eye(p,-.004),.01),bone:2,hide:p=>muz(p)<-.012||p[1]<1.42&&shirt(p)<-.01},
    {n:'ears',c:0,h:.013,b:HB,f:p=>ear(p),bone:2},{n:'earin',c:2,h:.012,b:HB,f:p=>{const q=[p[0],p[1],p[2]+.022];return ear(q,.03)},bone:2},
    {n:'muzzle',c:1,h:.0145,b:[-.3,1.4,-.5,.3,1.8,-.05],f:p=>smax(muz(p),-cav(p),.014),bone:2,hide:p=>skull(p)<-.02},
    {n:'mouth',c:3,h:.012,b:[-.2,1.5,-.5,.2,1.75,-.15],f:p=>smax(ell(bent(p),mc,[.148,.063,.14]),muz(p)+.024,.004),bone:2},
    {n:'teeth',c:4,h:.0095,b:[-.2,1.5,-.5,.2,1.75,-.15],f:p=>{const q=bent(p);return smax(smax(ell(q,mc,[.128,.05,.115]),1.602-q[1],.008),muz(p)+.013,.006)},bone:2},
    {n:'tongue',c:5,h:.011,b:[-.2,1.45,-.5,.2,1.7,-.15],f:p=>ell(bent(p),[0,1.548,-.345],[.075,.03,.075]),bone:2},
    {n:'nostril',c:6,h:.009,b:[-.2,1.6,-.5,.2,1.75,-.3],f:p=>ell(rot(mir(p),[.075,1.69,-.425],2,.5),[.075,1.69,-.425],[.026,.017,.016]),bone:2},
    {n:'ring',c:7,h:.008,b:[-.09,1.55,-.53,.09,1.72,-.39],f:p=>{const x=p[0],y=p[1]-1.643,z=p[2]+.45;return Math.hypot(Math.hypot(x,y)-.034,z)-.0085},bone:2,hide:p=>muz(p)<-.02},
    {n:'eye',c:4,h:.0115,b:[-.25,1.7,-.35,.25,1.95,-.12],f:p=>eye(p),bone:2,hide:p=>skull(p)<-.03},
    {n:'iris',c:8,h:.0085,b:[-.2,1.75,-.32,.2,1.92,-.22],f:p=>ell(mir(p),[.09,1.832,-.268],[.041,.053,.026]),bone:2},
    {n:'pupil',c:6,h:.0075,b:[-.2,1.75,-.32,.2,1.92,-.22],f:p=>ell(mir(p),[.088,1.832,-.279],[.027,.037,.022]),bone:2},
    {n:'glint',c:4,h:.005,b:[-.2,1.8,-.33,.2,1.88,-.27],f:p=>Math.min(ell(p,[.078,1.85,-.298],[.011,.014,.007]),ell(p,[-.098,1.85,-.298],[.011,.014,.007])),bone:2},
    {n:'lid',c:0,h:.0115,b:[-.25,1.8,-.35,.25,1.97,-.12],f:p=>{const m=mir(p);return smax(eye(p,.014),1.898+(m[0]-.1)*.32-p[1],.012)},bone:2,hide:p=>skull(p)<-.03},
    {n:'brow',c:9,h:.0115,b:[-.25,1.85,-.35,.25,2.05,-.12],f:p=>chain(mir(p),[[.03,1.94,-.268,.018],[.1,1.975,-.252,.026],[.175,1.965,-.215,.013]]),bone:2},
    {n:'hair',c:9,h:.0175,b:[-.25,1.85,-.35,.25,2.15,.2],f:p=>curl.reduce((d,c)=>sm(d,len(p[0]-c[0],p[1]-c[1],p[2]-c[2])-c[3],.03),9),bone:2,hide:p=>skull(p)<-.02},
    {n:'horn',c:10,h:.013,b:[-.5,1.85,-.12,.5,2.3,.1],f:p=>chain(mir(p),horn),bone:2,hide:p=>skull(p)<-.02},
    {n:'hornb',c:9,h:.013,b:[-.4,1.85,-.12,.4,2.08,.12],f:p=>{const m=mir(p);return Math.hypot(Math.hypot((m[1]-1.948),(m[2]))-.063,(m[0]-.268)*.95)-.02},bone:2,hide:p=>skull(p)<-.02},
    {n:'shirt',noleg:1,c:11,h:.0205,b:[-.62,.65,-.45,.62,1.55,.4],f:p=>shirt(p)},
    {n:'hem',noleg:1,c:12,h:.017,b:[-.62,.65,-.45,.62,.86,.4],f:p=>smax(shirt(p,.012),p[1]-.768+.03*Math.cos(p[0]*7),.008)},
    {n:'sleeve',c:12,h:.0145,b:[-.62,1,-.25,.62,1.45,.25],f:p=>{const m=mir(p),t=ax(p);return smax(cap(m,J[5],[.60,1.0,0],.158,.170),Math.abs(t-.135)-.02,.01)}},
    {n:'collar',c:12,h:.0145,b:[-.3,1.38,-.3,.3,1.52,.3],f:p=>{const a=len(p[0]/.215,(p[2]-.005)/.195,0);return len((a-1)*.2,p[1]-1.452+p[2]*.12,0)-.022},bone:1},
    {n:'hand',c:1,h:.0125,b:[-.95,.62,-.2,.95,.98,.12],f:hand,bone:6,side:1},{n:'cuff',c:11,h:.013,b:[-.85,.75,-.2,.85,1.05,.2],f:cuff,bone:6,side:1},
    {n:'shoe',c:11,h:.016,b:[-.36,0,-.42,.36,.27,.22],f:shoe,bone:10,side:1},{n:'sole',c:4,h:.014,b:[-.36,0,-.42,.36,.09,.22],f:sole,bone:10,side:1},
    {n:'toe',c:4,h:.0135,b:[-.36,0,-.42,.36,.2,-.15],f:p=>{const m=mir(p);return smax(smax(ell(m,[.19,.10,-.13],[.131,.121,.207]),m[2]+.24+(m[1]-.1)*.5,.008),.05-m[1],.008)},bone:10,side:1},
    {n:'lace',c:4,h:.0095,b:[-.36,.1,-.35,.36,.27,.0],f:p=>{const m=mir(p);let d=9;for(const[y,z]of[[.212,-.215],[.232,-.165],[.248,-.118]])d=Math.min(d,cap(m,[.145,y-.018,z],[.235,y-.018,z],.0125));return d},bone:10,side:1},
    {n:'tail',c:0,h:.013,b:[-.12,.55,.15,.12,.95,.6],f:p=>chain(p,[[0,.86,.2,.034],[0,.88,.32,.028],[0,.8,.42,.024],[0,.7,.46,.022]]),bone:0},{n:'tuft',c:9,h:.0145,b:[-.12,.5,.3,.12,.78,.6],f:p=>sm(ell(p,[0,.665,.47],[.05,.07,.05]),ell(p,[0,.61,.485],[.032,.06,.032]),.03),bone:0}],
  dec:[{s:-1,y:1.13,w:.4,h:.38,f:p=>shirt(p),n:12},{s:1,y:1.15,w:.46,h:.46,f:p=>shirt(p),n:12}]}})();

// ---------- a kid of about nine. Hair is one of four sets; colours come from the game
const K=(()=>{const J=[[0,.64,0],[0,.78,0],[0,1.065,.005],[-.128,1.0,0],[-.245,.85,0],[.128,1.0,0],[.245,.85,0],[-.068,.6,0],[-.074,.345,0],[.068,.6,0],[.074,.345,0]],wr=[.365,.715,-.005],an=[.078,.085,.01];
  const hc=[0,1.245,-.005];
  const torso=p=>{let d=ell(p,[0,.93,.0],[.128,.15,.088]);d=sm(d,ell(p,[0,.76,-.005],[.118,.16,.092]),.09);return sm(d,ell(p,[0,.66,.0],[.118,.09,.092]),.06)},arm=(p,g=0)=>{const m=mir(p);return sm(cap(m,J[5],J[6],.040+g,.033+g),cap(m,J[6],wr,.033+g,.024+g),.02)},leg=(p,g=0)=>{const m=mir(p);return sm(cap(m,J[9],J[10],.066+g,.047+g),cap(m,J[10],an,.047+g,.033+g),.03)};
  const ax=p=>{const m=mir(p),d=[J[6][0]-J[5][0],J[6][1]-J[5][1]],l=Math.hypot(...d);return((m[0]-J[5][0])*d[0]+(m[1]-J[5][1])*d[1])/l};
  const skull=p=>{let d=ell(p,[0,1.275,.01],[.112,.118,.125]);d=sm(d,ell(p,[0,1.20,-.028],[.088,.082,.084]),.07);d=sm(d,ell(mir(p),[.05,1.205,-.06],[.045,.042,.04]),.035);return d};
  const mc=[0,1.176,-.108],bent=p=>[p[0],p[1]-p[0]*p[0]*7,p[2]],smile=(p,g)=>{const q=bent(p);return smax(ell([q[0],q[1],0],[0,1.186,0],[.038-g,.029-g,1]),q[1]-1.187+g,.004)};
  const eC=[.043,1.253,-.1045],eye=(p,g=0)=>ell(mir(p),eC,[.0245+g,.0285+g,.0165+g]);
  const head=p=>{let d=skull(p);d=sm(d,cap(p,[0,1.0,.012],[0,1.14,.012],.05,.052),.045);d=sm(d,ell(p,[0,1.216,-.114],[.0165,.014,.017]),.014);d=sm(d,cap(p,[0,1.255,-.103],[0,1.225,-.113],.008,.011),.018);const m=rot(mir(p),[.112,1.236,.015],1,-.45);d=sm(d,ell(m,[.12,1.236,.015],[.012,.032,.021]),.012);return d};
  const shirt=(p,g=0)=>{const s=smax(cap(mir(p),J[5],J[6],.059+g,.068+g),ax(p)-.108-g*.5,.008);let d=sm(torso(p)-.017-g,s,.026);d=smax(d,.615-p[1]-g,.01);return smax(d,p[1]-1.062+Math.abs(p[0])*.12,.012)};
  const shorts=p=>{const m=mir(p);let d=sm(smax(torso(p)-.012,p[1]-.7,.01),cap(m,J[9],[.08,.33,0],.082,.079),.03);return smax(smax(d,.405-p[1],.008),p[1]-.7,.01)};
  const hand=p=>{const m=mir(p);let d=ell(m,[.4,.68,-.008],[.030,.034,.02]);for(let i=0;i<4;i++){const z=-.026+i*.0125,o=[.004,.0,-.002,-.008][i];d=sm(d,cap(m,[.412-i*.006,.665-i*.002,z],[.440+o-i*.006,.632-o*.5-i*.003,z],.0085,.0072),.007)}return sm(d,cap(m,[.388,.692,-.026],[.412,.672,-.05],.0095,.008),.012)};
  const shoe=p=>{const m=mir(p);let d=ell(m,[.082,.052,-.05],[.044,.043,.085]);d=sm(d,cap(m,[.079,.06,.02],[.078,.1,.015],.04,.041),.035);return smax(smax(d,.02-m[1],.005),m[1]-.112,.008)},sole=p=>{const m=mir(p);const d=sm(Math.hypot((m[0]-.082)/.049,(m[2]+.052)/.09)-1,Math.hypot((m[0]-.079)/.046,(m[2]-.02)/.052)-1,.5)*.047;return smax(d,Math.abs(m[1]-.015)-.0145,.006)};
  const HB=[-.2,1.05,-.2,.2,1.5,.3],noi=(p,k)=>Math.sin(p[0]*k)*Math.sin(p[1]*k+1)*Math.sin(p[2]*k+2);
  const line=(p,a,b,c)=>p[2]<-.02?a-p[1]+(p[2]+.02)*b:c-p[1]+Math.max(0,-(p[2]-.01))*6*.6;// how low the hair comes: forehead, sides, neck
  const hl=(p,fr,sd,nk)=>{const t=cl((p[2]+.075)/.05,0,1),u=cl((p[2]-.03)/.05,0,1);return(fr+(sd-fr)*t*t*(3-2*t))*(1-u)+nk*u-p[1]};
  const shell=(p,g,fr,sd,nk,k=.008)=>smax(skull(p)-g,hl(p,fr,sd,nk),k);
  const hair=[p=>sm(shell(p,.0085+.0015*noi(p,120),1.316,1.275,1.225),smax(ell(p,[0,1.352,-.012],[.1,.046,.1]),1.322-p[1],.02),.03),
    p=>{let d=shell(p,.014+.0018*Math.sin(p[0]*170+p[1]*30),1.318,1.225,1.185);d=sm(d,cap(p,[.085,1.33,-.075],[-.075,1.335,-.088],.018,.02),.025);d=sm(d,ell(p,[0,1.32,.135],[.028,.028,.028]),.015);return sm(d,chain(p,[[0,1.335,.15,.03],[0,1.315,.195,.043],[.004,1.25,.215,.044],[.008,1.18,.21,.032],[.006,1.125,.195,.012]]),.02)},
    p=>{const n=[p[0]*62,p[1]*62,p[2]*62],b=(Math.sin(n[0])*Math.sin(n[1])+Math.sin(n[1]*1.1+1)*Math.sin(n[2])+Math.sin(n[2]+2)*Math.sin(n[0]*1.05))*.0052;return smax(ell(p,[0,1.32,.02],[.152,.125,.155])-b,hl(p,1.318,1.25,1.195),.02)},
    p=>smax(shell(p,.009,1.31,1.245,1.2),p[1]-1.33,.005)];
  const HH=p=>head(p)<-.012;
  const DY=.034,low=L=>L.map(q=>q.bone===2?{...q,b:q.b.map((v,i)=>i===1?v-DY:v),f:(g=>p=>g([p[0],p[1]+DY,p[2]]))(q.f),hide:q.hide&&(g=>p=>g([p[0],p[1]+DY,p[2]]))(q.hide)}:q);
  return{n:'kid',J,wr,an,z:.55,ar:.072,e:.0006,parts:low([
    {n:'arms',c:0,h:.0085,b:[-.45,.65,-.1,.45,1.07,.1],f:p=>arm(p),hide:p=>shirt(p)<-.008},{n:'legs',c:0,h:.011,b:[-.17,.1,-.1,.17,.62,.1],f:p=>leg(p),hide:p=>shorts(p)<-.008||p[1]<.12},
    {n:'hands',c:0,h:.0055,b:[-.47,.6,-.07,.47,.73,.04],f:hand,bone:6,side:1},
    {n:'head',c:0,h:.0085,b:HB,f:head,bone:2,hide:p=>p[1]<1.02},
    {n:'mouth',c:1,h:.0034,b:[-.06,1.13,-.16,.06,1.23,-.05],f:p=>smax(smile(p,0),Math.abs(head(p))-.0032,.0015),bone:2},{n:'teeth',c:2,h:.0034,b:[-.06,1.13,-.16,.06,1.23,-.05],f:p=>{const q=bent(p);return smax(smax(smile(p,.0035),1.1735-q[1],.0015),Math.abs(head(p))-.0056,.0015)},bone:2},
    {n:'eye',c:2,h:.0055,b:[-.08,1.2,-.14,.08,1.3,-.06],f:p=>eye(p),bone:2},{n:'iris',c:3,h:.0042,b:[-.08,1.2,-.14,.08,1.3,-.06],f:p=>ell(mir(p),[.0405,1.251,-.1125],[.0148,.0178,.0095]),bone:2},{n:'pupil',c:4,h:.0036,b:[-.08,1.2,-.14,.08,1.3,-.06],f:p=>ell(mir(p),[.04,1.251,-.1162],[.0092,.0112,.0075]),bone:2},{n:'glint',c:2,h:.0024,b:[-.08,1.24,-.14,.08,1.275,-.1],f:p=>Math.min(ell(p,[.044,1.2575,-.1225],[.0038,.0044,.0024]),ell(p,[-.036,1.2575,-.1225],[.0038,.0044,.0024])),bone:2},
    {n:'lash',c:4,h:.0045,b:[-.08,1.2,-.14,.08,1.3,-.06],f:p=>{const m=mir(p);return chain(m,[[.0195,1.2705,-.115,.0024],[.031,1.2805,-.1175,.0036],[.048,1.2825,-.1145,.004],[.066,1.27,-.102,.0026]])},bone:2},
    {n:'brow',c:5,h:.0055,b:[-.09,1.27,-.14,.09,1.33,-.05],f:p=>chain(mir(p),[[.02,1.302,-.1145,.0042],[.043,1.311,-.111,.0055],[.068,1.301,-.094,.003]]),bone:2},
    {n:'shirt',noleg:1,c:6,h:.0105,b:[-.3,.58,-.16,.3,1.1,.16],f:p=>shirt(p)},{n:'cuffs',c:7,h:.0075,b:[-.32,.85,-.12,.32,1.0,.12],f:p=>smax(cap(mir(p),J[5],[.33,.741,0],.066,.0775),Math.abs(ax(p)-.095)-.011,.005)},
    {n:'neck',c:7,h:.0065,b:[-.12,1.0,-.12,.12,1.1,.12],f:p=>{const a=len(p[0]/.073,(p[2]-.008)/.068,0);return len((a-1)*.07,p[1]-1.055+Math.abs(p[0])*.1,0)-.0115},bone:1},
    {n:'shorts',c:8,h:.0105,b:[-.2,.38,-.14,.2,.72,.14],f:shorts,hide:p=>shirt(p)<-.01},{n:'socks',c:2,h:.0085,b:[-.15,.08,-.08,.15,.24,.08],f:p=>smax(leg(p,.007),p[1]-.205,.006)},
    {n:'shoes',c:9,h:.0075,b:[-.15,0,-.16,.15,.13,.09],f:shoe,bone:10,side:1},{n:'soles',c:2,h:.0075,b:[-.15,0,-.16,.15,.04,.09],f:sole,bone:10,side:1},
    {n:'h0',c:5,h:.0085,b:HB,f:hair[0],bone:2,hide:HH},{n:'h1',c:5,h:.0085,b:HB,f:hair[1],bone:2,hide:HH},{n:'h1',c:6,h:.006,b:[-.06,1.27,.1,.06,1.38,.18],f:p=>{const q=[p[0],p[1]-1.327,p[2]-.143];return Math.hypot(Math.hypot(q[0],q[1])-.029,q[2])-.0095},bone:2},{n:'h2',c:5,h:.0095,b:HB,f:hair[2],bone:2,hide:HH},
    {n:'h3',c:5,h:.0085,b:HB,f:hair[3],bone:2,hide:HH},{n:'h3',c:6,h:.0085,b:HB,f:p=>smax(skull(p)-.018,1.307+p[2]*.18-p[1],.006),bone:2},{n:'h3',c:7,h:.007,b:[-.14,1.26,-.26,.14,1.36,-.05],f:p=>{const y=1.300+p[2]*.05-p[0]*p[0]*1.6;return smax(Math.hypot(p[0]/.092,(p[2]+.115)/.098)*.09-.09,Math.abs(p[1]-y)-.0045,.004)},bone:2,hide:p=>skull(p)<0}]),
  dec:[{s:-1,y:.87,w:.17,h:.17,f:p=>shirt(p),n:8}]}})();
const R=[M,K].map(figure);
// file: a JSON header, then for each figure: int16 position (1/8192 m), int8 normal, colour, two bones, weight; indices; patches
const H=[],bufs=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
for(const f of R){const n=f.P.length,p=new Int16Array(n*3),nr=new Int8Array(n*4),s=new Uint8Array(n*4);f.P.forEach((v,i)=>{for(let k=0;k<3;k++){p[i*3+k]=Math.round(v[k]*8192);nr[i*4+k]=Math.round(v[3+k]*127)}s.set([v[6],v[7],v[8],Math.round(v[9]*255)],i*4)});
  H.push({J:f.J,n,ni:f.I.length,p:put(p),nr:put(nr),s:put(s),i:put(n>65535?new Uint32Array(f.I):new Uint16Array(f.I)),f:put(new Uint16Array(f.F)),nf:f.F.length,parts:f.parts,dec:f.dec.map(d=>({n:d.n,o:put(new Float32Array(d.V.flat()))}))});console.log(n,'verts',f.I.length/3,'tris, far away',f.F.length/3)}
const js=Buffer.from(JSON.stringify(H)),pad=Buffer.alloc((4-js.length%4)%4,32),hd=Buffer.alloc(4);hd.writeUInt32LE(js.length+pad.length);fs.mkdirSync('assets/models',{recursive:true});fs.writeFileSync('assets/models/figures.bin',Buffer.concat([hd,js,pad,...bufs]));console.log('size',fs.statSync('assets/models/figures.bin').size);
