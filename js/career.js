/* ============================================================================
   GRIDLOCK CAREER MODE
   High school -> college -> GFL (Gridlock Football League), in a living world.
   This file is the whole career: the simulation (players, teams, coaches,
   calendar, recruiting, draft, contracts, news) and its screens. The game
   (js/game.js) only provides a small bridge: it plays your real games and
   sends your stats back. Everything here is saved per career slot.
   ========================================================================== */
(function(){
'use strict';
const C=window.GCAR={};

/* ---------- random numbers: seeded, and the seed state is saved, so a reload continues the same world ---------- */
let RS=1;
function rnd(){RS|=0;RS=RS+0x6D2B79F5|0;let t=Math.imul(RS^RS>>>15,1|RS);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)],cl=(v,a,b)=>v<a?a:v>b?b:v;
function gs(){let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>a.length?sum(a)/a.length:0;
const ord=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- the world's names (all fictional) ---------- */
const FN='Jalen Marcus Tyler Cameron Devin Isaiah Malik Jordan Xavier Caleb Darius Brandon Elijah Trey Jaylen Andre Micah Josiah Bryce Cole Mason Hunter Landon Carter Zion Kobe Tre Damon Quinn Rashad Terrence Nate Luke Gavin Owen Chase Blake Reggie Dante Javon Cedric Omar Tobias Grant Wyatt Kendall Jace Roman Amari Keon Dorian Silas Ezra Theo Miles Kai Rhett Brock Tate Beau Colt Shane Derek Avery Rowan Jamal Tariq Byron Felix Garrett Hayes Isaac Jonah Kellen Lamar Nico Pierce Reid Sterling Trent Vince Wade Xander Yusuf Zeke Aaron Bennett Cyrus Desmond Emmett'.split(' ');
const LN='Johnson Williams Brown Jones Davis Miller Wilson Moore Taylor Anderson Thomas Jackson White Harris Martin Thompson Robinson Clark Lewis Walker Hall Allen Young King Wright Scott Green Baker Adams Nelson Hill Campbell Mitchell Carter Roberts Phillips Evans Turner Parker Collins Edwards Stewart Morris Murphy Cook Rogers Reed Bailey Bell Cooper Richardson Cox Howard Ward Peterson Gray James Watson Brooks Kelly Sanders Price Bennett Wood Barnes Ross Henderson Coleman Jenkins Perry Powell Long Patterson Hughes Washington Butler Simmons Foster Bryant Alexander Russell Griffin Hayes Myers Ford Hamilton Graham Sullivan Wallace West Cole Jordan Reynolds Ellis Harrison Gibson Mcdonald Cruz Marshall Owens Wells Hunt Black Stone Holt Mercer Vance Lockett Pruitt Okafor Ezeli Delgado Ashby Kowalski Zeller Frye'.split(' ');
const USST='AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming|DC Washington D.C.'.split('|').map(x=>({a:x.slice(0,2),n:x.slice(3)}));
const FOOT=['TX','FL','CA','GA','OH','AL','LA','PA'];// the football world always has these states; your home state joins them
const COUNTRIES=['United States','Canada','Mexico','United Kingdom','Ireland','Germany','France','Nigeria','Ghana','Australia','New Zealand','American Samoa','Tonga','Jamaica','Bahamas','Brazil','Japan','South Korea','Philippines','Italy','Spain','Sweden','Netherlands','Cameroon','Senegal','South Africa','Dominican Republic','Puerto Rico','Haiti','Other'];
let STATES=FOOT.map(a=>USST.find(s=>s.a===a));
const stN=a=>(USST.find(s=>s.a===a)||{n:a}).n;
const TP1='North,South,East,West,Lake,River,Pine,Oak,Cedar,Maple,Elm,Willow,Stone,Iron,Granite,Silver,Golden,Fair,Spring,Clear,Rock,Mill,Brook,Ridge,Valley,Highland,Glen,Wood,Bridge,Union,Liberty,Franklin,Madison,Jefferson,Lincoln,Grant,Harbor,Bay,Prairie,Summit'.split(','),TP2='view,field,dale,wood,ton,ville,burg,port,haven,ford,crest,mont,land,side,brook,ridge,creek,falls,point,grove'.split(',');
function townsFor(a){if(TOWNS[a])return TOWNS[a].split(',');const out=new Set();while(out.size<10)out.add(rnd()<0.5?pick(TP1)+pick(TP2):pick(TP1)+' '+pick(['Hills','Falls','Creek','Park','Heights','Springs','Grove','Valley','Point','Ridge']));return[...out]}
const TOWNS={TX:'Cedar Ridge,Lone Oak,Red Mesa,Brazos Creek,Pecan Valley,Iron Gate,Copper Hill,Mesquite Flats,Bluebonnet,Sandstone',FL:'Palm Harbor,Coral Bend,Seminole Point,Gulf Breeze,Mangrove Bay,Orange Grove,Sawgrass,Pelican Shore,Citrus Park,Key Hollow',
  CA:'Sierra Vista,Redwood Falls,Mission Hills,Golden Bay,Ocean Crest,Sunridge,Valley Oak,Pacific Heights,Canyon Lake,Del Sur',GA:'Peachtree Creek,Magnolia,Pine Bluff,Red Clay,Stone Ridge,Cotton Hill,Oak Hollow,River Bend,Brookhaven,Laurel Glen',
  OH:'Buckeye Lake,Iron River,Maple Heights,Lakeview,Northfield,Steel Valley,Oak Harbor,Cedar Point,Granite Falls,Union Mills',AL:'Crimson Hill,Cotton Ridge,Magnolia Springs,Iron City,Pine Level,Red Bay,Shoals Creek,Bear Creek,Live Oak,Gulf Point',
  LA:'Bayou Rouge,Cypress Point,Pelican Ridge,Delta Bend,Live Oak Bayou,St. Clair,Belle Prairie,River Parish,Sugar Mill,Grand Lake',PA:'Steel Ridge,Keystone,Allegheny Falls,Iron Furnace,Coal Hollow,Penn Valley,Brick Mill,Liberty Hill,Forge Creek,Laurel Run'};
const MASC='Bulldogs,Eagles,Panthers,Tigers,Wildcats,Lions,Hornets,Spartans,Knights,Rams,Falcons,Mustangs,Warriors,Raiders,Cougars,Trojans,Bears,Hawks,Vikings,Chargers,Patriots,Rebels,Wolves,Bobcats,Titans,Pirates,Cardinals,Broncos,Jaguars,Stallions,Gators,Owls'.split(',');
const COLS=[['#b3122e','#ffffff'],['#1e3a8a','#f2c230'],['#0f766e','#ffffff'],['#4c1d95','#f2c230'],['#7c2d12','#f5e6c8'],['#111827','#e11d48'],['#15803d','#ffffff'],['#c2410c','#111111'],['#0e7490','#f8fafc'],['#a16207','#111111'],['#be123c','#111827'],['#1d4ed8','#e2e8f0'],['#374151','#f59e0b'],['#6d28d9','#ffffff'],['#047857','#fbbf24'],['#9f1239','#fde68a']];
const COLLEGES=['Red Mesa State','Brazos Tech','Gulf Coast University','Palmetto A&M','Sierra State','Golden Bay University','Peachtree University','Magnolia State','Lakeshore University','Steel Valley State','Crimson Hill University','Shoals Tech','Bayou State','Delta A&M','Keystone University','Allegheny State',
  'Pecan Valley University','Coral Bend State','Redwood University','Pine Bluff Tech','Iron River University','Cotton Ridge State','Cypress Point University','Liberty Hill State','Mesquite State','Seminole Point University','Mission Hills University','Stone Ridge State','Maple Heights University','Bear Creek State','Grand Lake University','Forge Creek Tech',
  'Copper Hill State','Orange Grove University','Pacific Heights State','Oak Hollow University','Northfield State','Live Oak University','St. Clair University','Penn Valley State','Sandstone University','Sawgrass State','Canyon Lake Tech','River Bend University','Granite Falls State','Gulf Point University','Sugar Mill State','Laurel Run University'];
const CONFS=['Lone Star Conference','Atlantic Coast League','Pacific Union','Southern Ten','Great Lakes Conference','Heartland Athletic'];
const GFLC=[['Houston','Outlaws'],['Miami','Tides'],['Los Angeles','Comets'],['Atlanta','Rise'],['Columbus','Ironmen'],['Birmingham','Forge'],['New Orleans','Krewe'],['Philadelphia','Liberty'],['Dallas','Stampede'],['Tampa','Barracudas'],['San Diego','Admirals'],['Charlotte','Monarchs'],['Detroit','Motors'],['Nashville','Sound'],['Memphis','Pharaohs'],['Pittsburgh','Smelters'],['Phoenix','Firebirds'],['Denver','Peaks'],['Seattle','Sentinels'],['Chicago','Gales'],['Boston','Harbor'],['New York','Empire'],['Las Vegas','Aces'],['St. Louis','Archers']];
const GFLDIV=['North','South','East','West'];

/* ---------- positions: every position has its own attributes ---------- */
const AN={THP:'Throw power',SAC:'Short accuracy',MAC:'Medium accuracy',DAC:'Deep accuracy',TOR:'Throw on the run',PKT:'Pocket presence',DEC:'Decision making',AWR:'Awareness',SPD:'Speed',ACC:'Acceleration',AGI:'Agility',STR:'Strength',STA:'Stamina',
  VIS:'Vision',CAR:'Carrying',BAL:'Balance',ELU:'Elusiveness',CTH:'Catching',CIT:'Catch in traffic',RTE:'Route running',JMP:'Jumping',RBK:'Run blocking',PBK:'Pass blocking',FTW:'Footwork',PRS:'Pass rush',PWM:'Power moves',FNM:'Finesse moves',
  BSH:'Block shedding',TKL:'Tackling',PUR:'Pursuit',HIT:'Hit power',MCV:'Man coverage',ZCV:'Zone coverage',PRC:'Press',KPW:'Kick power',KAC:'Kick accuracy',CMP:'Composure'};
const OLA=['PBK','RBK','STR','FTW','AWR','AGI','STA'];
const POS={
  QB:{n:'Quarterback',s:'O',a:['THP','SAC','MAC','DAC','PKT','DEC','TOR','AWR','SPD','STA'],w:{THP:2,SAC:2,MAC:2,DAC:1.5,DEC:1.5,PKT:1.2,AWR:1.2},g:'QB'},
  RB:{n:'Running Back',s:'O',a:['SPD','ACC','AGI','VIS','CAR','BAL','ELU','CTH','STR','STA'],w:{SPD:2,ACC:1.6,AGI:1.5,VIS:1.5,ELU:1.4,CAR:1.2,BAL:1.2},g:'RB'},
  FB:{n:'Fullback',s:'O',a:['RBK','PBK','STR','CAR','BAL','CTH','SPD','AWR','STA'],w:{RBK:2.2,STR:1.6,PBK:1.4},g:'RB'},
  WR:{n:'Wide Receiver',s:'O',a:['SPD','ACC','RTE','CTH','CIT','JMP','ELU','AGI','AWR','STA'],w:{SPD:2,CTH:2,RTE:2,ACC:1.3,CIT:1.2,ELU:1},g:'WR'},
  TE:{n:'Tight End',s:'O',a:['CTH','CIT','RTE','RBK','PBK','STR','SPD','JMP','AWR','STA'],w:{CTH:1.8,RBK:1.6,CIT:1.4,RTE:1.3,STR:1.2},g:'WR'},
  LT:{n:'Left Tackle',s:'O',a:OLA,w:{PBK:2.4,FTW:1.6,STR:1.4,RBK:1.2},g:null},LG:{n:'Left Guard',s:'O',a:OLA,w:{RBK:2.2,STR:1.8,PBK:1.4},g:null},
  C:{n:'Center',s:'O',a:OLA,w:{RBK:1.8,PBK:1.8,AWR:1.6,STR:1.4},g:null},RG:{n:'Right Guard',s:'O',a:OLA,w:{RBK:2.2,STR:1.8,PBK:1.4},g:null},RT:{n:'Right Tackle',s:'O',a:OLA,w:{PBK:2,RBK:1.6,STR:1.5,FTW:1.3},g:null},
  DE:{n:'Defensive End',s:'D',a:['PRS','PWM','FNM','BSH','TKL','PUR','SPD','STR','AWR','STA'],w:{PRS:2.2,FNM:1.4,PWM:1.4,BSH:1.3,SPD:1.2},g:'LB'},
  DT:{n:'Defensive Tackle',s:'D',a:['BSH','STR','PWM','TKL','PRS','PUR','AWR','STA'],w:{BSH:2.2,STR:2,PWM:1.5,TKL:1.2},g:null},
  OLB:{n:'Outside Linebacker',s:'D',a:['TKL','PUR','PRS','ZCV','MCV','SPD','BSH','AWR','HIT','STA'],w:{TKL:1.8,PUR:1.6,SPD:1.4,PRS:1.2,ZCV:1.1},g:'LB'},
  MLB:{n:'Middle Linebacker',s:'D',a:['TKL','AWR','ZCV','PUR','BSH','HIT','SPD','MCV','STA'],w:{TKL:2,AWR:2,PUR:1.5,ZCV:1.3,BSH:1.2},g:'LB'},
  CB:{n:'Cornerback',s:'D',a:['SPD','MCV','ZCV','PRC','CTH','JMP','AGI','TKL','AWR','STA'],w:{SPD:2,MCV:2,ZCV:1.6,AGI:1.3,PRC:1.1},g:'CB'},
  FS:{n:'Free Safety',s:'D',a:['ZCV','SPD','AWR','CTH','TKL','MCV','JMP','PUR','STA'],w:{ZCV:2.2,SPD:1.6,AWR:1.6,CTH:1.1},g:'S'},
  SS:{n:'Strong Safety',s:'D',a:['TKL','HIT','ZCV','MCV','SPD','AWR','PUR','BSH','STA'],w:{TKL:1.8,ZCV:1.6,HIT:1.4,AWR:1.3,SPD:1.3},g:'S'},
  K:{n:'Kicker',s:'K',a:['KPW','KAC','CMP','STA'],w:{KAC:2.2,KPW:2,CMP:1.2},g:null},P:{n:'Punter',s:'K',a:['KPW','KAC','CMP','STA'],w:{KPW:2.2,KAC:1.8,CMP:1},g:null}};
const PLIST=Object.keys(POS);
const STARTERS={QB:1,RB:1,FB:1,WR:3,TE:1,LT:1,LG:1,C:1,RG:1,RT:1,DE:2,DT:2,OLB:2,MLB:1,CB:2,FS:1,SS:1,K:1,P:1};
const ROSTER={QB:3,RB:3,FB:1,WR:5,TE:2,LT:2,LG:2,C:2,RG:2,RT:2,DE:3,DT:3,OLB:3,MLB:2,CB:4,FS:2,SS:2,K:1,P:1};// 45
const POSVAL={QB:1.35,RB:1.0,FB:0.55,WR:1.1,TE:0.85,LT:1.05,LG:0.8,C:0.85,RG:0.8,RT:0.9,DE:1.1,DT:0.95,OLB:0.95,MLB:0.95,CB:1.05,FS:0.9,SS:0.85,K:0.45,P:0.4};
const STYLES={QB:['Pocket passer','Dual threat','Gunslinger','Field general'],RB:['Power back','Speed back','Elusive back','Receiving back'],FB:['Lead blocker','Utility back'],WR:['Deep threat','Route runner','Possession','Playmaker'],TE:['Receiving','Blocking','Vertical'],
  LT:['Pass protector','Road grader'],LG:['Power','Agile'],C:['Anchor','Technician'],RG:['Power','Agile'],RT:['Pass protector','Road grader'],DE:['Speed rusher','Power rusher','Run stopper'],DT:['Nose tackle','Pass rusher'],OLB:['Pass rusher','Coverage','Run stopper'],
  MLB:['Field general','Run stopper','Coverage'],CB:['Man lockdown','Zone','Ball hawk','Press'],FS:['Center fielder','Ball hawk','Hybrid'],SS:['Enforcer','Hybrid','Box safety'],K:['Accurate','Power leg'],P:['Hang time','Directional']};
const STYLEB={'Pocket passer':{PKT:6,SAC:4,SPD:-4},'Dual threat':{SPD:7,TOR:6,PKT:-3},'Gunslinger':{THP:7,DAC:5,DEC:-4},'Field general':{DEC:6,AWR:5,MAC:3,THP:-3},'Power back':{STR:7,BAL:6,ELU:-3},'Speed back':{SPD:7,ACC:5,STR:-4},'Elusive back':{ELU:7,AGI:6,STR:-4},'Receiving back':{CTH:8,RTE:4,STR:-3},
  'Deep threat':{SPD:7,JMP:4,CIT:-3},'Route runner':{RTE:8,AGI:3,STR:-2},'Possession':{CIT:7,CTH:4,SPD:-4},'Playmaker':{ELU:7,ACC:4,RTE:-3},'Receiving':{CTH:6,RTE:5,RBK:-5},'Blocking':{RBK:8,PBK:5,CTH:-5},'Vertical':{SPD:6,JMP:5,RBK:-4},
  'Pass protector':{PBK:7,FTW:4,STR:-2},'Road grader':{RBK:7,STR:5,FTW:-3},'Power':{STR:7,RBK:4,AGI:-4},'Agile':{AGI:7,FTW:4,STR:-4},'Anchor':{STR:6,PBK:4,AGI:-3},'Technician':{AWR:6,FTW:5,STR:-3},'Speed rusher':{SPD:7,FNM:6,STR:-5},'Power rusher':{PWM:7,STR:6,SPD:-4},
  'Run stopper':{BSH:7,TKL:5,PRS:-4},'Nose tackle':{STR:8,BSH:5,PUR:-4},'Pass rusher':{PRS:7,PWM:3,TKL:-3},'Coverage':{ZCV:7,MCV:4,BSH:-4},'Man lockdown':{MCV:8,SPD:3,ZCV:-3},'Zone':{ZCV:8,AWR:3,MCV:-3},'Ball hawk':{CTH:8,JMP:4,TKL:-4},'Press':{PRC:8,STR:3,ZCV:-3},
  'Center fielder':{ZCV:7,SPD:4,TKL:-3},'Hybrid':{MCV:4,TKL:3,ZCV:2},'Enforcer':{HIT:8,TKL:5,MCV:-4},'Box safety':{TKL:6,BSH:5,ZCV:-4},'Accurate':{KAC:8,KPW:-3},'Power leg':{KPW:8,KAC:-3},'Hang time':{KPW:6,KAC:2},'Directional':{KAC:7,KPW:-2},'Lead blocker':{RBK:7,STR:4,CAR:-3},'Utility back':{CTH:5,CAR:5,RBK:-3}};
const HT={QB:[72,77],RB:[68,73],FB:[70,74],WR:[69,76],TE:[74,79],LT:[76,80],LG:[74,78],C:[73,77],RG:[74,78],RT:[76,80],DE:[74,79],DT:[73,78],OLB:[72,77],MLB:[71,76],CB:[69,74],FS:[70,75],SS:[70,75],K:[69,75],P:[71,77]};
const WT={QB:[205,235],RB:[195,225],FB:[235,255],WR:[180,215],TE:[240,265],LT:[300,330],LG:[300,335],C:[290,320],RG:[300,335],RT:[300,330],DE:[255,285],DT:[290,330],OLB:[230,255],MLB:[235,255],CB:[180,200],FS:[195,215],SS:[200,220],K:[180,210],P:[195,225]};

function ovrOf(p){const d=POS[p.pos];let s=0,w=0;for(const k of d.a){const ww=d.w[k]||0.6;s+=(p.a[k]||40)*ww;w+=ww}return Math.round(s/w)}
const hgt=i=>`${Math.floor(i/12)}'${i%12}"`;
const nm=p=>p?p.f+' '+p.l:'?';
const sn=p=>p?p.f[0]+'. '+p.l:'?';

/* ---------- the world ---------- */
let W=null;// the whole career save
C.W=()=>W;

function newPlayer(pos,lvl,q,age,st){// q: quality 0..1 for this level
  const d=POS[pos],p={i:W.P.length,f:pick(FN),l:pick(LN),pos,lvl,st:st||pick(STATES).a,age,a:{},
    pot:0,dev:rnd()<0.25?0:rnd()<0.75?1:2,form:0,inj:0,tm:-1,yr:0,stars:0,rs:0,cs:null,car:{},aw:[],hist:[],trust:50,rsh:false};
  p.ht=ri(HT[pos][0],HT[pos][1]);p.wt=ri(WT[pos][0],WT[pos][1])-(lvl==='hs'?Math.max(0,18-age)*6:0);
  const base={hs:8+age*2.6,col:47,pro:60}[lvl]+q*({hs:20,col:22,pro:20}[lvl]);
  p.pot=cl(Math.round(base+10+rnd()*20+gs()*5+(lvl==='hs'?(18-age)*3:lvl==='col'?(22-age)*2:0)),40,99);
  for(const k of d.a)p.a[k]=cl(Math.round(base+gs()*6+(d.w[k]?2:-2)),25,95);
  if(pos!=='K'&&pos!=='P'){p.a.SPD=p.a.SPD??cl(Math.round(base-8+gs()*6),25,95);p.a.STR=p.a.STR??cl(Math.round(base-4+gs()*6),25,95);p.a.AWR=p.a.AWR??cl(Math.round(base-6+gs()*6),25,95)}
  p.ovr=ovrOf(p);W.P.push(p);return p}
function newCoach(lvl,q){const c={i:W.Co.length,n:pick(FN)+' '+pick(LN),age:ri(34,62),ab:cl(Math.round(45+q*40+gs()*8),30,99),off:pick(['Spread','Pro style','Air raid','Power run','West coast','Option']),def:pick(['4-3','3-4','Nickel','Cover 2','Press man','Multiple']),
  pers:pick(['Player\'s coach','Disciplinarian','Innovator','Motivator','Old school','Recruiter']),tm:-1,lvl,w:0,l:0,yrs:0,titles:0,hist:[]};W.Co.push(c);return c}
function newTeam(lvl,o){const t=Object.assign({i:W.T.length,lvl,ros:[],w:0,l:0,pf:0,pa:0,cw:0,cl:0,hist:[],titles:0,ctitles:0,rk:0,rival:-1,co:-1,rec:{w:0,l:0}},o);W.T.push(t);return t}
function fillRoster(t,q){const yrs=t.lvl==='pro'?null:[1,2,3,4];
  for(const pos of PLIST)for(let k=0;k<ROSTER[pos];k++){const yr=yrs?pick(yrs):0,age=t.lvl==='hs'?13+yr:t.lvl==='col'?17+yr:ri(22,33);
    const p=newPlayer(pos,t.lvl,cl(q+gs()*0.12-(k>=STARTERS[pos]?0.08:0),0,1),age,t.st);p.yr=yr;
    if(t.lvl!=='pro'){for(let y=1;y<yr;y++)grow(p,true)}
    p.tm=t.i;t.ros.push(p.i);if(t.lvl==='pro')contract(p,null)}}

function genWorld(seed,home,town){
  RS=seed>>>0||1;STATES=[home||'TX',...FOOT.filter(a=>a!==home)].slice(0,8).map(a=>USST.find(s=>s.a===a)||{a,n:a});W={v:1,states:STATES,seed,year:2027,wk:0,P:[],T:[],Co:[],news:[],sched:{hs:[],col:[],pro:[]},hist:{hs:[],col:[],pro:[],aw:[],draft:[]},user:null,moments:[],nid:0,polls:[],recRank:[],board:[]};
  // high schools: 8 states x 8 schools, prestige spread so every state has a powerhouse and some small schools
  for(const s of STATES){const towns=shuffle(townsFor(s.a));if(s.a===home&&town){const k=towns.indexOf(town);if(k>=0)towns.splice(k,1);towns.splice(3,0,town)}for(let k=0;k<8;k++){const pres=cl(Math.round([92,80,72,64,56,48,40,32][k]+gs()*5),20,99);const col=pick(COLS);
    const t=newTeam('hs',{name:`${towns[k]} ${pick(['High','High','HS','Prep','Academy','Central','North','West'])}`,masc:pick(MASC),st:s.a,col:col[0],col2:col[1],pres,fac:cl(Math.round(pres+gs()*8),20,99)});
    t.name=t.name.replace(' HS',' High');t.ab=t.name.split(' ').map(w=>w[0]).join('').slice(0,4).toUpperCase();const c=newCoach('hs',pres/100);c.tm=t.i;t.co=c.i;fillRoster(t,(pres-20)/80)}}
  // rivals: neighbours in the same state
  for(const s of STATES){const ts=W.T.filter(t=>t.lvl==='hs'&&t.st===s.a);for(let k=0;k<ts.length;k+=2){ts[k].rival=ts[k+1].i;ts[k+1].rival=ts[k].i;ts[k].rv={w:ri(5,20),l:ri(5,20)};ts[k+1].rv={w:ts[k].rv.l,l:ts[k].rv.w}}}
  // colleges: 6 conferences of 8
  for(let c=0;c<6;c++)for(let k=0;k<8;k++){const n=COLLEGES[c*8+k],pres=cl(Math.round([90,82,75,68,62,55,48,40][k]+gs()*6),25,99),col=pick(COLS),st=STATES[(c*8+k)%8].a;
    const t=newTeam('col',{name:n,masc:pick(MASC),st,conf:c,col:col[0],col2:col[1],pres,fac:cl(Math.round(pres+gs()*8),25,99)});t.ab=n.split(' ').filter(w=>w!=='University'&&w!=='State'&&w!=='Tech').map(w=>w[0]).join('').slice(0,3).toUpperCase()+(n.includes('State')?'S':n.includes('Tech')?'T':'U');
    const co=newCoach('col',pres/100);co.tm=t.i;t.co=co.i;fillRoster(t,(pres-25)/75)}
  for(let c=0;c<6;c++){const ts=W.T.filter(t=>t.lvl==='col'&&t.conf===c);for(let k=0;k<8;k+=2){ts[k].rival=ts[k+1].i;ts[k+1].rival=ts[k].i;ts[k].rv={w:ri(15,40),l:ri(15,40)};ts[k+1].rv={w:ts[k].rv.l,l:ts[k].rv.w}}}
  // GFL: 24 teams, 4 divisions
  GFLC.forEach(([city,m],k)=>{const col=COLS[k%COLS.length],t=newTeam('pro',{name:`${city} ${m}`,city,masc:m,div:k%4,col:col[0],col2:col[1],pres:cl(Math.round(55+gs()*14),30,90),fac:70,st:''});
    t.ab=(city.split(' ').map(w=>w[0]).join('')+m[0]).toUpperCase().slice(0,3);const co=newCoach('pro',0.6+rnd()*0.3);co.tm=t.i;t.co=co.i;fillRoster(t,0.35+rnd()*0.35)});
  for(let k=0;k<30;k++){const lv=pick(['hs','col','pro']);newCoach(lv,rnd()*0.8)}// coaches looking for work
  for(const t of W.T)depth(t);
  makeSchedules();
  return W}

/* ---------- player growth: age, potential, development curve, coaching, training, playing time ---------- */
function grow(p,offseason,boost=0,focus=null,coach=50){const d=POS[p.pos];
  const peak=p.dev===0?24:p.dev===1?26:28,age=p.age,young=age<peak;
  let g=offseason?(young?(p.dev===0&&age<19?3.0:p.dev===2&&age>=19?3.2:2.3):age<=peak+3?0.3:-(age-peak-3)*0.9):0.04;
  g*=1+(coach-50)/120;g+=boost;
  const room=(p.pot-p.ovr)/20;if(g>0)g*=cl(room+0.25,0.05,1.3);
  if(p.inj>0&&offseason)g-=0.6;
  for(const k of Object.keys(p.a)){let inc=g*(0.6+rnd()*0.8);if(focus&&focus.includes(k))inc+=offseason?1.0:0.17*cl(room+0.3,0.1,1.2);
    if(['SPD','ACC','AGI'].includes(k)&&age>29)inc-=0.6;p.a[k]=cl(p.a[k]+inc,20,99)}
  for(const k of Object.keys(p.a))p.a[k]=Math.round(p.a[k]*10)/10;
  p.ovr=ovrOf(p)}

/* ---------- depth charts: the coach ranks players by ability, trust and form ---------- */
function evalP(p,t){const co=W.Co[t.co];return p.ovr+(p.trust-50)*0.12+p.form*1.5+(p.inj>0?-200:0)+(co&&co.pers==='Old school'?(p.age-20)*0.4:0)}
function depth(t){t.dc={};for(const pos of PLIST){t.dc[pos]=t.ros.filter(i=>W.P[i].pos===pos).sort((a,b)=>evalP(W.P[b],t)-evalP(W.P[a],t))}}
function starters(t,pos){return(t.dc[pos]||[]).slice(0,STARTERS[pos]).map(i=>W.P[i])}
function unit(t){// team strength by unit, from the starters
  const s=pos=>starters(t,pos),o=x=>x?avg(x.map(p=>p.ovr)):40;
  const qb=o(s('QB')),rb=o(s('RB')),rec=o([...s('WR'),...s('TE')]),ol=o(['LT','LG','C','RG','RT'].flatMap(s)),dl=o([...s('DE'),...s('DT')]),lb=o([...s('OLB'),...s('MLB')]),db=o([...s('CB'),...s('FS'),...s('SS')]),k=o(s('K'));
  const co=W.Co[t.co]?.ab||50;return{qb,rb,rec,ol,dl,lb,db,k,co,off:qb*0.32+rec*0.24+ol*0.24+rb*0.2,def:dl*0.34+lb*0.3+db*0.36,ovr:Math.round((qb*0.32+rec*0.24+ol*0.24+rb*0.2)*0.5+(dl*0.34+lb*0.3+db*0.36)*0.45+co*0.05)}}
C.unit=unit;

/* ---------- schedules ---------- */
function rr(ids){// circle method: rounds of pairs
  const a=[...ids];if(a.length%2)a.push(-1);const n=a.length,rounds=[];for(let r=0;r<n-1;r++){const pr=[];for(let k=0;k<n/2;k++){const x=a[k],y=a[n-1-k];if(x>=0&&y>=0)pr.push(r%2?[x,y]:[y,x])}rounds.push(pr);a.splice(1,0,a.pop())}return rounds}
function makeSchedules(){const S=W.sched;S.hs=[];S.col=[];S.pro=[];
  // HS: 7 region games + 3 cross-state, 10 weeks
  const hsR=[];for(const s of STATES)hsR.push(rr(shuffle(W.T.filter(t=>t.lvl==='hs'&&t.st===s.a).map(t=>t.i))));
  const hsAll=W.T.filter(t=>t.lvl==='hs').map(t=>t.i);
  for(let w=0;w<10;w++){let g=[];if(w<3){// non-region games first: pair states
      const sh=shuffle([...STATES]);for(let k=0;k<8;k+=2){const A=shuffle(W.T.filter(t=>t.lvl==='hs'&&t.st===sh[k].a).map(t=>t.i)),B=shuffle(W.T.filter(t=>t.lvl==='hs'&&t.st===sh[k+1].a).map(t=>t.i));A.forEach((x,j)=>g.push(rnd()<0.5?[x,B[j]]:[B[j],x]))}}
    else for(const R of hsR)g.push(...R[w-3]);S.hs.push(g.map(([h,a])=>({h,a,hs:null,as:null})))}
  // college: 5 non-conference then 7 conference
  const cR=[];for(let c=0;c<6;c++)cR.push(rr(shuffle(W.T.filter(t=>t.lvl==='col'&&t.conf===c).map(t=>t.i))));
  for(let w=0;w<12;w++){let g=[];if(w<5){const ids=shuffle(W.T.filter(t=>t.lvl==='col').map(t=>t.i));const used=new Set();for(const x of ids){if(used.has(x))continue;const y=ids.find(z=>!used.has(z)&&z!==x&&W.T[z].conf!==W.T[x].conf);if(y==null)continue;used.add(x);used.add(y);g.push([x,y])}}
    else for(const R of cR)g.push(...R[w-5]);S.col.push(g.map(([h,a])=>({h,a,hs:null,as:null})))}
  // GFL: division double round robin (10) + 4 cross-division
  const dR=[];for(let d=0;d<4;d++){const ids=W.T.filter(t=>t.lvl==='pro'&&t.div===d).map(t=>t.i);const r1=rr(ids);dR.push([...r1,...r1.map(r=>r.map(([h,a])=>[a,h]))])}
  for(let w=0;w<14;w++){let g=[];if(w<10)for(const R of dR)g.push(...R[w]);else{const off=w-9;for(let d=0;d<4;d+=2){const A=W.T.filter(t=>t.lvl==='pro'&&t.div===d).map(t=>t.i),B=W.T.filter(t=>t.lvl==='pro'&&t.div===d+1).map(t=>t.i);A.forEach((x,j)=>g.push([x,B[(j+off)%6]]))}}
    S.pro.push(g.map(([h,a])=>({h,a,hs:null,as:null})))}}

/* ---------- the calendar: one shared timeline for every level ---------- */
const HS_REG=10,COL_REG=12,PRO_REG=14;
const PH=['Preseason camp',...Array.from({length:17},(_,k)=>'Week '+(k+1)),'Awards','National Signing Day','Transfer portal','GFL Combine','GFL Draft','Free agency','Offseason training'];
// wk 0 camp, 1..17 games (HS reg 1-10, HS playoffs 11-13; college reg 1-12, conf title 13, playoff/bowls 14-15; GFL reg 1-14, playoffs 15-17), 18 awards, 19 signing, 20 portal, 21 combine, 22 draft, 23 FA, 24 offseason
C.phase=()=>PH[W.wk];
function phaseKey(){const w=W.wk;return w===0?'camp':w<=17?'games':['awards','signing','portal','combine','draft','fa','off'][w-18]}

/* ---------- game simulation: ratings, coaching, schemes, home field, injuries, form and controlled randomness ---------- */
function simGame(g,lvl,opt={}){const H=W.T[g.h],A=W.T[g.a],uh=unit(H),ua=unit(A),hf=opt.neutral?0:2.4;
  const pts=(o,d,hm)=>{const e=21+(o.off-d.def)*0.55+(o.co-d.co)*0.06+hm+gs()*8.5;return e};
  let hs=pts(uh,ua,hf),as=pts(ua,uh,0);
  const toScore=x=>{x=Math.max(0,x);const td=Math.floor(x/7),r=x-td*7;let s=td*7;if(r>=2.5)s+=3;if(rnd()<0.08)s+=2;return Math.round(s)};
  hs=toScore(hs);as=toScore(as);if(hs===as){if(opt.ko||lvl!=='pro'||rnd()<0.8){if(rnd()<0.5+(uh.ovr-ua.ovr)/60)hs+=rnd()<0.5?3:7;else as+=rnd()<0.5?3:7}}
  g.hs=hs;g.as=as;boxScore(g,H,uh,ua,hs,opt.skip);boxScore(g,A,ua,uh,as,opt.skip,true);return g}
function addS(p,k,v){if(!p)return;const s=p.cs||(p.cs={gp:0});s[k]=(s[k]||0)+v}
function boxScore(g,t,u,o,pts,skip,away){// hand the team's numbers out to its players, by role and ability
  const S=pos=>starters(t,pos),qb=S('QB')[0],rb=S('RB')[0],recs=[...S('WR'),...S('TE'),rb].filter(Boolean),tds=Math.round(pts/7.2);
  const on=new Set();for(const pos of PLIST)for(const p of S(pos))on.add(p);
  for(const p of on){if(skip&&skip===p.i)continue;addS(p,'gp',1)}
  const passY=Math.max(40,Math.round(150+(u.qb-o.db)*4+(u.rec-o.db)*2+gs()*55)),rushY=Math.max(10,Math.round(110+(u.rb-o.lb)*3+(u.ol-o.dl)*2.5+gs()*40));
  const att=Math.round(cl(24+gs()*6,14,45)),cmp=Math.round(att*cl(0.58+(u.qb-o.db)/180+gs()*0.06,0.35,0.82)),ints=rnd()<0.45?ri(0,1)+(u.qb<o.db-8&&rnd()<0.3?1:0):0;
  const ptd=Math.max(0,Math.round(tds*cl(0.55+(u.qb-u.rb)/120,0.25,0.8))),rtd=Math.max(0,tds-ptd);
  if(qb&&skip!==qb.i){addS(qb,'att',att);addS(qb,'cmp',cmp);addS(qb,'pyd',passY);addS(qb,'ptd',ptd);addS(qb,'int',ints);const qr=Math.round((qb.a.SPD-55)*0.6+gs()*10);addS(qb,'car',ri(2,6));addS(qb,'ryd',Math.max(-5,qr))}
  // receptions by ability
  const wts=recs.map(p=>(p.pos==='RB'?0.4:p.pos==='TE'?0.7:1)*Math.max(10,(p.a.CTH||50)+(p.a.RTE||50)-80));const tw=sum(wts)||1;let left=cmp,ly=passY,lt=ptd;
  recs.forEach((p,k)=>{const sh=wts[k]/tw,r=k===recs.length-1?left:Math.min(left,Math.round(cmp*sh+gs()*1.2)),y=k===recs.length-1?ly:Math.round(passY*sh*(0.8+rnd()*0.4)),td=k===recs.length-1?lt:Math.min(lt,rnd()<sh*ptd?1:0);
    left-=Math.max(0,r);ly-=y;lt-=td;if(skip===p.i)return;addS(p,'rec',Math.max(0,r));addS(p,'recyd',Math.max(0,y));addS(p,'rectd',Math.max(0,td));if(r>0&&rnd()<0.12)addS(p,'drop',1)});
  if(rb&&skip!==rb.i){addS(rb,'car',ri(12,22));addS(rb,'ryd',Math.round(rushY*0.8));addS(rb,'rtd',rtd)}
  const fb=S('FB')[0];if(fb&&skip!==fb.i&&rnd()<0.4){addS(fb,'car',ri(1,3));addS(fb,'ryd',ri(2,10))}
  for(const p of['LT','LG','C','RG','RT'].flatMap(S)){if(skip===p.i)continue;if(rnd()<(p.ovr-o.dl+20)/60)addS(p,'pnk',ri(0,2));if(rnd()<(o.dl-p.ovr+25)/120)addS(p,'sa',1)}
  // the other team's defense
  const oT=W.T[away?g.h:g.a],D=pos=>starters(oT,pos),defs=[...D('MLB'),...D('OLB'),...D('SS'),...D('FS'),...D('CB'),...D('DE'),...D('DT')];
  const tk=[8,6,6,6,5,4,4,4,3,3,3];defs.forEach((p,k)=>{if(skip===p.i)return;addS(p,'tkl',Math.max(0,Math.round((tk[k]||2)*(0.7+rnd()*0.6)*(p.ovr/70))))});
  const sacks=Math.max(0,Math.round(1.6+(o.dl-u.ol)/12+gs()));for(let k=0;k<sacks;k++){const c=pick([...D('DE'),...D('DE'),...D('OLB'),...D('DT')]);if(c&&skip!==c.i)addS(c,'sk',1)}
  for(let k=0;k<ints;k++){const c=pick([...D('CB'),...D('FS'),...D('SS'),...D('OLB')]);if(c&&skip!==c.i)addS(c,'dint',1)}
  for(let k=0;k<ri(2,6);k++){const c=pick([...D('CB'),...D('CB'),...D('FS'),...D('SS')]);if(c&&skip!==c.i)addS(c,'pd',1)}
  const kk=S('K')[0];if(kk&&skip!==kk.i){const fga=Math.max(0,Math.round((pts-tds*7)/3)+(rnd()<0.3?1:0)),fgm=Math.min(fga,Math.round((pts-tds*7)/3));addS(kk,'fga',fga);addS(kk,'fgm',Math.max(0,fgm));addS(kk,'xpm',tds)}
  const pp=S('P')[0];if(pp&&skip!==pp.i){const n=ri(2,6);addS(pp,'punt',n);addS(pp,'pyds',Math.round(n*(36+(pp.a.KPW-50)*0.25+gs()*3)))}}

/* ---------- standings, polls and results ---------- */
function applyResult(g,lvl,po){const H=W.T[g.h],A=W.T[g.a],hw=g.hs>g.as;
  if(!po){H.w+=hw?1:0;H.l+=hw?0:1;A.w+=hw?0:1;A.l+=hw?1:0;H.pf+=g.hs;H.pa+=g.as;A.pf+=g.as;A.pa+=g.hs;
    if(lvl==='col'&&H.conf===A.conf){H.cw+=hw?1:0;H.cl+=hw?0:1;A.cw+=hw?0:1;A.cl+=hw?1:0}
    if(lvl==='hs'&&H.st===A.st){H.cw+=hw?1:0;H.cl+=hw?0:1;A.cw+=hw?0:1;A.cl+=hw?1:0}}
  const co=x=>W.Co[x.co];if(co(H)){co(H).w+=hw?1:0;co(H).l+=hw?0:1}if(co(A)){co(A).w+=hw?0:1;co(A).l+=hw?1:0}
  if(H.rival===A.i&&H.rv){if(hw){H.rv.w++;A.rv.l++}else{H.rv.l++;A.rv.w++}}
  // upsets make the news
  const uh=unit(H).ovr,ua=unit(A).ovr,win=hw?H:A,lose=hw?A:H,gap=(hw?ua-uh:uh-ua);
  if(gap>=7&&(lvl!=='hs'||lose.pres>80||W.user&&[H.i,A.i].includes(userTeamId())))news(`UPSET: ${win.name} stun ${lose.name} ${Math.max(g.hs,g.as)}-${Math.min(g.hs,g.as)}`,lvl,'upset');
  if(lvl==='col'&&(W.polls[0]||[]).slice(0,10).includes(lose.i)&&!(W.polls[0]||[]).slice(0,25).includes(win.i))news(`Unranked ${win.name} knock off No. ${(W.polls[0]||[]).indexOf(lose.i)+1} ${lose.name}`,lvl,'upset')}
function poll(){const cs=W.T.filter(t=>t.lvl==='col');const sc=t=>{const gp=t.w+t.l||1;return t.w/gp*60+unit(t).ovr*0.6+t.pres*0.08+t.w*1.5-t.l*2};W.polls=[cs.sort((a,b)=>sc(b)-sc(a)).map(t=>t.i)];cs.forEach(t=>t.rk=W.polls[0].indexOf(t.i)+1)}
function hsRank(){const hs=W.T.filter(t=>t.lvl==='hs');const sc=t=>{const gp=t.w+t.l||1;return t.w/gp*55+unit(t).ovr*0.7+t.pres*0.05};W.hsPoll=hs.sort((a,b)=>sc(b)-sc(a)).map(t=>t.i).slice(0,25)}
function proStand(){return W.T.filter(t=>t.lvl==='pro').sort((a,b)=>(b.w-b.l)-(a.w-a.l)||(b.pf-b.pa)-(a.pf-a.pa))}

/* ---------- news: only from things that actually happened ---------- */
function news(txt,lvl,tag,mine){W.news.unshift({y:W.year,w:W.wk,txt,lvl,tag,me:!!mine,id:++W.nid});if(W.news.length>400)W.news.length=400}

/* ---------- recruiting: a score for every high school player, stars from the national percentile ---------- */
function recScore(p){const s=p.cs||{},t=W.T[p.tm],comp=t?t.pres:40,gp=s.gp||0;
  const prod=gp?statScore(p,s)/Math.max(1,gp):0;// production per game
  return p.ovr*1.0+(p.pot-60)*0.35+prod*1.6+(comp-50)*0.08+(p.car.hsScore||0)*0.4+(POSVAL[p.pos]-1)*10+(p.form||0)}
function statScore(p,s){return(s.pyd||0)/25+(s.ptd||0)*4-(s.int||0)*3+(s.ryd||0)/10+(s.rtd||0)*6+(s.recyd||0)/10+(s.rectd||0)*6+(s.tkl||0)*0.8+(s.sk||0)*4+(s.dint||0)*5+(s.pd||0)*1.5+(s.pnk||0)*1.2-(s.sa||0)*2+(s.fgm||0)*2}
function recruitRank(){// juniors and seniors get rankings and stars; everyone gets a score
  const hs=W.P.filter(p=>p.lvl==='hs');for(const p of hs)p.rs=recScore(p);
  for(const yr of[1,2,3,4]){const c=hs.filter(p=>p.yr===yr).sort((a,b)=>b.rs-a.rs),n=c.length;c.forEach((p,k)=>{const q=k/n,old=p.stars;p.stars=q<0.03?5:q<0.14?4:q<0.42?3:q<0.78?2:1;p.nr=k+1;
    if(W.user&&p.i===W.user.pid&&old&&p.stars!==old){const u=W.user;if(p.stars>(u.bestStars||old)){u.bestStars=p.stars;moment('star',`${p.stars}-STAR RECRUIT`,`You moved up to a ${p.stars}-star ${POS[p.pos].n.toLowerCase()} · No. ${k+1} in the ${classYear(p)} class`)}news(`${nm(p)} ${p.stars>old?'rises':'falls'} to a ${p.stars}-star prospect`,'hs','rec',true)}
    else if(old&&p.stars===5&&old<5&&yr>=3)news(`${nm(p)} (${p.pos}, ${W.T[p.tm]?.name}) rises to a five-star prospect`,'hs','rec')})}
  W.recRank=hs.filter(p=>p.yr===4).sort((a,b)=>b.rs-a.rs).slice(0,100).map(p=>p.i);W.recRank3=hs.filter(p=>p.yr===3).sort((a,b)=>b.rs-a.rs).slice(0,100).map(p=>p.i)}
const classYear=p=>W.year+(4-p.yr)+1;
function colNeeds(t){const need={};for(const pos of PLIST){const have=t.ros.filter(i=>W.P[i].pos===pos&&W.P[i].yr<4).length+(t.commits||[]).filter(i=>W.P[i].pos===pos).length;need[pos]=Math.max(0,ROSTER[pos]-have)}return need}
function collegeOffers(){// colleges offer juniors and seniors in season; better programs aim higher
  const cols=W.T.filter(t=>t.lvl==='col');const rec=W.P.filter(p=>p.lvl==='hs'&&p.yr>=3&&p.cm==null);
  for(const t of cols){const need=colNeeds(t),want=t.pres>=82?4:t.pres>=68?3:t.pres>=52?2:1;let budget=ri(3,7);
    for(const p of shuffle(rec.filter(p=>need[p.pos]>0))){if(budget<=0)break;const lvl=p.stars+(p.st===t.st?0.4:0)+(p.yr===4?0.2:0)+gs()*0.35;
      if(lvl>=want&&!(lvl>=want+2&&want<=2&&rnd()<0.7)&&!(p.off||[]).includes(t.i)&&(p.off||[]).length<16&&rnd()<0.35){(p.off=p.off||[]).push(t.i);budget--;if(W.user&&p.i===W.user.pid)userOffer(t)}}}}
function commitScore(p,t){const pt=t.ros.filter(i=>W.P[i].pos===p.pos&&W.P[i].yr<4).map(i=>W.P[i]).filter(q=>q.ovr>=p.ovr-2).length;return t.pres*0.8+unit(t).co*0.2+(p.st===t.st?10:0)-pt*6+(t.rk&&t.rk<=10?8:0)+gs()*6}
function aiCommits(final){const rec=W.P.filter(p=>p.lvl==='hs'&&p.yr===4&&p.cm==null&&(p.off||[]).length&&(!W.user||p.i!==W.user.pid));
  for(const p of rec){if(!final&&rnd()>0.12)continue;const best=[...p.off].sort((a,b)=>commitScore(p,W.T[b])-commitScore(p,W.T[a]))[0];p.cm=best;const t=W.T[best];(t.commits=t.commits||[]).push(p.i);
    if(p.stars>=4||W.user&&W.T[W.user.hs]&&p.tm===W.T[W.user.hs].i)news(`${p.stars}-star ${p.pos} ${nm(p)} commits to ${t.name}`,'hs','commit')}}

/* ---------- the GFL: contracts, salary cap, draft ---------- */
const CAP=225;// millions per team
function contract(p,pick){const o=p.ovr;let sal,yrs;if(pick){sal=Math.max(0.8,Math.round((pick<=8?9:pick<=24?4.5:pick<=72?1.6:0.95)*10*(1+(24-Math.min(24,pick))/24*0.4))/10);yrs=pick<=24?5:4}
  else{sal=Math.round(Math.max(0.8,Math.pow(Math.max(0,o-55)/40,2.3)*42*POSVAL[p.pos])*10)/10;yrs=ri(1,4)}p.ct={sal,yrs,bonus:pick?Math.round(sal*(pick<=24?1.6:0.6)*10)/10:Math.round(sal*0.3*10)/10}}
const payroll=t=>sum(t.ros.map(i=>W.P[i].ct?.sal||0));

/* ---------- moments: the big career beats get a full-screen card ---------- */
function moment(k,t,s){W.moments.push({k,t,s,y:W.year,w:W.wk})}

/* ---------- the user ---------- */
const U=()=>W.user,UP=()=>W.P[W.user.pid];
function userTeamId(){const u=W.user;if(!u)return -1;return UP().tm}
C.userTeam=()=>W.T[userTeamId()];
function userOffer(t){const u=U();moment('offer',`OFFER FROM ${t.name.toUpperCase()}`,`${t.name} (${CONFS[t.conf]}) offered you a scholarship.`);news(`${nm(UP())} picks up an offer from ${t.name}`,'hs','offer',true)}

C.create=function(spec){const seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;RS=seed;const us=!spec.country||spec.country==='United States';
  const st=us?(spec.st||'TX'):pick(FOOT),town=us?(spec.town||'').trim().slice(0,22):'';genWorld(seed,st,town);
  const pos=spec.pos,p=newPlayer(pos,'hs',0.5,14,st);p.country=spec.country||'United States';p.town=us?town:(spec.town||'').trim().slice(0,22);p.wt=spec.wt||p.wt;p.f=spec.f||p.f;p.l=spec.l||p.l;p.num=spec.num|0||ri(1,99);p.ht=spec.ht||p.ht;p.style=spec.style||STYLES[pos][0];p.look=spec.look||null;p.yr=1;
  // starting attributes: a raw freshman, tilted by playing style; the user's potential is high but not guaranteed
  for(const k of Object.keys(p.a))p.a[k]=cl(Math.round(52+gs()*4+(POS[pos].w[k]?3:0)),40,66);const sb=STYLEB[p.style]||{};for(const k in sb)if(p.a[k]!=null)p.a[k]=cl(p.a[k]+sb[k],30,70);
  p.pot=cl(Math.round(80+rnd()*14),70,96);p.dev=1;p.ovr=ovrOf(p);p.trust=45;p.user=true;
  W.user={pid:p.i,stage:'hs',hs:-1,col:-1,pro:-1,focus:null,trained:false,practiced:false,offersHS:[],visits:[],history:[],lastGame:null,ready:true,decl:false,pick:null,retired:false,rsYear:false};
  // exactly three high school offers: a powerhouse, a regional contender, a small school, from the home state
  const hs=W.T.filter(t=>t.lvl==='hs'&&t.st===st).sort((a,b)=>b.pres-a.pres);W.user.offersHS=[hs[0].i,hs[Math.floor(hs.length/2)-1].i,hs[hs.length-1].i];
  moment('start','YOUR CAREER BEGINS',`${nm(p)}, ${POS[pos].n} from ${p.town?p.town+', ':''}${us?stN(st):p.country}.`);
  news(`${nm(p)}, an unknown freshman ${POS[pos].n.toLowerCase()}, weighs three high school offers`,'hs','user',true);save();return W};

function joinTeam(p,t){const old=W.T[p.tm];if(old)old.ros=old.ros.filter(i=>i!==p.i);p.tm=t.i;t.ros.push(p.i);p.lvl=t.lvl;p.hist.push([W.year,t.lvl,t.i]);depth(t)}
C.chooseHS=function(tid){const u=U(),p=UP(),t=W.T[tid];if(!u.offersHS.includes(tid))return;
  // the school makes room: the weakest player at the position moves on
  const same=t.ros.filter(i=>W.P[i].pos===p.pos).sort((a,b)=>W.P[a].ovr-W.P[b].ovr);if(same.length>=ROSTER[p.pos]){const out=W.P[same[0]];t.ros=t.ros.filter(i=>i!==out.i);out.tm=-1;out.lvl='gone'}
  joinTeam(p,t);u.hs=t.i;u.offersHS=[];const r=t.dc[p.pos].indexOf(p.i)+1;
  moment('commit',`WELCOME TO ${t.name.toUpperCase()}`,`You join the ${t.masc}. Coach ${W.Co[t.co].n} has you ${ord(r)} on the ${p.pos} depth chart.`);
  news(`${nm(p)} chooses ${t.name}`,'hs','user',true);save()};

/* weekly choices: training focus, then practice */
const FOCUS={speed:{n:'Speed and quickness',a:['SPD','ACC','AGI']},strength:{n:'Strength and power',a:['STR','PWM','HIT','RBK','BSH','BAL']},skill:{n:'Position skills',a:null},weak:{n:'Fix your weaknesses',a:'weak'},
  film:{n:'Study the playbook',a:['AWR','DEC','VIS','ZCV','PKT','CMP']},cond:{n:'Conditioning',a:['STA']}};
C.FOCUS=FOCUS;
function focusAttrs(p,f){const d=POS[p.pos];if(f==='skill')return Object.keys(d.w).filter(k=>d.w[k]>=1.4);if(f==='weak')return d.a.slice().sort((a,b)=>p.a[a]-p.a[b]).slice(0,3);return FOCUS[f].a.filter(k=>p.a[k]!=null)}
const INT={light:{g:0.6,perf:-6,inj:0},normal:{g:1,perf:0,inj:0.006},hard:{g:1.4,perf:6,inj:0.015}};C.INT=INT;
C.train=function(f,int){const u=U(),p=UP();if(u.trained||!FOCUS[f]||p.inj>0||!W.T[p.tm])return null;const I=INT[int]||INT.normal,t=W.T[p.tm],co=W.Co[t.co];const before=p.ovr,ks=focusAttrs(p,f),pre={};for(const k of ks)pre[k]=p.a[k];
  const keep={};for(const k of Object.keys(p.a))keep[k]=p.a[k];grow(p,false,0.05,ks,co?co.ab:50);for(const k of Object.keys(p.a))p.a[k]=Math.round((keep[k]+(p.a[k]-keep[k])*I.g)*10)/10;p.ovr=ovrOf(p);u.trained=true;u.focus=f;
  // practice: how you look to the coaches this week
  const perf=cl(50+(p.ovr-avg(starters(t,p.pos).map(q=>q.ovr)))*2+gs()*14+(f==='film'?8:0)+I.perf+(u.met?4:0),0,100);let hurt=0;if(rnd()<I.inj){p.inj=ri(1,2);hurt=p.inj;moment('inj','HURT IN PRACTICE',`You'll miss about ${p.inj} week${p.inj>1?'s':''}.`);news(`${nm(p)} hurt in practice`,t.lvl,'inj',true)}u.perf=Math.round(perf);p.trust=cl(p.trust+(perf-50)/9,0,100);
  const old=t.dc[p.pos].indexOf(p.i);depth(t);const now=t.dc[p.pos].indexOf(p.i);
  u.wasSt=now<STARTERS[p.pos];u.wasTm=t.i;
  if(now<STARTERS[p.pos]&&old>=STARTERS[p.pos]){if(u.wonAt!==t.i)moment('starter','YOU WON THE JOB',`Coach ${co.n} names you the starting ${POS[p.pos].n.toLowerCase()}.`);news(`${nm(p)} wins the starting ${p.pos} job at ${t.name}`,t.lvl,'user',true);u.wonAt=t.i}
  else if(now>=STARTERS[p.pos]&&old<STARTERS[p.pos])news(`${nm(p)} loses the starting ${p.pos} job at ${t.name}`,t.lvl,'user',true);
  save();return{gain:ks.map(k=>[k,Math.round((p.a[k]-pre[k])*10)/10]),perf:u.perf,ovr:[before,p.ovr],depth:now+1,hurt}};
C.meeting=function(){const u=U(),p=UP();if(u.met||!C.userTeam())return null;u.met=true;const t=C.userTeam(),co=W.Co[t.co];p.trust=cl(p.trust+1.5+rnd(),0,100);
  for(const k of['AWR','DEC','VIS','ZCV','PKT'])if(p.a[k]!=null)p.a[k]=cl(Math.round((p.a[k]+0.15+rnd()*0.2)*10)/10,20,99);p.ovr=ovrOf(p);save();
  return`Coach ${co?.n||''} goes over the game plan: ${co?.off||'the'} offense, ${co?.def||'the'} defense. Coach trust ${Math.round(p.trust)}/100.`};

/* ---------- this week's game for the user ---------- */
function userGame(){const t=C.userTeam();if(!t)return null;const lvl=t.lvl,wk=W.wk;if(wk<1||wk>17)return null;
  const list=wk<=({hs:HS_REG,col:COL_REG,pro:PRO_REG}[lvl])?W.sched[lvl][wk-1]:(W.po[lvl]||{})[wk]||[];return(list||[]).find(g=>g.h===t.i||g.a===t.i)||null}
C.userGame=userGame;
C.playable=()=>{const p=UP();return!!POS[p.pos].g};
C.isStarter=()=>{const p=UP(),t=C.userTeam();return!!t&&t.dc[p.pos].indexOf(p.i)<STARTERS[p.pos]&&!U().rsYear};
/* the game asks: who am I playing and how good am I? */
C.gameSpec=function(){const g=userGame();if(!g)return null;const t=C.userTeam(),home=g.h===t.i,o=W.T[home?g.a:g.h],p=UP(),uo=unit(o).ovr,ut=unit(t).ovr;
  const gp=POS[p.pos].g,a=p.a,r={};const m=(k,...src)=>{const v=src.map(s=>a[s]).filter(v=>v!=null);r[k]=Math.round(cl(v.length?avg(v):55,40,99))};
  m('THP','THP');m('SAC','SAC');m('MAC','MAC');m('DAC','DAC');m('TOR','TOR','SPD');m('SPD','SPD');m('STA','STA');m('RTE','RTE','AGI');m('CTH','CTH');m('CIT','CIT','CTH');m('JMP','JMP','STR');m('ELU','ELU','AGI');m('TAG','TKL','PUR');m('PBU','MCV','ZCV');
  const arch={QB:a.SPD>a.THP?'scr':a.THP>=a.SAC+4?'gun':'gen',WR:a.SPD>=a.RTE+4?'deep':a.CIT>a.RTE?'phys':a.RTE>=a.ELU?'rr':'play',RB:(a.CTH||0)>=(a.ELU||0)+3?'rec':(a.ELU||0)>=(a.STR||0)?'elu':'all',LB:(a.PRS||0)>(a.ZCV||0)?'enf':(a.ZCV||0)>=(a.TKL||0)?'cov':'enf',CB:(a.MCV||0)>=(a.ZCV||0)?'man':'zone',S:(a.CTH||0)>(a.TKL||0)?'hawk':'hyb'}[gp];
  // difficulty from the gap between the teams, so a powerhouse is hard and a small school is easier
  const gap=uo-ut,diff=gap>8?3:gap>2?2:gap>-6?1:0;
  return{pos:gp,arch,r,num:p.num||12,name:nm(p),home:{name:t.name,masc:t.masc,col:t.col},away:{name:o.name,masc:o.masc,col:o.col,style:W.Co[o.co]?.def||'Multiple'},homeGame:home,diff,rival:t.rival===o.i,level:t.lvl,wk:W.wk}};
/* the game reports back: final score and your own numbers */
C.gameResult=function(res){const g=userGame();if(!g||g.hs!=null)return;const t=C.userTeam(),home=g.h===t.i,p=UP(),lvl=t.lvl;
  const mine=res.us|0,theirs=res.them|0;g.hs=home?mine:theirs;g.as=home?theirs:mine;if(g.hs===g.as){if(home)g.hs+=3;else g.as+=3}
  const H=W.T[g.h],A=W.T[g.a];boxScore(g,H,unit(H),unit(A),g.hs,p.i);boxScore(g,A,unit(A),unit(H),g.as,p.i,true);
  const s=res.me||{};addS(p,'gp',1);for(const k of Object.keys(s))if(typeof s[k]==='number')addS(p,k,s[k]);p.played=true;
  const perfScore=statScore(p,s);p.form=cl((p.form||0)*0.5+(perfScore-8)/6,-3,3);p.trust=cl(p.trust+(perfScore-6)/3+(mine>theirs?2:-1),0,100);
  U().lastGame={opp:W.T[home?g.a:g.h].name,us:mine,them:theirs,me:s,real:true};finishWeek();save()};
C.simUserGame=function(){const g=userGame();if(!g){finishWeek();save();return}if(g.hs!=null){finishWeek();save();return}
  const t=C.userTeam(),p=UP(),lvl=t.lvl;const po=W.wk>({hs:HS_REG,col:COL_REG,pro:PRO_REG}[lvl]);simGame(g,lvl,{ko:po,neutral:po&&lvl!=='hs'});
  const home=g.h===t.i,mine=home?g.hs:g.as,theirs=home?g.as:g.hs;const s=p.cs||{};
  U().lastGame={opp:W.T[home?g.a:g.h].name,us:mine,them:theirs,real:false,started:C.isStarter()};finishWeek();save()};

/* ---------- advancing the world ---------- */
function weekGames(lvl,wk){const reg={hs:HS_REG,col:COL_REG,pro:PRO_REG}[lvl];if(wk<=reg)return{g:W.sched[lvl][wk-1]||[],po:false};return{g:(W.po[lvl]||{})[wk]||[],po:true}}
function finishWeek(){// play every other game of the week, then move the calendar on
  const wk=W.wk;
  if(phaseKey()==='games')for(const lvl of['hs','col','pro']){const{g,po}=weekGames(lvl,wk);for(const x of g){if(x.hs==null)simGame(x,lvl,{ko:po,neutral:po&&lvl!=='hs'});applyResult(x,lvl,po)}playoffs(lvl,wk)}
  weekly();advance()}
function weekly(){// injuries, recovery, form, recruiting
  for(const p of W.P){if(p.lvl==='gone'||p.lvl==='ret')continue;if(p.inj>0){p.inj--;if(p.user&&!p.inj&&W.T[p.tm]){depth(W.T[p.tm]);news(`${nm(p)} is back from injury`,W.T[p.tm].lvl,'inj',true)}}else if(phaseKey()==='games'&&p.tm>=0&&rnd()<0.0045){p.inj=ri(1,6);const t=W.T[p.tm];if(p.user){moment('inj','INJURED',`You'll miss about ${p.inj} week${p.inj>1?'s':''}.`);depth(t)}
      if(p.user||(p.ovr>=80&&t&&t.lvl!=='hs'))news(`${t.name} ${p.pos} ${nm(p)} out ${p.inj} week${p.inj>1?'s':''} with an injury`,t.lvl,'inj',!!p.user)}
    if(phaseKey()==='games'&&!p.user)p.form=cl((p.form||0)*0.7+gs()*0.5,-3,3)}
  if(phaseKey()==='games'){if(W.wk%2===0)for(const t of W.T)depth(t);recruitRank();if(W.wk>=2&&W.wk<=12)collegeOffers();if(W.wk>=4)aiCommits(false);poll();hsRank();
    // a big week gets its own headline
    const u=W.user&&UP();if(u&&U().lastGame&&U().lastGame.me){const s=U().lastGame.me,sc=statScore(u,s);if(sc>=26)news(`${nm(u)} dominates: ${statLine(u.pos,s)} vs ${U().lastGame.opp}`,C.userTeam()?.lvl,'user',true)}}
  const u=W.user;if(u){u.trained=false;u.met=false}}
function starterCheck(){const u=W.user;if(!u||u.retired)return;const t=C.userTeam(),p=UP();if(!t||!t.dc[p.pos])return;const s=t.dc[p.pos].indexOf(p.i)<STARTERS[p.pos];
  if(u.wasSt!=null&&u.wasTm===t.i){if(s&&!u.wasSt){if(u.wonAt!==t.i)moment('starter','YOU WON THE JOB',`Coach ${W.Co[t.co]?.n||''} names you the starting ${POS[p.pos].n.toLowerCase()}.`);news(`${nm(p)} wins the starting ${p.pos} job at ${t.name}`,t.lvl,'user',true)}
    else if(!s&&u.wasSt&&!(p.inj>0))news(`${nm(p)} loses the starting ${p.pos} job at ${t.name}`,t.lvl,'user',true)}if(s)u.wonAt=t.i;u.wasSt=s;u.wasTm=t.i}
C.starterCheck=starterCheck;
function advance(){advance0();starterCheck()}
function advance0(){if(phaseKey()==='signing')signingDay();W.wk++;const k=phaseKey();
  if(k==='awards')awards();else if(k==='signing')aiCommits(true);else if(k==='portal')portal();else if(k==='combine')combine();else if(k==='draft')draft();else if(k==='fa')freeAgency();else if(k==='off')offseason();
  else if(W.wk>24)newYear()}
C.advance=function(){const k=phaseKey();if(k==='games'){C.simUserGame();return}if(k==='camp'){camp();advance();save();return}if(W.user.stage==='hs'&&k==='signing'&&UP().yr===4&&UP().cm==null&&!W.user.retired){return}
  W.wk===24?newYear():advance();save()};

function camp(){// preseason: depth charts set, team previews
  for(const t of W.T)depth(t);const t=C.userTeam(),p=UP();if(t){const r=t.dc[p.pos].indexOf(p.i)+1;news(`${t.name} open camp · ${nm(p)} listed ${ord(r)} at ${p.pos}`,t.lvl,'user',true)}
  poll();hsRank();recruitRank()}

/* playoffs, built from the standings when the regular season ends */
function playoffs(lvl,wk){W.po=W.po||{hs:{},col:{},pro:{}};const P=W.po[lvl];
  const win=g=>g.hs>g.as?g.h:g.a;
  if(lvl==='hs'){if(wk===HS_REG){for(const s of STATES){const ts=W.T.filter(t=>t.lvl==='hs'&&t.st===s.a).sort((a,b)=>(b.w-a.w)||(b.pf-b.pa)-(a.pf-a.pa)).slice(0,4);(P[11]=P[11]||[]).push({h:ts[0].i,a:ts[3].i,hs:null,as:null,st:s.a,rd:'State semifinal'},{h:ts[1].i,a:ts[2].i,hs:null,as:null,st:s.a,rd:'State semifinal'})}}
    if(wk===11){for(const s of STATES){const g=P[11].filter(x=>x.st===s.a);(P[12]=P[12]||[]).push({h:win(g[0]),a:win(g[1]),hs:null,as:null,st:s.a,rd:'State championship'})}}
    if(wk===12){for(const g of P[12]){const c=W.T[win(g)];c.titles++;W.hist.hs.push({y:W.year,st:g.st,ch:c.i,ru:W.T[g.h===c.i?g.a:g.h].i});news(`${c.name} win the ${stN(g.st)} state championship`,'hs','champ',[g.h,g.a].includes(userTeamId()));
      if(c.i===userTeamId())moment('title','STATE CHAMPIONS',`${c.name} win the ${stN(g.st)} state title!`)}}}
  if(lvl==='col'){if(wk===COL_REG){for(let c=0;c<6;c++){const ts=W.T.filter(t=>t.lvl==='col'&&t.conf===c).sort((a,b)=>(b.cw-a.cw)||(b.w-a.w)||(a.rk-b.rk));(P[13]=P[13]||[]).push({h:ts[0].i,a:ts[1].i,hs:null,as:null,conf:c,rd:CONFS[c]+' championship'})}}
    if(wk===13){for(const g of P[13]){const c=W.T[win(g)];c.ctitles++;news(`${c.name} win the ${CONFS[g.conf]} title`,'col','champ',[g.h,g.a].includes(userTeamId()))}poll();
      const four=W.polls[0].slice(0,4);P[14]=[{h:four[0],a:four[3],hs:null,as:null,rd:'Playoff semifinal'},{h:four[1],a:four[2],hs:null,as:null,rd:'Playoff semifinal'}];
      const rest=W.polls[0].slice(4,16);for(let k=0;k<rest.length;k+=2)P[14].push({h:rest[k],a:rest[k+1],hs:null,as:null,rd:pick(['Citrus Bowl','Liberty Bowl','Sun Coast Bowl','Prairie Bowl','Harbor Bowl','Lone Star Bowl'])});news(`Playoff field set: ${four.map(i=>W.T[i].name).join(', ')}`,'col','champ')}
    if(wk===14){const s=P[14].slice(0,2);P[15]=[{h:win(s[0]),a:win(s[1]),hs:null,as:null,rd:'National championship'}]}
    if(wk===15){const g=P[15][0],c=W.T[win(g)];c.titles++;W.hist.col.push({y:W.year,ch:c.i,ru:W.T[g.h===c.i?g.a:g.h].i});news(`${c.name} are national champions`,'col','champ',[g.h,g.a].includes(userTeamId()));if(c.i===userTeamId())moment('title','NATIONAL CHAMPIONS',`${c.name} win the national championship!`)}}
  if(lvl==='pro'){if(wk===PRO_REG){const s=proStand().slice(0,8);P[15]=[[0,7],[1,6],[2,5],[3,4]].map(([a,b])=>({h:s[a].i,a:s[b].i,hs:null,as:null,rd:'Wild card'}))}
    if(wk===15){const w=P[15].map(win);P[16]=[{h:w[0],a:w[3],hs:null,as:null,rd:'Semifinal'},{h:w[1],a:w[2],hs:null,as:null,rd:'Semifinal'}]}
    if(wk===16){const w=P[16].map(win);P[17]=[{h:w[0],a:w[1],hs:null,as:null,rd:'Gridlock Bowl'}]}
    if(wk===17){const g=P[17][0],c=W.T[win(g)];c.titles++;W.hist.pro.push({y:W.year,ch:c.i,ru:W.T[g.h===c.i?g.a:g.h].i});news(`${c.name} win the Gridlock Bowl`,'pro','champ',[g.h,g.a].includes(userTeamId()));if(c.i===userTeamId())moment('title','GFL CHAMPIONS',`${c.name} win the Gridlock Bowl!`)}}}

const statLine=(pos,s)=>{const g=POS[pos].g||pos;const f=[];if(s.att)f.push(`${s.cmp||0}/${s.att} ${s.pyd||0} yds ${s.ptd||0} TD${s.int?` ${s.int} INT`:''}`);if(s.car)f.push(`${s.car} car ${s.ryd||0} yds${s.rtd?` ${s.rtd} TD`:''}`);if(s.rec)f.push(`${s.rec} rec ${s.recyd||0} yds${s.rectd?` ${s.rectd} TD`:''}`);
  if(s.tkl)f.push(`${s.tkl} tkl`);if(s.sk)f.push(`${s.sk} sk`);if(s.dint)f.push(`${s.dint} INT`);if(s.pd)f.push(`${s.pd} PD`);if(s.pnk)f.push(`${s.pnk} pancakes`);if(s.fga)f.push(`${s.fgm}/${s.fga} FG`);if(s.punt)f.push(`${s.punt} punts ${(s.pyds/s.punt).toFixed(1)} avg`);return f.join(' · ')||'no stats'};
C.statLine=statLine;

/* ---------- end of season: awards ---------- */
function awards(){const out=[];const best=(lvl,f,filt)=>W.P.filter(p=>p.lvl===lvl&&p.cs&&p.cs.gp>=4&&(!filt||filt(p))).sort((a,b)=>f(b)-f(a))[0];
  const val=p=>statScore(p,p.cs)*(POSVAL[p.pos])+(p.ovr-60)*0.8+(W.T[p.tm]?.w||0)*1.2;
  const give=(lvl,n,p)=>{if(!p)return;p.aw.push([W.year,n]);out.push({lvl,n,p:p.i,t:p.tm});news(`${nm(p)} (${W.T[p.tm]?.name}) wins ${n}`,lvl,'award',p.user);if(p.user)moment('award',n.toUpperCase(),`You won ${n} (${W.year}).`)};
  give('hs','National High School Player of the Year',best('hs',val));
  give('col','The Ironclad Trophy (best player in college football)',best('col',val));give('col','Golden Arm Award (best QB)',best('col',val,p=>p.pos==='QB'));give('col','Workhorse Award (best RB)',best('col',val,p=>p.pos==='RB'));
  give('col','Long Ball Award (best WR)',best('col',val,p=>p.pos==='WR'));give('col','Iron Wall Award (best defender)',best('col',val,p=>POS[p.pos].s==='D'));give('col','Freshman of the Year',best('col',val,p=>p.yr===1));
  give('pro','GFL MVP',best('pro',val));give('pro','Offensive Player of the Year',best('pro',val,p=>POS[p.pos].s==='O'));give('pro','Defensive Player of the Year',best('pro',val,p=>POS[p.pos].s==='D'));
  give('pro','Offensive Rookie of the Year',best('pro',val,p=>POS[p.pos].s==='O'&&p.yr===1));give('pro','Defensive Rookie of the Year',best('pro',val,p=>POS[p.pos].s==='D'&&p.yr===1));
  // All-Americans / All-GFL: the best at each position
  for(const lvl of['col','pro']){for(const pos of PLIST){const n=STARTERS[pos];const top=W.P.filter(p=>p.lvl===lvl&&p.pos===pos&&p.cs&&p.cs.gp>=4).sort((a,b)=>val(b)-val(a)).slice(0,n);
    for(const p of top){const nn=lvl==='col'?'All-American':'All-GFL';p.aw.push([W.year,nn]);if(p.user){moment('award',nn.toUpperCase(),`You were named ${nn} at ${pos} (${W.year}).`);news(`${nm(p)} named ${nn}`,lvl,'award',true)}}}
    const pb=W.P.filter(p=>p.lvl===lvl&&p.cs&&p.cs.gp>=4).sort((a,b)=>val(b)-val(a)).slice(0,lvl==='pro'?60:0);for(const p of pb){p.aw.push([W.year,'All-Star Game']);if(p.user)moment('award','ALL-STAR GAME','You were picked for the GFL All-Star Game.')}}
  W.hist.aw.push({y:W.year,list:out});
  // season stats go into career totals; records checked
  for(const p of W.P){if(!p.cs)continue;const key=p.lvl;const c=p.car[key]||(p.car[key]={});for(const k in p.cs)c[k]=(c[k]||0)+p.cs[k];(p.seasons=p.seasons||[]).push({y:W.year,lvl:p.lvl,tm:p.tm,s:p.cs,ovr:p.ovr});if(p.seasons.length>20)p.seasons.shift();
    if(p.lvl==='hs')p.car.hsScore=(p.car.hsScore||0)*0.5+statScore(p,p.cs)/Math.max(1,p.cs.gp);p.cs=null}
  // coaches: judged on results against expectations
  for(const t of W.T){const co=W.Co[t.co];if(!co)continue;co.yrs++;const exp=t.pres/100*(t.lvl==='hs'?10:t.lvl==='col'?12:14),got=t.w;co.heat=(co.heat||0)*0.5+(exp-got);
    t.hist.push({y:W.year,w:t.w,l:t.l,co:co.i});if(t.hist.length>30)t.hist.shift();
    // programs rise and fall with results
    t.pres=cl(Math.round(t.pres+(got-exp)*0.9+(t.titles?0:0)),15,99)}}

/* ---------- signing day: seniors pick their colleges ---------- */
function signingDay(){aiCommits(true);const u=W.user,p=UP();
  // seniors leave; signed recruits go to college; the rest walk on or stop playing
  for(const s of W.P.filter(q=>q.lvl==='hs'&&q.yr===4)){if(s.user)continue;const t=W.T[s.tm];if(t)t.ros=t.ros.filter(i=>i!==s.i);
    if(s.cm!=null){s.tm=-1;joinCol(s,W.T[s.cm])}else if(s.ovr>=56&&rnd()<0.5){const c=pick(W.T.filter(t=>t.lvl==='col'&&t.pres<60));s.tm=-1;joinCol(s,c)}else{s.lvl='gone';s.tm=-1}}
  if(u.stage==='hs'&&p.yr===4&&p.cm!=null){const old=W.T[p.tm],ct=W.T[p.cm];old.ros=old.ros.filter(i=>i!==p.i);p.tm=-1;joinCol(p,ct);u.stage='col';u.col=ct.i;
    moment('college',`WELCOME TO ${ct.name.toUpperCase()}`,`You signed with ${ct.name}. Your college career starts now.`)}
  for(const t of W.T)if(t.lvl==='col')t.commits=[];
  news(`National Signing Day: ${W.recRank.slice(0,3).map(i=>{const q=W.P[i];return`No. ${W.recRank.indexOf(i)+1} ${nm(q)} to ${W.T[q.tm]?.name||'?'}`}).join(' · ')}`,'col','commit')}
function joinCol(p,t){p.lvl='col';p.yr=1;p.cm=null;p.off=null;p.stars=p.stars||1;p.trust=45;joinTeam(p,t)}

/* ---------- the transfer portal ---------- */
function portal(){const cols=W.T.filter(t=>t.lvl==='col');let n=0;
  for(const p of W.P.filter(q=>q.lvl==='col'&&!q.user&&q.yr<4)){const t=W.T[p.tm];if(!t)continue;const dc=t.dc[p.pos]||[],r=dc.indexOf(p.i);
    if(r>=STARTERS[p.pos]+1&&p.ovr>=62&&rnd()<0.18){const dest=cols.filter(c=>c.i!==t.i&&starters(c,p.pos).some(s=>s.ovr<p.ovr-2)).sort((a,b)=>b.pres-a.pres)[0];if(!dest)continue;
      joinTeam(p,dest);p.trust=45;n++;if(p.ovr>=70||n<=3)news(`Transfer: ${p.pos} ${nm(p)} leaves ${t.name} for ${dest.name}`,'col','transfer')}}
  for(const t of cols)depth(t)}
C.portalOffers=function(){const p=UP();return W.T.filter(c=>c.lvl==='col'&&c.i!==p.tm&&starters(c,p.pos).some(s=>s.ovr<p.ovr+3)&&c.pres<=40+p.ovr*0.75).sort((a,b)=>b.pres-a.pres).slice(0,6).map(t=>t.i)};
C.transfer=function(tid){const p=UP(),t=W.T[tid];if(phaseKey()!=='portal'||!C.portalOffers().includes(tid))return;const old=W.T[p.tm];joinTeam(p,t);p.trust=45;W.user.col=t.i;
  news(`${nm(p)} transfers from ${old.name} to ${t.name}`,'col','transfer',true);moment('transfer',`TRANSFER TO ${t.name.toUpperCase()}`,`You'll compete for the ${p.pos} job at ${t.name}.`);save()};

/* ---------- combine and draft ---------- */
function prospects(){return W.P.filter(p=>p.lvl==='col'&&(p.yr===4||(p.yr===3&&p.ovr>=74&&!p.user)||(p.user&&W.user.declared)))}
function draftValue(p){const s=p.car.col||{};return p.ovr*1.1+(p.pot-p.ovr)*0.3+(POSVAL[p.pos]-1)*14+(p.comb?p.comb.grade-50:0)*0.15+Math.min(12,statScore(p,s)/Math.max(1,s.gp||1)*0.6)+(p.aw||[]).filter(a=>a[1]==='All-American').length*3}
function combine(){const ps=prospects();for(const p of ps){const a=p.a;const forty=cl(5.4-((a.SPD||50)-40)*0.022+gs()*0.05,4.25,5.6),bench=Math.round(cl(((a.STR||50)-40)*0.6+gs()*3,2,40)),vert=Math.round(cl(24+((a.JMP||a.AGI||50)-40)*0.3+gs()*2,20,44)*2)/2,cone=cl(7.6-((a.AGI||50)-40)*0.012+gs()*0.06,6.4,8.2);
    p.comb={forty:+forty.toFixed(2),bench,vert,cone:+cone.toFixed(2),grade:Math.round(cl(50+(4.75-forty)*40+(bench-18)*0.6+(vert-32)*0.8+(7.1-cone)*15,0,100))}}
  W.board=ps.sort((a,b)=>draftValue(b)-draftValue(a)).map(p=>p.i);const u=W.user;
  if(u.stage==='col'&&ps.includes(UP())){const p=UP();moment('combine','GFL COMBINE INVITE',`40 yard dash ${p.comb.forty}s · bench ${p.comb.bench} · vertical ${p.comb.vert}" · projected ${projRound(p)}.`)}
  news(`Combine: ${W.board.slice(0,3).map(i=>`${W.P[i].pos} ${nm(W.P[i])}`).join(', ')} lead the draft boards`,'pro','draft')}
function projRound(p){const r=W.board.indexOf(p.i);return r<0?'undrafted':r<8?'top-ten pick':r<24?'1st round':r<48?'2nd round':r<96?`round ${3+Math.floor((r-48)/24)}`:r<168?'late rounds':'undrafted'}
C.projRound=()=>projRound(UP());
C.scout=function(){const p=UP(),d=POS[p.pos],ks=d.a.slice().sort((a,b)=>p.a[b]-p.a[a]);
  const pros=W.P.filter(q=>q.lvl==='pro'&&q.pos===p.pos&&!q.user&&!q.stub);let comp=null,best=1e9;for(const q of pros){let dd=0;for(const k of d.a)dd+=Math.abs((q.a[k]||50)-(p.a[k]||50));if(q.ovr>=p.ovr&&dd<best){best=dd;comp=q}}
  const g=p.ovr+(p.pot-p.ovr)*0.5;const ceil=g>=88?'Future star':g>=82?'Starter':g>=74?'Solid contributor':'Depth player';
  return{str:ks.slice(0,3).map(k=>AN[k]||k),weak:ks.slice(-2).map(k=>AN[k]||k),ceil,comp:comp?`${nm(comp)} (${W.T[comp.tm]?.name||'free agent'})`:null,proj:p.lvl==='hs'?(p.stars?`${p.stars}-star prospect`:'Unranked'):p.lvl==='col'?(W.board.length?projRound(p):p.ovr>=80?'Early-round talent':p.ovr>=72?'Mid-round talent':'Late-round talent'):`OVR ${p.ovr}`}};
C.mock=function(){if(!W.board.length)return[];const order=proStand().reverse().map(t=>t.i);const champ=W.hist.pro.find(h=>h.y===W.year);if(champ){const k=order.indexOf(champ.ch);order.splice(k,1);order.push(champ.ch)}
  const pool=[...W.board],out=[];for(let k=0;k<Math.min(32,order.length*2);k++){const t=W.T[order[k%order.length]];let bi=0,bv=-1e9;for(let j=0;j<Math.min(pool.length,8);j++){const q=W.P[pool[j]],need=Math.max(0,ROSTER[q.pos]-t.ros.filter(i=>W.P[i].pos===q.pos&&W.P[i].ovr>=60).length);const v=-j+need*0.8;if(v>bv){bv=v;bi=j}}
    out.push({n:k+1,t:t.i,p:pool.splice(bi,1)[0]})}return out};
function draft(){const u0=W.user,userIn=u0.stage==='col'&&(u0.declared||UP().yr===4);const order=proStand().reverse().map(t=>t.i);// worst record picks first
  const champ=W.hist.pro.find(h=>h.y===W.year);if(champ){const k=order.indexOf(champ.ch);order.splice(k,1);order.push(champ.ch)}
  const pool=[...W.board],picks=[];
  for(let r=0;r<7;r++)for(let k=0;k<order.length;k++){const t=W.T[order[k]],need=pos=>Math.max(0,ROSTER[pos]-t.ros.filter(i=>W.P[i].pos===pos&&W.P[i].ovr>=60).length);
    let bi=-1,bv=-1e9;for(let j=0;j<Math.min(pool.length,30);j++){const p=W.P[pool[j]],v=draftValue(p)+need(p.pos)*3-j*0.4+gs()*2;if(v>bv){bv=v;bi=j}}if(bi<0)break;
    const p=W.P[pool.splice(bi,1)[0]],no=r*order.length+k+1;picks.push({n:no,r:r+1,t:t.i,p:p.i});
    // make room: the weakest at the position is cut
    const same=t.ros.filter(i=>W.P[i].pos===p.pos&&!picks.some(x=>x.p===i)&&!(W.P[i].user&&W.P[i].ovr>=68)).sort((a,b)=>W.P[a].ovr-W.P[b].ovr);if(same.length>=ROSTER[p.pos]+1){const cut=W.P[same[0]];t.ros=t.ros.filter(i=>i!==cut.i);cut.tm=-1;cut.lvl='fa';if(cut.user){if(cut.ct)cut.ct.yrs=0;moment('cut','RELEASED',`The ${t.name} released you to make room for a draft pick. You're a free agent.`);news(`${t.name} release ${cut.pos} ${nm(cut)}`,'pro','fa',true)}}
    const old=W.T[p.tm];if(old)old.ros=old.ros.filter(i=>i!==p.i);p.tm=-1;joinTeam(p,t);p.lvl='pro';p.yr=1;p.dpick=no;contract(p,no);
    if(no<=3||p.user)news(`Pick ${no}: ${t.name} select ${p.pos} ${nm(p)} (${W.T[(p.hist[p.hist.length-2]||[])[2]]?.name||'college'})`,'pro','draft',p.user)}
  W.hist.draft.push({y:W.year,picks});W.lastDraft=picks;
  // undrafted seniors: free agents
  for(const i of pool){const p=W.P[i];if(p.yr===4||p.user){const old=W.T[p.tm];if(old)old.ros=old.ros.filter(x=>x!==p.i);p.tm=-1;p.lvl='fa';p.yr=0}}
  const u=W.user;if(userIn){const p=UP(),pk=picks.find(x=>x.p===p.i);u.stage='pro';u.drafted=true;u.dshow=W.year;
    if(pk){u.pick=pk;u.pro=pk.t;moment('draft',`ROUND ${pk.r}, PICK ${pk.n}`,`With pick No. ${pk.n}, the ${W.T[pk.t].name} select ${nm(p)}. Rookie deal: ${p.ct.yrs} years, $${p.ct.sal}M a year.`)}
    else{// undrafted: a training camp invite
      const t=proStand().reverse()[0];joinTeam(p,t);p.lvl='pro';p.yr=1;contract(p,250);u.pro=t.i;moment('draft','UNDRAFTED',`Your name wasn't called, but the ${t.name} signed you as an undrafted free agent.`);news(`${nm(p)} goes undrafted, signs with ${t.name}`,'pro','draft',true)}}}

/* ---------- free agency, trades, retirements ---------- */
function freeAgency(){const pros=W.T.filter(t=>t.lvl==='pro');
  for(const p of W.P.filter(q=>q.lvl==='pro'&&q.ct)){p.ct.yrs--;if(p.ct.yrs<=0&&!p.user){const t=W.T[p.tm];const keep=t&&payroll(t)<CAP*0.95&&p.ovr>=70&&p.age<31&&rnd()<0.6;if(keep)contract(p,null);else{if(t)t.ros=t.ros.filter(i=>i!==p.i);p.tm=-1;p.lvl='fa'}}}
  // retirements
  for(const p of W.P.filter(q=>(q.lvl==='pro'||q.lvl==='fa')&&!q.user)){if(p.age>=37||(p.age>=31&&p.ovr<64&&rnd()<0.4)||(p.lvl==='fa'&&p.age>=33)){const t=W.T[p.tm];if(t)t.ros=t.ros.filter(i=>i!==p.i);p.lvl='ret';p.tm=-1;if(p.ovr>=80)news(`${nm(p)} retires after ${p.hist.filter(h=>h[1]==='pro').length} pro seasons`,'pro','retire')}}
  // signings: teams fill needs under the cap
  const fa=W.P.filter(q=>q.lvl==='fa'&&!q.user).sort((a,b)=>b.ovr-a.ovr);
  for(const p of fa){const t=pros.filter(t=>t.ros.filter(i=>W.P[i].pos===p.pos).length<ROSTER[p.pos]).sort((a,b)=>payroll(a)-payroll(b))[0];if(!t)continue;contract(p,null);if(payroll(t)+p.ct.sal>CAP){p.ct.sal=Math.max(0.8,Math.round((CAP-payroll(t))*10)/10)}
    joinTeam(p,t);p.lvl='pro';if(p.ovr>=78)news(`Free agency: ${t.name} sign ${p.pos} ${nm(p)} (${p.ct.yrs} yrs, $${p.ct.sal}M/yr)`,'pro','fa')}
  // a few trades between teams with matching needs
  for(let k=0;k<ri(2,5);k++){const a=pick(pros),b=pick(pros);if(a===b)continue;const pa=pick(a.ros.map(i=>W.P[i]).filter(p=>!p.user&&p.ovr>=68&&POSVAL[p.pos]>0.7)),pb=pa&&pick(b.ros.map(i=>W.P[i]).filter(p=>!p.user&&p.pos!==pa.pos&&POSVAL[p.pos]>0.7&&Math.abs(p.ovr*POSVAL[p.pos]-pa.ovr*POSVAL[pa.pos])<=4));
    if(pa&&pb){joinTeam(pa,b);joinTeam(pb,a);news(`Trade: ${a.name} send ${pa.pos} ${nm(pa)} to ${b.name} for ${pb.pos} ${nm(pb)}`,'pro','trade')}}
  // nobody signed you: your playing days are over
  for(const p of W.P)if(p.lvl==='fa'&&!p.user&&!p.stub){p.faY=(p.faY||0)+1;if(p.faY>=2||p.ovr<58)p.lvl='gone'}
  for(const t of pros)while(t.ros.length<44){let p=null;for(const pos of PLIST)if(t.ros.filter(i=>W.P[i].pos===pos).length<ROSTER[pos]){p=newPlayer(pos,'pro',0.2,ri(22,25));break}if(!p)break;p.tm=-1;joinTeam(p,t);contract(p,null)}
  // the user can be traded: on request, or when the team moves on
  {const u=W.user,p=UP();if(u.stage==='pro'&&p.ct&&p.ct.yrs>0&&(u.tradeReq||(rnd()<0.06&&p.age>=24))){const old=W.T[p.tm],to=pros.filter(t=>t!==old&&t.ros.filter(i=>W.P[i].pos===p.pos&&W.P[i].ovr>p.ovr).length<STARTERS[p.pos]).sort((a,b)=>b.pres-a.pres)[0];
    if(to){const back=to.ros.map(i=>W.P[i]).filter(q=>!q.user&&q.pos!==p.pos&&Math.abs(q.ovr-p.ovr)<=6).sort((a,b)=>b.ovr-a.ovr)[0];joinTeam(p,to);if(back&&old)joinTeam(back,old);u.pro=to.i;
      moment('trade','TRADED',`${old?old.name:'Your team'} traded you to the ${to.name}${back?` for ${back.pos} ${nm(back)}`:''}.`);news(`Trade: ${old?.name} send ${p.pos} ${nm(p)} to ${to.name}${back?` for ${back.pos} ${nm(back)}`:''}`,'pro','trade',true)}u.tradeReq=false}}
  // the user's own contract
  const u=W.user,p=UP();if(u.stage==='pro'&&(p.tm<0||(p.ct&&p.ct.yrs<=0))){u.faOffers=pros.filter(t=>t.ros.filter(i=>W.P[i].pos===p.pos&&W.P[i].ovr>p.ovr).length<STARTERS[p.pos]+1||rnd()<0.2).sort((a,b)=>b.pres-a.pres).slice(0,4).map(t=>{const c={};contract(Object.assign({},p,{ct:null}),null);return{t:t.i,sal:Math.round(Math.max(0.8,Math.pow(Math.max(0,p.ovr-55)/40,2.3)*42*POSVAL[p.pos]*(0.85+rnd()*0.3))*10)/10,yrs:ri(2,5)}});
    if(!u.faOffers.length){const t=pros.slice().sort((a,b)=>a.pres-b.pres)[0];u.faOffers=[{t:t.i,sal:0.9,yrs:1}]}
    moment('fa','FREE AGENT',p.tm<0?`${u.faOffers.length} team${u.faOffers.length>1?'s':''} made offers.`:`Your contract is up. ${u.faOffers.length} team${u.faOffers.length>1?'s':''} made offers.`)}}
C.negotiate=function(k,kind){const u=W.user,p=UP(),o=(u.faOffers||[])[k];if(!o)return'';if(o.max==null)o.max=Math.round(o.sal*(1.04+rnd()*0.26)*10)/10;
  if(o.firm&&u.faOffers.length===1)return`This is ${W.T[o.t].name}'s final offer: $${o.sal}M a year for ${o.yrs} years.`;
  if(o.firm){u.faOffers.splice(k,1);news(`${W.T[o.t].name} pull their offer to ${nm(p)}`,'pro','fa',true);save();return`${W.T[o.t].name} pulled their offer.`}
  if(kind==='years'){if(p.age<=29&&o.yrs<5&&rnd()<0.6){o.yrs++;save();return`${W.T[o.t].name} agree to ${o.yrs} years.`}o.firm=true;save();return`${W.T[o.t].name} won't add years. Ask again and they may walk away.`}
  const ask=Math.round(o.sal*1.1*10)/10;if(ask<=o.max){o.sal=ask;save();return`${W.T[o.t].name} raise their offer to $${ask}M a year.`}
  if(rnd()<0.5){o.sal=o.max;o.firm=true;save();return`Final offer from ${W.T[o.t].name}: $${o.max}M a year.`}o.firm=true;save();return`${W.T[o.t].name} won't go higher. Ask again and they may walk away.`};
C.requestTrade=function(){const u=W.user;if(u.stage!=='pro')return;u.tradeReq=!u.tradeReq;if(u.tradeReq)news(`${nm(UP())} requests a trade`,'pro','trade',true);save()};
C.signFA=function(k){const u=W.user,p=UP(),o=(u.faOffers||[])[k];if(!o)return;p.ct={sal:o.sal,yrs:o.yrs,bonus:Math.round(o.sal*0.4*10)/10};if(p.tm!==o.t)joinTeam(p,W.T[o.t]);u.pro=o.t;u.faOffers=null;
  news(`${nm(p)} signs with ${W.T[o.t].name}: ${o.yrs} years, $${o.sal}M a year`,'pro','fa',true);moment('contract','CONTRACT SIGNED',`${o.yrs} years, $${o.sal}M a year with the ${W.T[o.t].name}.`);save()};

/* ---------- offseason: everyone ages and develops, classes move up, coaches come and go ---------- */
function offseason(){
  // coaching carousel
  for(const t of W.T){const co=W.Co[t.co];if(!co)continue;co.age++;
    const fire=(co.heat||0)>(t.lvl==='hs'?4.5:t.lvl==='col'?3.8:3.2)&&co.yrs>=2&&rnd()<0.6,retire=co.age>=68;
    if(fire||retire){co.tm=-1;co.hist.push([W.year,t.i,fire?'fired':'retired']);if(retire)co.lvl='ret';
      const pool=W.Co.filter(c=>c.tm<0&&c.lvl!=='ret'&&c!==co).sort((a,b)=>b.ab-a.ab);// lower-level winners move up
      const up=W.Co.filter(c=>c!==co&&c.tm>=0&&W.T[c.tm].lvl===(t.lvl==='pro'?'col':t.lvl==='col'?'hs':'none')&&c.w>c.l*1.8&&c.yrs>=3).sort((a,b)=>b.ab-a.ab)[0];
      let nc=up&&rnd()<0.5?up:pool[0];if(!nc)nc=newCoach(t.lvl,rnd()*0.7);
      if(nc.tm>=0){const ot=W.T[nc.tm];ot.co=-1;const rep=newCoach(ot.lvl,rnd()*0.6);rep.tm=ot.i;ot.co=rep.i}
      nc.tm=t.i;nc.lvl=t.lvl;nc.yrs=0;nc.heat=0;t.co=nc.i;news(`${t.name} ${fire?'fire':'say goodbye to'} coach ${co.n}; ${nc.n} takes over`,t.lvl,'coach',t.i===userTeamId())}}
  // development and aging
  for(const p of W.P){if(p.lvl==='gone'||p.lvl==='ret')continue;p.age++;const t=W.T[p.tm],co=t?W.Co[t.co]:null;
    const played=(p.seasons||[]).length&&p.seasons[p.seasons.length-1].y===W.year?(p.seasons[p.seasons.length-1].s.gp||0):0;
    grow(p,true,played>=8?0.5:played>=3?0.2:0,p.user&&W.user.focus?focusAttrs(p,W.user.focus):null,co?co.ab:50);
    if(p.lvl==='hs'||p.lvl==='col'){if(p.user&&W.user.rsYear){W.user.rsYear=false}else p.yr++}else if(p.lvl==='pro')p.yr++;p.trust=cl(p.trust*0.7+15,0,100);p.form=0}
  // graduated college players who were not drafted leave the game
  for(const p of W.P.filter(q=>q.lvl==='col'&&q.yr>4&&!q.user)){const t=W.T[p.tm];if(t)t.ros=t.ros.filter(i=>i!==p.i);p.lvl='gone';p.tm=-1}
  // rosters can't grow forever: the coach keeps the best few extra at each position
  for(const t of W.T){if(t.lvl==='pro')continue;for(const pos of PLIST){const at=t.ros.filter(i=>W.P[i].pos===pos&&!W.P[i].user).sort((a,b)=>W.P[b].ovr-W.P[a].ovr);for(const i of at.slice(ROSTER[pos]+(t.lvl==='col'?2:1))){const q=W.P[i];t.ros=t.ros.filter(x=>x!==i);q.tm=-1;q.lvl='gone'}}}
  // new freshmen fill every high school; walk-ons fill colleges
  for(const t of W.T){if(t.lvl==='pro')continue;for(const pos of PLIST){let have=t.ros.filter(i=>W.P[i].pos===pos).length;while(have<ROSTER[pos]){const yr=t.lvl==='hs'?1:1,age=t.lvl==='hs'?14:18;
      const p=newPlayer(pos,t.lvl,cl((t.pres-30)/70+gs()*0.15,0,1),age,t.st);p.yr=yr;p.tm=t.i;t.ros.push(p.i);have++}}}
  // the old stop being tracked, to keep the save small
  compact()}
function compact(){for(let k=0;k<W.P.length;k++){const p=W.P[k];if(!p||p.user)continue;
    if(p.lvl==='gone'||p.lvl==='ret'){if(!p.stub){const keep=(p.aw||[]).length||p.dpick||p.ovr>=80;W.P[k]=keep?{i:p.i,f:p.f,l:p.l,pos:p.pos,lvl:p.lvl,ovr:p.ovr,stub:1,aw:(p.aw||[]).length?p.aw:undefined,hist:p.hist&&p.hist.slice(-3),dpick:p.dpick}:{i:p.i,lvl:p.lvl,stub:1,f:'',l:'',pos:p.pos}}}
    else if(p.seasons&&p.seasons.length>(p.lvl==='hs'?1:4))p.seasons=p.seasons.slice(-(p.lvl==='hs'?1:4))}}
function newYear(){W.year++;W.wk=0;for(const t of W.T){t.w=t.l=t.pf=t.pa=t.cw=t.cl=0}W.po={hs:{},col:{},pro:{}};for(const p of W.P)p.cs=null;makeSchedules();for(const t of W.T)depth(t);
  const u=W.user,p=UP();if(u.stage==='hs')news(`${nm(p)} begins ${['','freshman','sophomore','junior','senior'][p.yr]||''} season at ${C.userTeam()?.name}`,'hs','user',true);
  if(u.stage==='pro'&&p.age>=30&&!u.retireAsk){u.retireAsk=true}}
C.retire=function(){const u=W.user,p=UP();u.retired=true;u.stage='retired';const t=W.T[p.tm];if(t)t.ros=t.ros.filter(i=>i!==p.i);p.lvl='ret';p.tm=-1;moment('retire','A CAREER TO REMEMBER',`${nm(p)} retires at ${p.age}.`);news(`${nm(p)} announces retirement`,'pro','retire',true);save()};

/* ---------- user decisions in recruiting ---------- */
C.commit=function(tid){const p=UP();if(!(p.off||[]).includes(tid)||p.cm===tid)return;if(p.cm!=null&&p.cm!==tid){const o=W.T[p.cm];o.commits=(o.commits||[]).filter(i=>i!==p.i);news(`${nm(p)} decommits from ${o.name}`,'hs','commit',true)}
  p.cm=tid;const t=W.T[tid];(t.commits=t.commits||[]).push(p.i);moment('commit',`COMMITTED TO ${t.name.toUpperCase()}`,`You gave your verbal commitment to ${t.name}. You can still change your mind before Signing Day.`);news(`${p.stars}-star ${p.pos} ${nm(p)} commits to ${t.name}`,'hs','commit',true);save()};
C.visit=function(tid){const u=W.user,p=UP();if((u.visits||[]).length>=5||u.visits.includes(tid)||!(p.off||[]).includes(tid))return;u.visits.push(tid);const t=W.T[tid];
  news(`${nm(p)} takes an official visit to ${t.name}`,'hs','visit',true);save();return`${t.name}: ${t.fac>=80?'Elite':t.fac>=60?'Strong':'Modest'} facilities · Coach ${W.Co[t.co]?.n} runs a ${W.Co[t.co]?.off} offense · ${t.ros.filter(i=>W.P[i].pos===p.pos&&W.P[i].yr<4).length} returning ${p.pos}s`};
C.redshirt=function(on){if(W.user.stage!=='col'||W.wk!==0)return;W.user.rsYear=!!on;save()};
C.declare=function(){if(W.user.stage!=='col'||UP().yr<3)return;W.user.declared=true;news(`${nm(UP())} declares for the GFL Draft`,'pro','draft',true);moment('declare','DECLARED FOR THE DRAFT','Your college career is over. The combine is next.');save()};
C.signWalkOn=function(){const p=UP();if(W.user.stage!=='hs'||p.yr!==4||p.cm!=null)return;const t=W.T.filter(t=>t.lvl==='col').sort((a,b)=>a.pres-b.pres)[ri(0,5)];(p.off=p.off||[]).push(t.i);C.commit(t.i)};

/* ---------- saving: IndexedDB, three slots ---------- */
const DBN='gridlock-career';let db=null;
function idb(){return db?Promise.resolve(db):new Promise((res,rej)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{db=r.result;res(db)};r.onerror=()=>rej(r.error)})}
C.slot=0;
function save(){if(!W||typeof indexedDB==='undefined')return;W.rs=RS;const slot=C.slot,data=JSON.stringify(W);idb().then(d=>{const tx=d.transaction('s','readwrite');tx.objectStore('s').put(data,'c'+slot);
  const p=W.P[W.user.pid],meta={name:nm(p),pos:p.pos,stage:W.user.stage,year:W.year,team:W.T[p.tm]?.name||'',ovr:p.ovr,stars:p.stars,at:Date.now()};tx.objectStore('s').put(meta,'m'+slot)}).catch(e=>console.warn('career save',e))}
C.save=save;
C.load=function(slot){C.slot=slot;return idb().then(d=>new Promise(res=>{const r=d.transaction('s').objectStore('s').get('c'+slot);r.onsuccess=()=>{if(r.result){W=JSON.parse(r.result);RS=W.rs||W.seed;if(W.states)STATES=W.states;res(true)}else res(false)}}))};
C.slots=function(){return idb().then(d=>Promise.all([0,1,2].map(k=>new Promise(res=>{const r=d.transaction('s').objectStore('s').get('m'+k);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)}))))};
C.del=function(slot){return idb().then(d=>{const tx=d.transaction('s','readwrite');tx.objectStore('s').delete('c'+slot);tx.objectStore('s').delete('m'+slot)})};
C.loaded=()=>!!W;C.close=()=>{W=null};

/* expose for screens and tests */
Object.assign(C,{PH,POS,PLIST,USST,COUNTRIES,FOOT,stN,HT,WT,STYLES,CONFS,STARTERS,AN,nm,sn,hgt,ord,ovrOf,starters,phaseKey,statScore,classYear,recScore,payroll,CAP,draftValue,esc,
  seedTest(seed,home){genWorld(seed,home)},_rs:()=>RS,UP,U});
})();
