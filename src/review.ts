import {loadWorld,height} from './world'
import {createView} from './view'
import {checks} from './checks'
import {clip} from './scenes'

document.body.innerHTML=`<section id="bench">
 <aside><div class="row"><h2>Simulation <em>review</em></h2><button id="leave">Menu</button></div>
 <button onclick="location.hash='sound';location.reload()">Sound review</button><small id="scorecard"></small><input type="search" placeholder="Find an action…" id="findCheck" aria-label="Find an action">
 <div class="row" id="filters"><button>All</button><button>Clips</button><button>Live</button><button>Open</button><button>Fix</button></div>
 <div id="catalog"></div></aside>
 <section id="inspectArea">
 <div class="row"><button id="previous">‹ Prev</button><small id="category"></small><button id="next">Next ›</button></div>
 <div id="stage"><canvas id="preview"></canvas><div id="message">Loading sea…</div></div>
 <div class="row" id="liveTools"><small>Live game · Temporary save</small><button id="restart">Restart</button><button id="expand">Expand</button></div>
 <div class="row" id="transport"><button id="playback">Hold</button><button id="resetClip">↺</button><input id="seek" aria-label="Clip time" type="range" min="0" step=".01"><span id="seconds"></span><button id="speed">1×</button><button id="closer">Zoom 1×</button><button id="pinMoment" title="Save this time and zoom">Pin</button><button id="jumpMoment" hidden></button><button id="repeatMoment" hidden>Loop</button></div>
 <div><h2 id="subject"></h2><p id="criterion"></p></div>
 <div class="row" id="verdicts"><button>Open</button><button>Pass</button><button>Fix</button><input id="notes" placeholder="Review notes…" aria-label="Notes"><button id="exportList">Export</button></div>
 <small id="storage">Saved in this browser · Silent clips use the game renderer · Patrol saves untouched</small>
 </section></section>`
