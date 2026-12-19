/* Gridlock career mode: the screens. One set of pages, drawn as a full-screen overlay on desktop and as menu pages in VR.
   A row: {h} heading · {info,val} text line · {label,val,fn} button · {btns:[{label,fn,off,on}]} button group · {input:{v,set,ph,max}} text box · {big} hero card. */
(function(){'use strict';
const C=window.GCAR;if(!C)return;
const CITIES={AL:'Birmingham,Montgomery,Mobile,Huntsville,Tuscaloosa',AK:'Anchorage,Fairbanks,Juneau',AZ:'Phoenix,Tucson,Mesa,Chandler,Scottsdale',AR:'Little Rock,Fayetteville,Fort Smith',CA:'Los Angeles,San Diego,San Jose,Sacramento,Fresno,Oakland,Long Beach',CO:'Denver,Colorado Springs,Aurora,Boulder',CT:'Hartford,New Haven,Bridgeport,Stamford',DE:'Wilmington,Dover,Newark',FL:'Miami,Jacksonville,Tampa,Orlando,Tallahassee,Fort Lauderdale',GA:'Atlanta,Savannah,Augusta,Macon,Columbus',HI:'Honolulu,Hilo,Kailua',ID:'Boise,Meridian,Idaho Falls',IL:'Chicago,Springfield,Peoria,Naperville,Rockford',IN:'Indianapolis,Fort Wayne,South Bend,Evansville',IA:'Des Moines,Cedar Rapids,Iowa City,Davenport',KS:'Wichita,Topeka,Kansas City,Lawrence',KY:'Louisville,Lexington,Bowling Green',LA:'New Orleans,Baton Rouge,Shreveport,Lafayette',ME:'Portland,Bangor,Lewiston',MD:'Baltimore,Annapolis,Silver Spring,Frederick',MA:'Boston,Worcester,Springfield,Cambridge',MI:'Detroit,Grand Rapids,Lansing,Ann Arbor,Flint',MN:'Minneapolis,St. Paul,Duluth,Rochester',MS:'Jackson,Gulfport,Hattiesburg,Biloxi',MO:'Kansas City,St. Louis,Springfield,Columbia',MT:'Billings,Missoula,Bozeman',NE:'Omaha,Lincoln,Grand Island',NV:'Las Vegas,Reno,Henderson',NH:'Manchester,Nashua,Concord',NJ:'Newark,Jersey City,Paterson,Trenton,Camden',NM:'Albuquerque,Santa Fe,Las Cruces',NY:'New York City,Brooklyn,The Bronx,Buffalo,Rochester,Syracuse,Albany,Yonkers',NC:'Charlotte,Raleigh,Durham,Greensboro,Fayetteville',ND:'Fargo,Bismarck,Grand Forks',OH:'Columbus,Cleveland,Cincinnati,Toledo,Akron,Dayton,Canton',OK:'Oklahoma City,Tulsa,Norman',OR:'Portland,Eugene,Salem',PA:'Philadelphia,Pittsburgh,Allentown,Erie,Harrisburg',RI:'Providence,Warwick,Cranston',SC:'Columbia,Charleston,Greenville',SD:'Sioux Falls,Rapid City',TN:'Nashville,Memphis,Knoxville,Chattanooga',TX:'Houston,Dallas,San Antonio,Austin,Fort Worth,El Paso,DeSoto,Odessa,Allen',UT:'Salt Lake City,Provo,Ogden',VT:'Burlington,Montpelier',VA:'Virginia Beach,Richmond,Norfolk,Arlington',WA:'Seattle,Tacoma,Spokane,Bellevue',WV:'Charleston,Huntington,Morgantown',WI:'Milwaukee,Madison,Green Bay',WY:'Cheyenne,Casper,Laramie',DC:'Washington'};
const LK=()=>(window.GBR&&window.GBR.looks)||{SKIN:['#f1c9a5','#e0ac85','#c68b5f','#a4683f','#7c4a2b','#5b3520','#432616'],HAIRC:['#1b130e','#3b2a1e','#5a3e2b','#a5773f','#d0b070','#8a3b1e','#9a9a9a'],HSTN:{short:'Textured crop',buzz:'Buzz cut',fade:'Skin fade'}};
const SKN=['Light','Fair','Tan','Brown','Dark','Deep','Rich'],HCN=['Black','Dark brown','Brown','Light brown','Blond','Red','Gray'];
const BIG={inj:1,trade:1,start:1,commit:1,starter:1,star:1,offer:0,title:1,award:1,draft:1,combine:1,contract:1,transfer:1,declare:1,fa:1,retire:1};
const U={page:'slots',stack:[],tab:'news',msg:'',slot:0,mk:null,slotMeta:[null,null,null],sub:null,last:null};
window.CUI=U;
const W=()=>C.W(),P=()=>C.UP(),Us=()=>C.U(),T=i=>W().T[i],esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stars=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):'unrated';
const rec=t=>`${t.w}-${t.l}`;
const tierOf=t=>t.lvl==='hs'?(t.pres>=82?'Powerhouse':t.pres>=60?'Contender':t.pres>=45?'Regional':'Small school'):t.lvl==='col'?(t.pres>=82?'Blue blood':t.pres>=68?'Power program':t.pres>=52?'Mid-major':'Small program'):'GFL';
const lvlN={hs:'High school',col:'College',pro:'GFL',retired:'Retired'};
const yrN=['','Freshman','Sophomore','Junior','Senior'];
const cyc=(a,v,d)=>a[(a.indexOf(v)+d+a.length*9)%a.length];
const B=()=>window.GBR||{};

/* ---------- navigation ---------- */
function go(p,sub){U.stack.push([U.page,U.sub]);U.page=p;U.sub=sub??null;U.scroll=0;draw()}
function back(){const x=U.stack.pop();if(!x){close();return}[U.page,U.sub]=x;draw()}
function home(){U.stack=[];U.page=C.loaded()?'hub':'slots';U.sub=null;draw()}
function draw(){if(B().vr&&B().vr())B().redraw&&B().redraw();else render()}
function close(){U.on=false;const el=document.getElementById('car');if(el)el.classList.add('hide');B().closed&&B().closed()}
U.open=function(){U.on=true;C.slots().then(m=>{U.slotMeta=m;draw()}).catch(()=>{});U.stack=[];U.page=C.loaded()?'hub':'slots';draw()};
U.back=back;U.go=go;
U.title=()=>({slots:'CAREER',create:'CREATE YOUR PLAYER',offers:'CHOOSE YOUR HIGH SCHOOL',hub:'CAREER',moment:'',team:'TEAM',sched:'SCHEDULE',stats:'YOUR STATS',rec:'RECRUITING',rank:'RANKINGS',news:'NEWS',hist:'CAREER HISTORY',attr:'ATTRIBUTES',train:'PRACTICE',scout:'SCOUTING REPORT',mock:'MOCK DRAFT',dshow:'GFL DRAFT',dpick:'GFL DRAFT',school:'SCHOOL',portal:'TRANSFER PORTAL',draft:'GFL DRAFT',fa:'FREE AGENCY',world:'AROUND THE LEAGUE',result:'RESULT'}[U.page]??'CAREER');

/* the next big career moment the player hasn't seen yet */
function pendingMoment(){const w=W();if(!w)return null;const u=w.user;u.seenM=u.seenM||0;while(u.seenM<w.moments.length){const m=w.moments[u.seenM];if(m.k==='draft'&&u.dshow===w.year){u.seenM++;continue}if(BIG[m.k]!==0)return m;u.seenM++}return null}
function seeMoment(){W().user.seenM++;C.save();draw()}

/* ---------- player creation ---------- */
function newMk(){const pos='QB';return{f:'',l:'',num:7,pos,style:C.STYLES[pos][0],ht:Math.round((C.HT[pos][0]+C.HT[pos][1])/2),wt:Math.round((C.WT[pos][0]+C.WT[pos][1])/2)-15,skin:2,hs:'short',hc:0,beard:false,country:'United States',st:'TX',town:''}}
function createRows(){const m=U.mk||(U.mk=newMk()),pd=C.POS[m.pos],us=m.country==='United States',ci=(CITIES[m.st]||'').split(',').filter(Boolean);
  const setPos=d=>{m.pos=cyc(C.PLIST.filter(k=>C.POS[k].g&&k!=='DE'),m.pos,d);m.style=C.STYLES[m.pos][0];m.ht=Math.round((C.HT[m.pos][0]+C.HT[m.pos][1])/2);m.wt=Math.round((C.WT[m.pos][0]+C.WT[m.pos][1])/2)-15};
  const rows=[{h:'Who you are'},
    {label:'First name',input:{v:m.f,ph:'First name',max:14,set:v=>{m.f=v}}},
    {label:'Last name',input:{v:m.l,ph:'Last name',max:14,set:v=>{m.l=v}}},
    {label:'Jersey number',btns:[{label:'−',fn:()=>{m.num=(m.num+99)%100}},{label:'#'+m.num,mid:true},{label:'+',fn:()=>{m.num=(m.num+1)%100}}]},
    {label:'Skin tone',btns:[{label:'‹',fn:()=>{m.skin=(m.skin+LK().SKIN.length-1)%LK().SKIN.length}},{label:SKN[m.skin]||'Skin',mid:true,sw:LK().SKIN[m.skin]},{label:'›',fn:()=>{m.skin=(m.skin+1)%LK().SKIN.length}}]},
    {label:'Hair',btns:[{label:'‹',fn:()=>{m.hs=cyc(Object.keys(LK().HSTN),m.hs,-1)}},{label:LK().HSTN[m.hs]||m.hs,mid:true},{label:'›',fn:()=>{m.hs=cyc(Object.keys(LK().HSTN),m.hs,1)}}]},
    {label:'Hair color',btns:[{label:'‹',fn:()=>{m.hc=(m.hc+LK().HAIRC.length-1)%LK().HAIRC.length}},{label:HCN[m.hc]||'Color',mid:true,sw:LK().HAIRC[m.hc]},{label:'›',fn:()=>{m.hc=(m.hc+1)%LK().HAIRC.length}}]},
    {label:'Beard',btns:[{label:'No',on:!m.beard,fn:()=>{m.beard=false}},{label:'Yes',on:m.beard,fn:()=>{m.beard=true}}]},
    {h:'Where you are from'},
    {label:'Country',btns:[{label:'‹',fn:()=>{m.country=cyc(C.COUNTRIES,m.country,-1)}},{label:m.country,mid:true},{label:'›',fn:()=>{m.country=cyc(C.COUNTRIES,m.country,1)}}]},
    ...(us?[{label:'Home state',btns:[{label:'‹',fn:()=>{m.st=cyc(C.USST.map(s=>s.a),m.st,-1);m.town=''}},{label:C.stN(m.st),mid:true},{label:'›',fn:()=>{m.st=cyc(C.USST.map(s=>s.a),m.st,1);m.town=''}}]}]:[]),
    {label:'Hometown',input:{v:m.town,ph:us?'Your city or town':'Your city',max:14,set:v=>{m.town=v}}},
    ...(us&&ci.length?[{label:'Pick a city',btns:[{label:'‹',fn:()=>{m.town=cyc(ci,m.town,-1)}},{label:ci.includes(m.town)?m.town:'Cities in '+m.st,mid:true},{label:'›',fn:()=>{m.town=cyc(ci,m.town,1)}}]}]:[]),
    {h:'Your game'},
    {label:'Position',btns:[{label:'‹',fn:()=>setPos(-1)},{label:`${m.pos} · ${pd.n}`,mid:true},{label:'›',fn:()=>setPos(1)}]},
    {label:'Playing style',btns:[{label:'‹',fn:()=>{m.style=cyc(C.STYLES[m.pos],m.style,-1)}},{label:m.style,mid:true},{label:'›',fn:()=>{m.style=cyc(C.STYLES[m.pos],m.style,1)}}]},
    {label:'Height',btns:[{label:'−',fn:()=>{m.ht=Math.max(C.HT[m.pos][0]-3,m.ht-1)}},{label:C.hgt(m.ht),mid:true},{label:'+',fn:()=>{m.ht=Math.min(C.HT[m.pos][1]+2,m.ht+1)}}]},
    {label:'Weight',btns:[{label:'−',fn:()=>{m.wt=Math.max(C.WT[m.pos][0]-45,m.wt-5)}},{label:m.wt+' lb',mid:true},{label:'+',fn:()=>{m.wt=Math.min(C.WT[m.pos][1]+20,m.wt+5)}}]},
    {label:'Start your career  ›',hero:true,fn:()=>{if(!m.f.trim()||!m.l.trim()){U.msg='Enter your first and last name';draw();return}
      C.create({f:m.f.trim(),l:m.l.trim(),num:m.num,pos:m.pos,style:m.style,ht:m.ht,wt:m.wt,look:{skin:LK().SKIN[m.skin],hstyle:m.hs,hair:LK().HAIRC[m.hc],beard:!!m.beard},country:m.country,st:m.st,town:m.town.trim()});U.mk=null;U.stack=[];U.page='hub';draw()}}];
  return rows.filter(Boolean)}

/* ---------- the three high school offers ---------- */
function offersRows(){const u=Us(),p=P();const rows=[];
  for(const i of u.offersHS){const t=T(i),co=W().Co[t.co],at=(t.dc[p.pos]||[]).map(j=>W().P[j]),better=at.filter(q=>q.ovr>p.ovr).length,stN=C.STARTERS[p.pos];
    rows.push({h:`${t.name} ${t.masc}`},{info:`${tierOf(t)} · prestige ${t.pres} · facilities ${t.fac}`},
      {info:`Coach ${co.n} · ${co.off} offense, ${co.def} defense · ${t.titles?`${t.titles} state titles`:'no state titles yet'}`},
      {info:`${better} ${p.pos}${better===1?'':'s'} ahead of you · ${better<stN?'a real shot to start right away':better<stN+2?'you will have to win the job':'expect to start on the bench'}`},
      {label:`Commit to ${t.name}  ›`,fn:()=>{C.chooseHS(i);U.stack=[];U.page='hub';draw()}})}
  return rows}

/* ---------- the hub ---------- */
function hubRows(){const w=W(),u=w.user,p=P();if(u.stage==='hs'&&u.hs<0)return offersRows();
  const t=C.userTeam(),ph=C.phaseKey(),g=C.userGame(),dc=t?(t.dc[p.pos]||[]).indexOf(p.i)+1:0,st=C.isStarter();
  const rows=[{big:{t:`${p.f} ${p.l}  #${p.num}`,s:`${C.POS[p.pos].n} · ${p.style} · OVR ${p.ovr}${u.stage==='hs'?` · ${stars(p.stars)}`:''}`,c:t?t.col:'#333',
      x:u.retired?'Retired':`${t?`${t.name} ${t.masc}`:'No team'} · ${u.stage==='pro'?`Year ${p.yr}`:yrN[p.yr]||''} · ${w.year} · ${C.phase()}`}}];
  if(u.retired){rows.push({info:`You retired at ${p.age}.`},{label:'Career history  ›',fn:()=>go('hist')},{label:'News  ›',fn:()=>go('news')},{label:'Back to the main menu',fn:close});return rows}
  if(U.msg)rows.push({info:U.msg,warn:true});
  // this week
  rows.push({h:'This week'});
  if(ph==='games'){if(g&&g.hs==null){const home=g.h===t.i,o=T(home?g.a:g.h),rv=t.rival===o.i;
      rows.push({info:`${g.rd?g.rd+': ':''}${home?'vs':'at'} ${o.name} ${o.masc} (${rec(o)})${rv?' · RIVALRY GAME':''}${o.rk&&o.rk<=25&&o.lvl==='col'?` · No. ${o.rk}`:''}`});
      const hurt=p.inj>0,bench=!st&&!hurt&&!u.rsYear;
      rows.push({info:hurt?`Injured · out ${p.inj} more week${p.inj>1?'s':''}`:st?`Starter · ${dc}${ord(dc)} on the depth chart`:u.rsYear?'Redshirt year':`Backup · ${dc}${ord(dc)} on the depth chart`,warn:hurt});
      if(!hurt)rows.push({btns:[{label:u.trained?'Practice done':'Practice',off:u.trained,fn:()=>go('train')},{label:u.met?'Meeting done':'Team meeting',off:u.met,fn:()=>{const r=C.meeting();if(r)U.msg=r;draw()}}]});
      if(C.playable()&&!hurt&&!u.rsYear)rows.push({label:bench?'Play the game off the bench  ›':'Play the game  ›',hero:true,fn:()=>{B().play&&B().play()}});
      rows.push({label:'Sim the game',fn:()=>{C.simUserGame();U.page='result';U.stack=[['hub',null]];draw()}})}
    else rows.push({info:'Bye week · no game for your team'},{label:'Next week  ›',hero:true,fn:()=>{C.advance();draw()}})}
  else{rows.push({info:({camp:'Preseason camp: the coaches set the depth chart.',awards:'Award season: the best players of the year are honored.',signing:'National Signing Day.',portal:'The transfer portal is open.',combine:'The GFL Combine.',draft:'The GFL Draft.',fa:'Free agency.',off:'Offseason training: everyone gets a year older.'})[ph]||''});
    if(ph==='camp'&&!u.trained&&!(p.inj>0))rows.push({label:'Practice  ›',fn:()=>go('train')});
    if((ph==='combine'||ph==='draft'||ph==='awards'||ph==='signing'||ph==='portal')&&w.board&&w.board.length)rows.push({label:'Mock draft  ›',fn:()=>go('mock')});
    if(ph==='camp'&&u.stage==='col'&&!u.rsDone)rows.push({label:u.rsYear?'Redshirt: ON (tap to cancel)':'Redshirt this season',val:'keeps a year of eligibility',fn:()=>{C.redshirt(!u.rsYear);draw()}});
    if(ph==='portal'&&u.stage==='col')rows.push({label:'Transfer portal  ›',fn:()=>go('portal')});
    if(ph==='fa'&&u.faOffers&&u.faOffers.length)rows.push({label:'Free agent offers  ›',hero:true,fn:()=>go('fa')});
    const blocked=u.stage==='hs'&&ph==='signing'&&p.yr===4&&p.cm==null,unsigned=ph==='fa'&&u.faOffers&&u.faOffers.length;
    if(unsigned)rows.push({info:'Sign with a team before you go on.',warn:true});
    else if(blocked)rows.push({info:'Signing Day: you have to pick a college before you can go on.',warn:true},{label:'Recruiting  ›',hero:true,fn:()=>go('rec')});
    else rows.push({label:`Continue to ${C.PH?C.PH[(w.wk+1)%25]:'next week'}  ›`,hero:true,fn:()=>{const y=w.year,stg=u.stage;C.advance();if(w.year!==y)U.msg='';draw()}})}
  if(u.lastGame&&ph==='games')rows.push({info:`Last game: ${u.lastGame.us>u.lastGame.them?'W':'L'} ${u.lastGame.us}-${u.lastGame.them} vs ${u.lastGame.opp}`});
  // recruiting / career decisions
  if(u.stage==='hs'&&p.yr>=2)rows.push({h:'Recruiting'},{info:`${stars(p.stars)}${p.nr?` · No. ${p.nr} nationally in the class of ${C.classYear(p)}`:''} · ${(p.off||[]).length} college offer${(p.off||[]).length===1?'':'s'}${p.cm!=null?` · committed to ${T(p.cm).name}`:''}`},{label:'Recruiting  ›',fn:()=>go('rec')});
  if(u.stage==='col'&&p.yr>=3&&!u.declared&&['awards','signing'].includes(ph))rows.push({h:'The GFL'},{info:`Draft projection: ${C.projRound()}`},{label:'Declare for the GFL Draft',fn:()=>{C.declare();draw()}});
  if(u.stage==='pro'&&p.ct)rows.push({h:'Contract'},{info:`$${p.ct.sal}M a year · ${p.ct.yrs} year${p.ct.yrs===1?'':'s'} left${u.pick?` · drafted round ${u.pick.r}, pick ${u.pick.n}`:''}`},{label:u.tradeReq?'Trade requested · tap to cancel':'Request a trade',fn:()=>{C.requestTrade();draw()}});
  if(u.stage==='pro'&&p.age>=30&&ph==='off')rows.push({label:'Retire',val:'ends your career',fn:()=>{if(U.conf!=='ret'){U.conf='ret';U.msg='Tap Retire again to end your career';draw();return}U.conf=null;U.msg='';C.retire();draw()}});
  rows.push({h:'Your player'},{btns:[{label:'Attributes',fn:()=>go('attr')},{label:'Stats',fn:()=>go('stats')},{label:'Scouting report',fn:()=>go('scout')},{label:'History',fn:()=>go('hist')}]},
    {h:'Your team and the world'},{btns:[{label:'Depth chart',fn:()=>go('team')},{label:'Schedule',fn:()=>go('sched')},{label:'Rankings',fn:()=>go('rank')}]},
    {btns:[{label:'News',fn:()=>go('news')},{label:'Around the league',fn:()=>go('world')},{label:'Saves',fn:()=>{U.stack=[['hub',null]];U.page='slots';C.slots().then(m=>{U.slotMeta=m;draw()});draw()}}]});
  return rows}
const ord=n=>{const s=['th','st','nd','rd'],v=n%100;return s[(v-20)%10]||s[v]||s[0]};

function trainRows(){const u=Us(),rows=[];U.int=U.int||'normal';
  if(u.trained&&U.last&&U.last.train){const r=U.last.train;rows.push({info:`Practice grade ${r.perf}/100 · OVR ${r.ovr[0]} → ${r.ovr[1]} · ${r.depth}${ord(r.depth)} on the depth chart`},...(r.hurt?[{info:`Hurt in practice · out ${r.hurt} week${r.hurt>1?'s':''}`,warn:true}]:[]),...r.gain.map(([k,v])=>({info:C.AN[k]||k,val:`${v>=0?'+':''}${v}`})),{label:'Back  ›',hero:true,fn:back});return rows}
  if(u.trained)return[{info:'Practice done this week'},{label:'Back  ›',hero:true,fn:back}];
  rows.push({label:'Intensity',btns:[{label:'Light',on:U.int==='light',fn:()=>{U.int='light'}},{label:'Normal',on:U.int==='normal',fn:()=>{U.int='normal'}},{label:'Hard',on:U.int==='hard',fn:()=>{U.int='hard'}}]},{h:'Focus'});
  for(const k of Object.keys(C.FOCUS))rows.push({label:C.FOCUS[k].n,fn:()=>{const r=C.train(k,U.int);if(r){U.last={train:r}}draw()}});return rows}
function scoutRows(){const r=C.scout(),p=P();return[{info:'Grade',val:r.proj},{info:'Ceiling',val:r.ceil},{info:'Strengths',val:r.str.join(', ')},{info:'Needs work',val:r.weak.join(', ')},...(r.comp?[{info:'Plays like',val:r.comp}]:[]),{info:'Coach trust',val:`${Math.round(p.trust)}/100`}]}
function mockRows(){const w=W(),m=C.mock(),rows=[];for(const k of m){const q=w.P[k.p];rows.push({info:`${k.n}. ${T(k.t).name}`,val:`${q.pos} ${q.f} ${q.l} · ${T(q.tm)?.name||''}`,me:q.user})}
  const u=P();if(!m.some(k=>k.p===u.i)&&u.lvl==='col')rows.push({info:'You',val:C.projRound()});return rows}
function dshowRows(){const w=W(),u=w.user,d=w.lastDraft||[],me=d.findIndex(k=>k.p===u.pid);U.di=U.di==null?0:U.di;const end=()=>{u.dshow=0;U.di=null;C.save();U.stack=[];U.page='hub';draw()};
  if(U.di>=d.length)return[{big:{t:'THE DRAFT IS OVER',s:me<0?'Your name was not called.':`Round ${d[me].r}, pick ${d[me].n}`,c:'#0b3d91',x:String(w.year)}},{label:'Continue  ›',hero:true,fn:end}];
  const cur=d[U.di],rows=[{big:{t:`ROUND ${cur.r}`,s:`Pick ${cur.n} · ${T(cur.t).name} on the clock`,c:'#0b3d91',x:'GFL DRAFT'}}];
  for(const k of d.slice(Math.max(0,U.di-7),U.di).reverse()){const q=w.P[k.p];rows.push({info:`${k.n}. ${T(k.t).name}`,val:`${q.pos} ${q.f} ${q.l}`,me:q.user})}
  const step=n=>{U.di=Math.min(d.length,U.di+n);if(me>=0&&U.di>me&&U.di-n<=me){U.di=me+1;U.page='dpick'}draw()};
  rows.push({btns:[{label:'Next pick',fn:()=>step(1)},{label:'Next 10',fn:()=>step(10)},{label:me>=0?'Skip to your pick':'Skip to the end',fn:()=>step(me>=0&&U.di<=me?me+1-U.di:d.length)}]});return rows}
function dpickRows(){const w=W(),u=w.user,d=w.lastDraft||[],k=d.find(x=>x.p===u.pid),p=P();if(!k){U.page='dshow';return dshowRows()}
  return[{big:{t:`ROUND ${k.r}, PICK ${k.n}`,s:`The ${T(k.t).name} select ${p.pos} ${p.f} ${p.l}`,c:T(k.t).col||'#c8102e',x:p.ct?`Rookie deal: ${p.ct.yrs} years, $${p.ct.sal}M a year`:'',moment:true}},{label:'Keep watching  ›',fn:()=>{U.page='dshow';draw()}},{label:'Continue  ›',hero:true,fn:()=>{U.di=d.length;U.page='dshow';draw()}}]}

function resultRows(){const u=Us(),g=u.lastGame;if(!g)return[{info:'No result'}];const win=g.us>g.them,p=P();
  const s=p.cs||{};return[{big:{t:`${win?'WIN':'LOSS'}  ${g.us}-${g.them}`,s:`vs ${g.opp}`,c:win?'#1f7a3a':'#7a1f1f',x:g.real?'You played this one':g.started?'Simulated':'Simulated · you did not start'}},
    {info:'Season so far',val:C.statLine(p.pos,s)},{info:'Team record',val:rec(C.userTeam())},{label:'Back to the hub  ›',hero:true,fn:()=>{U.stack=[];U.page='hub';draw()}}]}

/* ---------- pages ---------- */
function attrRows(){const p=P(),d=C.POS[p.pos];return[{info:`OVR ${p.ovr} · potential ${p.pot>=88?'very high':p.pot>=80?'high':p.pot>=70?'average':'limited'} · age ${p.age} · ${C.hgt(p.ht)}, ${p.wt} lb`},...d.a.map(k=>({info:C.AN[k]||k,val:String(Math.round(p.a[k])),bar:p.a[k]/99}))]}
function statsRows(){const p=P(),rows=[{h:'This season'},{info:C.statLine(p.pos,p.cs||{})}];
  for(const k of['hs','col','pro'])if(p.car[k])rows.push({h:lvlN[k]+' career'},{info:C.statLine(p.pos,p.car[k])});
  if((p.seasons||[]).length){rows.push({h:'Season by season'});for(const s of p.seasons.slice().reverse())rows.push({info:`${s.y} · ${T(s.tm)?.name||''}`,val:C.statLine(p.pos,s.s)})}return rows}
function teamRows(){const t=C.userTeam();if(!t)return[{info:'No team'}];const co=W().Co[t.co],p=P(),u=C.unit(t);
  const rows=[{info:`${t.name} ${t.masc} · ${rec(t)} · prestige ${t.pres}`},{info:`Coach ${co?.n} (${co?.w}-${co?.l}) · ${co?.off} / ${co?.def}`},{info:`Offense ${Math.round(u.off)} · Defense ${Math.round(u.def)} · Team ${u.ovr}`},{h:`${p.pos} depth chart`}];
  (t.dc[p.pos]||[]).forEach((i,k)=>{const q=W().P[i];rows.push({info:`${k+1}. ${q.f} ${q.l}${q.user?'  (you)':''} · ${t.lvl==='pro'?'age '+q.age:yrN[q.yr]||''}`,val:`OVR ${q.ovr}`,me:q.user})});
  rows.push({h:'Starters'});for(const pos of C.PLIST){const s=(t.dc[pos]||[]).slice(0,C.STARTERS[pos]).map(i=>W().P[i]);if(s.length)rows.push({info:pos,val:s.map(q=>`${q.l} ${q.ovr}`).join(', ')})}
  return rows}
function schedRows(){const w=W(),t=C.userTeam();if(!t)return[];const rows=[],lv=t.lvl;
  w.sched[lv].forEach((wk,k)=>{const g=wk.find(x=>x.h===t.i||x.a===t.i);if(!g){rows.push({info:`Week ${k+1}`,val:'Bye'});return}const home=g.h===t.i,o=T(home?g.a:g.h);
    const r=g.hs==null?'':((home?g.hs>g.as:g.as>g.hs)?'W ':'L ')+(home?`${g.hs}-${g.as}`:`${g.as}-${g.hs}`);rows.push({info:`Week ${k+1} · ${home?'vs':'at'} ${o.name}${t.rival===o.i?' (rival)':''}`,val:r||rec(o),me:k+1===w.wk})});
  for(const k in(w.po[lv]||{}))for(const g of w.po[lv][k])if(g.h===t.i||g.a===t.i){const home=g.h===t.i,o=T(home?g.a:g.h);rows.push({info:`${g.rd||'Playoff'} · vs ${o.name}`,val:g.hs==null?'':`${(home?g.hs>g.as:g.as>g.hs)?'W':'L'} ${home?g.hs:g.as}-${home?g.as:g.hs}`})}
  return rows}
function recRows(){const p=P(),u=Us(),w=W(),ph=C.phaseKey();const rows=[{info:`${stars(p.stars)}${p.nr?` · No. ${p.nr} in the class of ${C.classYear(p)}`:''}${p.cm!=null?` · committed to ${T(p.cm).name}`:''}`}];
  if(p.yr<3)rows.push({info:'Colleges start offering in your junior season. Play well, train, and your stars will rise.'});
  const off=(p.off||[]).map(T).sort((a,b)=>b.pres-a.pres);
  if(off.length){rows.push({h:`Offers (${off.length})`});for(const t of off){const cm=p.cm===t.i;rows.push({info:`${t.name} ${t.masc} · ${C.CONFS[t.conf]} · ${tierOf(t)}${t.rk&&t.rk<=25?` · No. ${t.rk}`:''}`,val:cm?'COMMITTED':'',me:cm},
      {btns:[{label:(u.visits||[]).includes(t.i)?'Visited':'Official visit',off:(u.visits||[]).includes(t.i)||(u.visits||[]).length>=5,fn:()=>{const r=C.visit(t.i);U.msg=r||'';draw()}},{label:cm?'Committed':'Commit',off:cm,fn:()=>{C.commit(t.i);draw()}}]})}}
  else if(p.yr>=3)rows.push({info:'No offers yet. Big games and a good recruiting rank bring them.'});
  if(p.yr===4&&p.cm==null&&ph==='signing')rows.push({label:'Walk on at a small college',fn:()=>{C.signWalkOn();draw()}});
  if(U.msg)rows.push({info:U.msg});
  rows.push({h:`Top recruits · class of ${w.year+1}`});for(const i of(w.recRank||[]).slice(0,10)){const q=w.P[i];rows.push({info:`${q.nr}. ${q.f} ${q.l} · ${q.pos} · ${T(q.tm)?.name||''}`,val:`${stars(q.stars)}${q.cm!=null?' · '+T(q.cm).ab:''}`,me:q.user})}
  return rows}
function rankRows(){const w=W(),rows=[],u=Us();
  if(w.polls&&w.polls[0]){rows.push({h:'College Top 25'});w.polls[0].slice(0,25).forEach((i,k)=>{const t=T(i);rows.push({info:`${k+1}. ${t.name}`,val:rec(t),me:i===C.userTeam()?.i})})}
  if(w.hsPoll){rows.push({h:'High school Top 10'});w.hsPoll.slice(0,10).forEach((i,k)=>{const t=T(i);rows.push({info:`${k+1}. ${t.name} (${t.st})`,val:rec(t),me:i===C.userTeam()?.i})})}
  rows.push({h:'GFL standings'});W().T.filter(t=>t.lvl==='pro').sort((a,b)=>(b.w-b.l)-(a.w-a.l)).slice(0,24).forEach((t,k)=>rows.push({info:`${k+1}. ${t.name}`,val:rec(t),me:t.i===C.userTeam()?.i}));return rows}
function newsRows(mine){const w=W();return w.news.filter(n=>!mine||n.me).slice(0,40).map(n=>({info:`${n.y} · ${C.PH[n.w]||''}`,val:n.txt,me:n.me,wide:true}))}
function worldRows(){const w=W(),rows=[{h:'Champions'}];
  const ch=(arr,l)=>{const h=arr[arr.length-1];if(h)rows.push({info:`${h.y} ${l}`,val:`${T(h.ch).name}${h.st?' ('+h.st+')':''}`})};ch(w.hist.pro,'GFL');ch(w.hist.col,'College');for(const h of w.hist.hs.slice(-8))rows.push({info:`${h.y} ${C.stN(h.st)} state`,val:T(h.ch).name});
  const aw=w.hist.aw[w.hist.aw.length-1];if(aw){rows.push({h:`${aw.y} awards`});for(const a of aw.list.slice(0,12)){const q=w.P[a.p];rows.push({info:a.n,val:`${q.f} ${q.l} · ${T(a.t)?.name||''}`,me:q.user})}}
  const dr=w.lastDraft;if(dr){rows.push({h:'Last draft · first picks'});for(const k of dr.slice(0,10)){const q=w.P[k.p];rows.push({info:`${k.n}. ${T(k.t).name}`,val:`${q.pos} ${q.f} ${q.l}`,me:q.user})}}
  rows.push({h:'League news'},...newsRows(false).filter(r=>!r.me).slice(0,15));return rows}
function histRows(){const w=W(),p=P(),u=Us(),rows=[{info:`${p.f} ${p.l} · ${C.POS[p.pos].n} · from ${p.town?p.town+', ':''}${p.country&&p.country!=='United States'?p.country:C.stN(p.st)}`}];
  rows.push({h:'Teams'});for(const h of p.hist)rows.push({info:`${h[0]} · ${lvlN[h[1]]}`,val:T(h[2])?.name||''});
  if((p.aw||[]).length){rows.push({h:'Awards'});for(const a of p.aw)rows.push({info:String(a[0]),val:a[1]})}
  if(u.pick)rows.push({h:'Draft'},{info:`Round ${u.pick.r}, pick ${u.pick.n}`,val:T(u.pick.t).name});
  rows.push({h:'Big moments'});for(const m of w.moments.slice().reverse().slice(0,30))rows.push({info:`${m.y} · ${m.t}`,val:m.s,wide:true});return rows}
function portalRows(){const p=P(),o=C.portalOffers();const rows=[];
  if(!o.length)rows.push({info:'No schools are interested right now.'});for(const i of o){const t=T(i);rows.push({info:`${t.name} · ${C.CONFS[t.conf]} · ${tierOf(t)} · ${rec(t)}`},{label:`Transfer to ${t.name}`,fn:()=>{C.transfer(i);U.stack=[];U.page='hub';draw()}})}return rows}
function faRows(){const u=Us(),rows=[];if(U.msg)rows.push({info:U.msg,warn:true});if(!(u.faOffers||[]).length)rows.push({info:'No offers left'});(u.faOffers||[]).forEach((o,k)=>{const t=T(o.t);rows.push({h:t.name},{info:`${rec(t)} last year${o.firm?' · final offer':''}`,val:`${o.yrs} yrs · $${o.sal}M/yr`},{btns:[{label:'Sign',fn:()=>{U.msg='';C.signFA(k);U.stack=[];U.page='hub';draw()}},{label:'Ask for more money',fn:()=>{U.msg=C.negotiate(k,'money');draw()}},{label:'Ask for more years',fn:()=>{U.msg=C.negotiate(k,'years');draw()}}]})});return rows}
function slotsRows(){const rows=[];
  [0,1,2].forEach(k=>{const m=U.slotMeta[k];if(!m){rows.push({label:`Slot ${k+1}  ·  New career  ›`,fn:()=>{C.slot=k;U.mk=newMk();U.stack=[['slots',null]];U.page='create';draw()}});return}
    rows.push({info:`Slot ${k+1}${C.loaded()&&C.slot===k?'  ✓':''} · ${m.name} · ${m.pos} · ${lvlN[m.stage]||m.stage}`,val:`${m.team} · ${m.year} · OVR ${m.ovr}`},
      {btns:[{label:'Continue',fn:()=>{C.load(k).then(ok=>{if(ok){U.stack=[];U.page='hub';draw()}})}},{label:U.del===k?'Tap again to delete':'Delete',fn:()=>{if(U.del!==k){U.del=k;draw();return}U.del=null;C.del(k).then(()=>C.slots()).then(m=>{U.slotMeta=m;if(C.slot===k)C.close();draw()})}}]})});
  return rows}
function momentRows(m){return[{big:{t:m.t,s:m.s,c:'#c8102e',x:`${m.y} · ${C.PH[m.w]||''}`,moment:true}},{label:'Continue  ›',hero:true,fn:seeMoment}]}

U.rows=function(){const w=W();
  if(w&&U.page!=='slots'&&U.page!=='create'){if(w.user.dshow===w.year&&U.page!=='dpick'){U.page='dshow'}const m=U.page==='dshow'||U.page==='dpick'?null:pendingMoment();if(m)return momentRows(m)}
  const f={slots:slotsRows,create:createRows,hub:hubRows,offers:offersRows,train:trainRows,result:resultRows,attr:attrRows,stats:statsRows,team:teamRows,sched:schedRows,rec:recRows,rank:rankRows,news:()=>newsRows(false),world:worldRows,hist:histRows,portal:portalRows,fa:faRows,scout:scoutRows,mock:mockRows,dshow:dshowRows,dpick:dpickRows}[U.page];
  if(!w&&U.page!=='slots'&&U.page!=='create')return slotsRows();
  return(f?f():[]).filter(Boolean)};
U.redraw=draw;

/* ---------- desktop overlay ---------- */
const CSS=`#car{position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at top,#1b2333,#07090d 70%);color:#eef0f3;font-family:Barlow,Arial,sans-serif;overflow:auto}
#car.hide{display:none}#car .cr-top{position:sticky;top:0;display:flex;align-items:center;gap:14px;padding:16px 28px;background:linear-gradient(#07090df0,#07090dc0);backdrop-filter:blur(6px);z-index:2;border-bottom:1px solid #ffffff14}
#car .cr-top h1{font:700 30px Oswald,Impact,sans-serif;letter-spacing:.06em;margin:0;flex:1}#car .cr-x{background:#ffffff12;border:1px solid #ffffff24;color:#fff;border-radius:10px;padding:8px 16px;font:600 15px Barlow,Arial;cursor:pointer}
#car .cr-x:hover{background:#ffffff24}#car main{max-width:860px;margin:0 auto;padding:18px 24px 80px}
#car .cr-h{font:700 15px Oswald,Impact,sans-serif;letter-spacing:.14em;color:#ffcf4a;text-transform:uppercase;margin:22px 0 8px}
#car .cr-i{display:flex;gap:14px;justify-content:space-between;padding:8px 2px;border-bottom:1px solid #ffffff0d;font-size:16px;color:#c9ced6}#car .cr-i b{color:#fff;font-weight:600;text-align:right}
#car .cr-i.me{color:#ffcf4a}#car .cr-i.me b{color:#ffcf4a}#car .cr-i.warn{color:#ffb36b}#car .cr-i.wide{flex-direction:column;gap:2px}#car .cr-i.wide b{text-align:left}
#car .cr-bar{height:6px;width:160px;background:#ffffff14;border-radius:3px;align-self:center;overflow:hidden}#car .cr-bar i{display:block;height:100%;background:linear-gradient(90deg,#c8102e,#ffcf4a)}
#car button.cr-b{display:flex;justify-content:space-between;width:100%;text-align:left;margin:6px 0;padding:13px 16px;background:#ffffff0c;border:1px solid #ffffff1c;border-radius:12px;color:#fff;font:600 17px Barlow,Arial;cursor:pointer;transition:background .12s,transform .12s}
#car button.cr-b:hover{background:#ffffff1e;transform:translateX(3px)}#car button.cr-b.hero{background:linear-gradient(90deg,#c8102e,#8f0b20);border-color:#ff4d6a55;font:700 19px Oswald,Impact,sans-serif;letter-spacing:.04em}
#car button.cr-b span{color:#9aa1ab;font-weight:500}#car .cr-row{display:flex;align-items:center;gap:10px;margin:6px 0}#car .cr-row label{width:150px;color:#c9ced6;font-size:15px}
#car .cr-g{display:flex;gap:8px;flex:1}#car .cr-g button{flex:1;padding:11px 10px;background:#ffffff0c;border:1px solid #ffffff1c;border-radius:10px;color:#fff;font:600 15px Barlow,Arial;cursor:pointer}
#car .cr-g button:hover:not(:disabled){background:#ffffff22}#car .cr-g button.on{background:#c8102e;border-color:#ff4d6a}#car .cr-g button:disabled{opacity:.45;cursor:default}#car .cr-g button.mid{flex:3;background:#ffffff06;cursor:default}#car .cr-g button.mid i{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:8px}
#car input{flex:1;padding:12px 14px;background:#0008;border:1px solid #ffffff2a;border-radius:10px;color:#fff;font:600 16px Barlow,Arial}#car input:focus{outline:none;border-color:#ffcf4a}
#car .cr-big{position:relative;overflow:hidden;border-radius:18px;padding:26px 28px;margin:8px 0 14px;background:linear-gradient(120deg,var(--c),#0b0e14 80%);border:1px solid #ffffff1c}
#car .cr-big h2{margin:0;font:700 38px Oswald,Impact,sans-serif;letter-spacing:.03em}#car .cr-big p{margin:6px 0 0;font-size:18px;color:#e6e8ec}#car .cr-big small{display:block;margin-top:10px;color:#ffffffb0;font-size:14px;letter-spacing:.04em}
#car .cr-big.mo{text-align:center;padding:70px 30px;margin-top:40px;animation:crIn .7s cubic-bezier(.2,.9,.3,1.2)}#car .cr-big.mo h2{font-size:54px}#car .cr-big.mo p{font-size:21px}
#car .cr-big.mo:after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#ffffff30 50%,transparent 70%);transform:translateX(-100%);animation:crSh 1.6s .4s ease-out}
@keyframes crIn{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}@keyframes crSh{to{transform:translateX(100%)}}`;
function ensure(){let el=document.getElementById('car');if(el)return el;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  el=document.createElement('div');el.id='car';el.className='hide';el.innerHTML='<div class="cr-top"><button class="cr-x" data-k="back">‹ Back</button><h1></h1><button class="cr-x" data-k="close">Main menu</button></div><main></main>';document.body.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;try{B().snd&&B().snd('click')}catch(_){}
    if(k==='back'){U.msg='';back();return}if(k==='close'){U.msg='';close();return}const f=U.fns[k];if(f){f();if(U.page!=='create')U.msg=U.msg;render()}});
  el.addEventListener('input',e=>{const f=U.ins[e.target.dataset.in];if(f)f(e.target.value)});return el}
