import {isEscort} from './ships'
import {warnMerchant,impactReport} from './encounter'
import {has,prize,settle,carry,movesOn,relieved,losses,survivorLeave,validCommand,command as commandOf,standingLabel,progress} from './career'
import * as escape from './lesson'
import {stageLoss,wreckPose} from './wreckage'
import {contactSense as shipContact} from './lookout'
declare const PLAYER_BUILD:boolean
const inspector=typeof PLAYER_BUILD!=='undefined'&&!PLAYER_BUILD?require('./ai-inspector'):null
import {muster,survivorCall} from './rescue'
import {radius as poolRadius} from './spill'
import {demand,passagePlan,logReports} from './watchdesk'
import {battleReplay,capture,logEvent,impact as recordImpact,counter,validBattle} from './battle'
import {leakOil,lightOil,advanceOil} from './spill'
import {drive as advanceShaft,trail,machinery as damageMachinery} from './propulsion'
import * as sys from './plant'
import {intercept} from './torpedo'
import {active as currentJob,assign,jobs,puddle,putFirst,trouble,validOrder} from './repairs'
import {runDepth} from './shell'
import {forecast,contact,damage as crashDamage,overlap,shape} from './collision'
import {hullPose} from './resting'
import {fracture,weaken,refit,hullRevision,plan as componentPlan} from './breakage'
import {estimateRange,reticle,barrelReach} from './gunner'
import {storage as localStorage,trial} from './sandbox'
import {recorder} from './reel'
import {regional,disruption,hydro} from './patrol'
import {advanceWar,attackers,restoreWar} from './warfare'
import {airWatch,launchRaid,threat as airThreat,types as planeTypes} from './airraid'
import {aimAt,changeDrum,flakTick,hostiles,highest as flakTop,lowest as flakLow,muzzleSpeed,mount as flakMount,refill as refillFlak,shells,stores as flakStores} from './flak'
import {scar,ignite,breachShip,controlDamage,damageStatus,casualty as lossOrigin} from './damage'
import {configure,measure} from './graphics'
import {bookYard,readiness,turnAround,seal} from './maintenance'
import {drawBrief,shoreOffice,shopList} from './presentation'
import {voyages,prepare,serviceTick,serviceHint,collect,archive,nextVoyage} from './voyages'
import {overture,scoreEnabled} from './sound'
import {berth,departure} from './pens'
import {classes,cruise,rating,knot} from './ships'
import {fleet,discharge,batteryTime} from './endurance'
import {brass} from './instruments'
import {plan,autoSpeed} from './navigation'
import {deckSmoke} from './deck'
import {clearance,remember as rememberTrack,strand,refloat,restoreStranding} from './shoals'
import {inspectFleet} from './fleet'
import {orderPad,repeatPress,drawOrder,periscopeMark} from './orders'
import {styleControls} from './interface'
import {duration,sceneTime,lossScene,splashReport,decoy,gameReach,outfit,play,sweep,at,fraction,sinkTime,alarm,recall,pressure,vitality} from './encounter'
import {detail,soundEvent,signal} from './sound'
import {firstWatch,inspectionRun,portNotice,rearEscort,openCrossing,lineAt,updateWatch,advanceTraffic,identity,observe,populate,sector,shipTypes,tonnages,docks,shippingBoard,routesOnChart} from './traffic'
import {commission,skill,damageRoom,standWatch,harbourRest,maneuver} from './crew'
import {reply,voice} from './sound'
import {runningQuiet,quietSpeed,detectionLabel,clearWater,machinery as boatNoise} from './lookout'
import {visibility,outlook,conditions,starts,heave,initialFront} from './conditions'
import {rooms,diagram,scopePlot,sideDials} from './instruments'
import {createView,rad} from './view'
import {ports,coast,loadWorld,land,height,bottom,draft,underHull,water,dist,wrap,clamp,delta,move,az,zones,outside} from './world'
import {mix,startSound,mute,audible,cue,boom,depthSound,breach} from './sound'
import {book} from './manual' 
const $=(id:string):any=>document.getElementById(id),main=document.querySelector('main'),dlg=document.querySelector('dialog'),article=document.querySelector('article')
styleControls(dlg)
const paths={binocs:'M2 14l4-10h3l1 10M14 14l1-10h3l4 10M10 12h4M10 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',helm:'M12 2v20M2 12h20M5 5l14 14M5 19L19 5M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0',waves:'M2 12h3l2-7 4 14 3-11 3 7 2-3h3',crew:'M5 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 20a7 6 0 0 1 14 0M16 5q6 4 0 7m1 3q5 1 5 5',scope:'M5 18V10a7 7 0 0 1 7-7h6v6h-5a2 2 0 0 0-2 2v7M3 19h11M18 2v8M2 22h15',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',book:'M5 3h15v18H5Q2 21 3 18V6Q3 3 5 3ZM4 17h16M8 3v14M11 8h6',mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',menu:'M3 6h18M3 12h18M3 18h18',battery:'M2 6h18v12H2ZM22 10v4M5 9v6m4-6v6m4-6v6',fuel:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2ZM9 15q0 3 3 3',hull:'M2 12l10-4 10 4-4 8H6ZM6 10V6h12v4M12 9v10M10 6V3h4v3',camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('button').forEach(b=>b.innerHTML=b.innerHTML.replace(/@(\w+)/,(_,k)=>icon(k)))
const keys=['heading','speed','depth'],mins=[0,-5,0],limits=[360,20,100],units=['°',' KT',' M'],steps=[1,1,1],stats=['hull','battery','fuel']
keys.forEach((k,i)=>{
 $('stats').insertAdjacentHTML('beforebegin','<div class="dial"><canvas width="300" height="300" id="g'+i+'" aria-label="Set '+k+'"></canvas><div><label>'+k+'</label><button aria-label="Set '+k+'" class="reading" id="v'+i+'"></button><div class="row controls"><button id="d'+i+'" aria-label="Decrease '+k+'">−</button><button id="u'+i+'" aria-label="Increase '+k+'">+</button></div><button class="order" id="order'+i+'" aria-label="Change '+k+' order"></button></div></div>')
 if(i!==1){
 const names=i===0?['Turn left','Turn right']:['Shallower','Deeper']
 for(const [j,id] of ['d','u'].entries()){
 const b=$(id+i)
 b.setAttribute('aria-label',names[j])
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate('+((i===0?180:270)+180*j)+'deg)"><path d="M4 12H20 M13 5L20 12 13 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 }
 }
 for(const [id,sign] of [['d',-1],['u',1]] as const)repeatPress($(id+i),n=>{if(active&&!dlg.open)adjust(i,sign*(n>9&&i===0?5:1))})
 $('order'+i).onclick=$('v'+i).onclick=()=>editOrder(i)
 $('g'+i).onclick=e=>{
 if(!active||p.end)return
 const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 if(Math.hypot(x,y)<r.width*.25)return editOrder(i)
 const angle=Math.atan2(x,-y)/rad
 if(!i)command(0,wrap(Math.round(angle)))
 else if(Math.abs(angle)<=145)command(i,Math.round(mins[i]+(clamp(angle,-135,135)+135)*(limits[i]-mins[i])/270))
 }
})
for(let k of stats)$('stats').insertAdjacentHTML('beforeend','<div>'+icon(k)+k.toUpperCase()+'<span id="'+k+'"></span><progress id="p'+k+'" max="100"></progress></div>')
const pad=(n,l=2)=>String(Math.floor(n)).padStart(l,'0'),deg=a=>pad(wrap(Math.round(a)),3)+'°'
function gauge(i,value,target){
 let c=$('g'+i).getContext('2d'),r=i?135:180,zero=i?-135:0
 c.save();c.translate(150,150)
 function circ(radius,col){c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=col;c.fill()}
 let gr=brass(c)

 circ(148,gr);circ(141,'#050a0d');circ(134,'#384950');circ(130,'#101e24')
 c.textAlign='center';c.textBaseline='middle'
 const marks=[36,25,30][i],min=mins[i],span=limits[i]-min
 for(let j=0;j<=(i?marks:35);j++){
 let a=(zero+j*2*r/marks)*rad,major=j%(i?5:3)===0
 c.save();c.rotate(a);c.fillStyle=major?'#f5e4bd':'#8c9c9b';c.fillRect(-1.6,-122,3.2,major?16:9)
 if(major){c.translate(0,-89);c.rotate(-a);c.font=(i?'24px M':'25px B');if(i<2&&j===0)c.fillStyle='#ffae68';c.fillText(i?Math.round(min+j*span/marks):['N','30','60','E','120','150','S','210','240','W','300','330'][j/3],0,0)}
 c.restore()
 }
 if(i){c.fillStyle='#93a4a7';c.font='23px M';c.fillText(i===1?'KT':'M',0,78)}
 drawOrder(c,(zero+(target-min)/span*2*r)*rad)
 if(i===2)periscopeMark(c,(zero+8/span*2*r)*rad)
 c.rotate((zero+(value-min)/span*2*r)*rad)
 c.fillStyle='#ef8955';c.beginPath();c.moveTo(0,-104);c.lineTo(-8,20);c.lineTo(8,20);c.fill()
 if(!i){c.fillStyle='#d3dccd';c.beginPath();c.moveTo(0,81);c.lineTo(-8,0);c.lineTo(8,0);c.fill()}
 circ(13,gr);circ(6,'#16242b');c.restore()
}
const names=classes.map(c=>c.example),rates=[1,5,15,30,60],prefix='aw2-',slot=i=>prefix+i
let p:any,active=false,map=false,engine=false,rate=1,zoom=1,scale=6500,focus=null,targets=[],nearest,timeout,render,w,h,spread,factor,held=0,t=0,lastGauge=[],drag,mid,zone=0,model=1,free=false,origin,stationName='scope',last=performance.now(),stamp=0,frameId=0
let boat=()=>p.veteran?{...fleet[p.model],name:fleet[p.model].name+' II',cap:1.2*fleet[p.model].cap}:fleet[p.model],speedLimit=()=>Math.max(0,Math.floor(sys.drivePower(p)*Math.min(p.assignment?.service===5&&!p.assignment.done?5:20,p.depth>0?boat().sub:boat().max)*(p.flood[p.depth>0?0:1]>5?.5:1))),home=()=>p.mode==='battle'?p.ships.every(s=>s.sunk!==null):p.assignment?p.assignment.done:!p.free&&p.kills>=p.quota
const year=()=>dateTime().getUTCFullYear()
const dateTime=()=>new Date(Date.UTC(1944,8,16)+(p.start+p.time+p.dayOffset*86400)*1000),clock=()=>dateTime().toISOString().slice(11,19)
function toast(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,3500)}
function record(msg){p.events.unshift(clock().slice(0,5)+'  '+msg);p.events.length=Math.min(80,p.events.length);toast(msg)}
function save(i=0){
 if(!active)return
 try{
 const mission=p.mode!=='career'
 if(!i&&mission&&read(0)?.mode==='career')return false
 localStorage.setItem(slot(i),JSON.stringify({...p,...deckLook,hulls:hullRevision}));return true}catch{toast('Storage unavailable · use Export');return false}
}
function read(i){try{return JSON.parse(localStorage.getItem(slot(i)))}catch{return null}}
function setRate(n){if(p?.ground&&n>1)n=1;if(optical()&&n>1)n=1;rate=n=Math.min(60,n);Array.from($('rates').children).forEach((b:any,i)=>b.classList.toggle('on',rates[i]===n))}
Array.from($('rates').children).forEach((b:any,i)=>b.onclick=()=>{setRate(rates[i])})
$('audio').onclick=()=>{mute();$('audio').innerHTML=icon(audible?'sound':'mute');cue()}
function createShip(i,first=false){
 let angle=first?90+[3,17,-14,-25][i]:Math.random()*360
 let s=water(move(p,angle,first?[660,1090,1510,1870][i]:1800+1900*Math.random()),6)
 return {x:s.x,z:s.z,i,hp:2,course:first?0:Math.random()*360,goal:first?0:angle+90,pace:2.5+i*.4,flee:0,sunk:null,flash:-20,change:p.time+160+i*23}
}
const episodes=[
 ['The winter steamer',0,3,2,1,'An escorted steamer crosses the rain off Vis.'],
 ['Northern lights',1,3,0,2,'A moonlit passage through the northern gulf.'],
 ['The Istrian run',2,1,0,3,'A fast column moves past the Istrian coast.'],
 ['Stone harbour',3,2,1,2,'Dusk settles on the eastern islands.'],
 ['The Bari packet',4,0,2,1,'A small coastal freighter in a squall off the Italian shore.'],
 ['Southern gate',5,1,3,2,'A storm rolls over the strait.'],
 ['Island watch',0,0,0,3,'Three transports at first light.'],
 ['Last crossing',5,2,2,4,'The last convoy of the season.'],
 ['The island pair',0,0,0,2,'Two small coasters at dawn. The slower one sets a 5 kt pace.'],
 ['Midnight express',1,3,0,1,'A 20 kt liner and a destroyer cross the northern gulf by moonlight.'],
 ['Liberty run',2,1,1,2,'A Liberty ship leads an oil tanker out of Pula at 11 kt.'],
 ['Flight deck',5,0,0,2,'Fictional encounter · Intercept an escort carrier and its tanker under destroyer protection.'],
 ['Iron line',5,1,1,2,'A battleship and heavy cruiser steam through the strait at 22 kt.'],
 ['Fast division',2,2,0,1,'Catch a heavy cruiser and fleet destroyer at dusk.']
]
let chosen='patrol',episode=0,service=-1,missionDifficulty=1
function captainName(value){
 if(typeof value!=='string')return ''
 return Array.from(value.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/gu,' ')).slice(0,24).join('')
}
function captainField(value=read('captain')){
 article.querySelector('h2').insertAdjacentHTML('afterend','<div class="captainField"><label for="captainName">Captain’s name</label><input id="captainName" maxlength="24" autocomplete="off" placeholder="Marin" spellcheck="false" aria-describedby="captainHint"><span id="captainHint">Shown in the log and Hall of Fame</span></div>')
 $('captainName').value=captainName(value)
}
function selectCaptain(){
 const name=captainName($('captainName').value)||'Marin'
 try{localStorage.setItem(slot('captain'),JSON.stringify(name))}catch{}
 return name
}
const commandLabel=q=>captainName(q?.captain)?'Capt. '+captainName(q.captain)+' · ':''
function scenarios(){
 open('Missions','<small>Standalone operations · Your career autosave is preserved</small><div class="episodes">'+episodes.map(([n,z,h,f,k,d],i)=>'<button data-episode="'+i+'">'+pad(i+1)+' · '+n+'<small>'+d+'</small></button>').join('')+'</div><div class="row"><button id="training">Practice run</button><button id="random" class="gold">Random mission</button></div>')
 article.querySelector('.episodes').insertAdjacentHTML('beforebegin','<label for="missionDifficulty">Convoy mission difficulty</label><select id="missionDifficulty"><option value="0">Easy · passive escort</option><option value="1">Normal · sonar and radar</option><option value="2">Advanced · paired escorts</option><option value="3">Ultimate · fastest reactions</option></select>')
 captainField()
 $('missionDifficulty').value=String(missionDifficulty)
 $('missionDifficulty').onchange=()=>missionDifficulty=Number($('missionDifficulty').value)
 article.insertAdjacentHTML('beforeend','<button class="full" id="serviceList">Special assignments · 9</button>')
 $('serviceList').onclick=()=>{
 const name=$('captainName').value
 open('Special assignments','<small>Independent voyages · Career save protected</small><div class="episodes">'+voyages.map(([title,z,kind,brief],i)=>'<button data-service="'+i+'">'+title+' · '+kind+'<small>'+brief+'</small></button>').join('')+'</div><button id="backOps" class="full">Convoy missions</button>')
 captainField(name)
 $('backOps').onclick=()=>{const name=$('captainName').value;scenarios();$('captainName').value=name}
 article.querySelectorAll<HTMLButtonElement>('[data-service]').forEach(b=>b.onclick=()=>{
 service=+b.dataset.service;chosen='patrol';free=false;zone=voyages[service][1];fresh()
 })
 }
 $('training').parentElement.insertAdjacentHTML('afterend','<button id="liveConvoy" class="full">Convoy drill · Moving targets</button>')
 $('liveConvoy').onclick=()=>{chosen='battle';episode=2;zone=2;free=false;fresh(1,0,true)}
 $('training').onclick=()=>{chosen='training';zone=0;free=false;fresh()}
 const run=i=>{chosen='battle';episode=i;zone=Number(episodes[i][1]);free=false;fresh()}
 document.querySelectorAll<HTMLButtonElement>('[data-episode]').forEach(b=>b.onclick=()=>run(+b.dataset.episode));$('random').onclick=()=>run(Math.floor(Math.random()*episodes.length))
}
function records(){
 let list=read('hall')||[]
 open('Hall of fame','<small>Local service records</small><div id="honours"></div><button class="full" id="school">Recognition school</button>')
 if(!list.length)$('honours').textContent='Complete a patrol to record your first score.'
 list.forEach((v,i)=>{
 const item=document.createElement('div'),name=document.createElement('strong'),score=document.createElement('b'),details=document.createElement('span')
 name.textContent=pad(i+1)+' · '+(captainName(v.captain)?'Capt. '+captainName(v.captain):v.name)
 score.textContent=v.score+' pts'
 details.textContent=(captainName(v.captain)?v.name+' · ':'')+v.rank+' · '+v.tons+' tons · '+v.medals+(v.medals===1?' medal':' medals')
 item.append(name,score,details);$('honours').append(item)
 })
 $('school').onclick=recognition
}
function recognition(){
 const bag=classes.map((_,i)=>i)
 for(let i=bag.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[bag[i],bag[j]]=[bag[j],bag[i]]
 }
 let round=0,score=0
 const choices=classes.map((c,i)=>'<button data-guess="'+i+'">'+c.name+'</button>').join('')
 open('Recognition school','<section id="gallery"><div class="row"><strong></strong><button data-out>−</button><button data-in>+</button><button data-spin>Rotate</button><button data-reset>Reset</button></div><div class="classes">'+choices+'</div><p id="verdict">Drag to inspect the ship, then choose its class.</p><button id="nextShip" class="gold full" hidden></button></section>')
 const show=inspectFleet($('gallery'),bag[0],classes.map(()=>''))
 const next=$('nextShip') as HTMLButtonElement
 const options=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-guess]'))
 const status=()=>{$('gallery').querySelector('strong').textContent='Ship '+(round+1)+' / '+bag.length+' · '+score+' correct'}
 status()
 options.forEach((b,i)=>b.onclick=()=>{
 const answer=bag[round],c=classes[answer]
 options.forEach(o=>o.disabled=true)
 options[answer].classList.add('on')
 if(i===answer){score++;cue()}
 status()
 $('verdict').textContent=(i===answer?'Correct! ':'This is the ')+c.name+' · '+rating(c)+'. '+c.hint
 next.hidden=false
 next.textContent=round===bag.length-1?'Score '+score+' / '+bag.length+' · Play again':'Next ship ›'
 })
 next.onclick=()=>{
 if(++round===bag.length)return recognition()
 next.hidden=true
 options.forEach(o=>{o.disabled=false;o.classList.remove('on')})
 $('verdict').textContent='Which class is this?'
 show(bag[round]);status()
 }
}
function remember(){
 let list=read('hall')||[]
 list.push({captain:p.captain,name:boat().name,score:p.score,tons:p.careerTons,rank:p.rank,medals:p.medals})
 try{localStorage.setItem(slot('hall'),JSON.stringify(list.sort((a,b)=>b.score-a.score).slice(0,10)))}catch{}
}
function watchTime(seconds){
 return new Date((p.start+seconds)*1000).toISOString().slice(11,19)
}
function crossingText(){
 const c=p.crossing
 return c.route+' · '+c.knots+' kt · '+c.side+' across the bow. First crossing expected at '+watchTime(c.at)+'.'
}
function contactCard(){
 open('Contact report','<small id="seen"></small><p id="report"></p><div class="row"><button id="accept" class="gold">Take the watch</button><button id="decline">View chart</button></div>')
 $('seen').textContent='Hidden · '+clock()+' · '+zones[p.zone].name+' · '+conditions(p).name
 const escorts=p.ships.filter(s=>isEscort(s)&&s.sunk===null).length
 $('report').textContent=p.ships.filter(s=>s.sunk===null&&!isEscort(s)).map(s=>classes[s.type].name).join(', ')+' and '+escorts+(escorts===1?' destroyer. ':' destroyers. ')+crossingText()+' Sink the entire convoy, including all escorts. You can stay on station after the last ship sinks.'+(p.difficulty?' Stay submerged to avoid radar. At 3 kt or less you automatically run silent. Press H to slow down.':'')
 if(p.convoyDrill){
 $('seen').textContent='Convoy drill · Istria'
 $('report').textContent='Three merchants have received a submarine warning. Watch the column scatter on the chart, or take the scope. Escorts investigate the report. Choose Easy for passive escorts.'
 }
 $('accept').onclick=()=>{dlg.close();station('scope');setRate(1);if(!p.convoyDrill)reply('All quiet, captain.')}
 $('decline').onclick=()=>{dlg.close();station('chart');scale=6500}
}
function replay(){battleReplay(p,open,report)}

const news=[
 ['1940-06-10','Italy enters the war. Coastal traffic is being reorganized.'],
 ['1941-04-06','The invasion of Yugoslavia interrupts the eastern ferry routes.'],
 ['1943-09-08','Italy announces an armistice. Port authorities change hands.'],
 ['1943-12-02','The raid on Bari disrupts supplies to Adriatic ports.'],
 ['1944-06-16','The island of Vis hosts negotiations on the future of Yugoslavia.'],
 ['1944-10-26','Split changes hands. Civilian shipping gradually returns.'],
 ['1945-05-02','The war in Italy ends. Crews await new sailing orders.']
]
function dispatch(){
 const date=dateTime().toISOString().slice(0,10)
 return news.filter(n=>n[0]<=date).at(-1)?.join(' · ')||'Awaiting orders'
}
const assignments=['Survey the passage','Carry the dispatch','Inspect the convoy','Supply the island watch','First contact','Escorted crossing',...voyages.map(v=>v[2])]
// Allow the first chart passage to clear the shallowest part of the harbour.
function openingDepth(zone){
 const a=sector(zone)
 let level=8
 for(let d=a.offset;d<=a.d;d+=8){
 const q=lineAt(a.index,d)
 level=Math.min(level,Math.floor(underHull(q,q.course)-draft-2.1))
 }
 return Math.max(1,level)
}
function sailing(p){
 const a=sector(p.zone),j=(p.patrol-1)%4
 p.base={...a.base};p.x=a.base.x;p.z=a.base.z;p.depth=p.dive=openingDepth(p.zone);p.battery=100
 p.course=p.heading=p.bearing=az(p,a.out[0])
 p.assignment={port:a.name,point:a.objective,route:a.out,task:j,done:false}
 p.quota=0
}
// Keep the encounter clock and save data independent of the harbour shot.
let sailingShot=null
function leavePen(name,after){
 const site=berth(name)
 dlg.close()
 if(!site)return after()
 held=0;turnHold=null;drag=null
 sailingShot={sample:departure(site,p),after,seconds:0,previous:null}
 document.body.classList.add('casting')
 $('departurePort').textContent=site.name+'  /  '+boat().name
 $('skipPen').focus()
}
function endShot(){
 if(!sailingShot)return
 const {after}=sailingShot
 sailingShot=null;document.body.classList.remove('casting')
 last=performance.now();stamp=0
 after()
}
$('skipPen').onclick=()=>film?cut():endShot()
function shotFrame(now){
 const shot=sailingShot
 if(shot.previous!==null)shot.seconds+=Math.min(.5,(now-shot.previous)/1000)
 shot.previous=now
 if(shot.seconds>=14)return endShot()
 const w=main.clientWidth,h=main.clientHeight
 const q=shot.sample(shot.seconds,w/h)
 const sea=conditions(q.boat)
 render(w,h,q.boat,[],q.spread,shot.seconds,{...sea,flash:0,storm:Math.min(.32,sea.storm)},'view',q.orbit,q.rise,false,1,true,enhanced,q)
 mix(q.boat,true)
}
function castOff(){
 if(p.ground)return toast('Aground · refloat first')

 let a=p.assignment
 if(!a)return
 if(a.service===8)return sailBase()
 if(a.intro)return a.done?finish('Patrol complete'):ordersDialog()
 const path=a.done?[...a.route.slice(0,-1).reverse(),p.base]:a.route
 if(!plot(path.map((q,i)=>({...q,port:a.done&&i===path.length-1?'Rendezvous':''}))))return
 const underway=()=>{station('chart');scale=Math.max(12500,dist(p,a.point)*2.6);focus=null;setRate(60)}
 if(!a.done&&dist(p,p.base)<80)leavePen(a.port,underway)
 else underway()
}
function ordersDialog(){
 const a=p.assignment
 open('Sailing orders','<small id="issue"></small><h3 id="job"></h3><p id="orders"></p><p id="bulletin"></p><div class="row"><button id="accept" class="gold">Cast off</button><button id="decline">Review chart</button></div>')
 $('issue').textContent=commandLabel(p)+(p.depth?'Submerged · ':'')+dateTime().toUTCString().slice(5,16)+' · '+a.port+' · '+boat().name
 $('job').textContent=assignments[a.task]
 const sketch=document.createElement('canvas')
 sketch.width=820;sketch.height=144;sketch.className='briefMap';$('job').after(sketch)
 drawBrief(sketch,{...a,route:a.intro?[p]:[p.base,...a.route]})
 if(p.mode==='career'&&!a.intro){
 const c=commandOf(p,year()),el=document.createElement('p')
 el.id='standing';el.textContent='Standing orders · '+progress(c)+' of enemy shipping by the end of patrol '+c.review+'. Standing '+standingLabel(c)+'. Lose the boat and its upgrades go with it.'
 $('bulletin').after(el)
 }
 if(a.service!=null){
 const v=voyages[a.service]
 $('job').textContent=v[0]+' · '+v[2]
 $('orders').textContent=v[3]+(v[5]?' Window · '+Math.ceil(v[5]/60)+' minutes.':'')+(a.done?'':' Complete the action at the green marker and return home.')
 $('bulletin').textContent=dispatch()
 $('accept').textContent=a.done?'Return to port':'Cast off'
 $('accept').onclick=()=>{dlg.close();castOff()}
 $('decline').onclick=()=>{dlg.close();station('chart');scale=14000}
 return
 }
 if(a.intro){
 $('accept').textContent='Take the scope'
 $('orders').textContent=(p.patrol===1?'Two slow freighters. No escort.':'A steamer and tanker with one destroyer. You have two decoys.')+' Your boat is stopped at 8 m. '+(p.patrol===1?'Land one hit to complete the watch. You can stay for the sinking or finish from here.':'Attack, then slip away. The watch ends when the destroyer loses you.')
 $('bulletin').textContent='Torpedoes run straight along the bow and take time to arrive. '+(aided(p)?'Hold the scope on a ship until a gold LEAD flag appears. Fire when it meets the BOW flag.':'Fire ahead of the ship so that it meets the wake.')
 const contact=()=>{dlg.close();station('scope');magnify(2);setRate(1)}
 $('accept').onclick=contact
 if(berth(a.port)&&p.time===a.opened){
 article.insertAdjacentHTML('beforeend','<button class="full" id="fromPen"></button>')
 $('fromPen').textContent='Watch departure · '+a.port
 $('fromPen').onclick=()=>leavePen(a.port,contact)
 }
 $('decline').onclick=()=>{dlg.close();station('chart');scale=4800}
 return
 }
 $('orders').textContent=['Complete a survey at the marked position.','Deliver dispatches at the marked rendezvous on the surface.','Reach the rendezvous and identify a ship through the glass.','Meet the island supply boat at the marker on the surface.'][a.task]+' Return to '+a.port+' for relief. Cast off follows a plotted departure route.'
 $('bulletin').textContent=[dispatch(),portNotice(p)].filter(Boolean).join(' • ')
 if(a.eta)$('orders').textContent+=' Inbound convoy expected at the marker around '+watchTime(a.eta)+'.'
 $('accept').onclick=()=>{dlg.close();castOff();reply('All quiet, captain.')}
 $('decline').onclick=()=>{dlg.close();station('chart');scale=14000}
}
// The escort responds to the shot itself, so a miss teaches the same escape.
function startEscape(){
 if(p.assignment.lesson||p.assignment.done)return
 const guard=escape.begin(p,depthLimit())
 if(!guard){p.assignment.done=true;return}
 p.coolOff=0
 if(!p.escort)alarm(p,guard,record,{x:p.x,z:p.z})
 setRate(1);record('Escort alerted · slip away to finish the watch')
}
function lessonAct(){
 const l=p.assignment?.lesson
 if(!l)return
 if(l.step===0)dive(l.depth)
 else if(l.step===1){p.way=null;p.route=[];p.course=l.course;if(p.throttle<3)throttle(3)}
 else if(l.step===2)throttle(3)
 else $('drift').click()
 stamp=0
}
$('lessonAct').onclick=lessonAct
function checkDuty(dt){
 if(!p.assignment||p.assignment.done)return
 let a=p.assignment
 if(a.service!=null){
 const arrived=a.arrived
 const failure=serviceTick(p,dt,record)
 if(!arrived&&a.arrived){halt();if(a.inspect){const s=p.ships.find(s=>s.convoy===0&&s.sunk===null);if(s)p.bearing=az(p,s);station('scope')}}
 if(failure)finish(failure)
 else if(a.done)save()
 return
 }
 if(a.intro){
 if(a.lesson){
 const news=escape.advance(p)
 if(news==='done'){p.escort=0;recall(p);setRate(1);record('Clean escape · watch complete');reply('Assignment complete.');save()}
 else if(news){cue(340,750,.6);reply('Aye, captain.')}
 }else if(p.patrol===2&&a.attempted&&!p.runs.length)startEscape()
 else if(p.patrol!==2&&p.time-a.opened>150&&a.attempted){
 a.done=true;record('Watch complete · practice logged')
 }
 return
 }
 if(a.task===2&&!a.arrived&&dist(p,a.point)<210){
 a.arrived=true
 const near=p.ships.filter(s=>s.sunk===null&&(!a.eta||s.convoy===0&&!isEscort(s))).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(near){p.bearing=az(p,near);record('Rendezvous · check the glass for passing traffic')}
 }
 if(dist(p,a.point)<210&&(a.task===0||a.task===2&&p.ships.some(s=>s.known&&(!a.eta||s.convoy===0&&!isEscort(s)))||a.task!==2&&p.depth===0)){
 a.done=true;halt()
 record('Assignment complete · return to '+a.port);reply('Assignment complete.');cue(360,900,.65)
 }
}
function harbourBook(){
 open('Port register','<small id="issue"></small><p id="bulletin"></p><div id="manifest"></div><p>Only identified vessels and recent harbour notices are listed. Arrival times may change.</p><div class="row"><button id="lanes">Toggle shipping lanes</button><button id="ordersBtn">Orders</button></div>')
 $('issue').textContent=clock()+' · '+p.ships.filter(s=>s.sunk===null).length+' vessels'
 if(p.crossing)$('issue').textContent=clock()+' · '+p.crossing.route
 $('bulletin').textContent=[dispatch(),portNotice(p)].filter(Boolean).join(' • ')
 const list=shippingBoard(p)
 for(let row of [['Ship','State','Port','Next change'],...list]){
 let line=document.createElement('div')
 row.forEach((v,i)=>{let item=document.createElement('span');item.textContent=v+(i===3&&typeof v==='number'?' min':'');line.append(item)})
 $('manifest').append(line)
 }
 $('lanes').onclick=()=>{p.showLanes=!p.showLanes;dlg.close();station('chart');toast(p.showLanes?'Shipping lanes visible':'Shipping lanes hidden')}
 $('ordersBtn').onclick=()=>{if(p.assignment&&!p.assignment.done)ordersDialog();else {dlg.close();station('chart');toast(home()?'Return to base':p.free?'Free cruise · no deadline':'Patrol quota · '+p.quota)}}
}