const el=(id):any=>document.getElementById(id)
const key='adriatic.review.1'
let data={}
try{data=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
let loop=false
let index=checks.findIndex((_,i)=>location.hash==='#review/'+(i+1))
if(index<0)index=0
let filter=0,visible=[],player,render,time=0,speed=1,zoom=1,playing=true,dirty=true,last=0,failed=false
const entry=i=>data[checks[i][1]]||{status:'Open',notes:''}
function persist(change){
 data[checks[index][1]]={...entry(index),...change}
 try{localStorage.setItem(key,JSON.stringify(data))}catch{el('storage').textContent='Storage unavailable · Export before leaving'}
}
function list(){
 const count=status=>checks.filter((_,i)=>entry(i).status===status).length
 el('scorecard').textContent=checks.length+' checks · '+count('Pass')+' pass · '+count('Fix')+' fix · '+count('Open')+' open'
 const host=el('catalog')
 host.replaceChildren()
 visible=[]
 let previous=''
 checks.forEach(([group,name,note,length],i)=>{
 const status=entry(i).status
 if(filter===1&&!length||filter===2&&length||filter===3&&status!=='Open'||filter===4&&status!=="Fix"||!(group+' '+name+' '+note).toLowerCase().includes(el('findCheck').value.toLowerCase().trim()))return
 visible.push(i)
 if(previous!==group){
 const h=document.createElement('small');h.textContent=group;host.append(h);previous=group
 }
 const b=document.createElement('button')
 b.textContent=(status==='Pass'?'✓ ':status==='Fix'?'! ':length?'▷ ':'↗ ')+name
 b.className=status+(index===i?' current':'')
 b.onclick=()=>select(i)
 host.append(b)
 })
 if(!visible.length)host.textContent='No matching checks'
 for(const [j,b] of [...el('filters').children].entries())b.classList.toggle('selected',filter===j)
 for(const b of el('verdicts').querySelectorAll('button'))b.classList.toggle('selected',b.textContent===entry(index).status)
}
function select(i){
 loop=false;index=i;time=0;zoom=1;speed=1;dirty=true;playing=true;last=0
 history.replaceState(null,'','#review/'+(i+1))
 const [group,title,note,length]=checks[i]
 const pin=entry(i).pin
 if(length&&pin&&entry(i).status==='Fix'){time=pin.time;zoom=pin.zoom;playing=false}
 el('category').textContent=(i+1)+' / '+checks.length+' · '+group
 el('subject').textContent=title
 el('criterion').textContent=note
 el('notes').value=entry(i).notes
 el('seek').max=length
 el('transport').hidden=!length
 el('preview').hidden=!length||failed
 el('liveTools').hidden=!!length
 el('message').hidden=!!length&&!!render&&!failed
 el('message').textContent=!length?'Opening exercise…':failed?'WebGL 2 unavailable · Checklist still usable.':'Loading sea…'
 el('exercise')?.remove()
 if(!length){
 const frame=document.createElement('iframe')
 frame.id='exercise';frame.title=title
 const url=new URL(location.href);url.hash='trial/'+(i+1)
 frame.src=url.href
 frame.onload=()=>{if(frame.isConnected)el('message').hidden=true}
 el('stage').append(frame)
 fit()
 }else expand(false)
 player=length&&render?clip(i,render):null
 list()
 el('catalog').querySelector('.current')?.scrollIntoView({block:'nearest'})
 labels()
}
function labels(){
 const pin=entry(index).pin
 el('jumpMoment').hidden=el('repeatMoment').hidden=!pin
 el('jumpMoment').textContent=pin?'Go '+pin.time.toFixed(2)+' s':''
 el('repeatMoment').classList.toggle('selected',loop)
 el('playback').textContent=playing?'Hold':'Play'
 el('speed').textContent=speed+'×'
 el('closer').textContent='Zoom '+zoom+'×'
 el('seconds').textContent=time.toFixed(1)+' s'
 el('seek').value=time
}
function fit(){
 const frame=el('exercise')
 if(!frame)return
 const w=el('stage').clientWidth,h=el('stage').clientHeight
 const k=Math.min(1,w/(w<480?380:820),h/520)
 frame.style.cssText='width:'+w/k+'px;height:'+h/k+'px;transform:scale('+k+')'
}
function expand(on){
 el('bench').classList.toggle('expanded',on)
 el('expand').textContent=on?'Back to review':'Expand'
}
el('expand').onclick=()=>expand(!el('bench').classList.contains('expanded'))
el('restart').onclick=()=>select(index)
el('leave').onclick=()=>{location.hash='';location.reload()}
el('findCheck').oninput=list
Array.from(el('filters').children).forEach((b:any,i)=>b.onclick=()=>{filter=i;list()})
function pinFrame(){
 playing=loop=false
 persist({pin:{time:Math.round(time*100)/100,zoom}})
 labels()
}
el('pinMoment').onclick=pinFrame
el('jumpMoment').onclick=()=>{
 const pin=entry(index).pin
 time=pin.time;zoom=pin.zoom;loop=playing=false;dirty=true;labels()
}
el('repeatMoment').onclick=()=>{
 loop=!loop
 if(loop){const pin=entry(index).pin;time=Math.max(0,pin.time-2);zoom=pin.zoom;dirty=playing=true}
 labels()
}
for(const b of el('verdicts').querySelectorAll('button:not(#exportList)'))b.onclick=()=>{
 if(b.textContent==='Fix'&&checks[index][3])pinFrame()
 persist({status:b.textContent});list()
}
el('notes').oninput=e=>persist({notes:e.target.value})
el('exportList').onclick=()=>{
 const content=checks.map(([group,name,note,length],i)=>[i+1,group,name,length?'Clip':'Live exercise',note,entry(i).status,entry(i).notes,entry(i).pin?.time??null,entry(i).pin?.zoom??null])
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({columns:['No','Group','Action','Review','Criteria','Status','Notes','Seconds','Zoom'],checks:content},null,2)],{type:'application/json'}))
 link.download='Adriatic-review.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
for(const [id,d] of [['previous',-1],['next',1]] as const)el(id).onclick=()=>{
 const order=d>0?visible:[...visible].reverse()
 if(order.length)select(order.find(i=>(i-index)*d>0)??order[0])
}
el('playback').onclick=()=>{playing=!playing;labels()}
el('seek').oninput=e=>{time=+e.target.value;loop=playing=false;dirty=true;labels()}
el('resetClip').onclick=()=>{time=0;loop=false;playing=dirty=true;labels()}
el('speed').onclick=()=>{speed=speed===1?.25:speed===.25?2:1;labels()}
el('closer').onclick=()=>{zoom=zoom===1?1.5:zoom===1.5?2:1;dirty=true;labels()}
new ResizeObserver(()=>{dirty=true;fit()}).observe(el('stage'))
function frame(now){
 const dt=last?Math.min(.2,(now-last)/1000):0;last=now
 if(player&&(playing||dirty)){
 const length=checks[index][3]
 if(playing){
 time+=dt*speed
 const pin=entry(index).pin
 if(loop&&pin&&time>=Math.min(length,pin.time+2))time=Math.max(0,pin.time-2)
 else if(time>=length)time%=length
 }
 const stage=el('stage')
 player(time,stage.clientWidth,stage.clientHeight,zoom)
 dirty=false;labels()
 }
 requestAnimationFrame(frame)
}
select(index)
loadWorld().then(()=>{
 render=createView(el('preview'),height)
 if(checks[index][3])select(index);requestAnimationFrame(frame)
}).catch(e=>{console.error(e);failed=true;if(checks[index][3])select(index)})