function render(){if(!U.on)return;const el=ensure();el.classList.remove('hide');U.fns={};U.ins={};let n=0;const fid=f=>{const k='f'+(n++);U.fns[k]=f;return k};
  const rows=U.rows(),html=[];
  for(const r of rows){if(r.big){const b=r.big;html.push(`<div class="cr-big${b.moment?' mo':''}" style="--c:${esc(b.c)}"><h2>${esc(b.t)}</h2><p>${esc(b.s)}</p>${b.x?`<small>${esc(b.x)}</small>`:''}</div>`);continue}
    if(r.h){html.push(`<div class="cr-h">${esc(r.h)}</div>`);continue}
    if(r.input){const k='i'+(n++);U.ins[k]=r.input.set;html.push(`<div class="cr-row"><label>${esc(r.label)}</label><input data-in="${k}" maxlength="${r.input.max||20}" placeholder="${esc(r.input.ph||'')}" value="${esc(r.input.v)}"></div>`);continue}
    if(r.btns){html.push(`<div class="cr-row">${r.label?`<label>${esc(r.label)}</label>`:''}<div class="cr-g">${r.btns.map(b=>b.mid?`<button class="mid" disabled>${b.sw?`<i style="background:${esc(b.sw)}"></i>`:''}${esc(b.label)}</button>`:`<button class="${b.on?'on':''}" ${b.off?'disabled':''} data-k="${b.fn?fid(b.fn):''}">${esc(b.label)}</button>`).join('')}</div></div>`);continue}
    if(r.fn){html.push(`<button class="cr-b${r.hero?' hero':''}" data-k="${fid(r.fn)}">${esc(r.label)}${r.val?`<span>${esc(r.val)}</span>`:''}</button>`);continue}
    if(r.info!=null)html.push(`<div class="cr-i${r.me?' me':''}${r.warn?' warn':''}${r.wide?' wide':''}">${esc(r.info)}${r.bar!=null?`<span class="cr-bar"><i style="width:${Math.round(r.bar*100)}%"></i></span>`:''}${r.val?`<b>${esc(r.val)}</b>`:''}</div>`)}
  const t=U.title();el.querySelector('h1').textContent=t||' ';const main=el.querySelector('main'),act=document.activeElement,ai=act&&act.dataset&&act.dataset.in!=null?[...main.querySelectorAll('input')].indexOf(act):-1,ss=act&&act.selectionStart;
  main.innerHTML=html.join('');if(ai>=0){const inp=main.querySelectorAll('input')[ai];if(inp){inp.focus();try{inp.setSelectionRange(ss,ss)}catch(_){}}}}
U.render=render;
})();