function fresh(n=1,score=0,drill=false){
 const captain=$('captainName')?selectCaptain():active?captainName(p?.captain):''
 const prev=n>1?p:null
 const order=chosen==='career'?(n>2?(prev?.chosenOrder??nextVoyage(n)):null):chosen==='patrol'&&service>=0?service:null
 service=-1
 const start=water(zones[zone],14),base=water(move(start,90,zone===0?3250:2700),7)
 queue=false;$('queue').classList.remove('on');p={version:2,captain,model,zone,patrol:n,score,free,quota:Math.min(3,n+1),kills:0,time:0,x:start.x,z:start.z,base,heading:90,speed:0,depth:8,bearing:90,tilt:0,course:90,throttle:0,dive:8,hull:100,battery:96,fuel:100,torps:fleet[model].stores,rounds:24,ready:0,shot:null,way:null,end:'',events:['05:40  Watch begins · '+zones[zone].name],ships:[]}
 Object.assign(p,systems(p),commission(),{showLanes:true})
 if($('when')){
 p.start=starts[+$('when').value];p.front=initialFront();p.difficulty=+$('challenge').value;p.unreliable=false
 }else if(prev){
 p.dayOffset=prev.dayOffset+Math.floor(prev.time/86400)+21;p.difficulty=prev.difficulty;p.unreliable=prev.unreliable;p.careerTons=prev.careerTons;p.rank=prev.rank;p.medals=prev.medals;p.front=(n*2)%12
 }
 p.events=[clock().slice(0,5)+'  Watch begins · '+zones[zone].name]
 p.mode=chosen;p.episode=episode
 let num=3
 if(chosen==='training'){p.quota=4;num=4;p.difficulty=0;p.unreliable=false}
 if(chosen==='battle'){
 p.difficulty=missionDifficulty
 let m=episodes[episode];p.quota=num=Number(m[4]);p.start=starts[+m[2]];p.front=+m[3]
 }
 if(chosen==='career'){
 if(!prev)p.dayOffset=-Math.round((Date.UTC(1944,8,16)-Date.UTC(1940,5,10))/86400000)
 else {
 p.dayOffset=prev.dayOffset;p.start=prev.start;p.time=prev.time+(losses.includes(prev.end)&&movesOn(prev)?survivorLeave:movesOn(prev)?prev.leave??14:0)*86400;p.front=prev.front
 p.wrecks=prev.wrecks.map(w=>({...w,archived:true}))
 }
 let yr=dateTime().getUTCFullYear()
 num=n<=2?2:yr<1942?1:yr<1944?2:yr===1944?4:2;p.quota=Math.min(3,num)
 }
 p.events=[clock().slice(0,5)+'  '+(p.zone===1||p.zone===2?'Northern':'Southern')+' command · '+zones[zone].name]
 p.ships=names.slice(0,num).map((_,i)=>createShip(i,true))
 if(chosen==='career'||order!=null)sailing(p)
 if(chosen==='career'){
 p.history=prev?.history?.slice()||[]
 p.rank=prev?.rank||'Sub-lieutenant'
 carry(p,prev,dateTime().getUTCFullYear())
 }
 p.climateX=p.x;p.climateZ=p.z;populate(p,chosen==='career'?prev:null)
 if(chosen!=='training'&&!(chosen==='career'&&n===1)&&!p.ships.some(s=>!s.convoy&&isEscort(s))){
 const guard=createShip(3,true)
 Object.assign(guard,{i:p.ships.length,type:3,line:p.ships[0].line,progress:0,observed:0,known:false,convoy:0,name:'Vento',independent:cruise(3,p.zone),pace:p.ships[0].pace})
 const anchor=p.ships[p.ships.findLastIndex(s=>!s.convoy)]
 Object.assign(guard,{line:anchor.line,progress:anchor.progress+(chosen==='patrol'||chosen==='free'?805:470),x:anchor.x,z:anchor.z})
 Object.assign(guard,lineAt(guard.line,guard.progress));p.ships.push(guard)
 }
 if(chosen==='career'&&n>2&&p.difficulty>=1&&num>=3)rearEscort(p)
 if(chosen==='career'&&n<=2)firstWatch(p)
 if(order!=null){prepare(p,order);p.events=[clock().slice(0,5)+'  '+voyages[order][0]]}
 if(p.assignment?.task===2||p.assignment?.inspect)inspectionRun(p,boat().sub)
 if(chosen==='battle'){
 openCrossing(p)
 if(drill){
 p.convoyDrill=true
 const point=p.ships[0]
 alarm(p,point,record,{x:p.x,z:p.z,error:175})
 }
 p.climateX=p.x;p.climateZ=p.z
 p.events.unshift(crossingText())
 }
 if(prev&&movesOn(prev)&&p.mode==='career')turnAround(p,prev)
 if(chosen==='career')regional(p,prev)
 p.lastPoint=p.time-31
 p.radio=Math.floor(p.time/10800)
 enter();save()
 if(p.assignment)ordersDialog()
 if(chosen==='battle')contactCard()
}
function enter(){
 reel.clear()
 clearDock();cut()
 hullPoses.clear()
 if(p.mode==='battle')p.quota=p.ships.length
 p.ships.forEach(outfit)
 p.double=false;p.foam=true;p.follow=null;p.deepWatch=false
 p.arc=Number.isFinite(p.arc)?clamp(p.arc,0,100):30
 drift=0
 held=0;turnHold=null;deckLook=null;priorView='scope';stern=false
 p.runs=p.runs||[];if(p.shot){p.runs.push(p.shot);p.shot=null}
 exteriorZoom=1;$('outLens').disabled=$('inLens').disabled=false;orbit=-.98;orbitRise=.34
 restoreWar(p)
 if(p.splash&&(!Number.isFinite(p.splash.time)||!Number.isFinite(p.splash.x)||!Number.isFinite(p.splash.z)))p.splash=null
 if(p.escort&&!p.ships[p.guard])recall(p)
 if(p.screen&&!p.ships[p.screen.i])delete p.screen
 $('date').textContent=dateTime().toUTCString().slice(5,16).toUpperCase()
 t=0;thunderAt=12;flashAt=-30;weather={...conditions(p),flash:0};active=true;$('title').hidden=true;$('options').replaceChildren();dlg.close();article.replaceChildren();startSound()
 if(p.mode==='battle')missionDifficulty=p.difficulty
 chosen=p.mode||'patrol';episode=p.episode||0;model=p.model;zone=p.zone;free=p.free;focus=null;scale=6500;zoom=1;magnify(1);lastGauge=[];setRate(p.end?0:1);station('scope');last=performance.now();stamp=0
 if(!p.end)capture(p,true)
 if(p.end)report();else $('toast').hidden=true
}
function goTitle(){inspector?.hide();save();active=false;dlg.close();article.replaceChildren();mix(p,false);$('title').hidden=false;title()}
function title(){
 portCache=null
 $('options').innerHTML=(read(0)?'<button id="resume" class="gold">Continue '+(read(0)?.mode==='career'?'career':'game')+' <i>›</i></button>':'')+'<button id="new" class="'+(read(0)?'':'gold')+'">New career <i>›</i></button><button id="encounter">Missions <i>›</i></button><button id="loadGame">Load game <i>›</i></button><button id="manual">Captain’s manual <i>›</i></button>'
 $('options').insertAdjacentHTML('beforeend','<button id="fleetBook">Ship gallery <i>›</i></button><button id="hallLink">Hall of fame <i>›</i></button>')
 $('fleetBook').onclick=shipBook;$('encounter').onclick=scenarios;$('hallLink').onclick=records
 $('new').onclick=()=>{chosen='career';free=false;setup()};$('loadGame').onclick=()=>slots(false);$('manual').onclick=()=>manual()
 if($('resume'))$('resume').onclick=()=>restore(read(0))
}
function open(title,html,paper=false){
 if(active)clearDock()
 turnHold=null
 drawer()
 held=0;dlg.classList.toggle('paper',paper);article.innerHTML='<h2>'+title+'</h2>'+html
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
$('close').onclick=()=>dlg.close()
function setup(){
 open('New career','<small>01 &nbsp; / &nbsp; Select a submarine</small><div class="boats">'+fleet.map((b,i)=>'<button data-boat="'+i+'" class="'+(i===model?'on':'')+'"><small>'+b.role+'</small><svg viewBox="0 0 160 55" fill="currentColor"><g transform="translate('+((2-i)*8)+',0) scale('+(0.8+i*.1)+',1)"><path d="M3 32Q8 24 61 24L66 13H85L89 24Q112 24 149 31L157 19V42L148 35Q115 43 41 41Q6 40 3 32M72 14V3H79V6H75V14M82 14V7H84V14"/><path d="M16 45H135L120 47H29"/></g></svg><strong>'+b.name+'</strong><small>'+b.max+' kt · '+b.sub+' kt ↓</small><small>'+b.stores+' torpedoes</small><small>'+['Light AA gun','Single 20 mm AA','Twin 20 mm AA'][i]+'</small><small>'+batteryTime(100,discharge(b,b.sub))+' at '+b.sub+' kt ↓</small></button>').join('')+'</div><label>02 &nbsp; / &nbsp; Starting area</label><select id="area">'+zones.map((s,i)=>'<option value="'+i+'" '+(i===zone?'selected':'')+'>'+s.name+'</option>').join('')+'</select><label>03 &nbsp; / &nbsp; Conditions</label><div id="setupTime"><div><label>Watch begins</label><select id="when"><option value="0">Dawn · 05:40</option><option value="1">Noon · 12:00</option><option value="2">Dusk · 18:15</option><option value="3">Night · 23:00</option></select></div><div><label>Difficulty</label><select id="challenge"><option value="0">Easy</option><option value="1" selected>Normal</option><option value="2">Advanced</option><option value="3">Ultimate</option></select></div></div><p id="brief">June 1940 – May 1945 · Complete assignments, earn promotions and choose shore leave between patrols.</p><button id="sail" class="gold full">Start career &nbsp; ›</button>')
 captainField()
 document.querySelectorAll('[data-boat]').forEach((b:any)=>b.onclick=()=>{model=+b.dataset.boat;document.querySelector('.boats .on').classList.remove('on');b.classList.add('on');startSound();cue()})
 $('sail').onclick=()=>{zone=+$('area').value;fresh()}
}
function manual(i=0){
 let chapter=book[i]
 open('Captain’s manual','<div id="reader"><div id="chapters">'+book.map(([title],j)=>'<button data-page="'+j+'" class="'+(i===j?'on':'')+'">'+pad(j+1)+' &nbsp; '+title+'</button>').join('')+'</div><div><h3>'+chapter[1]+'</h3>'+chapter[2].split('|').map(v=>'<p>'+v+'</p>').join('')+'<div class="row"><button id="back" '+(!i?'disabled':'')+'>‹ Previous</button><small>'+pad(i+1)+' / '+book.length+'</small><button id="next">'+(i===book.length-1?'Close':'Next ›')+'</button></div></div></div>',true)
 document.querySelectorAll('[data-page]').forEach((b:any)=>b.onclick=()=>manual(+b.dataset.page))
 $('back').onclick=()=>manual(i-1);$('next').onclick=()=>i===book.length-1?dlg.close():manual(i+1)
}
function restore(q){
 let finite=a=>Number.isFinite(a),point=s=>s&&finite(s.x)&&finite(s.z)&&!outside(s.x,s.z)
 if(q?.assignment?.service!=null&&!voyages[q.assignment.service])return open('Invalid save','Unknown assignment.')
 if(!q||q.version!==2||!point(q)||!point(q.base)||!Number.isInteger(q.model)||!fleet[q.model]||!Number.isInteger(q.zone)||!zones[q.zone]||!Array.isArray(q.events)||!Array.isArray(q.ships)||(q.ships.length<1||q.ships.length>100)||!q.ships.every((s,i)=>point(s)&&s.i===i&&[s.course,s.goal,s.hp,s.pace,s.change,s.flee,s.flash].every(finite))||!['time','heading','speed','depth','throttle','course','dive','hull','battery','fuel','bearing','score','kills','patrol','torps','rounds','ready','quota'].every(k=>finite(q[k]))||q.time<0||q.time>1e10||q.speed< -5||q.throttle< -5||q.throttle>20||q.speed>20||q.way&&!point(q.way)||q.shot&&(!Number.isInteger(q.shot.i)||!q.ships[q.shot.i]||!finite(q.shot.when)||!finite(q.shot.damage))||!['','Patrol complete','Hull breached','Power lost','Out of stores','Lost on the shoal','Window missed','Courier exposed','War ended'].includes(q.end))return open('Invalid save','Choose a compatible Eternal Patrol: Adriatic save.')
 const legacy=!q.crew&&!q.command,restow=q.stowage!==2
 q={...systems(q),...commission(),...q,captain:captainName(q.captain)}
 if(q.hulls!==hullRevision)refit(q)
 if(!sys.validPlant(q.systems))delete q.systems
 if(!validOrder(q.first))delete q.first
 // Older patrols split the torpedoes evenly between two tubes at each end.
 if(restow&&Number.isInteger(q.torps)){q.stowage=2;q.bank=sys.stow(q.torps);q.racks=sys.load(q.bank)}
 if(!validBattle(q.battle))delete q.battle
 if(legacy)populate(q)
 for(const key of ['crew','watch','relief','automatic','spirits','medic','commended'])delete q[key]
 if(q.debris===false&&q.decoys===2)q.decoys=0
 if(!Number.isInteger(q.mark)||!q.ships[q.mark])q.mark=-1
 if(!Array.isArray(q.leaks)||q.leaks.length!==5||!q.ships.every(s=>Number.isInteger(s.type)&&s.type>=0&&s.type<classes.length&&typeof s.name==='string'&&Number.isInteger(s.line)&&s.line>=0&&s.line<48&&finite(s.progress)))return open('Invalid save','Missing compartment or traffic data.')
 if(q.prisoners!=null&&(!Array.isArray(q.prisoners)||q.prisoners.length>100||!q.prisoners.every(g=>g&&typeof g.name==='string'&&Number.isInteger(g.count)&&g.count>0&&g.count<=8)))return open('Invalid save','Survivor roster incomplete.')
 for(const key of ['slicks','launches','washTrack'])if(q[key]!=null&&(!Array.isArray(q[key])||!q[key].every(v=>v&&point(v)&&finite(v.time))))return open('Invalid save','Surface positions incomplete.')
 restoreWar(q)
 if(q.crossing&&(!point(q.crossing)||!finite(q.crossing.at)||typeof q.crossing.route!=='string'))q.crossing=null
 if(q.cmd&&!validCommand(q.cmd))delete q.cmd
 if(q.assignment?.lesson&&(!point(q.assignment.lesson.from)||!q.ships[q.assignment.lesson.guard]||![0,1,2,3].includes(q.assignment.lesson.step)||q.assignment.lesson.step>0&&!finite(q.assignment.lesson.course)||![q.assignment.lesson.since,q.assignment.lesson.depth].every(finite)))delete q.assignment.lesson
 if(q.yards&&!Object.values(q.yards).every((j:any)=>j&&[j.at,j.loss,j.days,j.wear].every(finite)&&j.days>0&&j.wear>=0&&j.wear<=1&&j.loss>=0&&j.loss<=100))q.yards={}
 if(q.patch&&(!finite(q.patch.left)||!Number.isInteger(q.patch.room)||!rooms[q.patch.room]))q.patch=null
 if(!Array.isArray(q.history)||!q.history.every(r=>r&&Array.isArray(r.log)))q.history=[]
 if(!Number.isInteger(q.chosenOrder)||!voyages[q.chosenOrder])delete q.chosenOrder
 if(q.assignment?.service!=null&&!voyages[q.assignment.service])return open('Invalid save','Unknown service assignment.')
 if(q.assignment&&(!point(q.assignment.point)||!Array.isArray(q.assignment.route)||!q.assignment.route.every(point)))return open('Invalid save','Invalid orders.')
 if(q.ships.some(s=>s.control&&[s.control.cells,s.control.holes].some(a=>a!=null&&(!Array.isArray(a)||a.length!==10||!a.every(v=>finite(v)&&v>=0)))))return open('Invalid save','Invalid flood levels.')
 for(const s of q.ships){
 s.observed=s.observed||0
 if(s.reports!=null&&(!Array.isArray(s.reports)||s.reports.length>5||!s.reports.every(v=>point(v)&&finite(v.time)&&finite(v.error??0)&&finite(v.hits??0))))delete s.reports
 if(s.join&&(!point(s.join)||!finite(s.join.progress)||typeof s.join.destination!=='string'))delete s.join
 if(s.radioOrder&&(!point(s.radioOrder)||!finite(s.radioOrder.at)))delete s.radioOrder
 if(s.coverReport&&(!point(s.coverReport)||!finite(s.coverReport.time)))delete s.coverReport
 if(!Array.isArray(s.decisions))delete s.decisions
 if(!Array.isArray(s.options))delete s.options
 delete s.pilot;delete s.intent
 }
 
 if(!Array.isArray(q.route)||!q.route.every(point))q.route=[]
 if(![q.reports,q.trail,q.wrecks].every(list=>Array.isArray(list)&&list.every(point)))return open('Invalid save','Chart entries missing.')
 if(q.mode==='battle'&&(!Number.isInteger(q.episode)||!episodes[q.episode]))return open('Invalid save','Encounter missing')
 if(![q.front,q.start,q.air,q.trim,q.gunReady,q.dayOffset,q.tonnage,q.careerTons].every(finite)||q.front<0||q.front>=12||!Array.isArray(q.reports)||!Array.isArray(q.wrecks)||!Array.isArray(q.trail)||![q.racks,q.flood,q.closed,q.bank].every((r,i)=>Array.isArray(r)&&r.length===[4,5,4,2][i])||!q.racks.every(finite)||!q.flood.every(finite)||!q.bank.every(finite))return open('Invalid save','Choose an exported save file.')
 if(!Array.isArray(q.track)||q.track.length>60||!q.track.every(t=>point(t)&&finite(t.heading)))q.track=[]
 if(q.ground&&(!finite(q.ground.elapsed)||typeof q.ground.working!=='boolean'))q.ground=null
 restoreStranding(q)
 if(q.fade&&(!point(q.fade.from)||!point(q.fade.to)||!finite(q.fade.time)))q.fade=null
 if(q.runs&&(!Array.isArray(q.runs)||q.runs.length>5||!q.runs.every(r=>r&&point(r.from)&&point(r.to)&&[r.damage,r.start,r.when].every(finite)&&r.start<r.when)))return open('Invalid save','Invalid passage data.')
 if(q.shot&&(!point(q.shot.from)||!point(q.shot.to)||!finite(q.shot.start)))q.shot=null
 queue=false;$('queue').classList.remove('on');q.tilt=finite(q.tilt)?clamp(q.tilt,-.23,.23):0;p=q;enter()
 if(p.mode==='career'&&p.patrol<=2&&p.assignment&&!p.assignment.intro&&!p.assignment.done&&!p.end&&!p.kills){
 open('New opening patrols','<p>Keep this voyage, or restart this patrol at a convoy crossing with a fresh boat. Restarting replaces the autosave. Numbered slots are unchanged.</p><div class="row"><button id="keepWatch">Continue voyage</button><button id="newWatch" class="gold">Restart on station</button></div>')
 $('keepWatch').onclick=()=>dlg.close()
 $('newWatch').onclick=()=>{const difficulty=p.difficulty;p.leave=0;fresh(p.patrol,p.score);p.difficulty=difficulty;save()}
 }
 if(p.way&&!p.end&&!p.ground&&!plot([p.way,...p.route].filter(o=>!o.auto)))halt()
}
function slots(write){
 open(write?'Save game':'Load game',[1,2,3].map(i=>'<button class="slot" id="slot'+i+'"><b>0'+i+'</b><span></span></button>').join('')+'<button id="file" class="full">'+(write?'Export JSON':'Import JSON')+'</button>')
 for(let i=1;i<=3;i++){
 let b=$('slot'+i),q=read(i)
 b.querySelector('span').textContent=q?commandLabel(q)+fleet[q.model].name+' · '+zones[q.zone].name+' · Patrol '+q.patrol:'Empty slot'
 b.disabled=!write&&!q;b.onclick=()=>{
 if(!write)return restore(q)
 if(q&&!b.dataset.confirm){b.dataset.confirm='yes';b.querySelector('span').textContent='Overwrite? Select again';return}
 if(save(i)){dlg.close();toast('Saved to slot '+i)}
 }}
 $('file').onclick=()=>{if(!write)return $('load').click()
 const a=document.createElement('a');a.href='data:application/json,'+encodeURIComponent(JSON.stringify({...p,...deckLook,hulls:hullRevision}));a.download='Eternal-Patrol-Adriatic.json';a.click()}
}
$('load').onchange=async e=>{try{restore(JSON.parse(await e.target.files[0].text()))}catch{open('Invalid save','Choose an exported game file.')}e.target.value=''}
function menu(){
 open('Watch menu','<div class="row"><button id="returnGame" class="gold">Resume</button><button id="saveGame">Save game</button><button id="loadGame">Load game</button><button id="manual">Captain’s manual</button><button id="home">Main menu</button></div><button class="full" id="oceanMode">'+oceanLabel()+'</button><p>'+(p.mode!=='career'&&read(0)?.mode==='career'?'Career autosave protected. Save this mission to a numbered slot to resume it later.':'Automatic saves are local to this browser. Export a file to keep a separate copy.')+'</p>')
 if(!p.captain&&p.mode!=='training'){
 article.insertAdjacentHTML('beforeend','<button class="full" id="nameLegacy">Name this captain</button>')
 $('nameLegacy').onclick=()=>{
 open('Service record','<button class="gold full" id="setCaptain">Save name</button>')
 captainField()
 $('setCaptain').onclick=()=>{p.captain=selectCaptain();save();menu()}
 }
 }
 article.insertAdjacentHTML('beforeend','<div class="row"><button id="photo">Photo mode</button><button id="cinema"></button></div>')
 article.insertAdjacentHTML('beforeend','<button class="full" id="music"></button>')
 const musicLabel=()=>$('music').textContent='Music · '+(scoreEnabled()?'On':'Off')
 musicLabel();$('music').onclick=()=>{scoreEnabled(!scoreEnabled());musicLabel()}
 $('photo').onclick=()=>watchFilm()
 const label=()=>$('cinema').textContent='Torpedo camera · '+(cinema?'On':'Off')
 label();$('cinema').onclick=()=>{cinema=!cinema;label();try{localStorage.setItem('aw-film',String(+cinema))}catch{}}
 article.insertAdjacentHTML('beforeend','<button id="voiceBtn" class="full"></button>')
 const calls=()=>$('voiceBtn').textContent='Spoken reports · '+(voice()?'On':'Off')
 calls();$('voiceBtn').onclick=()=>{voice(!voice());calls()}
 article.insertAdjacentHTML('beforeend','<button id="recent" class="full">Watch replay</button><div class="row"><button id="focusDown">Focus −</button><button id="focusReset"></button><button id="focusUp">Focus +</button></div>')
 $('recent').disabled=reel.frames.length<2
 $('recent').onclick=playReel
 const adjustFocus=step=>{p.glass=step?clamp((p.glass||0)+step,0,10):0;$('focusReset').textContent=p.glass?'Focus · '+p.glass*300+' m':'Auto focus'}
 $('focusDown').onclick=()=>adjustFocus(-1);$('focusUp').onclick=()=>adjustFocus(1);$('focusReset').onclick=()=>adjustFocus(0);$('focusReset').textContent=p.glass?'Focus · '+p.glass*300+' m':'Auto focus'
 configure(article,water=>{if(enhanced!==water)$('oceanMode').click()})
 $('oceanMode').onclick=()=>{
 enhanced=!enhanced;$('oceanMode').textContent=oceanLabel()
 try{localStorage.setItem('aw-ocean',enhanced?'spectral':'light')}catch{}
 }
 $('returnGame').onclick=()=>dlg.close();$('saveGame').onclick=()=>slots(true);$('loadGame').onclick=()=>slots(false);$('manual').onclick=()=>manual();$('home').onclick=goTitle
}
$('menu').onclick=menu
$('register').onclick=harbourBook
$('outlook').onclick=()=>{
 const rows=outlook(p).map(({minutes,w,ship,boat})=>'<div><b>'+(minutes?'+'+minutes+' min':'Now')+'</b><span>'+w.name+'</span><span>'+distance(Math.round(ship/50)*50)+'</span><span>'+distance(Math.round(boat/50)*50)+'</span></div>').join('')
 open('Local forecast','<small>'+clock()+' · At your present position</small><section id="outlookTable"><div><b>Time</b><span>Sea</span><span>Ship</span><span>Sub</span></div>'+rows+'</section><p>Ship gives your lookout’s recognition range. Sub estimates how far a lookout can spot you on the surface. Islands block sight. Sound can still give you away.</p><button id="limits" class="full">'+(p.showSight?'Hide':'Show')+' sight circles on chart</button>')
 $('limits').onclick=()=>{p.showSight=!p.showSight;dlg.close()}
}
$('log').onclick=()=>{
 open('Ship’s log','<small id="score"></small><div id="events"></div>')
 const radio=document.createElement('button')
 radio.id='openSignals';radio.textContent='Radio traffic';radio.className='full';$('score').after(radio)
 radio.onclick=()=>{
 open('Radio traffic','<small id="freq"></small><article id="signals"></article><button id="backLog">Ship’s log</button>')
 $('freq').textContent=clock()+' · '+conditions(p).name
 for(const line of [dispatch(),portNotice(p),...(p.signals||[])].filter(Boolean)){
 const el=document.createElement('p');el.textContent=line;$('signals').append(el)
 }
 $('backLog').onclick=()=>$('log').click()
 }
 $('score').textContent=commandLabel(p)+boat().name+' · Patrol '+pad(p.patrol)+' · '+p.score+' points · '+p.tonnage+' tons · '+(p.mode==='career'?'Standing '+commandOf(p,year()).standing+'/5 · ':'')+clock()
 for(let event of p.events){let el=document.createElement('p');el.textContent=String(event);$('events').append(el)}
}
function report(){
 open(p.end,'<p id="tally"></p><div class="row"><button class="gold" id="again">'+(p.end==='Patrol complete'||movesOn(p)?'Next patrol':'Retry patrol')+'</button><button id="home">Main menu</button></div>')
 $('tally').textContent=commandLabel(p)+'Patrol '+pad(p.patrol)+' · '+p.kills+' ships sunk · '+(p.downed?p.downed+' aircraft shot down · ':'')+p.score+' career points · '+p.careerTons+' tons · '+p.rank+' · '+p.medals+(p.medals===1?' medal. ':' medals. ')+(p.saved?p.saved+' rescued · ':'')+(p.receipt||'')
 const over=p.mode==='career'&&(p.end==='War ended'||dateTime().getTime()>=Date.UTC(1945,4,8)),ended=over||relieved(p)
 const lost=p.mode==='career'&&losses.includes(p.end)&&movesOn(p)
 if(p.mode==='career'){
 const c=commandOf(p,year())
 $('tally').insertAdjacentHTML('afterend','<section id="verdict"><div><small>Standing with Command</small><strong>'+standingLabel(c)+'</strong></div><div><small>Yard credits</small><strong>'+c.credits+'</strong></div><div><small>Tonnage · review after patrol '+c.review+'</small><strong>'+progress(c)+'</strong></div></section><div id="verdictNotes"></div>')
 for(const line of p.review||[]){const el=document.createElement('p');el.textContent=line;$('verdictNotes').append(el)}
 }
 if(p.mode==='career'&&p.assignment&&!ended&&movesOn(p)){
 $('verdictNotes').insertAdjacentHTML('afterend',(lost?'<p>Survivor leave · '+survivorLeave+' days before a replacement boat is ready.</p>':'')+'<label '+(lost?'hidden':'')+'>Shore leave</label><select id="shore" '+(lost?'hidden':'')+'><option value="1">One day</option><option value="14" selected>Two weeks</option><option value="60">Two months</option><option value="120">Four months</option></select><label>Next command</label><select id="nextBoat">'+fleet.map((v,j)=>'<option value="'+j+'" '+(j===p.model?'selected':'')+'>'+v.name+'</option>').join('')+'</select>')
 }
 if($('shore')){
 $('shore').value=String(p.leave??14);$('nextBoat').value=String(p.nextModel??p.model)
 $('nextBoat').insertAdjacentHTML('afterend','<p id="repairForecast"></p>')
 const forecast=()=>{
 const status=readiness(p,+$('nextBoat').value,lost?survivorLeave:+$('shore').value)
 $('repairForecast').textContent=status.remain?'Temporary plates · '+status.hull+'% hull at departure · '+status.remain+' more days for full repair. Extend leave or change boats.':'Full overhaul complete by departure · 100% hull'
 }
 $('nextBoat').addEventListener('change',forecast);$('shore').addEventListener('change',forecast);forecast()
 }
 if(p.mode==='career'&&(ended||movesOn(p))){
 $('verdictNotes').insertAdjacentHTML('afterend','<button id="office" class="full">Naval station · Yard shop, orders &amp; archive</button>')
 $('office').onclick=()=>office(ended)
 }
 if(p.assignment?.service!=null&&p.mode==='patrol')$('again').textContent='Play again'
 if(ended){$('again').textContent=over?'End career · May 1945':'End career · Relieved of command';$('office').textContent='Years at sea · Play career film'}
 if(['training','battle'].includes(p.mode))$('again').textContent='Play again'
 $('again').parentNode.insertAdjacentHTML('beforeend','<button id="track">Battle replay</button>')
 $('track').onclick=replay
 $('again').onclick=()=>{if(ended)return goTitle();if(['training','battle'].includes(p.mode))return fresh(1,0,!!p.convoyDrill)
 if(p.mode==='patrol'&&p.assignment?.service!=null){service=p.assignment.service;return fresh()}
 if(p.mode==='career'&&!movesOn(p)&&p.assignment?.service!=null)p.chosenOrder=p.assignment.service
 if($('shore')){p.leave=+$('shore').value;model=+$('nextBoat').value;const remaining=(Date.UTC(1945,4,8)-dateTime().getTime())/1000;if(remaining<=(lost?survivorLeave:p.leave)*86400){p.time+=remaining;return finish('War ended')}}
 const next=movesOn(p)||p.end==='Patrol complete';if(next&&p.mode==='career')zone=(zone+1)%zones.length;fresh(p.patrol+Number(next),p.score)};$('home').onclick=goTitle
}
function offerCompletion(){
 if(p.end||!home())return
 p.staying=true
 setRate(1)
 open('Mission complete','<p id="afterAction"></p><div class="row"><button id="stayOn" class="gold">Continue playing</button><button id="endNow">Finish patrol</button></div>')
 $('afterAction').textContent=p.kills+' of '+p.quota+' sunk. Stay for rescues or exploration. Choose Finish on the chart whenever you’re ready to file your report.'
 $('stayOn').onclick=()=>dlg.close()
 $('endNow').onclick=()=>finish('Patrol complete')
}
function finish(msg){if(p.end===msg)return;capture(p,true);cut();setRate(0);p.runs=[];p.end=msg;p.speed=0;p.way=null
 if(p.mode==='career'){
 p.review=settle(p,msg,year())
 if(movesOn(p)&&msg!=='Patrol complete'){
 const lost=losses.includes(msg)
 landSurvivors()
 if(lost){p.hull=0;if(p.yards)delete p.yards[p.model]}else{p.careerTons+=p.tonnage;p.score+=p.prize||0;bookYard(p)}
 p.bulletin=dispatch();archive(p,dateTime().toISOString().slice(0,10),lost?'Boat lost':'Orders not carried out')
 if(relieved(p))remember()
 }
 }
 if(msg==='Patrol complete'){
 landSurvivors()
 p.score+=Math.round((p.prize??100*p.kills)+75*(p.downed||0)+p.hull+(p.assignment?120:0)+50*(p.difficulty-1)+(p.unreliable?40:0));p.careerTons+=p.tonnage;if(p.hull>=90)p.medals++;if(p.mode==='career'){bookYard(p);p.bulletin=dispatch();archive(p,dateTime().toISOString().slice(0,10))}if(p.mode!=='training')remember();if(p.mode==='career'){p.receipt='Returned with '+Math.round(p.hull)+'% hull · '+(p.yards[p.model]?.days||0)+' days in the yard. Stores replenished before departure.'}else resupply('Home base')
 try{localStorage.setItem('aw-best',String(Math.max(p.score,Number(localStorage.getItem('aw-best'))||0)))}catch{}
 }record(msg);save();losses.includes(msg)?watchLoss():report()}
const stationButtons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-station]'))
const listeningAngle=()=>stationName==='view'?p.heading+orbit/rad:p.bearing
const optical=()=>stationName==='flak'||stationName==='deck'||stationName==='scope'||stationName==='bridge'||stationName==='view'
let deckLook=null,drift=0
function adjustGun(metres){
 p.arc=clamp(p.arc+metres/16.2,0,100);stamp=0
}
function glass(){
 if(stationName!=='deck')return
 magnify(zoom===1?3:1)
 $('deckLabel').textContent=zoom===3?'Lower sight':'Sight 3×'
 $('deckLabel').setAttribute('aria-pressed',String(zoom===3))
 drift=0;stamp=0;cue(480,250,.1,.1)
}
$('deckLabel').onclick=glass
let lensWet=false,exteriorZoom=1,queue=false,panel=false,orbit=-.98,orbitRise=.34,weather:any,thunderAt=12,flashAt=-30,priorView='scope',stern=false
function drawer(show=false){
 $('locker').hidden=!show;$('stations').setAttribute('aria-expanded',String(show))
}
$('aaOrder').onclick=()=>{p.holdAA=!p.holdAA;record(p.holdAA?'AA crew · hold fire':'AA crew · automatic defence');save()}
$('stations').onclick=()=>drawer($('locker').hidden)
document.addEventListener('pointerdown',e=>{if(!(e.target as Element).closest('#locker,#stations'))drawer()})
$('locker').addEventListener('click',()=>drawer())
$('returnPort').onclick=()=>{
 if(!home()||p.end)return
 if(['training','battle'].includes(p.mode))return offerCompletion()
 if(p.assignment?.intro)return finish('Patrol complete')
 sailBase()
}
const surfaced=()=>p.depth===0&&p.dive===0
function syncNav(){
 const surface=surfaced()
 if($('scope').hidden===surface)return
 $('scope').hidden=surface
 $('bridge').hidden=$('deck').hidden=$('flak').hidden=!surface
}
function syncWatch(){
 syncNav()
 if(stationName==='scope'&&surfaced())station('bridge')
 else if(['bridge','deck','flak'].includes(stationName)&&!surfaced())station('scope')
}
function station(name){
 if(name!=='chart')inspector?.hide()
 if(name!=='view'){p.follow=null;p.deepWatch=false}
 drawer()
 syncNav()
 if(name==='scope'&&surfaced())name='bridge'
 if(['deck','bridge','flak'].includes(name)&&!surfaced())return toast('Available when fully surfaced')
 held=0;turnHold=null
 if(stationName==='deck'&&name!=='deck'&&deckLook){p.mountLook=p.bearing;Object.assign(p,deckLook);deckLook=null;drift=0;magnify(1)}
 if(name==='deck'&&stationName!=='deck'){deckLook={bearing:p.bearing,tilt:p.tilt};magnify(1);p.tilt=-.075
 $('deckLabel').textContent='Sight 3×';$('deckLabel').setAttribute('aria-pressed','false')
 try{if(!localStorage.getItem('aw-deck-guide')){
 toast(matchMedia('(pointer:coarse)').matches?'Drag to aim · Sight for precision · Fire to shoot':'Drag to aim · Wheel for range · Right click for sight · Click to fire')
 localStorage.setItem('aw-deck-guide','1')}}catch{}
 }
 if(stationName==='flak'&&name!=='flak')leaveFlak()
 if(name==='flak'&&stationName!=='flak')enterFlak()
 if(name==='view'&&stationName!=='view')priorView=stationName
 $('aheadView').hidden=name!=='bridge'
 $('angles').hidden=name!=='scope';$('deckLabel').hidden=name!=='deck';$('orbitPanel').hidden=name!=='view'
 $('inspect').setAttribute('aria-pressed',String(name==='view'))
 $('inspect').setAttribute('aria-label',name==='view'?'Close exterior':'Inspect submarine')
 $('stations').classList.toggle('on',!['scope','bridge','deck','flak','chart','view'].includes(name))
 main.dataset.mode=name;drag=null
 stationName=name;map=name==='chart';engine=name==='engine';panel=!map&&!engine&&!optical()
 for(let k of ['turn','zoom','shade','sea','quick'])$(k).hidden=!optical()
 $('enginePanel').hidden=!engine;$('panel').hidden=!panel;$('maptools').hidden=!map
 for(let k of ['portWing','starWing','glassRing'])$(k).hidden=name!=='scope'
 main.classList.toggle('optics',name==='scope')
 $('crash').hidden=name!=='bridge'&&name!=='flak'
 $('pd').hidden=name==='flak';$('turn').classList.toggle('off',name==='flak')
 $('quick').hidden=!optical()||name==='view'
 $('up').hidden=['bridge','deck','flak'].includes(name)
 $('zoom').hidden=!optical()||name==='view'||name==='deck'||name==='flak'


 document.body.classList.toggle('realTime',optical())

 stationButtons.forEach(b=>b.classList.toggle('on',b.dataset.station===name))
 main.style.cursor=map||name==='deck'?'crosshair':'grab';swing=null;mouseUI()
 if(optical()&&rate>1)setRate(1)
 if(panel)showPanel()
 if(name==='scope'&&p.tilt<=-.075)p.tilt=0
 p.fixedLook=false
 if(name==='bridge'){magnify(1);p.tilt=-.075}
 else magnify(name==='scope'?1:zoom)
 if(name==='view'){setCamera(false)}

 cue(350,480);stamp=0
}
stationButtons.forEach(b=>b.onclick=()=>station(b.dataset.station))
// Flak gun. The pointer is the sight: move to aim, hold to fire.
let trigger=false,flakLook=null,flakKeys={x:0,y:0},edge={x:0,y:0}
const locked=()=>document.pointerLockElement===main
function holdPointer(){
 if(!matchMedia('(pointer:fine)').matches||locked()||p.end||dlg.open||film)return
 try{(main.requestPointerLock?.() as any)?.catch?.(()=>{})}catch{}
}
// Right click hands the mouse over: to the gun, to the glass, or back to the captain.
let mouseFree=false
const looking=()=>locked()&&(stationName==='scope'||stationName==='bridge')
function toggleMouse(){
 if(stationName==='flak'){
 mouseFree=!mouseFree;trigger=false;edge={x:0,y:0}
 if(mouseFree){if(locked())document.exitPointerLock()}else holdPointer()
 }else if(locked())document.exitPointerLock()
 else{swing=null;holdPointer()}
 mouseUI()
}
function mouseUI(){
 const flak=stationName==='flak',look=looking()
 if(flak)main.style.cursor=mouseFree?'default':'none'
 else if(stationName==='scope'||stationName==='bridge')main.style.cursor=look?'none':'grab'
 $('mouseHint').hidden=!!p?.end||!matchMedia('(pointer:fine)').matches||!flak&&!look
 $('mouseHint').textContent=flak?mouseFree?'Click the view to take the gun again':'Right click · free the mouse':'Mouse look · Right click to stop'
}
function enterFlak(){
 mouseFree=false
 flakLook={bearing:p.bearing,tilt:p.tilt};p.tilt=0;magnify(1)
 trigger=false;flakKeys={x:0,y:0};edge={x:0,y:0}
 const q=nearestPlane(p),f=flakStores(p)
 if(q){p.bearing=az(p,q);f.pitch=clamp(Math.atan2(q.y,dist(p,q)),flakLow,flakTop)}
 else if(!p.manned)p.bearing=wrap(p.heading+180)
 holdPointer()
 toast(matchMedia('(pointer:coarse)').matches?'Drag to aim · Hold Fire':'Mouse to aim · Hold to fire · R new drum · Right click frees the mouse')
}
function leaveFlak(){
 if(flakLook)p.tilt=flakLook.tilt
 flakLook=null;trigger=false;p.manned=false;flakKeys={x:0,y:0}
 if(locked())document.exitPointerLock()
}
document.addEventListener('pointerlockchange',()=>{
 // Esc also releases the mouse. Show the cursor so that every button is in reach.
 if(!locked()){trigger=false;edge={x:0,y:0};if(stationName==='flak')mouseFree=true}
 mouseUI()
})
function sweepFlak(dt){
 const x=(flakKeys.x||(locked()?0:edge.x)),y=flakKeys.y||(locked()?0:edge.y)
 if(x||y)aimAt(p,x*dt*1.25,y*dt*.8)
}
$('manFlak').onclick=()=>station('flak')
$('repairNow').onclick=()=>station('boat')
const pan=q=>Math.sin((az(p,q)-listeningAngle())*rad)
const raidHooks={
 record,call:text=>reply(text),slow:()=>setRate(1),
 warn:(kind,q)=>{logEvent(p,'enemy',kind+' attack',q);signal('alert');setRate(1);stamp=0},
 alarm:s=>alarm(p,s,record),
 down:q=>{logEvent(p,'sink',planeOf(q).name+' shot down',q);stamp=0},
 sound:(kind,q)=>{
 if(kind==='burst'){for(let j=0;j<4;j++)setTimeout(()=>soundEvent('flak',30,0),j*125);return}
 soundEvent({bomb:'charge',crash:'charge',hit:'hit'}[kind]||kind,Math.hypot(dist(p,q),q.y||0),pan(q))
 },
 hit:(amount,kind,q)=>{
 const loss=has(p,'plates')?Math.max(1,Math.round(amount*.8)):amount
 p.impact={time:p.time,kind,name:'Aircraft',x:q.x,z:q.z,to:{x:q.x,z:q.z},level:0,loss}
 p.hull-=loss
 if(loss>=6)casualty(sys.impactZone(p,p.impact),loss)
 soundEvent(kind==='Torpedo hit'?'torpedo':'hit');setRate(1)
 logEvent(p,'damage',kind,q);record(kind+' · hull −'+loss+'%')
 }
}
$('quietNow').onclick=slowForSilence
function slowForSilence(){
 if(p.end||p.ground)return
 if(p.way)p.routeMode=3
 const order=clamp(p.throttle,-quietSpeed,quietSpeed)
 if(order===p.throttle)return
 p.throttle=order
 stamp=0;record('Slow to '+order+' kt')
}
function quietControl(button){
 const slow=Math.abs(p.throttle)<=quietSpeed
 button.disabled=slow
 button.textContent=!slow?'Slow to 3 kt':runningQuiet(p)?'Silent running':'Slowing…'
 button.classList.toggle('on',slow&&runningQuiet(p))
}
$('crash').onclick=()=>dive(36)
function setCamera(rear){
 p.follow=null;p.deepWatch=false;stern=rear;orbit=rear?0:-.98;orbitRise=rear?.15:.34
 $('wide').classList.toggle('on',!rear);$('stern').classList.toggle('on',rear)
}
const returnView=()=>!surfaced()&&['deck','bridge','flak'].includes(priorView)?'scope':priorView
$('inspect').onclick=()=>station(stationName==='view'?returnView():'view')
$('wide').onclick=()=>setCamera(false);$('stern').onclick=()=>setCamera(true)

$('align').onclick=()=>{turnHold=null;held=0;p.fixedLook=true;command(0,p.bearing+(p.aft?180:0));stamp=0;toast((p.aft?'Stern':'Bow')+' to '+deg(p.bearing))}
$('aheadView').onclick=()=>{p.bearing=p.heading;p.tilt=-.075;p.fixedLook=false;stamp=0}
$('setScope').onclick=()=>editOrder(3)
$('level').onclick=()=>dive(Math.round(p.depth))
$('drift').onclick=()=>{
 if(!decoy(p))return toast('Cannot divert this attack · manoeuvre')
 logEvent(p,'clear','Decoy deployed')
 soundEvent('splash');reply('Decoy away!');record('Decoy away · escort diverted')
}
function rescueGroups(){
 return targets.filter(s=>s.visible&&s.sunk!=null&&s.people&&!s.rescued&&p.time-s.sunk>=12&&p.time-s.sunk<sceneTime(s)&&s.d<1600)
 .map(s=>({...muster(s,p.time),s,left:Math.ceil(sceneTime(s)-p.time+s.sunk)}))
}
function rescueOrders(q){
 const range=dist(p,q)
 open('Rescue approach','<small>'+q.s.people+' survivors · '+q.left+' s remaining</small><h2>'+deg(az(p,q))+' · '+distance(range)+'</h2><p>Surface within 180 m at 3 kt or slower. The group is drifting. Check the approach for wreckage and burning oil.</p><div class="row"><button id="pickup" class="gold">Recover now</button><button id="closeRescue">Back to chart</button></div>')
 $('pickup').onclick=()=>{
 dlg.close()
 if(range>180||p.depth>0||Math.abs(p.speed)>3)return toast('Surface within 180 m · 3 kt or less')
 recoverGroup(p.ships[q.s.i])
 }
 $('closeRescue').onclick=()=>dlg.close()
}
function nearbyLoss(){
 const scenes=targets.filter(s=>s.sunk!==null&&s.visible&&s.d<(p.depth>10.55?220:1600)&&p.time-s.sunk<(p.depth>10.55?duration(s):sceneTime(s)))
 return scenes.find(s=>s.i===p.follow)||scenes.sort((a,b)=>Number(!!a.rescued)-Number(!!b.rescued)||a.d-b.d)[0]
}
$('deepView').onclick=()=>{p.deepWatch=!p.deepWatch;stamp=0}
$('sceneView').onclick=()=>{
 if(p.follow!=null){if(p.depth>10.55)setCamera(false);else station(returnView());return}
 const s=nearbyLoss()
 if(!s)return
 station('view');p.follow=s.i;p.deepWatch=p.depth>10.55;stern=false;orbit=(s.course-p.heading)*rad+1.24;orbitRise=.19
}
function aboard(){
 return (p.prisoners||[]).reduce((n,g)=>n+g.count,0)
}
function landSurvivors(){
 const n=aboard()
 if(n){p.landed=(p.landed||0)+n;p.prisoners=[];record(n+' survivors transferred ashore')}
 return n
}
$('captives').onclick=()=>{
 const groups=p.prisoners||[]
 const safe=p.depth===0&&Math.abs(p.speed)<=3&&!p.end
 open('Survivors in custody · '+aboard(),'<p>Rescued this patrol · '+(p.saved||0)+' &nbsp; Ashore · '+(p.landed||0)+' &nbsp; Released · '+(p.released||0)+'</p><p>Surface within 180 m of a sinking ship and slow to 3 kt to rescue survivors. Dock to transfer everyone ashore, or release a group in a lifeboat while surfaced at 3 kt or less.</p>'+groups.map((g,i)=>'<div class="row"><strong class="source"></strong><button data-lower="'+i+'" '+(safe?'':'disabled')+'>Release in lifeboat</button></div>').join(''))
 article.querySelectorAll('.source').forEach((el,i)=>el.textContent=groups[i].name+' · '+groups[i].count)
 article.querySelectorAll('[data-lower]').forEach((el:any)=>el.onclick=()=>{
 const i=+el.dataset.lower,g=groups[i]
 if(!safe||!g)return
 if(!el.dataset.confirm){el.dataset.confirm='yes';el.textContent='Confirm release · '+g.count;return}
 const q=[90,-90,65,-65,115,-115].map(a=>move(p,p.heading+a,22)).find(q=>!land(q.x,q.z)&&!p.ships.some(s=>s.sunk===null&&dist(s,q)<76*classes[s.type].span)&&!(p.slicks||[]).some(v=>dist(v,q)<v.limit+5)&&!(p.launches||[]).some(v=>dist(v,q)<6))
 if(!q){el.textContent='Move to clear water';return}
 groups.splice(i,1);p.released=(p.released||0)+g.count
 ;(p.launches??=[]).push({...q,time:p.time,count:g.count,heading:p.heading})
 dlg.close();station('view');setCamera(false);orbit=(az(p,q)-p.heading)*rad+1.23;orbitRise=.32;record(g.count+' survivors released in a lifeboat');stamp=0
 })
}
$('rescue').onclick=()=>{
 const q=nearbyLoss();if(q)recoverGroup(p.ships[q.i])
}
function recoverGroup(s){
 if(p.end||!s?.people||s.rescued||p.time-s.sunk<12||p.time-s.sunk>=sceneTime(s))return
 const point=muster(s,p.time)
 if(p.depth>0||Math.abs(p.speed)>3||dist(p,point)>180)return toast('Surface · 3 kt or less · '+deg(az(p,point))+' · '+distance(dist(p,point))+' / 180 m')
 ;(p.prisoners??=[]).push({name:identity(s),count:s.people})
 s.rescued=true;p.saved=(p.saved||0)+s.people;p.score+=s.people*10
 record(s.people+' survivors aboard · +'+s.people*10+' pts');reply('Survivors aboard.')
}
$('pd').onclick=()=>dive(8);$('up').onclick=()=>dive(0)
function sailBase(){
 if((p.route.at(-1)||p.way)?.port==='Rendezvous'){halt();return}
 if(p.assignment&&p.assignment.service!==8&&p.assignment.done&&dist(p,p.assignment.point)<500)return castOff()
 station('chart');focus=null;if(plot([{...p.base,port:'Rendezvous'}]))setRate(60)
}
for(const id of ['serviceAct','extraAct'])$(id).onclick=()=>{
 if(!collect(p,id==='extraAct'))return
 halt();if(p.assignment.boarding){record('Hold position · transfer underway');save();return}
 record(p.assignment.bonus?'Three additional people aboard · +75':'Assignment complete · return to port')
 reply('Assignment complete.');save()
}
$('recover').onclick=()=>{
 if(!p.ground||p.end)return
 p.ground.working=true;p.dive=0;setRate(1);depthSound(false);record('Refloating · reversing along track')
}
function resupply(port){
 if(p.escort)recall(p)
 delete p.raid;p.raidIn=280;refillFlak(p);delete p.war;delete p.aa
 p.runs=[];p.fade=null
 p.plates=2;p.patch=null;p.decoys=2;harbourRest(p)
 const delay=p.mode==='career'?(p.fronts?.[port]||0):0
 const before=[p.torps,p.rounds,Math.round(p.fuel),Math.round(p.hull)]
 p.torps=Math.max(p.torps,boat().stores-delay);p.rounds=Math.max(p.rounds,24-3*delay);p.air=p.hull=p.battery=p.fuel=100
 p.bank=sys.stow(p.torps);p.racks=sys.load(p.bank);delete p.first;p.aft=false;p.flood.fill(0);p.closed.fill(false);delete p.systems;p.party=p.fire=-1;p.trim=0;p.ready=p.gunReady=0
 const transferred=landSurvivors()
 record('Resupplied · '+port);cue(340,750,.7)
 p.receipt=(transferred?transferred+' survivors ashore · ':'')+'Fuel '+before[2]+'% → 100% · Hull '+before[3]+'% → 100% · Torpedoes '+before[0]+' → '+p.torps+' · Shells '+before[1]+' → '+p.rounds+(delay?' · Local shortage from shipping losses':'')
 save()
}
function yardShop(done){
 open('Yard shop','<div id="shop"></div><button id="shopDone" class="full gold">Cast off</button>')
 shopList(p,$('shop'),()=>{save();yardShop(done)})
 $('shopDone').onclick=done
}
function dock(port){
 halt()
 let days=0
 if(p.mode==='career'){
 bookYard(p);days=p.yards[p.model]?.days||0
 p.time+=days*86400
 delete p.yards[p.model]
 }
 resupply(port)
 if(days)p.receipt+=' · Yard stay '+days+' days'
 reply('Moored.');open('Moored · '+port,'<p id="receipt"></p><p>Battery and air restored. All rooms dry. All repairs complete.</p><div class="row"><button id="leave" class="gold">Cast off</button><button id="yard">Refit</button><button id="storeSave">Save game</button></div>')
 $('receipt').textContent=p.receipt
 const depart=()=>leavePen(port==='Home base'?p.assignment?.port:port,()=>{station('scope');setRate(1)})
 $('leave').onclick=depart
 if(p.mode==='career')$('yard').textContent='Yard shop'
 $('yard').onclick=()=>{if(p.mode==='career')return yardShop(depart);open('Choose one refit','<div class="row"><button id="cells">Larger battery</button><button id="tank">Extra fuel tank</button><button id="pumps">Improved pumps</button></div>')
 for(let k of ['cells','tank','pumps'])$(k).onclick=()=>{p.refit=k;record('Refit · '+$(k).textContent);save();depart()}}
 $('storeSave').onclick=()=>slots(true)
}
function shipBook(){
 open('Ship gallery','<section id="gallery"><div class="row"><strong></strong><button data-out aria-label="Zoom out">−</button><button data-in aria-label="Zoom in">+</button><button data-spin>Rotate</button><button data-reset>Reset</button></div><div class="classes">'+kinds.map((kind,i)=>'<button data-class="'+i+'">'+kind+'</button>').join('')+'</div><small>Drag to orbit · Scroll to zoom</small></section>'+(active?'<button id="markShip" class="gold full">Mark current contact</button>':'<button id="quizShips" class="gold full">Recognition school</button>'))
 inspectFleet($('gallery'),active&&nearest?nearest.type:0,names.map((name,i)=>name+' · '+tons[i].toLocaleString()+' tons · '+rating(classes[i])))
 if(!active)$('quizShips').onclick=recognition
 if(active)$('markShip').onclick=()=>{if(nearest){p.mark=nearest.i;record('Marked · '+identity(p.ships[p.mark]));dlg.close()}else $('markShip').textContent='No contact centered'}
}
function showPanel(){
 const button=(id,label)=>'<button id="'+id+'">'+label+'</button>',canvas='<canvas id="visual" width="900" height="210"></canvas>'
 let html=''
 if(stationName==='boat')html='<h2>Damage & repairs</h2>'+canvas+'<div id="compartments">'+rooms.map((r,i)=>button('room'+i,r+'<span></span>')).join('')+'</div><p id="crew"></p><div id="jobs"></div><div class="row">'+button('doors','')+button('boost','')+button('blow','')+button('train','Practice drill')+'</div>'
 if(stationName==='sound')html='<h2>Sound room</h2>'+canvas+'<div class="row">'+button('listenLeft','−5°')+button('listen','Listen')+button('listenRight','+5°')+button('quiet','Slow to 3 kt')+button('plot','Plot report')+'</div><small id="signature"></small><p id="heard"></p>'
 $('console').innerHTML=html
 const bind=(id,fn)=>{if($(id))$(id).onclick=fn}
 jobList=''
 // A room puts all of its own work first.
 rooms.forEach((r,i)=>bind('room'+i,()=>{
 const own=jobs(p).filter(j=>j.room===i&&!j.ask).map(j=>j.key)
 if(!own.length)return toast(r+' needs no repairs')
 putFirst(p,...own);cue();panelUI()
 }))
 if($('jobs'))$('jobs').onclick=e=>{
 const b=(e.target as Element).closest<HTMLElement>('[data-job]');if(!b)return
 if(b.dataset.job==='auto')delete p.first
 else putFirst(p,b.dataset.job)
 cue();panelUI()
 }
 bind('doors',()=>{p.closed.fill(!p.closed.every(Boolean));cue();panelUI()})
 bind('boost',()=>{const m=sys.plant(p);m.pumps=!m.pumps;cue();panelUI()})
 bind('blow',()=>{
 const m=sys.plant(p)
 if(p.ground||!p.depth||m.air<35)return
 m.air-=35;m.blow=true;setRate(1);dive(0);record('Emergency blow')
 })
 bind('train',()=>{if(!p.drill){p.drill=true;sys.strike(p,1,10,record,()=>0);sys.strike(p,3,10,record,()=>.6);damageRoom(p,1);damageRoom(p,3);p.blackout=20;p.fire=1;p.flood[3]=24;p.flood[4]=18;record('Damage drill · protect the compartments')}else toast('One drill per patrol')})
 bind('quiet',slowForSilence);bind('plot',()=>station('chart'))
 if(stationName==='sound'){
 p.listenAt??=Math.round(p.heading)
 const dial=$('visual')
 const aim=e=>{const box=dial.getBoundingClientRect();p.listenAt=wrap(Math.round(((e.clientX-box.left)/box.width*900-18)/2.4))}
 dial.onpointerdown=e=>{dial.setPointerCapture(e.pointerId);aim(e)}
 dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId))aim(e)}
 for(const sign of [-1,1])bind(sign<0?'listenLeft':'listenRight',()=>p.listenAt=wrap(p.listenAt+sign*5))
 }
 bind('listen',()=>{
 const found=hydro(p).filter(q=>q.signal>.09)
 logReports(p,found,identity)
 record(found.length?found.length+' contacts logged · '+deg(p.listenAt):'No clear signal at '+deg(p.listenAt))
 })
}
let jobList=''
function panelUI(){
 if(stationName==='boat'){
 diagram(p,t)
 const m=sys.plant(p),list=jobs(p,rooms),now=currentJob(p,list)
 rooms.forEach((r,i)=>{const b=$('room'+i),n=list.filter(j=>j.room===i&&!j.ask).length;b.classList.toggle('on',now?.room===i);b.lastElementChild.textContent=p.fire===i?'FIRE':p.flood[i]>puddle?Math.ceil(p.flood[i])+'% water':n?n+(n>1?' repairs':' repair'):'OK'})
 $('crew').textContent='Hull '+Math.round(p.hull)+'% · Safe to '+testDepth()+' m · Air '+Math.ceil(p.air)+'%'+(p.smoke>1?' · Smoke '+Math.ceil(p.smoke)+'%':'')+(Math.abs(p.trim)>=1?' · Trim '+Math.round(p.trim)+'°':'')+(p.blackout>0?' · Power back in '+Math.ceil(p.blackout)+' s':'')
 const key=list.map(j=>j.key+j.stop+j.ask).join()+'|'+now?.key+'|'+!!p.first
 if(key!==jobList){
 // Rebuild only when the order changes, so that a click never lands on a moving row.
 jobList=key;let n=0
 $('jobs').innerHTML=list.length?'<header><b>What to fix first</b>'+(p.first?'<button data-job="auto">Let the crew decide</button>':'<small>The crew chooses the order. Select a job to put it first.</small>')+'</header>'+list.map(j=>
 '<div class="'+(j===now?'now':j.stop?'wait':'')+'"><em>'+(j.stop||j.ask&&j!==now?'–':++n)+'</em><span><b></b><small></small></span><progress max="100"></progress><i></i>'+(j===now?'<strong>Working</strong>':'<button data-job="'+j.key+'" '+(j.stop?'disabled':'')+'>'+(j.ask?'Fit plate':'Fix first')+'</button>')+'</div>').join(''):'<p>Nothing to repair. The boat is in good order.</p>'
 }
 const rows=$('jobs').querySelectorAll(':scope>div')
 list.forEach((j,i)=>{
 const row=rows[i];row.querySelector('b').textContent=j.title;row.querySelector('small').textContent=j.effect
 row.querySelector('progress').value=100-j.left;row.querySelector('i').textContent=j.stop||'≈ '+j.seconds+' s'
 })
 $('doors').textContent=p.closed.every(Boolean)?'Open doors':'Shut doors';$('doors').classList.toggle('on',p.closed.every(Boolean))
 $('boost').textContent=m.pumps?'Pumps · Boost':'Boost pumps';$('boost').classList.toggle('on',!!m.pumps);$('boost').disabled=!m.pumps&&(!p.battery||!p.flood.some(v=>v>.05))
 $('blow').textContent='Emergency blow';$('blow').disabled=!!p.ground||!p.depth||m.air<35||!!m.blow
 }else{
 scopePlot(p,hydro(p),t)
 $('signature').textContent='Own noise '+Math.round(100*boatNoise(p))+'% · '+detectionLabel(p)
 $('listen').textContent='Listen · '+deg(p.listenAt)
 $('heard').textContent=p.reports.some(r=>p.time-r.time<900)?p.reports.filter(r=>p.time-r.time<900).slice(0,3).map(r=>(r.label||'Unknown')+(r.range?' · '+deg(r.bearing)+' ≈ '+distance(r.range)+' '+(r.trend||''):'')+' · '+Math.floor((p.time-r.time)/60)+' min ago').join(' / '):'Drag across the trace to tune · Listen to plot';quietControl($('quiet'))
 }
}

const binoculars=()=>stationName==='bridge'&&zoom>1
let enhanced=true
try{enhanced=localStorage.getItem('aw-ocean')!=='light'}catch{}
const oceanLabel=()=>enhanced?'Ocean · Spectral':'Ocean · Lightweight'
const wide=false
const powers=Array.from($('zoom').querySelectorAll('button:not(#binocs)')) as HTMLButtonElement[]
function magnify(z){
 const bridge=stationName==='bridge',was=binoculars()
 zoom=z
 if(bridge&&was!==binoculars()){p.tilt=binoculars()?0:-.075;p.fixedLook=false}
 $('binocs').hidden=!bridge
 $('binocs').textContent=binoculars()?'Lower':'Binoculars'
 $('binocs').setAttribute('aria-pressed',String(binoculars()))
 powers.forEach((b,i)=>{b.hidden=bridge&&(!i||!binoculars());b.classList.toggle('on',2**i===zoom)})
 $('angles').hidden=stationName!=='scope'&&!binoculars()
 $('aheadView').hidden=!bridge||binoculars()
 $('turnText').textContent=binoculars()?'Bearing':'Scope'
 $('setScope').setAttribute('aria-label',binoculars()?'Binocular bearing':'Set scope bearing')
}
powers.forEach((b,i)=>b.onclick=()=>magnify(2**i))
$('binocs').onclick=()=>{if(stationName==='bridge'){magnify(binoculars()?1:2);cue()}}
function dive(v){
 p.depthLoss=false
 if(p.ground)return toast('Aground · refloat first')

 let max=depthLimit()
 if(v>max)toast('Depth limited by seabed · '+max+' m')
 const leaving=surfaced(),previous=Math.sign(p.dive-p.depth)
 p.dive=clamp(v,0,max)
 if(leaving&&p.dive>0&&previous<=0)signal('dive')
 syncWatch()
 if(p.dive!==p.depth&&previous!==Math.sign(p.dive-p.depth)){depthSound(p.dive>p.depth);reply(p.dive>p.depth?'Diving.':'Coming up.')}
}
function throttle(v){
 if(p.ground)return toast('Aground · refloat first')
 p.way=null;p.route=[];p.throttle=clamp(v,-Math.min(5,speedLimit()),speedLimit())
 cue(100+p.throttle*10,215)
 if(p.throttle<0)toast('Astern · '+(-p.throttle)+' kt')
 else reply(p.throttle?'Ahead, aye.':'All stop.')
}
function depthLimit(){return Math.max(0,Math.floor(Math.min(testDepth(),underHull(p,p.heading)-draft-.25)))}
function pilotOrder(drive){
 if(!p.way)return drive
 if(p.depth>p.dive)return 0
 const slow=p.shallow||p.way.port&&dist(p,p.way)<340
 return autoSpeed(p,slow?Math.min(4,drive):drive)
}
function orders(){return [wrap(Math.round(p.course)),Math.min(p.throttle,speedLimit()),Math.round(p.dive),wrap(Math.round(p.bearing))]}
function editOrder(i){
 if(!active||p.end)return
 orderPad(open,dlg,i,orders()[i],[359,speedLimit(),depthLimit(),359][i],n=>command(i,n))
}
function command(i,n){
 if(p.ground)return toast('Aground · refloat first')

 if(p.end)return
 if(i===2)return dive(n)
 if(i===1)return throttle(n)
 if(i===3){p.bearing=wrap(n);stamp=0;cue();return}
 p.way=null;p.route=[];p.course=wrap(n);cue()
}
function adjust(i,s){
 if(p.end)return
 command(i,orders()[i]+steps[i]*s)
}
$('astern').onclick=()=>throttle(-3);$('stop').onclick=()=>throttle(0);$('cruise').onclick=()=>throttle(Math.ceil(speedLimit()*.66));$('full').onclick=()=>throttle(speedLimit())
$('surface').onclick=()=>dive(0);$('glass').onclick=()=>dive(8);$('deep').onclick=()=>dive(36)
$('shaft').innerHTML='<i></i>'.repeat(12)
$('queue').onclick=()=>{queue=!queue;$('queue').classList.toggle('on',queue);toast(queue?'Route mode · tap water to add legs':'Direct course mode')}
// Merchants use the offshore shipping lane. The submarine moors in the inner roadstead.
const approaches={...docks,pula:{x:-263100,z:213750}}
function nearestPort(){
 let pick=null,best=Infinity
 for(const port of ports){
 const q=approaches[port.id]
 if(q&&dist(p,q)<best){best=dist(p,q);pick={...q,port:port.name}}
 }
 return pick
}
const endpoint=()=>p.route.at(-1)||p.way
const destination=()=>endpoint()?.port==='Rendezvous'?'Home base':endpoint()?.port||'Waypoint'
$('moor').onclick=()=>{
 if(p.way){halt();toast('Route stopped');return}
 if(home()&&!p.assignment?.intro&&!['battle','training'].includes(p.mode))return sailBase()
 const q=nearestPort()
 if(q&&plot([q])){focus=null;scale=Math.max(1800,dist(p,q)*2.5)}
}
function routeSpeed(){
 return p.routeMode===3?3:p.routeMode===1?Math.round(boat().max*.46):boat().max
}
function sailingOrders(){
 const speed=routeSpeed(),legs=passagePlan(p,boat(),speed),end=legs.at(-1)
 const rows=legs.map((q,i)=>'<div><b>'+(i+1)+' · '+deg(q.course)+'</b><span>'+distance(q.length)+'</span><span>'+q.room.toFixed(1)+' m</span><span>'+q.weather+'</span></div>').join('')
 const low=legs.some(q=>Math.min(q.air,q.battery,q.fuel)<=0)
 const eta=end?new Date(dateTime().getTime()+3600000*end.hours).toISOString():''
 open('Passage plan','<small>Autopilot speed · Applies to each leg</small><div class="row">'+[0,1,3].map((n,i)=>'<button data-pace="'+n+'" class="'+((p.routeMode||0)===n?'gold':'')+'">'+['Full','Cruise','Silent · 3 kt'][i]+'</button>').join('')+'</div>'+
 (end?'<h2>'+'Route · '+distance(routeDistance())+'</h2><p>Arrival ≈ '+eta.slice(11,16)+' UTC · '+Math.ceil(end.hours*60)+' min · up to '+legs[0].knots+' kt</p><p>Fuel '+Math.max(0,end.fuel).toFixed(1)+'% · Battery '+Math.max(0,end.battery).toFixed(1)+'% · Air '+Math.max(0,end.air).toFixed(1)+'%</p>'+
 (low?'<strong>Reserves may run out. Shorten this passage or surface.</strong>':'')+
 '<section id="outlookTable"><div><b>Leg</b><span>Length</span><span>Keel</span><span>Arrival</span></div>'+rows+'</section><p>Estimated at steady speed. Keel shows sampled minimum clearance. Turns, repairs and shoals can delay arrival.</p>':'<p>Click water on the chart to plot a route. Choose Route + for additional waypoints.</p>')+'<button id="backChart" class="full">Back to chart</button>')
 for(const btn of article.querySelectorAll<HTMLButtonElement>('[data-pace]'))btn.onclick=()=>{
 p.routeMode=Number(btn.dataset.pace)
 if(p.way){p.throttle=routeSpeed()}
 sailingOrders()
 }
 $('backChart').onclick=()=>dlg.close()
}
$('passage').onclick=sailingOrders
function routeDistance(){
 let prev=p,total=0
 for(const q of [p.way,...p.route]){total+=dist(prev,q);prev=q}
 return total
}
function steer(next){
 p.way=next;p.course=az(p,next);p.throttle=routeSpeed()
 if(next.surface)dive(0)
}
function plot(points,append=false){
 if(p.ground||!points.length)return false
 let start=append?(p.route.at(-1)||p.way):p
 const path=[]
 for(const point of points){
 const port=point.port||'',surface=!!port&&!(port==='Rendezvous'&&p.assignment)
 const dest={x:point.x,z:point.z,port}
 const legs=plan(start,dest,surface?0:p.dive)
 if(!legs){
 toast(!surface&&p.dive?'No safe route · try a shallower depth or open water':'No safe route · choose open water')
 return false
 }
 if(surface)legs[0].surface=true
 path.push(...legs);start=dest
 }
 if(append)p.route.push(...path)
 else{steer(path.shift());p.route=path}
 if(!rate)setRate(1)
 toast((points.at(-1).port||'Route')+' · '+distance(routeDistance()))
 return true
}
function distance(d){return d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km'}
function halt(){p.route=[];p.speed=p.throttle=0;p.way=null;setRate(1)}
function approach(v,target,step){return v+clamp(target-v,-step,step)}
function power(){
 const load=demand(p,boat(),p.speed,p.depth>0)
 const cells=sys.damageAt(p,8)+sys.damageAt(p,18)
 load.charge*=load.charge>0?sys.efficiency(p,7):(1+cells/160+sys.damageAt(p,11)/100)
 return load
}
// Keep contact latched across saves. Water has to open between the
// hulls before another impact can cost hull points.
function collisions(prev,near,dt){
 const scan=!p.incoming&&p.time>=(p.scanContactAt||0)
 const previous=p.risk
 if(scan){p.risk=null;p.scanContactAt=p.time+.4}
 for(const [s,old] of near){
 const strike=contact(p,s,prev,old,dt)
 if(!strike){
 if(scan){
 const eta=forecast(p,s,prev,old,dt)
 if(eta&&(!p.risk||eta<p.risk.eta))p.risk={i:s.i,eta,name:identity(s)}
 }
 if(s.touching&&!overlap(p,s,shape(s,p.time),1.25))delete s.touching
 continue
 }
 const {hit,out,closing,slide}=strike
 if(out&&!p.ground){
 if(Math.abs(out.depth-p.depth)>.001){p.vertical=0;p.dive=out.depth}
 Object.assign(p,out)
 }else{
 // No navigable separation against a shoreline. Cancel the last step.
 Object.assign(p,prev)
 if(s.sunk===null)Object.assign(s,old)
 }
 p.risk=null
 if(s.touching)continue
 if(slide&&Math.abs(Math.sin((p.heading-s.course)*rad))<.41){
 p.speed*=slide;p.throttle=p.speed;p.way=null;p.route=[];setRate(1)
 }else halt()
 p.yaw=0;p.course=p.heading
 s.touching=true
 const ram=p.guard===s.i&&p.incoming?.kind==='Ram'
 if(s.excursion){
 s.backOffUntil=p.time+8
 if(ram)p.incoming=null
 }
 const loss=crashDamage(closing,s.type)
 const name=identity(s)
 p.hull=Math.max(0,p.hull-loss.sub)
 logEvent(p,'enemy',(slide?'Scrape · ':'Collision · ')+s.name,s)
 s.scrape={...hit,time:p.time,force:closing,above:p.depth<6}
 if(out&&closing>.4&&s.sunk===null&&!s.docked){
 const angle=az(out,s)*rad
 const impulse=Math.min(2.8,closing*1100/(1100+tons[s.type]))
 s.recoil={x:Math.sin(angle)*impulse,z:Math.cos(angle)*impulse,dx:0,dz:0}
 }
 p.impact={kind:'Collision',x:s.x,z:s.z,name,time:p.time,loss:loss.sub}
 if(loss.sub>=10)casualty(hit.d>10?4:hit.d< -10?0:2,loss.sub)
 const pan=Math.sin((az(p,s)-listeningAngle())*rad)
 soundEvent('collision',0,pan)
 if(s.sunk===null&&loss.ship){
 const mark={x:hit.x,y:p.depth<6?Math.max(.45,hit.y):hit.y,z:hit.z,r:Math.min(5,1.7+.17*closing),side:Math.sign(hit.z)||1,time:p.time,collision:true}
 s.scars=[...(s.scars||[]).slice(-15),mark]
 const parts=fracture(s,mark)
 if(parts.length)soundEvent('collapse',0,pan,parts)
 leakOil(p,s,mark,NaN,NaN)
 damageShip(s,mark,loss.ship)
 }
 record((ram?'Rammed by ':'Collision · ')+name+' · '+(s.sunk!==null?'Sinking':Math.ceil(vitality(s)*100)+'% hull')+' · '+(loss.sub?'Own hull −'+loss.sub+'%':slide?'Sliding clear':'Engines stopped'))
 if(!p.hull){finish('Hull breached');return}
 }
 if(scan&&p.risk&&!previous){setRate(1);signal('alert')}
}
// Share a stable proxy between the contact solver and the surface camera.
const oldHulls=new WeakMap()
function wreckContact(w,i){
 if(!oldHulls.has(w))oldHulls.set(w,{...w,sunk:w.time,blast:!!w.split,blastAt:0,hp:0,pace:0,people:0,course:w.course||0,i:-1-i,name:'Wreck',known:true,flash:-1000})
 return oldHulls.get(w)
}
function archived(w){
 return !!w.archived&&Number.isInteger(w.type)&&classes[w.type]&&p.time-w.time>=(w.duration||70)
}
const hullPoses=new Map()
function tick(dt){
 const prev={x:p.x,z:p.z,heading:p.heading,depth:p.depth}
 capture(p)
 p.time+=dt;advanceOil(p);if(p.launches?.length)p.launches=p.launches.filter(v=>p.time-v.time<900);systemsTick(dt);if(p.end)return
 if(p.ground){
 if(refloat(p,dt,weather.storm)){record('Afloat · engines stopped');cue(340,750,.7)}
 if(!p.hull)return finish('Lost on the shoal')
 }else{
 rememberTrack(p)
 if(p.way)p.course=az(p,p.way)
 let b=boat(),lastDepth=p.depth
 const lastHeading=p.heading
 const limit=speedLimit(),drive=clamp(p.throttle,-Math.min(5,limit),limit)
 const desired=pilotOrder(drive)
 const m=sys.plant(p),eff=i=>sys.efficiency(p,i)
 if(p.depthLoss){
 if(m.blow||m.crash||p.ground||!p.battery||p.dive===0||p.depth>=depthLimit()-.1)p.depthLoss=false
 else p.dive=Math.min(depthLimit(),p.depth+1.5)
 }
 const diveRate=(m.blow?3:m.crash?1.8:1)*(.2+.4*eff(5)+.4*eff(20))*(.5+.5*eff(17))/(1+Math.abs(p.trim)*.04)
 maneuver(p,{...b,turn:b.turn*(.1+.9*eff(4)),dive:b.dive*diveRate},dt,delta(p.course-p.heading),!p.depth&&!p.fuel?0:clamp(desired,-limit,limit),weather.storm)
 p.heading=wrap(p.heading+dt*p.speed*.045*(sys.shaft(p,0)-sys.shaft(p,1)))
 p.foamTravel=(p.foamTravel||0)+dt*(.65+Math.min(1,Math.abs(p.speed)*.088)*7.9)
 p.propPhase=((p.propPhase||0)+dt*p.speed*.78)%(Math.PI*200)
 if(stationName==='bridge'&&!p.fixedLook)p.bearing=wrap(p.bearing+delta(p.heading-lastHeading))

 if(p.depth===p.dive&&lastDepth!==p.depth){if(p.depth===0)breach();else cue(610,850,.4);reply(p.depth?'Level, sir.':'Surfaced.')}
  let {burn,charge}=power()
 p.fuel=clamp(p.fuel-dt*burn/3600,0,100);p.battery=clamp(p.battery+dt*charge/3600,0,100)
 if(!p.battery&&p.dive){dive(0);record('Battery depleted · ascending');setRate(1)}
 if(!p.fuel&&!p.battery)return finish('Power lost')
 const q=move(p,p.heading,p.speed*.51444*dt)
 const room=underHull(q,p.heading)-draft-p.depth
 if(room<=0&&p.way){
 p.heading=p.course=lastHeading;p.depth=p.dive=lastDepth;p.yaw=p.vertical=0
 halt();record('Route stopped · insufficient keel clearance')
 }else if(room<=0){
 const loss=strand(p,lastDepth,lastHeading)
 halt();boom();reply('Damage reported!');record('Grounded · hull −'+loss+'%')
 if(!p.hull)return finish('Lost on the shoal')
 }else{
 p.logMetres=(p.logMetres||0)+dist(p,q)
 p.x=q.x;p.z=q.z
 if(room<2&&!p.shallow){setRate(1);record('Shoal water · check keel clearance')}
 p.shallow=room<2
 }
 if(!p.ground){
 checkDuty(dt)
 if(p.end)return
 if(p.way&&dist(p,p.way)<(p.way.port?160:p.route.length?8:60)){
 let port=p.way.port
 if(port&&p.depth>0){p.speed=p.throttle=0;p.dive=0}
 else if(port&&!(port==='Rendezvous'&&home())){dock(port==='Rendezvous'?'Home base':port);return}
 else if(p.route.length&&!port){steer(p.route.shift())}
 else{halt();record('Waypoint reached');cue(340,750,.7)}
 }
 if(home()&&!p.assignment?.intro){
 if(['battle','training'].includes(p.mode)){
 if(!p.staying&&p.ships.every(s=>s.sunk!==null&&p.time-s.sunk>=sceneTime(s)))return offerCompletion()
 }else if(dist(p,p.base)<220&&p.depth===0)return finish('Patrol complete')
 }
 }
 }
 if(p.mode==='career'&&dateTime().getTime()>=Date.UTC(1945,4,8))return finish('War ended')
 const prior=new Map(p.ships.map(s=>[s,{x:s.x,z:s.z,course:s.course}]))
 const near=[]
 for(const s of p.ships){
 if(Math.abs(s.x-p.x)<190&&Math.abs(s.z-p.z)<190){
 near.push([s,{x:s.x,z:s.z,course:s.course,progress:s.progress}])
 }else if(s.touching)delete s.touching
 }
 p.wrecks.forEach((w,i)=>{
 if(!archived(w))return
 const hull=wreckContact(w,i)
 if(dist(w,p)<190)near.push([hull,hull])
 else delete hull.touching
 })
 // Apply recoil around the normal navigation track, never to its waypoints.
 for(const s of p.ships)if(s.recoil&&s.sunk===null){s.x-=s.recoil.dx;s.z-=s.recoil.dz}
 advanceTraffic(p,dt,record)
 for(const s of p.ships)if(s.recoil&&s.sunk===null){
 const q=s.recoil,fade=Math.exp(-dt*.62)
 q.dx=(q.dx+dt*q.x)*fade;q.dz=(q.dz+dt*q.z)*fade
 q.x*=fade;q.z*=fade
 if(land(s.x+q.dx,s.z+q.dz)||Math.hypot(q.dx,q.dz,q.x,q.z)<.002)delete s.recoil
 else{s.x+=q.dx;s.z+=q.dz}
 }
 // Only the isolated gun exercise has a moving practice target.
 if(trial&&p.practiceLiner){
 const liner=p.ships[2]
 if(liner.sunk===null&&!liner.disabled)Object.assign(liner,move(liner,liner.course,liner.pace*dt))
 }
 trail(p,p.time,p.speed*.51444,35)
 for(const s of p.ships)if(s.sunk===null){
 advanceShaft(s,prior.get(s)??s,dt)
 if(dist(p,s)<900)trail(s,p.time,s.lastDrive,classes[s.type].span*72)
 }
 if(near.length){collisions(prev,near,dt);if(p.end)return}else p.risk=null
 if(p.fade&&p.time-p.fade.time>4)p.fade=null
 if(p.runs.length)p.runs=p.runs.filter(q=>{
 const result=sweep(q,p,dt,prior,hullPoses)
 if(result)resolve(q,result)
 return !result
 })
 for(const s of p.ships){
 if(s.sunk===null&&(s.control||s.scars?.length||s.burning)){
 const before=damageStatus(s)
 const previousBurst=s.secondary
 controlDamage(s,p.time,dt)
 if(s.secondary&&!previousBurst){
 const parts=fracture(s,s.secondary)
 const range=dist(p,s),pan=Math.sin((az(p,s)-listeningAngle())*rad)
 if(range<3600){
 soundEvent('hit',range,pan)
 if(parts.length)soundEvent('collapse',range,pan,parts)
 if(s.known)record(identity(s)+' · Secondary explosion')
 }
 }
 if(s.hp<=0)sinkShip(s,lossOrigin(s),s.control?.water>=1?'flooded':s.burning?'fire':'flooding')
 else if(before!==damageStatus(s)&&s.known&&dist(p,s)<3000)record(identity(s)+' · '+damageStatus(s))
 }
 // Uneven support after a badly flooded end dips under can collapse a deck.
 let buckled=false
 if(s.sunk!=null&&!s.strained&&Math.abs(s.control?.trim||0)>.12&&p.time-s.sunk>duration(s)*.27){
 s.strained=true
 const side=s.control.side||1
 buckled=fracture(s,{x:-Math.sign(s.control.trim)*18,y:8,z:side*5,r:4.7,time:p.time,side}).length>0
 }
 if(buckled||weaken(s,p.time)){
 if(s.sunk!==null)updateWreck(s)
 if(dist(s,p)<2400){
 const {sections}=componentPlan(s.type)
 const kinds=s.breakage.at(-1).ids.map(id=>sections[id].kind)
 soundEvent('collapse',dist(p,s),Math.sin((az(p,s)-listeningAngle())*rad),kinds)
 }
 }
 if(s.sunk===null)continue
 const age=p.time-s.sunk
 // Sample contact only while settling. Use the actual supporting plate,
 // including on split hulls, and persist the resulting folds in the wreck.
 if(!s.groundedAt&&age>=duration(s)*.27&&age<duration(s)+2&&p.time>=(s.probeAt||0)){
 s.probeAt=p.time+.75
 const pose=hullPose(s,p.time,Math.min(1,age/duration(s)))
 const part=pose.parts.find(v=>v.y-v.support<.12&&v.contact)
 if(part){
 s.groundedAt=p.time
 const {x,y,z}=part.contact
 const parts=fracture(s,{x,y,z,side:Math.sign(z)||1,time:p.time,r:4.25})
 updateWreck(s)
 if(parts.length&&dist(p,s)<650&&p.depth>5)soundEvent('collapse',dist(p,s),Math.sin((az(p,s)-listeningAngle())*rad),parts)
 }
 }
 if(s.oil&&!s.blast&&age>=s.blastAt){
 s.blast=true;s.flash=p.time
 const burst={x:0,y:8,z:0,side:1,time:p.time,r:7}
 ignite(s,burst);leakOil(p,s,burst,s.x,s.z);lightOil(p,s)
 const wreckage=fracture(s,burst,-1,true)
 updateWreck(s)
 const pan=Math.sin((az(p,s)-listeningAngle())*rad)
 soundEvent('hit',dist(p,s),pan)
 if(wreckage.length)soundEvent('collapse',dist(p,s),pan,wreckage)
 record('Oil cargo ignited · '+identity(s))
 }
 if(s.people&&!s.rescued&&age>12&&age<sceneTime(s)&&dist(p,s)<1100){
 const group=muster(s,p.time)
 if(!s.call){
 record('Survivors sighted · '+identity(s)+' · '+deg(az(p,group)))
 s.call=p.time
 }
 const range=dist(p,group),cry=survivorCall(p,s,range)
 if(cry)reply(cry,range)
 }
 }
 const previousPing=p.ping
 if(updateWatch(p,dt,record,reply))setRate(1)
 if(previousPing!==p.ping&&p.time>=(p.pingAudioAt||0)){
 p.pingAudioAt=p.time+5
 soundEvent('ping',p.ping.range,Math.sin((p.ping.bearing-listeningAngle())*rad))
 if(rate>1)setRate(1)
 }
}
let sight=null
function lookout(){
 if(!nearest||!['scope','deck','bridge'].includes(stationName)||p.end){sight=null;return}
 const s=nearest
 if(!sight||sight.owner!==p||sight.i!==s.i||sight.station!==stationName)sight={station:stationName,since:p.time,owner:p,i:s.i,x:s.x,z:s.z,time:p.time,speed:null,course:s.course}
 const elapsed=p.time-sight.time
 if(elapsed>=2){
 const change=delta(s.course-(sight.course??s.course))
 sight.turn=Math.abs(change)>elapsed*1.35?(change>0?'Turning right':'Turning left'):''
 sight.course=s.course
 const knots=dist(sight,s)/elapsed/.51444
 sight.speed=knots<5?Math.round(knots*10)/10:Math.round(knots)
 Object.assign(sight,{x:s.x,z:s.z,time:p.time})
 }
 if(stationName==='deck'){
 const level=clamp(Math.round(p.difficulty||0),0,3),poor=Math.min(1,weather.rain+weather.fog+.5*(1-weather.day))
 const delay=[.25,.8,1.6,2.6][level]*(1+poor*.4)
 if(p.time-sight.since<delay){sight.range='Ranging…';return}
 if(!sight.next||p.time>=sight.next){
 const muzzle=move(move(p,p.heading,18),p.bearing,barrelReach(p.arc))
 sight.metres=estimateRange(dist(muzzle,s),level,s.i+1,p.time,poor)
 sight.range='≈ '+sight.metres+' m'
 sight.next=p.time+[.65,1.2,2,3][level]
 }
 return
 }
 const interval=s.known?50:200
 sight.range='≈ '+Math.max(interval,Math.round(s.d/interval)*interval).toLocaleString('en-US')+' m'
}
function contacts(dt){
 const old=p.wrecks.flatMap((w,i)=>archived(w)&&dist(w,p)<2200&&bottom(w.x,w.z)<48?[wreckContact(w,i)]:[])
 targets=p.ships.concat(old).filter(s=>Math.abs(p.x-s.x)<6300&&Math.abs(p.z-s.z)<6300).map(s=>{
 let d=dist(p,s),bearing=az(p,s),gap=Math.abs(delta(bearing-p.bearing)),visible=d<6000&&(s.sunk===null||p.time-s.sunk<sceneTime(s)||d<2200&&bottom(s.x,s.z)<48)
 if(visible)visible=clearWater(p,s)
 if(visible&&optical()&&stationName!=='view'&&p.depth<=12&&s.sunk===null&&gap<10/zoom&&d<Math.min(3200,visibility(weather).ship)&&!s.known){
 observe(s,p,dt*(1-.5*weather.rain)*(.6+.4*weather.day))
 if(s.known){record('Identified · '+s.name+' · '+shipTypes[s.type]);reply('Ship identified.')}
 }
 return {...s,d,bearing,gap,visible}
 })
 nearest=stationName==="scope"&&!sys.efficiency(p,13)?null:targets.filter(s=>s.visible&&s.d<visibility(weather).ship&&(s.sunk===null||stationName==='deck'&&p.time-s.sunk<duration(s))&&s.gap<Math.min(9/zoom,3+2600/s.d)&&p.depth<=12).sort((a,b)=>a.gap-b.gap)[0]
}
const kinds=shipTypes,tons=tonnages
function systems(q){
 const bank=sys.stow(q.torps)
 return {plates:2,route:[],mode:'patrol',episode:0,bank,racks:sys.load(bank),stowage:2,aft:false,gunReady:0,mark:-1,foam:true,double:false,air:100,party:-1,fire:-1,flood:[0,0,0,0,0],trim:0,closed:[false,false,false,false],drill:false,reports:[],start:20400,front:0,refit:'',wrecks:[],tonnage:0,careerTons:0,medals:0,rank:'Lieutenant',difficulty:1,unreliable:false,trail:[],lastPoint:-1,until:0,lastRisk:0,escort:0,decoys:2,dayOffset:0,orders:0,receipt:''}
}
function testDepth(){return sys.hullLimit(p)}
function casualty(i,amount=12){
 sys.strike(p,i,amount,record)
 damageRoom(p,i);reply('Damage reported!')
 p.flood[i]=Math.min(100,p.flood[i]+19)
 if(i===1)p.fire=i
 record('Damage reported · '+rooms[i]);cue(260,100,.8)
}
function systemsTick(dt){
 assign(p,record)
 sys.upkeep(p,dt,record)
 p.manned=stationName==='flak'&&surfaced()
 airWatch(p,dt,raidHooks,rate)
 const lostPower=p.blackout>0
 standWatch(p,dt,record)
 if(lostPower&&!p.blackout)reply("Power restored.")
 const reportTime=Math.floor(p.time/10800)
 if(p.radio!==reportTime&&sys.efficiency(p,14)>0){
 p.radio=reportTime
 const note=portNotice(p)
 const msg=conditions(p).name+' · '+(note||zones[p.zone].name)
 record('Radio · '+msg)
 p.signals=[clock().slice(0,5)+'   '+msg,...(p.signals||[])].slice(0,12)
 }
 
 if(p.time-p.lastPoint>(p.sampleInterval||30)){
 p.lastPoint=p.time;p.trail.push({x:p.x,z:p.z,time:p.time,depth:p.depth,hull:p.hull})
 if(p.trail.length>1200){p.trail=p.trail.filter((v,i)=>i%2===0);p.sampleInterval=(p.sampleInterval||30)*2}
 }
 p.air=clamp(p.air+(p.depth>0?-(p.fire>=0?.12:.0024):.48)*dt,0,100)
 if(!p.air&&p.dive){dive(0);setRate(1);record('Air depleted · surfacing')}
 if(p.depth>testDepth())p.hull-=dt*.7
 if(p.fire>=0){
 p.hull-=dt*.13;p.air=clamp(p.air-.03*dt,0,100)
 if(p.party===p.fire){p.until+=dt*skill(p,2);if(p.until>=8){p.fire=-1;p.until=0;record('Fire extinguished');reply('Fire extinguished.')}}
 }
 for(let i=0;i<4;i++)if(!p.closed[i]){
 let flow=(p.flood[i]-p.flood[i+1])*.012*dt
 p.flood[i]-=flow;p.flood[i+1]+=flow
 }
 seal(p,dt*skill(p,2),record)
 if(p.party>=0&&p.fire!==p.party){
 p.flood[p.party]=Math.max(0,p.flood[p.party]-dt*skill(p,2)*(has(p,'pumps')?4:2)*(.15+.85*sys.efficiency(p,15))*(p.systems.pumps?2:1))
}
 if(p.flood.some(v=>v>0)&&p.flood.every(v=>v<=puddle)&&!p.leaks.some(v=>v>0)){p.flood.fill(0);record('Compartments secure')}
 p.trim=(p.flood[4]-p.flood[0])*.25+(p.flood[3]-p.flood[1])*.12
 p.racks.forEach((v,i)=>{if(v>0&&sys.tubeReady(p,i)){p.racks[i]=Math.max(0,v-dt*(has(p,'loader')?1.5:1)*sys.efficiency(p,sys.tubePart(i)));if(!p.racks[i]&&rate===1)cue(440,630,.35)}})
 const leader=p.guard,incoming=p.incoming,was=p.escort,struck=pressure(p,dt),loss=escape.cushion(p,struck&&has(p,'plates')?Math.max(1,Math.round(struck*.8)):struck)
 if(was&&p.escort&&p.guard!==leader)record(identity(p.ships[p.guard])+' · Taking over pursuit')
 if(incoming&&!p.incoming&&p.impact?.time===p.time)counter(p,incoming,loss)
 if(!incoming&&p.incoming?.kind==='Gun salvo')soundEvent('deck',dist(p,p.incoming),Math.sin((az(p,p.incoming)-listeningAngle())*rad))
 if(!incoming&&p.incoming){logEvent(p,'enemy',p.incoming.kind+' incoming',p.incoming);setRate(1);signal('alert');reply(p.incoming.kind==='Ram'?'Collision warning!':p.incoming.kind==='Depth charge'?'Depth charges!':'Incoming!');stamp=0}
 if(incoming?.kind==='Depth charge'&&!p.incoming&&p.impact?.time===p.time){
 const to=incoming.to||p
 soundEvent('charge',Math.hypot(dist(p,to),p.depth-incoming.level),to===p?0:Math.sin((az(p,to)-listeningAngle())*rad))
 }
 if(p.escort&&!!p.searching!==!!p.reportedSearch){
 p.reportedSearch=!!p.searching
 record(p.searching?'Escort lost contact · searching':'Escort regained contact')
 }
 if(was&&!p.escort)record('Escort withdrawing')
 if(incoming&&!p.incoming&&p.impact?.time===p.time&&!loss){if(incoming.kind!=='Depth charge')soundEvent('splash');record((incoming.kind||'Attack')+' missed')}
 if(loss){
 if(loss>=16&&p.depth>0&&!sys.plant(p).blow&&p.depth<depthLimit()-1){
 p.depthLoss=true;p.dive=p.depth+1
 record('Losing depth · set a new depth to regain control')
 }
 p.hull-=loss;casualty(sys.impactZone(p,p.impact),loss);if(p.impact.kind!=='Depth charge')soundEvent(p.impact.kind==='Torpedo'?'torpedo':'hit');setRate(1);record(p.impact.name+' · '+(p.impact.kind||'Strike')+' · hull −'+loss+'%')}
 advanceWar(p,dt,battleHooks)
 if(p.manned||shells.length){
 const out=flakTick(p,dt,p.manned&&trigger,raidHooks,sys.efficiency(p,19))
 if(out.fired){soundEvent('flak');if(p.time-(p.flakHeard??-99)>45&&!p.raid){p.flakHeard=p.time;const s=p.ships.find(s=>isEscort(s)&&s.sunk===null&&!s.docked&&dist(s,p)<2600);if(s)alarm(p,s,record)}}
 if(out.hits)soundEvent('strikes')
 if(out.empty)stamp=0
 }
 if(p.hull<=0){p.hull=0;finish('Hull breached')}
}
let alertAt=-99
const battleHooks={
 record,call:reply,
 alert(){setRate(1);if(Math.abs(p.time-alertAt)>25){alertAt=p.time;signal('alert')}},
 sound(kind,at,bore){
 const d=Math.hypot(dist(p,at),at.down||0),pan=d<1?0:Math.sin((az(p,at)-listeningAngle())*rad)
 soundEvent(kind,kind==='splash'?d*(bore>1?.6:1):Math.max(1,d),pan)
 },
 hurt(amount,q){
 const loss=escape.cushion(p,has(p,'plates')&&amount>2?Math.max(1,Math.round(amount*.8)):amount)
 if(!loss)return
 p.hull-=loss
 const kind={shell:'Shell hit',light:'Machine-gun fire',strafe:'Strafing',bomb:'Air strike',charge:'Depth charge'}[q.kind]
 const report=loss>=5||p.time-(p.scratched??-99)>12
 if(report)p.impact={kind,x:q.x,z:q.z,name:q.name,time:p.time,loss,to:q.to}
 // Bullets scar the casing. Only shells, bombs and charges open rooms.
 if(loss>=5)casualty(sys.impactZone(p,p.impact),loss)
 if(q.kind!=='charge')soundEvent(loss>=5?'hit':'dud')
 if(report){p.scratched=p.time;setRate(1);record(q.name+' · '+kind+' · hull −'+loss+'%')}
 }
}
const loaded=(end=p.aft?1:0)=>sys.tubes[end].filter(i=>p.racks[i]===0&&sys.tubeReady(p,i))
function chooseEnd(aft){
 if(p.end||p.aft===aft)return
 p.aft=aft;stamp=0;cue(aft?300:420,aft?240:520,.12)
 toast((aft?'Stern tube · fires behind the boat · ':'Bow tubes · fire ahead · ')+p.bank[+aft]+' left')
}
$('bowEnd').onclick=()=>chooseEnd(false);$('sternEnd').onclick=()=>chooseEnd(true)
function action(gun=false){
 if(p.end)return report()
 if(stationName==='flak')return
 if(gun&&stationName!=='deck')return station('deck')
 if(stationName==='deck')gun=true
 if(home()&&!gun&&map)return $('returnPort').click()
 if(stationName==='view')return station(returnView())
 if(!optical())return station('scope')
 if(!rate)return toast('Resume the watch first')
 if(gun&&(p.depth!==0||p.dive!==0))return toast('Deck gun requires a fully surfaced boat')
 if(!gun&&p.depth>12){dive(8);return}
 if(gun&&p.time<p.gunReady)return
 if(!gun&&p.runs.filter(r=>!r.gun).length>=4)return toast('Four wakes still running')
 if(gun?!p.rounds:!p.torps)return toast('Out of stores · Select a port')
 const end=p.aft?1:0,first=loaded(end)[0]
 if(!gun){
 if(!p.bank[end])return toast((end?'Stern':'Bow')+' tubes are empty · Switch to '+(end?'bow':'stern'))
 if(first===undefined)return toast((end?'Stern':'Bow')+' tubes are not ready')
 }else if(!sys.efficiency(p,19))return toast('Deck gun disabled')
 if(gun){drift=0;p.rounds--;p.gunReady=p.time+3.6/sys.efficiency(p,19)}
 else{
 p.torps--;p.bank[end]--
 const others=sys.tubes[end].filter(i=>i!==first&&p.racks[i]>=0).length
 p.racks[first]=p.bank[end]>others?18:-1
 }
 if(p.assignment?.intro)p.assignment.attempted=true
 const shot=play(p,gun,1)
 if(!gun)sys.aimShot(p,shot)
 if(gun&&nearest)shot.watch=nearest.i
 capture(p,true);logEvent(p,"launch",gun?"Deck gun fired":"Torpedo launched")
 p.runs.push(shot)
 if(cinema&&!gun)watchFilm(shot)
 soundEvent(gun?'deck':'launch')
 if(!gun)signal('launch')
 record(gun?'Deck gun fired':end?'Stern torpedo away':'Torpedo away')
 if(!gun&&p.mode!=='training'&&p.difficulty!==0){
 p.launchPair=false;p.launchUntil=p.time+4
 const heard=p.ships.filter(a=>isEscort(a)&&a.sunk===null&&!a.disabled&&!a.docked&&shipContact(p,a,weather)?.kind==='Launch noise')
 .sort((a,b)=>dist(p,a)-dist(p,b))
 if(heard.length){
 p.coolOff=0
 const groups=new Set()
 for(const a of heard){
 if(groups.has(a.convoy))continue
 groups.add(a.convoy)
 alarm(p,a,record,{x:p.x,z:p.z})
 }
 if(p.escort&&heard.some(a=>a.i===p.guard)){
 p.lastSignal={x:p.x,z:p.z,time:p.time}
 p.lock=1;p.searching=false;p.sensor='Launch noise'
 delete p.ships[p.guard].sweepStart
 }
 setRate(1);record('Launch heard by '+heard[0].name)
 return
 }
 }
 const group=targets.filter(s=>s.sunk===null&&s.d<3600&&s.visible).sort((a,b)=>a.d-b.d)[0]
 if(!p.assignment?.intro&&group){
 const observer=p.ships.find(a=>a.convoy===group.convoy&&a.sunk===null&&!a.disabled&&!a.docked&&shipContact(p,a,weather))
 if(observer)alarm(p,observer,record,{x:p.x,z:p.z})
 else if(gun&&dist(group,p)<1800)alarm(p,group,record,impactReport(group,shot))
 }
}
function updateWreck(s){
 const wreck=p.wrecks.find(w=>w.time===s.sunk&&w.x===s.x&&w.z===s.z)
 if(wreck)wreck.breakage=s.breakage
}
function resolve(shot,{x,z,ship:s,reason,local=null,face=-1}){
 recordImpact(p,shot,s,reason,x,z)
 if(film?.shot===shot){film.impact={x,z};film.age=0;$('departurePort').textContent=reason||'Impact'}
 if(!shot.gun)p.fade={...shot,time:p.time,to:{x,z}}
 p.splash={x,z,time:p.time,miss:!!reason,gun:shot.gun,dud:reason==='Dud'}
 const pan=Math.sin((az(p,p.splash)-listeningAngle())*rad)
 if(shot.gun&&reason!=='Shore'&&lightOil(p,{x,z})){
 soundEvent('fire',dist(p,p.splash),pan);record('Oil slick ignited')
 if(reason)return
 }
 if(shot.gun&&reason==='Open water'){
 const spot=splashReport(p,shot,p.splash)
 if(spot&&p.difficulty!==3){soundEvent('splash',dist(p,p.splash),pan);record(p.difficulty>=2?spot.along:spot.message);reply(spot.along+'.');return}
 }
 if(reason){soundEvent(reason==='Dud'?'dud':'splash',dist(p,p.splash),pan);record(reason==='Dud'?'Dud · no damage':'Miss · '+reason);return}
 const mark=scar(s,x,z,shot.gun,p.time,local)
 if(!shot.gun){
 const repeated=s.scars.some(m=>m!==mark&&m.r>4&&Math.hypot(m.x-mark.x,m.y-mark.y,m.z-mark.z)<12)
 mark.r+=Math.min(3,((shot.count||1)-1)*1.25+(repeated?1.75:0))
 }
 const oil=leakOil(p,s,mark,x,z)
 if(oil)record(oil.lit!=null?'Oil burning on the water':'Oil leaking · slick forming')
 const parts=fracture(s,mark,face)
 const failure=parts.find(k=>['mast','funnel','derrick','mount','house','boat','hatch'].includes(k))
 const range=dist(p,p.splash)
 soundEvent(shot.gun?'shell':'torpedo',range,pan)
 if(parts.length)soundEvent('collapse',range,pan,parts)
 if(s.sunk!==null)updateWreck(s)
 s.flash=p.time
 if(s.sunk!==null){record(identity(s)+' · Hit while sinking');return}
 damageShip(s,mark,shot.damage,failure,impactReport(s,shot))
}
function damageShip(s,mark,amount,failure='',fix=p){
 damageMachinery(s,mark)
 s.hp=Math.max(0,s.hp-amount)
 if(p.mode==='career'&&s.destination&&s.hp>0&&!s.distress){
 s.distress=true
 p.signals=[clock().slice(0,5)+'   Distress · '+identity(s)+' · bound for '+s.destination,...(p.signals||[])].slice(0,12)
 }
 if(!p.assignment?.intro)alarm(p,s,record,fix)
 if(p.assignment?.intro&&!p.assignment.done){
 if(p.patrol===2)startEscape()
 else{p.assignment.done=true;reply('Assignment complete.')}
 }
 breachShip(s,mark)
 if(s.hp<=0)return sinkShip(s,mark)
 record(identity(s)+' · '+(failure?failure+' hit · ':'')+damageStatus(s)+' · '+Math.ceil(vitality(s)*100)+'% hull')
}
function sinkShip(s,mark,cause=''){
 if(s.sunk!==null)return
 if(p.mode!=='training'&&!p.assignment?.intro){
 for(const b of p.ships){
 if(b===s||isEscort(b)||b.sunk!==null||b.disabled||b.docked||b.convoy!==s.convoy||dist(b,s)>1250)continue
 // Keep the last submarine report distinct from the position of a lost ship.
 if(!b.danger)warnMerchant(p,b,s,true)
 else{
 b.reports??=[b.danger]
 b.reports.splice(1,0,{x:s.x,z:s.z,time:p.time,hits:1,wreck:true})
 b.reports.length=Math.min(5,b.reports.length)
 delete b.join
 }
 }
 }
 logEvent(p,'sink',s.name+' · sinking'+(cause?' · '+cause:''),s)
 delete s.recoil
 s.lossMark={...mark};s.lossCount=s.scars.length
 disruption(p,s);lossScene(s);setRate(1);p.kills++;p.prize=(p.prize||0)+prize(s.type,tons[s.type]);s.sunk=p.lastLoss=p.time;p.tonnage+=tons[s.type];p.wrecks.push({type:s.type,breakage:s.breakage,listSide:s.control?.side??s.scars?.at(-1)?.side,split:s.split,x:s.x,z:s.z,time:p.time,course:s.course,duration:s.duration,span:classes[s.type].span,oil:s.oil});record(identity(s)+' sinking'+(cause?' · '+cause:'')+(home()?' · return available':''))
}
function effects(muzzle){
 if(p.depth>12&&stationName!=='view')return
 if(stationName==='view'&&((p.depth>10.55&&p.follow==null)||stern))return
 let horizon=h*(.553+(p.tilt||0)-heave(t,weather.storm))
 const q=p.runs.find(r=>r.gun)
 if(muzzle?.age<1.8){
 const dir=q?delta(az(p,q.to)-p.bearing)*rad:0
 const dx=Math.tan(clamp(dir,-1,1))*w/spread
 deckSmoke(c,muzzle.x+dx,zoom===3?h*.69:muzzle.y,muzzle.age,Math.min(w/810,h/460),muzzle.drift)
 if(muzzle.age<.2){c.save();c.globalAlpha=.48*Math.exp(-muzzle.age*17);c.fillStyle='#ffcb83';c.fillRect(0,0,w,h);c.restore()}
 if(q&&Math.abs(dir)<1){
 const u=fraction(q,p.time)
 c.save();c.globalCompositeOperation='lighter';c.shadowColor='#ff8824';c.shadowBlur=10
 for(let j=16;j>=0;j--){
 const pt=muzzle.tracer(Math.max(0,u-j*.003));if(!pt)continue
 const [x,y]=pt
 c.globalAlpha=1-j/17
 ring(x,y,(6-4.25*u)*(1-j/24),j?'#ff8d35':'#fffad1',true)
 }
 c.restore()
 }
 }else if(q&&stationName!=='view'){
 const u=fraction(q,p.time),angle=delta(az(p,q.to)-p.bearing)*rad
 if(Math.abs(angle)<1){
 const x=w/2+Math.tan(angle)*w/spread,y=horizon+(1-u)*h*.29-h*(.09+.38*((q.arc??30)/100))*Math.sin(Math.PI*u)
 c.save();c.shadowBlur=9;c.shadowColor='#ffad54';ring(x,y,3-u*1.6,'#ffecb3',true)
 if(u<.11){let flash=c.createRadialGradient(w/2,h,1,w/2,h,h*.6);flash.addColorStop(0,'rgba(255,185,75,'+(.11-u)*7+')');flash.addColorStop(1,'#ff911100');c.fillStyle=flash;c.fillRect(0,0,w,h)}
 c.restore()
 }
 }
 if(weather.rain>.01){
 const wet=weather.rain
 const random=(i:number)=>((Math.imul(i,1597334677)^Math.imul(i*i,3812015801))>>>0)/4294967296
 c.save();c.lineCap='round'
 for(let layer=0;layer<3;layer++){
 const size=(layer+1)*.36
 c.lineWidth=.46+.64*size
 c.strokeStyle='rgba(207,227,239,'+((.045+.117*wet)*size*(.35+.65*weather.day))+')'
 c.beginPath()
 for(let i=1;i<wet*w*.47/(layer+1);i++){
 const id=i+layer*4096,speed=(330+random(id+78)*270)*(size+.41)
 const y=(random(id)*(h+48)+t*speed)%(h+48)-24
 const tilt=.095+wet*.13+.038*Math.sin(t*.8)+random(id+26)*.07
 const x=((random(id+87)*w-y*tilt-t*(15+size*23))%w+w)%w
 const length=(4+random(id+53)*13)*size
 c.moveTo(x,y);c.lineTo(x-tilt*length,y+length)
 }
 c.stroke()
 }
 c.restore()
 }
 const wash=muzzle?.wash||0
 if(wash>.01){
 c.save()
 c.globalAlpha=wash
 const water=c.createLinearGradient(0,0,0,h)
 water.addColorStop(0,'#468692be');water.addColorStop(.4,'#164957ed');water.addColorStop(1,'#021c2dfa')
 c.fillStyle=water
 c.beginPath();c.moveTo(0,h)
 for(let x=0;x<=w+10;x+=10){
 const edge=h*(1.1-wash*1.3+.06*Math.sin(x*.021+t*6)+.02*Math.sin(x*.12-t*8))
 c.lineTo(x,edge)
 }
 c.lineTo(w,h);c.fill();c.restore()
 }
 if((stationName==='scope'||binoculars())&&p.depth<=8){
 // Dried salt stays fixed on the rim while fresh drops run down the glass.
 c.save();c.globalAlpha=.16*(1-weather.rain)
 for(let i=1;i<=110;i++){
 const a=i*2.4,r=.78+.19*(i*.618%1)
 const x=w*.5+Math.cos(a)*r*(wide?w*.49:Math.min(h*.45,w*.465)),y=h*(.5+.45*r*Math.sin(a))
 ring(x,y,.51+i%6*.25,'#f3edc8',i%3===0)
 }
 c.restore()
 }
 const lens=sys.damageAt(p,13)
 if(stationName==='scope'&&lens>=80){
 c.fillStyle='#061017';c.fillRect(0,0,w,h);c.fillStyle='#ffcf80';c.textAlign='center';c.font='bold 16px monospace';c.fillText('PERISCOPE DISABLED · REPAIR IT FIRST',w/2,h/2)
 }else if(stationName==='scope'&&(p.hull<68||lens)){
 c.save();c.lineWidth=1;c.globalAlpha=Math.min(.8,Math.max(lens/80,(68-p.hull)/40))
 const radius=Math.min(w*.465,h*.45)
 for(let branch=0;branch<5;branch++){
 let x=w*.5-radius*.72,y=h*.5-radius*.54
 for(let j=0;j<8;j++){
 const dx=(.025+.016*branch+.023*Math.sin(j*19+branch))*radius,dy=(.06-.025*branch+.04*Math.cos(j*11+branch))*radius
 line(x,y,x+dx,y+dy,'#d7e3de',1);line(x,y+1,x+dx,y+dy+1,'#192835',.8)
 x+=dx;y+=dy
 }
 }
 c.restore()
 }
 const droplets=Math.max(weather.rain,Math.sqrt(wash))
 if((stationName==='scope'||binoculars())&&droplets>.01){
 c.save()
 for(let i=1;i<=180*droplets;i++){
 const age=(t*(.09+.025*(i%5))+i*.618)%1,r=1.1+(i%11)**2*.027
 const x=(i*321.72)%w+Math.sin(age*12+i)*2,y=(i*143.73+age**5*r*48)%h
 c.globalAlpha=Math.min(1,age*8,(1-age)*5)*.8
 const g=c.createLinearGradient(x,y-r,x,y+r)
 g.addColorStop(0,'#142d3fbb');g.addColorStop(.55,'#62809422');g.addColorStop(1,'#e1f4ffce')
 c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*(1+age**4),.1,0,Math.PI*2);c.fill()
 ring(x-r*.28,y-r*.47,r*.21,'#edfaff',true)
 }
 c.restore()
 }
 if(stationName==='bridge'&&weather.storm>.54){
 const u=(t+.43*Math.sin(t*.47))%6.6/1.94
 if(u<1){
 c.save();const strength=(weather.storm-.54)*2.1
 for(let i=1;i<470;i++){
 const x=w*(.5+.54*Math.sin(i*53.47)-u*.11),y=h*(1.04-strength*Math.sin(u*Math.PI)*(.28+.39*Math.abs(Math.sin(i*4.4))+.12*Math.sin(x*9/w+t)))
 c.globalAlpha=(1-u)*.58*strength
 ring(x,y,i%7?1+i%4:8+12*u,'#d7e9ef',true)
 }
 c.restore()
 }
 }
}
$('capture').onclick=()=>action();
$('capture').onpointerdown=e=>{if(stationName==='flak'&&!p.end){$('capture').setPointerCapture(e.pointerId);trigger=true}}
$('capture').onpointerup=$('capture').onpointercancel=()=>{trigger=false};$('gun').onclick=()=>station('scope')
function rotate(n){if(n)swing=null;if(stationName==='view')orbit+=n*rad;else p.bearing=wrap(p.bearing+n)}
let turnHold=null
for(const [id,sign] of [['left',-1],['right',1]] as const){
 const b=$(id)
 b.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 b.setPointerCapture(e.pointerId);turnHold={id,sign,at:performance.now()+165}
 rotate(sign/zoom);stamp=0
 }
 const release=()=>{if(turnHold?.id===id)turnHold=null}
 b.onpointercancel=b.onpointerup=b.onlostpointercapture=release
 b.onclick=e=>{if(!e.detail)rotate(sign/zoom)}
}
const overviewScale=()=>Math.max(944300,760320*h/w)*1.015
function fitChart(){
 scale=clamp(scale,950,overviewScale())
 if(scale>=overviewScale())focus={x:-34560,z:-142250}
 else if(focus){
 focus.x=clamp(focus.x,-414720,345600)
 focus.z=clamp(focus.z,-614400,329900)
 }
}
function chartZoom(mult,e=null){
 const old=scale,next=clamp(old*mult,950,overviewScale())
 if(next===old)return
 if(e){
 const box=main.getBoundingClientRect(),dx=e.clientX-box.left-w/2,dz=h/2-e.clientY+box.top
 const center=focus||p
 const lock=Math.hypot(dx-(p.x-center.x)*h/old,dz-(p.z-center.z)*h/old)<48
 focus=lock?null:{x:center.x+dx*(old-next)/h,z:center.z+dz*(old-next)/h}
 }
 scale=next;fitChart()
}
function adjustLens(mult){
 exteriorZoom=clamp(exteriorZoom*mult,.55,4)
 $('outLens').disabled=exteriorZoom<=.55;$('inLens').disabled=exteriorZoom>=4
 toast('Zoom · '+exteriorZoom.toFixed(2)+'×')
}
$('outLens').onclick=()=>adjustLens(.8)
$('inLens').onclick=()=>adjustLens(1.25)
$('all').onclick=()=>{scale=overviewScale();fitChart()}
$('center').onclick=()=>{focus=null;scale=6500}
$('minus').onclick=()=>chartZoom(1.7)
$('plus').onclick=()=>chartZoom(1/1.7)
main.oncontextmenu=e=>{if((e.target===main||e.target===$('sea'))&&['deck','flak','scope','bridge'].includes(stationName)){e.preventDefault();if(stationName==='deck')glass()}}
main.onpointerdown=e=>{
 if(panel||engine||e.target!==main&&e.target!==$('sea'))return
 if(e.pointerType==='mouse'&&['flak','scope','bridge'].includes(stationName)){
 if(e.button===2||e.button===0&&e.ctrlKey){e.preventDefault();return toggleMouse()}
 if(e.button!==0||looking())return
 if(stationName==='flak'){
 // The click that takes the gun back does not fire it.
 if(mouseFree)return toggleMouse()
 holdPointer();trigger=true;return
 }
 }
 swing=null
 if(stationName==='deck'&&(e.button!==0||!e.isPrimary))return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,lastY:e.clientY,arc:p.arc,tilt:p.tilt||0,rise:orbitRise,o:{...(focus||p)},moved:false};main.setPointerCapture(e.pointerId)
}
main.onpointermove=e=>{
 if(looking()){
 const turn=spread/w,x=clamp(e.movementX,-160,160),y=clamp(e.movementY,-160,160)
 if(x||y)swing=null
 rotate(x*turn/rad);p.tilt=clamp((p.tilt||0)-y/h,-.23,.23);stamp=0
 return
 }
 if(!drag&&(stationName==='scope'||binoculars()))main.style.cursor=flagAt(e)?'pointer':'grab'
 if(stationName==='flak'&&e.pointerType==='mouse'){
 if(mouseFree)return
 const box=main.getBoundingClientRect(),u=(e.clientX-box.left)/w,v=(e.clientY-box.top)/h
 aimAt(p,clamp(e.movementX,-160,160)*spread/w,-clamp(e.movementY,-160,160)*spread/w)
 // Without a captured pointer, the screen edge keeps the mount turning.
 edge={x:u<.05?-1:u>.95?1:0,y:v<.05?1:v>.95?-1:0}
 return
 }
 if(!drag||drag.id!==e.pointerId)return
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true
 if(map&&drag.moved)focus={x:clamp(drag.o.x+(drag.x-e.clientX)/factor,-414700,345400),z:clamp(drag.o.z+(e.clientY-drag.y)/factor,-614000,329000)}
 else if(stationName==='view'){orbit+=(drag.last-e.clientX)*4/w;orbitRise=clamp(drag.rise+(e.clientY-drag.y)/h,.08,.56)}
 else if(stationName==='flak'){aimAt(p,(e.clientX-drag.last)*1.5*spread/w,(drag.lastY-e.clientY)*1.5*spread/w);drag.lastY=e.clientY}
 else if(stationName==='deck'){
 if(!drag.moved)return
 drift+=(e.clientX-drag.last)*spread/w/rad
 p.arc=clamp(drag.arc+(drag.y-e.clientY)*150/h/zoom,0,100)
 stamp=0
 }else if(!map){rotate((drag.last-e.clientX)*spread/w/rad);p.tilt=clamp(drag.tilt+(e.clientY-drag.y)/h,-.23,.23)}
 drag.last=e.clientX
}
main.onpointerleave=()=>{edge={x:0,y:0}}
main.onpointerup=e=>{
 if(stationName==='flak'&&e.pointerType==='mouse'){trigger=false;return}
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.moved){const f=flagAt(e);if(f){swing=f.bearing;turnHold=null;held=0;drag=null;cue(520,640,.1);return}}
 if(stationName==='deck'&&!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=5&&e.pointerType==='mouse'&&e.button===0&&!p.end)action(true)
 if(drag&&!drag.moved&&map){
 const box=main.getBoundingClientRect()
 let q={x:mid.x+(e.clientX-box.left-w/2)/factor,z:mid.z-(e.clientY-box.top-h/2)/factor}
 let near=s=>dist(q,s)*factor
 const group=scale<15000&&rescueGroups().find(v=>near(v)<20)
 if(group){drag=null;rescueOrders(group);return}
 let s=targets.filter(s=>chartContact(s)&&near(s)<17&&scale<65000).sort((a,b)=>near(a)-near(b))[0]
 let port=ports.filter(s=>near(s)<14||scale<200000&&Math.abs(q.x-s.x)*factor<3.8*s.name.length&&Math.abs((q.z-s.z)*factor-12)<8).sort((a,b)=>near(a)-near(b))[0]
 if(s){p.tilt=0;p.bearing=s.bearing;station('scope')}
 else if((!p.crossing||p.assignment?.intro)&&near(p.base)<15)sailBase()
 else if(p.assignment&&!p.assignment.done&&near(p.assignment.point)<16)castOff()
 else if((queue||e.shiftKey)&&p.way&&!p.way.port){
 const next=port?(approaches[port.id]||water(port,10)):q
 if(p.route.filter(o=>!o.auto).length>=12||p.route.some(o=>o.port))toast('Route full or ends at port')
 else plot([{...next,port:port?.name||''}],true)
 }
 else if(port)plot([{...(approaches[port.id]||water(port,10)),port:port.name}])
 else plot([q])
 }
 drag=null
}
main.ondblclick=e=>{if((stationName==='scope'||stationName==='bridge')&&(e.target===main||e.target===$('sea')))p.tilt=0}
main.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
main.onwheel=e=>{
 if(panel||engine)return
 if(stationName==='flak'){e.preventDefault();return}
 if(stationName==='view'){e.preventDefault();adjustLens(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?h:1),-150,150)*.002));return}
 if(stationName==='deck'){e.preventDefault();adjustGun(-Math.sign(e.deltaY)*(zoom===3?5:10));return}
 if(map){
 e.preventDefault()
 chartZoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?h:1),-160,160)*.0035),e)
 }else magnify(clamp(zoom*(e.deltaY<0?2:.5),1,4))
}
window.onkeydown=e=>{
 if(film){
 const k=e.key.toLowerCase()
 // The same key press must not close the report that follows a loss.
 if(k==='escape'){e.preventDefault();cut()}
 else if(film.photo&&['w','a','s','d'].includes(k)){
 const a=p.heading*rad+film.orbit+['w','d','s','a'].indexOf(k)*Math.PI/2
 film.dx+=Math.sin(a)*5;film.dz+=Math.cos(a)*5
 }
 return
 }
 if(sailingShot){
 if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();endShot()}
 return
 }
 if(!active||dlg.open)return
 if(map&&inspector&&e.key.toLowerCase()==='i'){inspector.toggle(p);return}
 if(stationName==='flak'){
 const k=e.key.toLowerCase(),way={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,1],arrowdown:[0,-1]}[k]
 if(way){e.preventDefault();if(way[0])flakKeys.x=way[0];else flakKeys.y=way[1];return}
 if(k===' '){e.preventDefault();trigger=true;return}
 if(k==='r'){if(!e.repeat&&changeDrum(p))cue(300,240,.3);return}
 if(k==='escape'||k==='t'){if(!e.repeat)station('bridge');return}
 if(k==='z'||k==='g')return
 }
 if(stationName==='deck'){
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();adjustGun((e.key==='ArrowUp'?1:-1)*(zoom===3?5:10));return}
 if(e.key==='End'||e.key==='Home'){e.preventDefault();adjustGun(e.key==='End'?1800:-1800);return}
 if(e.key.toLowerCase()==='z'&&!e.repeat){glass();return}
 }
 let k=e.key.toLowerCase()
 if(['arrowleft','arrowright',' '].includes(k))e.preventDefault()
 if(k==='arrowleft'||k==='arrowright')held=k==='arrowleft'?-1:1
 let j='adwsqe'.indexOf(k);if(j>=0&&k.length===1)adjust(j>>1,[-1,1,1,-1,-1,1][j])
 if(e.repeat)return
 if(k===' '&&!e.repeat)action()
 if(k==='g'&&!e.repeat)action(true)
 if(stationName==='scope'&&['[',']','0'].includes(k)){
 p.glass=k==='0'?0:clamp((p.glass||0)+(k===']'?1:-1),0,10)
 toast(p.glass?'Focus · '+p.glass*300+' m':'Auto focus')
 }
 if(k==='c'&&(map||stationName==='scope'||stationName==='bridge'))chooseEnd(!p.aft)
 if(k==='t')station('flak')
 if(k==='h')slowForSilence()
 if(k==='v')dive(8)
 if(k==='b'){if(stationName==='bridge')$('binocs').click();else station('bridge')}
 if(k==='x')$('inspect').click()
 if(k==='f'&&(stationName==='scope'||binoculars()))$('align').click()
 if(k==='m')station(map?'scope':'chart')
 if(k==='r')station(engine?'scope':'engine')
 
 if(k==='escape'){if(!$('locker').hidden)drawer();else if(stationName==='deck')station('scope');else if(stationName==='view')station(returnView());else menu()}
 if(k==='z'&&stationName!=='view'&&stationName!=='deck')magnify(zoom===4?1:zoom*2)
}

window.onkeyup=e=>{
 if(e.key===' '&&stationName==='flak')trigger=false
 if(e.key.startsWith('Arrow'))flakKeys={x:/Left|Right/.test(e.key)?0:flakKeys.x,y:/Up|Down/.test(e.key)?0:flakKeys.y}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')held=0};window.onblur=()=>{held=0;trigger=false;flakKeys={x:0,y:0};edge={x:0,y:0};turnHold=null;save()}
const c=$('hud').getContext('2d')
function line(x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function label(msg,x,y,color,size=12){c.fillStyle=color;c.font=size+'px M';c.fillText(msg,x,y)}
function ring(x,y,r,col,fill=false){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=c.fillStyle=col;if(fill)c.fill();else c.stroke()}
function warChart(){
 if(!map||!p.war)return
 const point=q=>[w/2+(q.x-mid.x)*factor,h/2+(mid.z-q.z)*factor]
 for(const q of p.war.shells){
 const age=p.time-q.end
 if(age<0||age>3||q.kind==='light'||q.kind==='strafe')continue
 const [x,y]=point(q.to);c.save();c.globalAlpha=1-age/3;ring(x,y,3+age*3,q.hit?'#ff8d5a':'#d9ecee');c.restore()
 }
 for(const a of p.war.planes){
 if(!a.seen&&dist(a,p)>2600||p.depth>10)continue
 const [x,y]=point(a),k=a.heading*rad
 c.save();c.translate(x,y);c.rotate(k);c.fillStyle='#ffb36a';c.beginPath();c.moveTo(0,-8);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6);c.fill();c.restore()
 }
}
// Direction to an aircraft or torpedo outside the view, and the lead mark.
const planeOf=q=>planeTypes[q.kind||'fighter']
const nearestPlane=p=>hostiles(p)[0]
function flakSight(project){
 const place=v=>{
 const m=flakMount(p),a=delta(az(m,v)-p.bearing)*rad,d=dist(m,v),{x,y,ahead}=project(v)
 if(!ahead||Math.abs(a)>1.35)return {a,d,on:false}
 return {a,x,y,d,on:x>18&&x<w-18&&y>18&&y<h-18}
 }
 const all=hostiles(p),first=all.find(q=>q.state!=='home')
 for(const q of all){
 const s=place(q),near=q===first
 if(!s.on){
 if(!near&&q.state==='hold')continue
 const right=s.x===undefined?s.a>0:s.x>w/2,high=s.x!==undefined&&s.x>18&&s.x<w-18
 const x=high?s.x:right?w-26:26,y=high?(s.y<h/2?26:h-26):clamp(s.y??h*.45,50,h-70)
 c.save();c.translate(x,y);c.rotate(high?(s.y<h/2?-Math.PI/2:Math.PI/2):right?0:Math.PI)
 c.fillStyle=near?'#ffb35c':'#ffb35c88';c.shadowColor='#000';c.shadowBlur=5
 c.beginPath();c.moveTo(13,0);c.lineTo(-8,-10);c.lineTo(-8,10);c.fill();c.restore()
 if(near)label(Math.round(dist(p,q))+' m',clamp(x,44,w-44),y+(y>h-60?-22:24),'#ffe0b0',13)
 continue
 }
 if(!aided(p)||!near||s.d>1000)continue
 // On Easy, the crew calls the lead.
 const t=Math.hypot(s.d,q.y)/muzzleSpeed,k=planeOf(q).speed*t
 const lead=place({...move(q,q.heading,k),y:q.y+4.9*t*t})
 if(lead.on){c.save();c.shadowColor='#000';c.shadowBlur=4;ring(lead.x,lead.y,5,'#ffcf6a');ring(lead.x,lead.y,1.4,'#ffcf6a',true);c.restore()}
 }
}
function airWarning(){
 if(p.end)return ''
 const side=q=>{const a=delta(az(p,q)-p.bearing);return optical()&&stationName!=='view'&&Math.abs(a)>28?(a<0?'◀ ':'▶ '):''}
 const fish=(p.raid?.fish||[]).filter(f=>!f.past).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(fish)return side(fish)+'Torpedo '+deg(az(p,fish))+' · '+Math.round(dist(p,fish)/10)*10+' m · '+(p.depth<6.5?'Turn toward it':'Running over us')
 if(p.depth>12)return ''
 const q=hostiles(p).find(q=>q.state!=='home');if(!q)return ''
 return side(q)+planeOf(q).name+' '+deg(az(p,q))+' · '+Math.round(dist(p,q)/50)*50+' m'
}
function strikeEffect(){
 const shot=p.incoming,hit=p.impact,age=hit?p.time-hit.time:10
 const active=!!shot||age<3
 const banner=$('strike')
 warChart()
 const air=!active&&!p.risk&&airWarning()
 banner.hidden=!active&&!p.risk&&!air
 banner.classList.toggle('air',!!air)
 if(air)banner.textContent=air
 if(!active&&p.risk)banner.textContent='Collision course · '+p.risk.name+' · ≈ '+p.risk.eta+' s'
 main.classList.toggle('struck',age<.85&&hit.loss>=8)
 if(!active&&p.depthLoss&&!air){
 banner.hidden=false;banner.textContent='Losing depth · Set depth or blow ballast'
 return
 }
 if(!active)return
 const guard=shot?.kind==='Ram'?p.ships[p.guard]:null
 const source=guard||shot||hit
 const dir=delta(az(p,source)-p.bearing)
 const side=optical()&&stationName!=='view'&&Math.abs(dir)>23?(dir<0?'◀ ':'▶ '):''
 const kind=shot?.kind||source.kind||'Torpedo'
 banner.textContent=guard?side+'Ramming run · '+shot.name+' · '+Math.round(dist(p,guard))+' m':shot?side+kind+' · '+shot.name+' '+deg(az(p,shot))+(kind==='Depth charge'?' · '+Math.round(shot.level)+' m':'')+' · '+Math.ceil(shot.end-p.time)+' s':hit.loss?kind+' · Hull −'+hit.loss+'%':kind==='Collision'?'Contact · Engines stopped':kind+' missed'
 if(p.depthLoss)banner.textContent+=' · Losing depth! Set depth'
 else if(shot&&kind==='Gun salvo')banner.textContent+=' · Turn or dive'
 if(!shot||!map)return
 const to=shot.to||p,point=pos=>[w/2+(pos.x-mid.x)*factor,h/2+(mid.z-pos.z)*factor]
 const [x,y]=point(source),[tx,ty]=point(guard?p:to)
 const u=clamp((p.time-shot.start)/(shot.end-shot.start),0,1)
 c.save();c.setLineDash([5,4]);line(x,y,tx,ty,'#efb575',1.5);c.restore()
 if(kind==='Depth charge'){
 for(const v of shot.pattern||[to]){
 const [a,b]=point(v);ring(a,b,Math.max(5,(shot.pattern?34:52)*factor),'#ffbd73')
 }
 }else if(kind==='Gun salvo'){
 ring(tx,ty,Math.max(5,13*factor),'#ffbd73')
 ring(x+(tx-x)*u,y+(ty-y)*u,4,'#ffde87',true)
 }
 else if(kind==='Torpedo')ring(x+(tx-x)*u,y+(ty-y)*u,4,'#ffe7b0',true)
}
function paintBinoculars(){
 const x=w/2,y=h*.5,r=Math.min(h*.437,w*.321),d=r*.46,a=Math.acos(d/r)
 const lens=new Path2D()
 lens.arc(x-d,y,r,a,2*Math.PI-a)
 lens.arc(x+d,y,r,Math.PI+a,3*Math.PI-a)
 lens.closePath()
 const mask=new Path2D(lens);mask.rect(0,0,w,h)
 c.save()
 c.fillStyle='#061116';c.fill(mask,'evenodd')
 c.shadowColor='#000';c.shadowBlur=22;c.strokeStyle='#121c20';c.lineWidth=12;c.stroke(lens)
 c.shadowBlur=0;c.lineWidth=2;c.strokeStyle='#9c8152';c.stroke(lens)
 c.restore()
 const size=Math.min(13,r*.07)
 for(const s of [-1,1])line(x+s*size*.4,y+h*.053,x+s*size,y+h*.053,'#f8eaca',1.5)
}
function paintScope(){
 const X=w/2,Y=h*(.553+(p.tilt||0)),ink=weather.day<.5?'#ff8b67da':'#101b1ec9',gold='#ffd085'
 if(binoculars())paintBinoculars()
 else{
 c.save();c.translate(Math.round(X)+.5,Math.round(Y)+.5)
 const r=Math.min(w*.275,h*.64)*(wide?.78:1)
 for(let s of [-1,1]){
 line(0,14*s,0,r*.64*s,ink,1.3);line(14*s,0,r*s,0,ink,1.3)
 for(let j=1;j<=20;j++){
 let q=s*j*r/20,m=j%5===0?13:j%2?4:7
 line(q,-m,q,m,ink,1.2);if(j%5===0)label(j,q,27,ink,11)
 if(j<13)line(-m*.65,q,m*.65,q,ink)
 }
 }
 ring(0,0,5,ink);c.restore()
 }
 const top=binoculars()?Math.max(3,h*.5-Math.min(h*.437,w*.321)-45):wide?(w<790&&h>460?88:5):Math.max(h/2-Math.min(h*.45,w*.465)+3,innerWidth<=590&&innerHeight>550?44:0)
 c.save();c.translate(0,top)
 let width=Math.min(w*(w<790?.98:.47),stationName==='scope'&&!wide?Math.min(h*.69,w*.73):700)
 let gr=c.createLinearGradient(X-width/2,0,X+width/2,0)
 ;['#07182000','#071820a1','#071820b8','#071820a1','#07182000'].forEach((v,i)=>gr.addColorStop(i/4,v))
 c.fillStyle=gr;c.fillRect(X-width/2,0,width,66)
 for(let j=Math.floor(p.bearing)-40;j<p.bearing+41;j++){
 let x=X+(j-p.bearing)*width/68
 c.globalAlpha=clamp((width/2-Math.abs(x-X))/50,0,1)
 line(x,52,x,j%5===0?36:44,'#e7e5d7')
 if(j%10===0)label(pad(wrap(j),3),x,23,'#f8eede',13)
 }
 c.globalAlpha=1
 c.fillStyle=gold;c.beginPath();c.moveTo(X,42);c.lineTo(X-7,54);c.lineTo(X+7,54);c.fill()
 c.fillStyle='#0a1a21';c.fillRect(X-35,54,70,30);label(deg(p.bearing),X,69,gold,18);c.restore()
 // The bow tracks the compass tape. Clamp its flag to the visible glass.
 const edge=Math.min(width*.41,Math.sqrt(Math.max(0,100*Math.min(h*.45,w*.465)-2500))-12),y=top+95
 flags=[]
 const flag=(name,bearing,ink)=>{
 const diff=delta(bearing-p.bearing),pos=clamp(diff*width/68,-edge,edge),off=Math.abs(diff*width/68)>edge,half=name==='BOW'?21:27
 c.save();c.translate(X+pos,y)
 c.fillStyle='#061d24ed';c.fillRect(-half,-9,half*2,18);label(name,0,1,ink,11)
 c.translate(off?Math.sign(diff)*(half+1):0,off?0:-9);if(off)c.rotate(Math.sign(diff)*Math.PI/2)
 c.fillStyle=ink;c.beginPath();c.moveTo(0,-10);c.lineTo(-6,0);c.lineTo(6,0);c.closePath();c.strokeStyle='#061d24';c.lineWidth=2;c.stroke();c.fill();c.restore()
 flags.push({x:X+pos,y,half:half+14,name,bearing:()=>name==='BOW'?p.heading:p.heading+180})
 }
 flag('BOW',p.heading,p.aft?'#8fa9ab':'#82f8df')
 if(p.aft)flag('STERN',p.heading+180,'#82f8df')
 const lead=leadShot()
 if(lead){
 const shift=clamp(delta(lead.angle-p.bearing)*width/68,-edge,edge),ink=lead.ready?'#82f8df':gold
 c.save();c.translate(X+shift,y+22)
 c.fillStyle='#061d24ed';c.fillRect(-24,-9,48,18);label(lead.ready?'FIRE':'LEAD',0,1,ink,11)
 c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(-24,-9,48,18);c.restore()
 }
 if(p.depth>12)label('PERISCOPE SUBMERGED',X,h*.43,gold,16)
}
// Aiming marks for torpedoes and flak belong to Easy. Other levels aim by eye.
const aided=q=>q.difficulty===0
// Where the firing end must point to hit the ship under the glass at its
// present course and speed. It cannot foresee a turn.
function leadShot(){
 if(stationName!=='scope'||!aided(p)||p.depth>12||!sight?.speed||!nearest||nearest.sunk!==null||nearest.i!==sight.i||nearest.d>2600)return null
 const a=intercept({bearing:nearest.bearing,range:nearest.d,course:nearest.course,speed:sight.speed,fast:true})
 const width=Math.atan2(classes[nearest.type].span*32*Math.abs(Math.sin((nearest.course-nearest.bearing)*rad)),nearest.d)/rad
 return {angle:a.angle,ready:Math.abs(delta(a.angle-sys.axis(p)))<Math.max(.25,width*.7)}
}
// Flags on the compass strip. Select one to swing the glass to that end of the boat.
let flags=[],swing=null
const flagAt=e=>{
 if(stationName!=='scope'&&!binoculars())return
 const box=main.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 return flags.find(f=>Math.abs(f.x-x)<=f.half&&Math.abs(f.y-y)<=20)
}
function swingGlass(dt){
 if(!swing)return
 const left=delta(swing()-p.bearing),step=Math.max(24*dt,Math.abs(left)*(1-Math.exp(-dt*6)))
 if(Math.abs(left)<=step){p.bearing=wrap(swing());swing=null}else p.bearing=wrap(p.bearing+Math.sign(left)*step)
}
const paper=document.createElement('canvas'),pen=paper.getContext('2d')
let lastMap=''
function chartContact(s){
 return s.visible&&(p.difficulty<2||p.mode==='training'&&!p.passiveTrial||s.sunk!==null||p.guard===s.i&&p.escort||p.depth<=12&&s.d<visibility(weather).ship)
}
function paintChart(){
 fitChart();factor=h/scale;mid=focus||p
 const f=factor,X=x=>w/2+(x-mid.x)*f,Y=z=>h/2+(mid.z-z)*f
 const tag=[w,h,scale,Math.round(mid.x*f),Math.round(mid.z*f)].join()
 if(tag!==lastMap){
 lastMap=tag;paper.width=w;paper.height=h
 pen.fillStyle='#061820';pen.fillRect(0,0,w,h)
 pen.save();pen.translate(X(0),Y(0));pen.scale(f,f)
 pen.fillStyle='#10374a';pen.fillRect(-414720,-329900,760320,944300)
 pen.lineJoin='round'
 for(let [range,col] of [[Math.max(900,9/f),'#1c5162'],[Math.max(300,4/f),'#347380']] as any){
 pen.lineWidth=range;pen.strokeStyle=col;pen.stroke(coast)
 }
 pen.fillStyle='#766f53';pen.fill(coast,'evenodd');pen.strokeStyle='#c2b98a';pen.lineWidth=1/f;pen.stroke(coast)
 pen.restore()
 }
 c.drawImage(paper,0,0)
 inspector?.inspect(p,c,X,Y,factor)
 if(scale<15000)for(const pool of p.slicks||[]){
 const burning=pool.lit!=null
 c.save();c.beginPath();const radius=poolRadius(pool,p.time)*f
 c.ellipse(X(pool.x),Y(pool.z),radius/.78,radius/1.26,0,0,Math.PI*2)
 c.fillStyle=burning?'#ff643849':'#35284393';c.strokeStyle=burning?'#ff9353':'#afa1c9';c.fill();c.stroke();c.restore()
 }
 if(p.showSight){
 const v=visibility(weather)
 c.save();c.setLineDash([6,6])
 for(const [range,col,name] of [[v.ship,'#9be5df','LOOKOUT'],[v.boat,'#ffc783','SURFACED']] as const){
 const r=range*f
 if(r<12)continue
 ring(X(p.x),Y(p.z),r,col)
 if(r>60)label(name,X(p.x),Y(p.z)-r-10,col,10)
 }
 c.restore()
 }
 if(p.showLanes)routesOnChart(c,X,Y)
 const symbols=targets.filter(chartContact).map(s=>[X(s.x),Y(s.z),18])
 symbols.push([X(p.x),Y(p.z),18])
 function chartTag(text,x,y,color,width){
 for(const [dx,dy] of [[width+20,0],[-width-20,0],[0,-32],[0,32],[width+20,-22],[-width-20,22]]){
 const u=x+dx,v=y+dy
 if(u<width||u>w-width||v<10||v>h-10||symbols.some(([a,b,r])=>Math.abs(a-u)<width+r&&Math.abs(b-v)<20))continue
 label(text,u,v,color);symbols.push([u,v,width]);return
 }
 }
 if(p.crossing&&p.time<p.crossing.at+30&&!p.ships[0].breakAt){
 const point=p.crossing
 ring(X(point.x),Y(point.z),8,'#a2efcc')
 chartTag('CROSSING · '+watchTime(point.at),X(point.x),Y(point.z),'#adffdb',74)
 }
 if(p.assignment&&!p.assignment.intro&&!p.assignment.done){
 let pt=p.assignment.point
 ring(X(pt.x),Y(pt.z),Math.max(7,210*f),'#a2efcc')
 label('ORDERS',X(pt.x),Y(pt.z)-17,'#adffdb')
 }
 let st=[100,250,500,1000,2500,5000,10000,25000,50000,100000,250000,500000].find(n=>n*f>=45)||500000
 for(let x=X(0)%(st*f);x<w;x+=st*f)line(x,0,x,h,'#cadccd1a')
 for(let y=Y(0)%(st*f);y<h;y+=st*f)line(0,y,w,y,'#cadccd1a')
 let occupied=[]
 c.shadowColor='#03161f';c.shadowBlur=4
 ports.forEach(port=>{
 let x=X(port.x),y=Y(port.z)
 if(x<0||x>w||y<0||y>h)return
 ring(x,y,scale>180000?2:4,'#ffe9b8',true)
 if(occupied.some(o=>Math.abs(o.x-x)<74&&Math.abs(o.y-y)<19))return
 occupied.push({x,y});label(port.name,x,y-12,'#fff2cd',scale>180000?11:13)
 })
 c.shadowBlur=0
 let x=X(p.x),y=Y(p.z),to=p.way
 if(to){
 c.setLineDash([6,6]);line(x,y,X(to.x),Y(to.z),'#ffd88eab');c.setLineDash([])
 ring(X(to.x),Y(to.z),7,'#ffc56b')
 let prev=to
 for(let q of p.route){line(X(prev.x),Y(prev.z),X(q.x),Y(q.z),'#ffce87');ring(X(q.x),Y(q.z),6,'#ffce87');prev=q}
 if(prev.port){
 const a=X(prev.x),b=Y(prev.z),r=prev.port==='Rendezvous'&&home()?220:160
 c.save()
 c.fillStyle='#73f7d526';c.strokeStyle='#7ff2d3';c.lineWidth=1.6
 c.beginPath();c.arc(a,b,Math.max(10,r*f),0,Math.PI*2);c.fill();c.stroke()
 c.fillStyle='#092225';c.beginPath();c.arc(a,b,10,0,Math.PI*2);c.fill()
 label('⚓',a,b+5,'#91ffdc',15)
 const name=destination()+' · '+r+' m radius'
 const half=c.measureText(name).width/2+9
 const tx=clamp(a,half+6,w-half-6),ty=clamp(b-Math.max(25,r*f+16),28,h-68)
 c.fillStyle='#071b20ef';c.fillRect(tx-half,ty-13,half*2,22)
 label(name,tx,ty+3,'#9bffe4')
 c.restore()
 }
 }
 if((!p.crossing||p.assignment?.intro)&&scale<200000){
 let bx=X(p.base.x),by=Y(p.base.z)
 c.save();c.translate(bx,by);c.rotate(Math.PI/4);c.fillStyle='#ffcb73';c.fillRect(-5,-5,10,10);c.restore()
 label('BASE',bx,by+19,'#ffdc96',11)
 }
 for(const run of p.runs)if(!run.gun){let q=at(run,p.time);line(X(run.from.x),Y(run.from.z),X(q.x),Y(q.z),'#effaff',2);ring(X(q.x),Y(q.z),4,'#fff',true)}
 if(scale<65000){
 if(p.trail.length>1){c.beginPath();for(let point of p.trail)c.lineTo(X(point.x),Y(point.z));c.lineTo(x,y);c.lineWidth=1;c.strokeStyle='#7ed6d27a';c.stroke()}
 for(let q of p.wrecks)if(p.time-q.time<7200)label('×',X(q.x),Y(q.z),'#d0c3b0',22)
 for(const q of p.reports)if(p.time-q.time<900){
 const age=p.time-q.time,u=X(q.x),v=Y(q.z)
 c.save();c.globalAlpha=1-.65*age/900
 if(Number.isFinite(q.uncertainty)){
 const r=clamp((q.uncertainty+age*4)*f,9,5000)
 c.setLineDash([4,5]);ring(u,v,r,'#82ded597');c.setLineDash([])
 if(Number.isFinite(q.previous?.x+q.previous?.z))line(X(q.previous.x),Y(q.previous.z),u,v,'#82ded590')
 }
 ring(u,v,4,'#98e6d9');label('H · '+Math.floor(age/60)+' min',u,v+18,'#98e6d9',10)
 c.restore()
 }
 }
 if(scale<65000)for(let s of targets)if(chartContact(s)){
 if(scale<=5500&&s.sunk===null&&s.washTrack?.length>1&&p.difficulty<=1){
 const past=s.washTrack.filter(v=>p.time-v.time<24)
 c.save();c.lineWidth=1.5;c.strokeStyle='#ffc4908c';c.beginPath()
 for(const v of past)c.lineTo(X(v.x),Y(v.z))
 c.stroke();c.restore()
 }
 let a=X(s.x),b=Y(s.z),col=s.sunk!==null?'#a7a5a2':'#ff9b73'
 c.save();c.translate(a,b);c.rotate(s.course*rad);line(0,0,0,-23,col);c.fillStyle=col;c.fillRect(-3,-8,6,16);c.restore()
 if(p.escort&&s.i===p.guard){
 ring(a,b,13+2*Math.sin(t*5),'#ff6355');label(p.searching?'SEARCHING':'ESCORT',a,b+22,'#ffb294',11)
 }
 if(scale<15000&&!(p.escort&&s.i===p.guard))chartTag(s.hold>.15?'GIVING WAY':s.offset?.active?'PASSING':identity(s),a,b,col,42)
 }
 if(scale<15000)for(const q of rescueGroups()){
 const u=X(q.x),v=Y(q.z)
 ring(u,v,10,'#09242a',true);ring(u,v,10,'#ffb56b')
 line(u-6,v,u+6,v,'#ffb56b',3);line(u,v-6,u,v+6,'#ffb56b',3)
 chartTag('SOS '+q.s.people+' · '+q.left+'s',u,v,'#ffcf8a',50)
 }
 c.save();c.translate(x,y);c.rotate(p.heading*rad);line(0,0,0,p.speed<0?48:-48,p.speed<0?'#ffba73':'#acf1ef')
 c.beginPath();c.moveTo(0,-12);c.lineTo(7,9);c.lineTo(0,6);c.lineTo(-7,9);c.closePath();c.fillStyle='#caffff';c.fill();c.restore()
 const phone=w<=590,foot=h-(phone?$('maptools').offsetHeight+18:33)
 line(24,foot,24+st*f,foot,'#fff',3);label(distance(st),24+st*f/2,foot-15,'#fff')
 label('N ↑',phone?w-30:w/2,phone?58:24,'#fff',16)
 if(w>820)label(p.way?destination()+' · '+distance(routeDistance()):'Drag to pan  /  Click water to sail',w/2,h-30,'#d7e8e4')
}
function machinery(){
 let {burn,charge}=power(),b=boat()
 $('boat').textContent=b.name
 $('mode').textContent=(p.depth?'Electric motor':'Diesel generator')+' · '+(p.depth===p.dive?'Level':p.depth<p.dive?'Diving':'Ascending')
 $('astern').classList.toggle('on',p.throttle<0)
 let cells=[['Boat speed',p.speed.toFixed(1)+' kt','Order '+Math.min(p.throttle,speedLimit())+' kt',Math.abs(p.speed)/b.max*100],['Battery',p.battery.toFixed(1)+'%',charge<0?'Est. '+batteryTime(p.battery,-charge):'+'+charge.toFixed(1)+'% / h',p.battery],['Fuel',p.fuel.toFixed(1)+'%',burn.toFixed(2)+'% / h',p.fuel],['Depth',p.depth.toFixed(1)+' m','Order '+p.dive+' m',p.depth],['Keel clearance',Math.max(0,clearance(p)).toFixed(1)+' m','Estimated',null],['Hull',p.hull+'%','Integrity',p.hull]]
 $('power').innerHTML=cells.map(([k,v,s,r])=>'<div><label>'+k+'</label><b>'+v+'</b>'+s+(r!==null?'<br><progress max="100" value="'+r+'"></progress>':'')+'</div>').join('')
}
function ui(){
 const faults=trouble(p)
 $('damage').lastElementChild.textContent=faults||''
 $('repairNow').hidden=!faults||!optical()||stationName==='flak'||!!p.end
 $('repairNow').textContent='Repairs · '+faults
 $('aaOrder').textContent=p.holdAA?'Flak crew · Hold fire':'Flak crew · Fires at will'
 $('clock').textContent=clock()
 $('watch').textContent=weather.period+' · '+weather.name
 $('pd').classList.toggle('on',p.dive===8);$('up').classList.toggle('on',p.dive===0)

 if(stationName==='scope')sideDials(p,speedLimit())
 if(panel)panelUI()
 $('date').textContent=dateTime().toUTCString().slice(5,16).toUpperCase()
 const room=clearance(p)
 $('place').textContent='KEEL '+Math.max(0,room).toFixed(1)+' M · BOTTOM '+Math.round(room+p.depth+draft)+' M'
 $('distanceLog').textContent='LOG '+Math.floor(p.logMetres||0).toLocaleString('en-US')+' M'
 $('place').style.color=room<2?'#ffb678':''
 $('shoal').hidden=!!p.end||(!p.ground&&(map||room>=2))
 $('keelNote').hidden=!map||!!p.end||!!p.ground||room>=2
 $('keelNote').textContent='Afloat · '+room.toFixed(1)+' m clear · '+(p.way?'4 kt limit':'Seek deeper water')
 $('soundings').textContent=p.ground?'AGROUND · Hull '+Math.ceil(p.hull)+'%':'AFLOAT · '+room.toFixed(1)+' m under keel · '+(p.way?'Pilot limit 4 kt':'Keep to deep water')
 $('recover').hidden=!p.ground
 $('recover').disabled=!!p.ground?.working
 $('recover').textContent=p.ground?.working?'Backing off…':'Refloat & back off'
 $('mission').textContent=boat().name+' / '+(p.free?'CRUISE':'PATROL '+pad(p.patrol))+(p.mode==='career'&&p.patrol>2&&p.cmd?' · '+((p.cmd.tons+p.tonnage)/1000).toFixed(1)+' / '+(p.cmd.target/1000).toFixed(1)+'k t':'')
 $('goal').textContent=p.end||(p.assignment&&!home()?assignments[p.assignment.task]:p.escort>0?'Escort · '+Math.ceil(p.escort)+' s':p.free?'Free cruise':home()&&['battle','training'].includes(p.mode)?'Mission complete':p.mode==='training'?'Practice ships':home()?'Return to base':'Sink rival ships')
 $('detail').textContent=p.way?distance(routeDistance())+' to destination':home()&&['battle','training'].includes(p.mode)?'Stay or finish':home()?distance(dist(p,p.base))+' to base':p.assignment&&!home()?distance(dist(p,p.assignment.point))+' · '+p.assignment.port:p.free?clock():p.kills+' / '+p.quota+' sunk'
 const ordered=orders()
 if(p.way)ordered[1]=Math.round(pilotOrder(ordered[1])*10)/10
 const offset=Math.round(delta(p.bearing-sys.axis(p)))
 $('scopeAngle').textContent=deg(p.bearing)
 $('offset').textContent=(offset<0?'−':offset>0?'+':'')+Math.abs(offset)+'°'
 const steering=Math.abs(delta(p.course-p.bearing-(p.aft?180:0)))<.00001&&Math.abs(delta(p.heading-p.course))>.05
 $('align').textContent=steering?'Turning':'Align'
 $('align').classList.toggle('on',steering||Math.abs(delta(p.bearing-sys.axis(p)))<.05)
 $('task').hidden=stationName==='view'&&!p.escort
 $('loadRow').hidden=!(map||stationName==='scope'||stationName==='bridge')
 $('quietNow').hidden=panel||engine||p.end!==''||p.mode==='training'||(!p.escort&&!(p.suspicion>.025))
 quietControl($('quietNow'))
 $('drift').hidden=!p.escort||!p.decoys||panel||engine
 $('drift').textContent='Drop decoy · '+p.decoys
 const wreck=nearbyLoss(),watch=p.follow!=null
 if(watch&&wreck?.i!==p.follow){if(p.depth>10.55)setCamera(false);else station(returnView())}
 $('deepView').hidden=!watch||!wreck||p.time-wreck.sunk>=duration(wreck)
 if($('deepView').hidden)p.deepWatch=false
 $('deepView').textContent=p.deepWatch?'Waterline':'Below water'
 $('sceneView').hidden=(!wreck&&!watch)||!optical()||p.end!==''
 $('sceneView').textContent=watch?'Back to boat':wreck&&p.time-wreck.sunk>duration(wreck)?'View survivors':'Watch sinking'
 $('captives').textContent='Survivors aboard · '+aboard();$('captives').hidden=!aboard()
 $('rescue').hidden=!wreck?.people||wreck.rescued||p.time-wreck.sunk<12||!optical()||p.depth>12
 if(!$('rescue').hidden){
 const range=dist(p,muster(wreck,p.time))
 $('rescue').textContent='Rescue '+wreck.people+' · '+distance(range)+' · '+Math.ceil(sceneTime(wreck)-p.time+wreck.sunk)+' s'
 }
 if(wreck&&optical())$('task').hidden=false
 $('manFlak').hidden=stationName==='flak'||!optical()||!surfaced()||!!p.end||!airThreat(p)&&!attackers(p).length
 $('arcBox').hidden=!['deck','flak'].includes(stationName)||p.depth!==0||p.dive!==0||!!p.end
 keys.forEach((k,i)=>{
 let n=Math.round(p[k]*10)/10
 const key=n+'|'+ordered[i];if(lastGauge[i]!==key){gauge(i,n,ordered[i]);$('v'+i).innerHTML=i===0?deg(n):(i===1||n%1?n.toFixed(1):n)+'<span>'+units[i]+'</span>';lastGauge[i]=key}
 const moving=i===2?p.depth!==p.dive:Math.abs(i===0?delta(p.heading-p.course):n-ordered[i])>.05
 $('order'+i).classList.toggle('pending',moving)
 $('order'+i).textContent=i===1&&p.way?'Auto '+ordered[1]+' kt':i===1&&ordered[1]<0?'Astern '+(-ordered[1])+' kt':(moving&&i===2?(p.depth<p.dive?'↓ ':'↑ '):'Set ')+[deg(p.course),ordered[1]+' kt',ordered[2]+' m'][i]
 })
 for(let k of stats){$(k).textContent=Math.ceil(p[k])+'%';$('p'+k).value=p[k]}
 $('type').textContent=home()&&map&&p.crossing?'Mission':home()&&map?'Rendezvous':!optical()?'Ship time':nearest?(nearest.breakAt?(nearest.join?'Changing route':'Breaking away'):'Rival fleet'):surfaced()?'Bridge':'Periscope'
 $('contact').textContent=home()&&map&&p.crossing?'Convoy sunk':home()&&map?distance(dist(p,p.base)):!optical()?clock():p.depth>12?'Submerged':nearest?identity(nearest)+' · '+distance(nearest.d):'No contact'
 const end=p.aft?1:0,ends=[$('bowEnd'),$('sternEnd')]
 let wait=Math.min(...sys.tubes[end].map(i=>p.racks[i]>0&&sys.tubeReady(p,i)?p.racks[i]/sys.efficiency(p,sys.tubePart(i))/(has(p,'loader')?1.5:1):Infinity))
 $('loadText').textContent=Number.isFinite(wait)?'Load '+Math.ceil(wait)+'s':loaded().length?loaded().length+' ready':p.bank[end]?'Blocked':'Empty'
 ends.forEach((b,k)=>{
 b.classList.toggle('on',k===end);b.setAttribute('aria-pressed',String(k===end))
 b.querySelector('b').textContent=p.bank[k]
 sys.tubes[k].forEach((i,j)=>{const v=p.racks[i];b.querySelectorAll('i')[j].style.background=!sys.tubeReady(p,i)?'#bd5939':v<0?'#364149':v===0?'#8adbb6':'linear-gradient(90deg,#f6bd65 '+(100-v/18*100)+'%,#364149 0)'})
 })
 const overview=!optical()||stationName==='view',returning=home()&&(p.route.at(-1)||p.way)?.port==='Rendezvous'
 $('capture').textContent=p.end?'View report':overview?(home()&&map?(p.crossing?'Finish':returning?'Stop route':'Return'):stationName==='view'?'Back':surfaced()?'Bridge':'Periscope'):p.depth>12?'Rise to 8 m':!loaded().length&&p.torps?(isFinite(wait)?'Loading':p.bank[end]?'Tubes blocked':(end?'Stern':'Bow')+' empty'):'Torpedo · '+p.bank[end]
 const deck=stationName==='deck'
 $('gun').hidden=!deck||!!p.end
 $('capture').classList.toggle('ready',!p.end&&loaded().length>0&&!!leadShot()?.ready)
 $('gun').textContent='Bridge'
 $('capture').disabled=deck&&!p.end&&(!p.rounds||p.time<p.gunReady)
 if(deck&&!p.end){
 const far=sight?.metres>gameReach(100)
 $('reachNow').textContent='Gun '+gameReach(p.arc)+' m'
 $('reachNote').textContent=far?'Beyond range':sight?'Target '+sight.range:'Max 1800 m'
 $('reachNote').classList.toggle('far',far)
 const left=p.gunReady-p.time
 if(!sys.efficiency(p,19))$('capture').disabled=true
 $('gunState').textContent=!sys.efficiency(p,19)?'Disabled':left>0?(left>2.5?'Ejecting':left>.55?'Loading':'Closing')+' · '+left.toFixed(1)+' s':p.rounds?'Ready':'Empty'
 $('type').textContent='Gun deck'
 $('capture').textContent=p.time<p.gunReady?'Wait '+Math.ceil(p.gunReady-p.time)+' s':'Fire · '+p.rounds
 }
 if(stationName==='flak'&&!p.end){
 const f=flakStores(p),q=nearestPlane(p),ok=sys.efficiency(p,19)>0
 $('gun').hidden=false;$('capture').classList.remove('ready')
 $('capture').disabled=!ok||!f.drum
 $('capture').textContent=!ok?'Disabled':f.drum?'Hold to fire':f.rounds?'New drum':'Empty'
 $('reachNow').textContent=f.drum+' / '+f.rounds;$('reachNote').textContent='Drum / stock';$('reachNote').classList.toggle('far',!f.drum)
 $('gunState').textContent=!ok?'Mount damaged':f.ready>p.time?'Changing drum · '+(f.ready-p.time).toFixed(1)+' s':f.drum?'Ready':'Empty'
 $('type').textContent='Flak gun'
 $('contact').textContent=q?planeOf(q).name+' · '+Math.round(dist(p,q)/50)*50+' m':'Clear sky'
 }
 $('returnPort').hidden=!home()||overview||!!p.end||stationName==='flak'
 $('returnPort').textContent=p.assignment?.intro?'Finish patrol':['training','battle'].includes(p.mode)?'Finish mission':returning?'Stop route':'Return to base'
 if(p.escort&&nearest?.i===p.guard&&!overview)$('type').textContent='Escort'
 if(!overview&&p.depth<=12&&!nearest&&stationName!=='flak'){
 const settling=targets.find(s=>s.sunk!==null&&s.visible&&s.gap<6/zoom&&p.time-s.sunk<sceneTime(s)*.9)
 $('contact').textContent=settling?identity(settling):'Open water'
 if(settling)$('type').textContent=p.time-settling.sunk<duration(settling)?'Sinking':'Survivors'
 }
 if(!overview){const runs=p.runs.filter(q=>!q.gun).length;if(runs)$('loadText').textContent=runs===1?'1 wake':runs+' wakes'}
 $('exposure').hidden=p.mode==='training'||!!p.end
 const ping=p.ping&&p.time-p.ping.time<3
 $('exposure').textContent=ping?'Sonar ping · '+deg(p.ping.bearing):detectionLabel(p)
 $('exposure').className=p.escort?'alarm':ping||p.suspicion>.025||p.depth<=1?'exposed':''
 if(p.assignment?.intro){
 $('goal').textContent=home()?'Watch complete':assignments[p.assignment.task]
 $('detail').textContent=home()?'Stay or finish':p.patrol===2?'Attack, then escape':'Score one hit'
 }
 $('goal').classList.toggle('danger',p.escort>0)
 if(p.guard>=0&&p.escort){
 const guard=p.ships[p.guard]
 $('goal').textContent=(p.searching?'Searching':p.lock<.55?'Fading':'Escort')+' · '+distance(dist(p,guard))
 $('detail').textContent=identity(guard)+' '+deg(az(p,guard))+(p.screen?' · '+identity(p.ships[p.screen.i])+' '+deg(az(p,p.ships[p.screen.i])):'')
 }
 if(sight&&nearest&&!overview&&!p.escort){
 $('contact').textContent=identity(nearest)+' · '+sight.range
 $('mission').textContent='Lookout report'
 $('goal').textContent=nearest.known?shipTypes[nearest.type]+' · '+tons[nearest.type].toLocaleString('en-US')+' t':'Identifying vessel'
 $('detail').textContent=sight.range+'  /  '+(sight.speed===null?'Timing…':sight.speed?'≈ '+sight.speed+' kt':'0 kt')+(sight.turn?' · '+sight.turn:'')
 }
 if(p.assignment?.intro&&!p.escort){
 $('mission').textContent=home()?'Watch complete':'Patrol '+pad(p.patrol)+(p.patrol===2?' · Attack and escape':' · Score one hit')
 if(!home()&&!nearest&&p.crossing){
 const next=Math.ceil(p.crossing.at+285/(p.crossing.knots*knot)-p.time)
 if(next>0)$('detail').textContent='Next crossing · '+next+' s'
 }
 }
 const l=p.assignment?.lesson
 $('lessonAct').hidden=!l||p.end!==''||l.step===3&&(!p.escort||!p.decoys)
 if(l){
 $('mission').textContent='Escape · '+(l.step+1)+' of '+escape.steps.length
 $('goal').textContent=escape.steps[l.step].title
 $('detail').textContent=escape.hint(p)
 $('lessonAct').textContent=escape.steps[l.step].action
 $('drift').hidden=$('quietNow').hidden=true;$('task').hidden=false
 }
 const navigating=map&&!p.end&&!p.ground
 $('moor').hidden=!navigating
 $('pilot').hidden=!navigating||!p.way
 if(navigating){
 const base=home()&&!p.assignment?.intro&&!['battle','training'].includes(p.mode)
 $('moor').textContent=p.way?'Stop route':base?'Return to base':'Dock at '+nearestPort()?.port
 if(p.way){
 const turning=Math.abs(delta(p.course-p.heading))>8
 $('detail').textContent=destination()+' · '+distance(routeDistance())
 $('pilot').textContent=(p.depth>p.dive?'Surfacing':turning?'Turning':'Steering')+' · '+deg(p.course)+' · '+distance(dist(p,p.way))+(p.route.length?' to turn':p.way.port?' · Auto dock':' to stop')
 }
 }
 if(nearest&&deck&&nearest.sunk!==null)$('type').textContent='Sinking'
 else if(nearest&&!overview&&nearest.hp<nearest.maxHp&&!home())$('type').textContent=damageStatus(nearest)+' · '+Math.ceil(vitality(nearest)*100)+'% hull'
 if(stationName==='boat'){
 $('type').textContent='Repair crew'
 $('contact').textContent=currentJob(p,jobs(p,rooms))?.title||'Standing by'
 }
 if(stationName==='view'){
 if(watch&&wreck){
 $('type').textContent=p.time-wreck.sunk<duration(wreck)?'Sinking':'Survivors'
 $('contact').textContent=identity(wreck)+' · '+distance(wreck.d)
 }else{
 $('type').textContent=boat().name
 $('contact').textContent=stern?p.speed.toFixed(1)+' kt':p.depth>10.55?'Submerged':p.depth>=7?'Scope raised':p.depth>.2?'Near surface':'On surface'
 }
 }
 $('serviceAct').hidden=$('extraAct').hidden=true
 const job=p.assignment
 if(job?.service!=null&&!job.done&&!p.end){
 const hint=serviceHint(p)
 $('goal').textContent=assignments[job.task]
 $('mission').textContent=voyages[job.service][0]+(job.limit?' · '+Math.ceil((job.limit-p.time+job.opened)/60)+' min':'')
 $('detail').textContent=hint
 $('serviceAct').hidden=hint!==voyages[job.service][4];$('serviceAct').textContent=hint
 $('extraAct').hidden=$('serviceAct').hidden||!job.request
 }
 if(engine)machinery()
}
const reel=recorder()
let portCache,walk=null,lastPort=-Infinity,film=null,cinema=false
try{cinema=localStorage.getItem('aw-film')==='1'}catch{}
function dockFrame(now){
 const yard=active&&dlg.open&&dlg.classList.contains('yardView')
 if(!yard&&active||!yard&&dlg.open)return
 overture(true)
 if(now-lastPort<65)return
 lastPort=now
 const site=yard&&berth(p.assignment?.port)||berth('Pula')
 if(!site)return
 document.body.classList.add('scenic')
 const w=main.clientWidth,h=main.clientHeight
 if(portCache?.site!==site||portCache.yard!==yard)portCache={site,yard,start:now,shot:departure(site,{time:0,start:21700,front:0,pitch:0,hull:100,mode:'career',ships:[]})}
 const sec=(now-portCache.start)/1000,q=portCache.shot(12,w/h)
 const close=yard&&walk!==null
 portCache.step=(portCache.step??0)+clamp((walk??0)-(portCache.step??0),-1.6,1.6)
 Object.assign(q.boat,move(site,site.heading,close?61:154),{speed:0,time:sec,propPhase:0,paint:yard?p.paint:0,hull:yard?p.hull:100})
 const radius=close?10:98
 const rise=(close?2.9:9+3*Math.sin(sec*.1))*w/h/(radius*q.spread)
 render(w,h,q.boat,[],q.spread,sec,{...conditions(q.boat),flash:0,storm:.08,fog:.07},'view',close?1.15:3.98+.43*Math.sin(sec*.089),rise,false,1,true,enhanced,{radius,inside:close,walk:close?portCache.step:0})
}
function clearDock(){
 document.body.classList.remove('scenic');dlg.classList.remove('yardView');overture(false)
}
function office(ended){
 if($('shore')){p.leave=+$('shore').value;p.nextModel=+$('nextBoat').value;save()}
 walk=0
 shoreOffice(p,open,report,save,assignments,dispatch,d=>walk=d,ended)
}
dlg.addEventListener('close',()=>{if(!dlg.open&&dlg.classList.contains('yardView'))report()})
document.addEventListener('pointerdown',()=>{startSound();if(!active)overture(true)},{once:true})
const overlay=$('departure')
function cut(){
 if(!film)return
 const after=film.after
 $('photoTarget')?.remove();$('strip')?.remove();film=null;$('sea').style.filter='';document.body.classList.remove('casting')
 overlay.querySelector('small').textContent='CASTING OFF  /  PEN 02'
 $('skipPen').textContent='Skip ›';$('photoSave')?.remove()
 last=performance.now();stamp=0
 after?.()
}
// The boat's last moments from outside. The report waits for the end or a skip.
function watchLoss(){
 if(!render)return report()
 watchFilm()
 $('photoSave').remove();$('photoTarget')?.remove()
 const wreck=stageLoss(p)
 Object.assign(film,{photo:false,wreck,age:0,cues:0,after:report})
 overlay.querySelector('small').textContent=boat().name+' · '+clock().slice(0,5)
 $('departurePort').textContent=p.end;$('skipPen').textContent='Skip ›'
}
function lossFrame(dt){
 const f=film,b=f.body,w=f.wreck
 f.age+=dt;t+=dt
 const pose=wreckPose(w,f.age),s=f.age-w.breakAt
 const cues=[[-w.breakAt,()=>soundEvent('collapse',0,0,['plate'])],[-.05,()=>{soundEvent('charge');soundEvent('collapse',0,0,['mast','plate'])}],[2.6,()=>detail('sink',0,-.2,.9)],[6,()=>soundEvent('collapse',220,.3,['house'])],[8.5,()=>detail('sink',250,.2,.7)]]
 while(f.cues<cues.length&&s>=(cues[f.cues][0] as number)){if(w.split||f.cues>1)(cues[f.cues][1] as any)();f.cues++}
 if(!f.landed&&pose.fore.down&&pose.aft.down){f.landed=true;soundEvent('collision',160)}
 const jolt=w.split&&s>0?Math.exp(-s*3.2):0
 Object.assign(b,{time:p.time+f.age,x:p.x,z:p.z,depth:pose.depth,speed:0,yaw:0,vertical:0,runs:[],incoming:null,diversion:null,follow:null,hull:0,war:null,aa:null,raid:null})
 mix(b,true)
 $('departurePort').textContent=p.end+' · '+Math.round(pose.depth)+' m'
 const radius=74+12*smoothstep(s,0,7)
 const orbit=w.orbit+.055*Math.sign(w.orbit)*f.age+.02*jolt*Math.sin(f.age*61),rise=.17+.03*jolt*Math.sin(f.age*47)
 $('sea').style.filter='brightness('+Math.min(1,(w.end-f.age)/1.6)+')'
 render(main.clientWidth,main.clientHeight,b,targets,1.31,t,weather,'view',orbit,rise,false,1,true,enhanced,{radius,wreck:w,age:f.age,remote:true,under:w.under,...(w.under||pose.depth>10.55?{aimY:-11}:{})})
 if(f.age>=w.end)cut()
}
function smoothstep(x,a,b){const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
function playReel(){
 if(reel.frames.length<2)return
 watchFilm()
 $('photoTarget')?.remove();$('photoSave').remove()
 const start=reel.frames[0].body.time,end=reel.frames.at(-1).body.time
 Object.assign(film,{playback:true,start,end,pos:start,rate:1,track:0,radius:180})
 overlay.querySelector('small').textContent='PATROL REPLAY'
 overlay.insertAdjacentHTML('beforeend','<div id="strip"><button id="pace">1×</button><input id="seek" type="range" min="0" step="0.05" aria-label="Replay time"><button id="trackShip">Camera</button></div>')
 $('seek').max=end-start
 $('seek').oninput=()=>{film.pos=start+Number($('seek').value);film.rate=0;$('pace').textContent='Play'}
 $('pace').onclick=()=>{if(film.pos>=end)film.pos=start;film.rate=film.rate===1?.25:film.rate===.25?2:film.rate===2?0:1;$('pace').textContent=film.rate?film.rate+'×':'Play'}
 $('trackShip').onclick=()=>{film.track++;film.dx=film.dz=0}
}
function playFrame(dt){
 const f=film
 f.pos=Math.min(f.end,f.pos+dt*f.rate)
 if(f.pos>=f.end){f.rate=0;$('pace').textContent='Play'}
 const {body,ships,t:sec,weather:sky}=reel.read(f.pos)
 const subject=ships[f.track%(ships.length+1)-1]
 if(subject){
 Object.assign(body,{depth:0,x:subject.x,z:subject.z,heading:subject.course,speed:0})
 }
 $('seek').value=f.pos-f.start
 $('departurePort').textContent=(subject?.name||boat().name)+' · '+Math.round(f.pos-f.start)+' / '+Math.round(f.end-f.start)+' s'
 render(w,h,body,ships,1.31,sec,sky,'view',f.orbit,f.rise,false,1,true,enhanced,{radius:f.radius,remote:!!subject,dx:f.dx,dz:f.dz})
}
function watchFilm(shot=null){
 $('sea').style.filter=''
 dlg.close();held=0;turnHold=null;drag=null
 film={shot,photo:!shot,orbit:-.83,rise:.22,radius:90,body:{...p,follow:null},dx:0,dz:0}
 document.body.classList.add('casting')
 overlay.querySelector('small').textContent=shot?'FOLLOW CAMERA':'PHOTO MODE'
 $('departurePort').textContent=shot?'Underwater':'Drag to orbit · Scroll to zoom · WASD to move'
 $('skipPen').textContent='Return'
 if(!shot){
 overlay.insertAdjacentHTML('beforeend','<button id="photoSave">Save PNG</button>')
 $('photoSave').onclick=()=>film.save=true
 const subjects=targets.filter(s=>s.visible&&s.sunk===null&&s.known)
 if(subjects.length){
 $('photoSave').insertAdjacentHTML('beforebegin','<button id="photoTarget">Next ship</button>')
 let cursor=0
 $('photoTarget').onclick=()=>{
 const f=film,q=f.subject=subjects[cursor++]
 if(!q)cursor=0
 f.dx=q?q.x-p.x:0;f.dz=q?q.z-p.z:0
 f.radius=q?129*classes[q.type].span:90
 f.rise=q?.065:.22
 f.orbit=q?(q.course-p.heading)*rad+Math.PI+.56:-.83
 $('departurePort').textContent=q?q.name+' · '+classes[q.type].name:'Own boat'
 $('photoTarget').textContent=cursor===subjects.length?'Own boat':'Next ship'
 }
 }
 mix(p,false)
 }
}
overlay.onpointerdown=e=>{
 if(!film?.photo||e.target.closest('button,#strip'))return
 overlay.setPointerCapture(e.pointerId);film.drag=[e.clientX,e.clientY]
}
overlay.onpointermove=e=>{
 if(!film?.drag)return
 film.orbit+=(e.clientX-film.drag[0])*.008
 film.rise=clamp(film.rise+(e.clientY-film.drag[1])*.004,-.05,1)
 film.drag=[e.clientX,e.clientY]
}
overlay.onlostpointercapture=()=>{if(film)film.drag=null}
overlay.onwheel=e=>{if(film?.photo){e.preventDefault();film.radius=clamp(film.radius*Math.exp(e.deltaY*.001),9,420)}}
function filmFrame(dt){
 if(film.wreck)return lossFrame(dt)
 const f=film,b=f.body
 if(f.photo){
 Object.assign(b,p,{follow:null,depth:f.subject?0:p.depth})
 }else{
 if(!f.impact&&!p.runs.includes(f.shot))return cut()
 const pos=f.impact||at(f.shot,p.time)
 const heading=az(f.shot.from,f.shot.to)
 Object.assign(b,p,pos,{heading,depth:f.impact?0:(f.shot.runDepth??runDepth),speed:0,runs:[],follow:null,projectile:!f.impact})
 f.orbit=f.impact?.74:.26;f.radius=f.impact?130:8;f.rise=f.impact?.14:.18
 if(f.impact){
 f.age+=dt;f.orbit+=f.age*.055;f.rise+=.027*Math.exp(-f.age*2)*Math.sin(f.age*53)
 if(f.age>=5)return cut()
 }
 mix(b,true)
 }
 render(w,h,b,targets,1.31,t,weather,'view',f.orbit,f.rise,false,1,true,enhanced,{radius:f.radius,subject:f.subject,aimY:f.subject?11*classes[f.subject.type].span:undefined,remote:!f.photo||!!f.subject,dx:f.dx,dz:f.dz})
 if(f.save){
 f.save=false
 $('sea').toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Eternal-Patrol-Adriatic.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)})
 }
}

function frame(now){
 // Reports, menus and films need the mouse back.
 if(locked()&&(!active||dlg.open||film||p.end||!['flak','scope','bridge'].includes(stationName)))document.exitPointerLock()
 measure(now,active&&!dlg.open&&!sailingShot&&!film&&optical(),$('sea'))
 if(!active||dlg.open&&dlg.classList.contains('yardView'))dockFrame(now)
 if(sailingShot){shotFrame(now);requestAnimationFrame(frame);return}
 let dt=Math.min(.35,(now-last)/1000);last=now
 swingGlass(active&&!dlg.open?dt:0)
 if(!active||dlg.open){if(active)mix(p,false);requestAnimationFrame(frame);return}
 if(film?.playback){playFrame(dt);requestAnimationFrame(frame);return}
 const realDt=dt
 if(film?.impact)dt*=.27
 if(film?.photo||film?.wreck)dt=0
 if(!p.end){
 if(optical()){
 const dir=turnHold&&now>turnHold.at?turnHold.sign:held
 if(dir)swing=null
 if(stationName==='flak')sweepFlak(dt)
 if(stationName==='deck'&&drift){
 const step=clamp(drift*(1-Math.exp(-dt*17)),-dt*88,dt*88)
 rotate(step);drift=Math.abs(drift-step)<.003?0:drift-step
 }
 if(dir)rotate(dir*dt*(stationName==='view'?55:32/zoom))
 }
 t+=dt*(rate?Math.min(3,rate):0)
 let startRate=rate
 for(let left=dt*rate;left>0&&!p.end&&!dlg.open&&rate===startRate;){
 let step=Math.min(left,.25);tick(step);left-=step
 }
 }
 syncWatch()
 w=main.clientWidth;h=main.clientHeight;spread=.79*Math.min(1,w/h*1.35)/zoom
 let ratio=Math.min(2,devicePixelRatio)
 if($('hud').width!==Math.floor(w*ratio)||$('hud').height!==Math.floor(h*ratio)){$('hud').width=w*ratio;$('hud').height=h*ratio}
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle'
 weather={...conditions(p),flash:0}
 if(weather.storm>.8&&t>thunderAt){flashAt=t;thunderAt=t+12+Math.random()*25;soundEvent('storm',450+Math.random()*1250,Math.sin(t))}
 weather.flash=Math.max(0,1-(t-flashAt)*5,.68-12*Math.abs(t-flashAt-.29))
 contacts(dt*(rate?1:0))
 if(!p.end&&!film?.photo)reel.sample(p,targets,t,weather)
 const focusError=!film&&stationName==='scope'&&p.glass?Math.abs(p.glass*300-(nearest?.d??3600)):0
 $('sea').style.filter=focusError?'blur('+Math.min(3,focusError*.0015*zoom)+'px)':''
 if(film){filmFrame(realDt);requestAnimationFrame(frame);return}
 lookout()
 
 main.classList.toggle('emergency',p.blackout>0)
 $('smoke').style.opacity=String(Math.min(.64,p.smoke/110))
 if(panel){}
 else if(map)paintChart()
 else if(engine)Array.from($('shaft').children).forEach((el:any,i)=>el.style.transform='scaleY('+(1+.22*Math.sin(t*(3+Math.abs(p.speed))+i*.9))+')')
 else{
 const lens=Math.min(h*.45,w*.465)
 main.style.setProperty('--lens',lens+'px')
 if(stationName==='view')spread=stern?Math.max(.91,w/h*.42):Math.max(1.47,w/h*.58)
 if(stationName==='deck')spread=Math.max(1.05,w/h*.49)/zoom
 if(stationName==='bridge')spread=Math.max(1.23,w/h*.55)/zoom
 if(stationName==='flak')spread=Math.max(1,w/h*.6)
 if(stationName==='scope')spread*=Math.max(1,Math.min(1.75,w/(lens*3.1)))
 const muzzle=render(w,h,p,targets.map(s=>({...s,visible:s.visible&&s.d<visibility(weather).ship})),spread,t,weather,stationName,orbit,orbitRise,stern,zoom,wide,enhanced,null,hullPoses,exteriorZoom)
 c.save()
 if(stationName==='scope'&&!wide){c.beginPath();c.arc(w/2,h/2,lens,0,Math.PI*2);c.clip()}
 const washed=stationName==='scope'&&muzzle?.wash>.28
 if(washed&&!lensWet)detail('lens')
 lensWet=washed
 effects(muzzle)
 strikeEffect()
 if(stationName==='scope'||binoculars())paintScope()
 if(stationName==='flak'&&muzzle?.place)flakSight(muzzle.place)
 if(stationName==='deck'){
 reticle(c,w,h,zoom===3,weather.day<.5,muzzle?.aimY??h*.45,p.arc)
 }

 c.restore()
 }
 if(!optical())strikeEffect()
 if(now-stamp>100||!stamp){ui();mix({...p,bearing:listeningAngle(),depth:p.deepWatch?25:p.depth},rate>0,stationName);stamp=now}
 requestAnimationFrame(frame)
}
setInterval(()=>save(),5000);window.onpagehide=()=>save()
loadWorld().then(()=>{render=createView($('sea'),height);title();if((typeof PLAYER_BUILD==='undefined'||!PLAYER_BUILD)&&trial){startExercise(trial);document.body.dataset.ready='true'};requestAnimationFrame(frame)}).catch(e=>{console.error(e);$('new').textContent='Requires WebGL 2 and a modern browser'})

// Exercises drive the ordinary game loop and controls. Only starting state
// is staged. Names are catalogue keys so reordering clips can't change a drill.
const checks=typeof PLAYER_BUILD!=='undefined'&&PLAYER_BUILD?[]:require('./checks').checks
function startExercise(index){
 const [group,name]=checks[index-1]||[]
 const is=(...names)=>names.includes(name)
 if(!name)return
 if(name==='Ship gallery')return shipBook()
 if(name==='Recognition school')return recognition()
 if(name==='Manual')return manual()
 if(name==='New career')return $('new').click()
 if(name==='Standalone mission')return scenarios()
 const job=voyages.findIndex(v=>v[0]===name)
 const career=group==='Career and records'&&!is('Practice','Last escort','Continue playing')||is('Port traffic','Radio traffic','Air patrol','Port approach','Plot passage')
 const crossing=is('Paired escorts','Angled interception','Scatter and regroup','Wake lookout','Lose the escort','Convoy formation','Merchant evasion','Damage slowdown','Detection','Escort pursuit','Escort withdrawal','Incoming hit','Incoming miss','Ramming','Decoy','Last escort','Continue playing')
 chosen=job>=0?'patrol':career?'career':crossing?'battle':'training'
 service=job;zone=job>=0?voyages[job][1]:0;episode=1;free=false
 fresh()
 if(is('First contact','Practice'))return
 if(name==='Escorted crossing'){fresh(2);return}
 dlg.close()
 const atDepth=d=>{p.dive=p.depth=d}
 const drive=v=>{p.speed=p.throttle=v}
 const face=a=>{p.course=p.heading=p.bearing=a}
 const chart=()=>{station('chart');scale=3200}
 const target=p.ships[0]
 if(name==='Passive plot'){
 Object.assign(p,{x:0,z:-50000,time:60,start:43200,front:0,difficulty:2,passiveTrial:true})
 atDepth(24);drive(1);p.listenAt=34
 Object.assign(target,move(p,34,1360),{course:120,pace:4})
 p.ships=[target];p.quota=1;station('sound');return
 }
 if(name==='Passage planning'){
 Object.assign(p,{x:0,z:-50000,time:1,start:43200,front:1})
 atDepth(8);chart();scale=9500
 plot([move(p,85,1800),move(p,30,3600)])
 sailingOrders();return
 }
 if(name==='Rescue approach'){
 atDepth(0);drive(2);chart();scale=1100;p.time=105
 Object.assign(target,move(p,p.heading,205),{sunk:1,hp:0,people:6,duration:92,seed:12})
 p.kills=1;return
 }
 if(name==='Local forecast'){p.front=1;p.time=1;chart();scale=14000;$('outlook').click();return}
 if(name==='Battle replay'){
 // Scripted exercise using the same recording and debrief as a live patrol.
 delete p.battle
 const start={x:-83130,z:14200}
 p.ships=p.ships.slice(0,3)
 const [merchant,escort,other]=p.ships
 Object.assign(escort,{type:3,name:'Stella'})
 for(let t=0;t<=108;t++){
 p.time=t;p.depth=Math.min(32,8+Math.max(0,t-45)*.55);p.heading=Math.max(15,90-Math.max(0,t-40)*1.6)
 Object.assign(p,move(move(start,90,Math.min(t,55)*4),15,Math.max(0,t-55)*4))
 if(t<=36)Object.assign(merchant,move(move(start,90,1350),0,(t-36)*4),{course:0})
 Object.assign(escort,move(move(start,90,1780-12*t),0,610-3*t),{course:256})
 Object.assign(other,move(move(start,90,1470),180,780-4*t),{course:0})
 p.escort=t>=28?100:0
 if(t===86)p.hull=82
 capture(p,true)
 if(t===9)logEvent(p,'launch','Torpedo launched')
 if(t===36){
 recordImpact(p,{start:9,from:move(start,90,36)},merchant,null,merchant.x,merchant.z)
 merchant.sunk=t;p.kills=1;logEvent(p,'sink',merchant.name+' · sinking',merchant)
 }
 if(t===70)logEvent(p,'enemy','Torpedo incoming',escort)
 if(t===86)counter(p,{kind:'Torpedo',start:70,x:start.x+940,z:start.z+400,to:p},18)
 }
 p.end='Exercise complete';setRate(0);replay();return
 }
 if(group==='Ship damage'){
 Object.assign(p,{x:-83130,z:14200,start:32400,front:1,climateX:-83130,climateZ:14200,time:12})
 face(0);drive(0);atDepth(8)
 Object.assign(target,move(p,0,355),{course:90,goal:90,known:true})
 const severe=name==='Uncontrolled flooding'
 for(const x of severe?[-31,18]:[-31]){
 const m=scar(target,target.x-x,target.z-8,false,p.time,{x,y:-1,z:-8},()=>1)
 if(!severe)m.r=3.4
 fracture(target,m)
 breachShip(target,m)
 }
 ignite(target,{x:-31,y:9,z:-7,side:-1,time:10,r:3})
 target.hp=severe?2:7
 if(name==='Follow-up torpedo'){
 Object.assign(target,{sunk:0,duration:100,hp:0,people:6,seed:1})
 p.kills=1;p.tonnage=tons[target.type];p.wrecks=[{type:target.type,x:target.x,z:target.z,time:0,duration:100,course:90,span:classes[target.type].span}]
 }
 station('scope')
 return
 }
 if(is('Under the keel','Last resort','Sinking alongside')){
 const ram=name==='Last resort',loss=name==='Sinking alongside'
 Object.assign(p,{x:-83130,z:14200,start:32400,front:1,climateX:-83130,climateZ:14200})
 face(0);drive(ram?13:loss?0:7);atDepth(ram?0:22)
 Object.assign(target,move(p,0,ram?78:loss?65:54),{course:90,goal:90,known:true})
 if(ram){
 target.hp=1;p.rounds=p.torps=0;p.racks.fill(-1);p.bank.fill(0)
 }else if(loss){
 Object.assign(target,{sunk:0,duration:100,hp:0,people:6,seed:1})
 p.time=32;p.kills=1;p.wrecks=[{type:target.type,x:target.x,z:target.z,time:0,duration:100,course:90,span:classes[target.type].span}]
 }
 station('view');orbit=ram?-.82:0;orbitRise=ram?.38:.12
 return
 }
 if(job>=0){
 const a=p.assignment
 if(job!==8)Object.assign(p,{x:a.point.x,z:a.point.z})
 atDepth(job===3||job===4?8:0);drive(0)
 if(job===4){
 const ship=p.ships.find(s=>!s.convoy&&!isEscort(s))
 p.bearing=az(p,ship);station('scope')
 }else chart()
 record(voyages[job][0]+' · '+serviceHint(p))
 return
 }
 if(career){
 const a=p.assignment
 a.intro=false;a.done=false
 const task=['Survey','Dispatch','Convoy inspection','Island supply'].indexOf(name)
 if(task>=0){
 a.task=task
 Object.assign(p,move(a.point,az(a.point,p.base),244))
 face(az(p,a.point));atDepth(0);drive(8)
 if(task===2)inspectionRun(p,boat().sub)
 chart();return
 }
 if(name==='Return to base'){a.done=true;atDepth(8);chart();return}
 if(is('Replenishment','Refit')){
 Object.assign(p,{hull:62,battery:34,fuel:41,torps:1,rounds:2});atDepth(0);dock(a.port)
 if(name==='Refit')$('yard').click()
 return
 }
 if(is('Yard repairs','Patrol history','Campaign transition','End of service')){
 p.hull=48;p.wear=.63;a.done=true
 p.trail=a.route.map((v,j)=>({...v,time:30*j,depth:0,hull:75}))
 if(name==='End of service')p.dayOffset=234
 finish(name==='End of service'?'War ended':'Patrol complete')
 if(name==='Patrol history')$('office')?.click()
 return
 }
 if(name==='Port traffic')return harbourBook()
 if(name==='Radio traffic'){$('log').click();$('openSignals').click();return}
 if(name==='Air patrol'){
 p.patrol=3;atDepth(0);p.start=43200;p.front=0
 p.raid=null;launchRaid(p,3,['bomber','torpedo','bomber']);station('bridge');return
 }
 atDepth(0);chart()
 if(name==='Port approach'){
 Object.assign(p,{x:-262935,z:213415,shallow:true,coolOff:p.time+900,crossing:null})
 face(177);drive(.2);scale=2200
 plot([{...approaches.pula,port:'Pula'}]);setRate(5)
 }
 return
 }
 if(crossing){
 p.start=43200;p.front=0;p.time=1
 const guard=p.ships.find(s=>isEscort(s))
 if(name==='Paired escorts'){
 p.difficulty=2;rearEscort(p);atDepth(0);drive(0)
 alarm(p,target,record);chart();scale=4750;return
 }
 if(is('Last escort','Continue playing')){
 for(const s of p.ships)if(s!==guard||name==='Continue playing'){
 Object.assign(s,{sunk:0,hp:0,duration:96,people:0,seed:s.i});p.kills++
 }
 chart()
 if(name==='Continue playing')offerCompletion()
 return
 }
 if(is('Angled interception','Scatter and regroup','Wake lookout')){
 p.difficulty=name==='Wake lookout'?3:1
 atDepth(name==='Scatter and regroup'?8:0);drive(0)
 if(name==='Scatter and regroup'){
 guard.disabled=true
 alarm(p,target,record);chart();scale=4800;setRate(5);return
 }
 Object.assign(guard,move(p,p.heading,1100),{course:wrap(p.heading+180)})
 alarm(p,target,record)
 chart();scale=2900;return
 }
 if(name==='Damage slowdown')target.hp=2
 if(name==='Detection'){atDepth(0);station('bridge');return}
 if(name==='Convoy formation'||name==='Damage slowdown'){chart();setRate(5);return}
 alarm(p,target,record)
 if(name==='Lose the escort'){
 Object.assign(p,{x:0,z:-50000,climateX:0,climateZ:-50000})
 p.lastSignal={x:p.x,z:p.z,time:p.time}
 atDepth(24);drive(1);p.difficulty=2
 Object.assign(guard,move(p,p.heading,410),{course:wrap(p.heading+180)})
 chart();scale=1800;return
 }
 if(name==='Escort withdrawal')p.escort=6
 if(is('Incoming hit','Incoming miss','Ramming','Decoy')){
 atDepth(0)
 const ram=name==='Ramming'
 Object.assign(guard,move(p,p.heading,ram?135:315),{course:wrap(p.heading+180)})
 p.incoming={kind:ram?'Ram':'Torpedo',x:guard.x,z:guard.z,to:move(p,p.heading+90,name==='Incoming miss'?78:0),level:0,start:p.time,end:p.time+10,loss:12,name:guard.name}
 station('bridge')
 }else chart()
 return
 }
 p.start=43200;p.front=0
 if(name==='Set heading'){face(349);command(0,12)}
 if(name==='Align to glass')p.bearing=wrap(p.heading+55)
 if(name==='Accelerate')throttle(8)
 if(name==='Stop engines'){drive(7);throttle(0)}
 if(name==='Reverse'){drive(2);throttle(-4);chart()}
 if(name==='Dive'){atDepth(0);dive(14)}
 if(name==='Return to eight metres'){atDepth(15);station('engine')}
 if(name==='Surface')dive(0)
 if(is('Queue legs','Cancel passage','Chart scale','Chart contacts','Time compression')){
 chart()
 if(is('Queue legs','Cancel passage'))plot([move(p,90,350)])
 if(name==='Queue legs')$('queue').click()
 }
 if(is('Shallow water','Route blocked','Grounding','Refloat','Lost on shoal')){
 // Approach a real shoal from the wet side, saving the previous track.
 atDepth(0)
 let found=false
 for(let a=0;a<360&&!found;a+=10){
 for(let d=40;d<=6000;d+=40){
 if(underHull(move(p,a,d),a)>draft)continue
 let r=d-40
 while(r<d&&underHull(move(p,a,r+1),a)>draft)r++
 if(r<35)break
 const q=move(p,a,r-9)
 if(underHull(q,a)<=draft)break
 Object.assign(p,q);face(a);found=true;break
 }
 }
 drive(5);chart();scale=950
 if(name==='Route blocked')p.way=move(p,p.heading,230)
 if(is('Refloat','Lost on shoal')){
 p.track=[move(p,p.heading+180,22),move(p,p.heading+180,10)].map(q=>({...q,heading:p.heading}))
 strand(p,0,p.heading);halt()
 if(name==='Lost on shoal')p.hull=1.5
 }
 }
 if(is('Bridge lookout','Touch controls')){
 atDepth(0);station('bridge')
 if(name==='Bridge lookout'){p.bearing=wrap(p.heading+180);p.tilt=-.14;drive(14)}
 }
 if(is('Binoculars','Magnification')){
 // Identical open-water approach in both optics, with the liner sailing away.
 const surfaced=name==='Binoculars'
 Object.assign(p,{x:-83130,z:13000,climateX:-83130,climateZ:13000,start:32400,front:1})
 face(0);atDepth(surfaced?0:8);drive(surfaced?15:9)
 p.ships.forEach((s,i)=>Object.assign(s,move(p,[321,27,0,66][i],3300+Math.abs(i-2)*180),{course:0,goal:0,pace:i===2?2.2*knot:s.pace}))
 station(surfaced?'bridge':'scope');magnify(4)
 }
 if(name==='Periscope sweep')p.bearing=355
 if(name==='Focus'){p.glass=9;menu()}
 if(is('Lens wash','Rain on glass','Lightning')){p.gale=true;thunderAt=2;drive(7)}
 if(name==='Submerged glass')dive(15)
 if(is('Recognition','Log contact')){target.known=false;p.bearing=az(p,target);magnify(2);if(name==='Log contact')shipBook()}
 if(is('Hydrophones','Silent running')){p.listenAt=az(p,target);drive(4);station('sound')}
 if(is('Tube release','Multiple runs','Water miss')){face(0);if(name==='Water miss'){action();chart();setRate(5)}}
 if(name==='Reload')action()
 if(name==='Flooded stores')p.flood[4]=23
 if(name==='Empty stores'){p.torps=0;p.racks.fill(-1);p.bank.fill(0)}
 if(is('Torpedo camera','Dud on legacy save','Contact sounds')){
 face(az(p,target));cinema=name==='Torpedo camera'
 if(name==='Dud on legacy save'){action();p.runs[0].dud=true}
 }
 if(name==='Land impact'){
 const q=ports.find(v=>v.id==='komiza')
 Object.assign(p,sector(0).base);atDepth(0);face(az(p,q));station('bridge');action();chart();setRate(5)
 }
 if(is('Deck interlock','Traverse','Elevation','Gun discharge','Near hull interception','Gun reload','Spotting')){
 atDepth(0);face(0);station('deck')
 Object.assign(target,move(p,0,name==='Near hull interception'?100:598),{course:90})
 if(name==='Near hull interception'){drive(0);target.hp=1;p.arc=0}
 if(name==='Gun discharge'){
 Object.assign(p,{practiceLiner:true,start:32400,front:1,arc:19,x:-83130,z:13000})
 drive(0)
 const liner=p.ships[2]
 Object.assign(liner,move(p,0,398),{course:90,pace:2.4,x:p.x-30})
 const stern={x:74,y:10,z:-2,side:-1,time:p.time-6,r:3}
 liner.scars=[stern];ignite(liner,stern)
 }
 if(name==='Deck interlock')dive(8)
 if(name==='Gun reload')action(true)
 }
 if(is('Tanker slick','Watch sinking','Rescue')){
 atDepth(0);p.time=name==='Rescue'?111:31
 Object.assign(target,move(p,0,name==='Tanker slick'?300:133),{course:90,type:name==='Tanker slick'?1:0,hp:0,sunk:1,burning:name!=='Tanker slick',people:7,duration:100,oil:false,blast:false,blastAt:0,seed:42})
 p.wrecks=[{...target,time:1}];p.kills=1;p.bearing=0
 station('bridge')
 if(name==='Tanker slick'){
 face(0);drive(0);target.people=0
 p.slicks=[{...move(p,0,203),time:1,limit:88,owner:0}]
 p.arc=0;station('deck')
 }else if(name!=='Rescue'){station('view');p.follow=0}
 }
 if(group==='Machinery and damage'){
 if(is('Diesel burn','Recharge','Power lost'))atDepth(0)
 drive(7);station('engine')
 if(name==='Diesel burn')setRate(60)
 if(name==='Recharge'){p.battery=43;setRate(30)}
 if(name==='Battery exhausted')p.battery=.004
 if(name==='Air supply')p.air=.012
 if(name==='Power lost'){p.fuel=0;p.battery=0}
 if(!is('Diesel burn','Recharge','Electric drive','Battery exhausted','Air supply','Power lost')){
 drive(0);station('boat')
 if(is('Bulkheads','Pumping'))p.flood[3]=43
 if(name==='Leak repair')damageRoom(p,3)
 if(name==='Fire control')p.fire=1
 if(name==='Power restoration')p.blackout=18
 if(name==='Temporary patch')p.hull=68
 if(name==='Test depth'){p.hull=60;station('engine')}
 if(name==='Hull failure'){p.hull=.5;p.flood[4]=91}
 }
 }
 if(is('Moving front','Day cycle')){
 p.start=name==='Day cycle'?18000:43200;p.front=1;p.time=645;chart();setRate(60)
 }
 if(is('Coastal shallows','Harbour activity','Wildlife')){
 Object.assign(p,sector(0).base);face(az(p,ports.find(v=>v.id==='komiza')));atDepth(0);station('bridge')
 }
 if(is('Ballast bubbles','Sediment','Exterior orbit')){
 atDepth(name==='Sediment'?Math.max(1,depthLimit()-1):13)
 drive(4);station('view')
 if(name==='Ballast bubbles')dive(8)
 }
 if(name==='Photo mode')watchFilm()
 if(name==='Replay'){
 drive(5)
 for(let j=0;j<20;j++){
 p.time=j;p.z+=2.5
 reel.sample(p,p.ships.map(s=>({...s,visible:true,d:dist(p,s)})),j,conditions(p))
 }
 playReel()
 }
 if(is('Save and resume','Export and import')){drive(4);save(1);slots(true)}
 if(is('Graphics','Adaptive resolution','Audio'))menu()
}
