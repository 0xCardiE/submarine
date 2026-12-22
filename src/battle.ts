import {isEscort} from './ships'
import {coast,dist,clamp,delta,rad} from './world'

// Time, east, north, depth, hull, heading, then nearby hulls indexed by patrol ID.
const round=Math.round
const name=s=>s.name||'Contact '+(s.i+1)
const clock=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
export function validBattle(b){
 const nums=a=>Array.isArray(a)&&a.every(Number.isFinite)
 return b&&Number.isFinite(b.interval)&&b.interval>=1&&Number.isFinite(b.hull)&&Array.isArray(b.frames)&&b.frames.length<=641&&b.frames.every((f,i)=>Array.isArray(f)&&f.length===7&&nums(f.slice(0,6))&&(!i||b.frames[i-1][0]<=f[0])&&Array.isArray(f[6])&&f[6].length<=16&&f[6].every(q=>nums(q)&&q.length===4))&&Array.isArray(b.events)&&b.events.length<=500&&b.events.every(e=>e&&typeof e.label==='string'&&typeof e.kind==='string'&&nums([e.t,e.x,e.z])&&(!e.line||nums(e.line)&&e.line.length===3))
}
export function capture(p,force=false){
 const b=p.battle??={frames:[],events:[],interval:1,hull:p.hull,alert:false}
 const prev=b.frames.at(-1)
 if(prev&&prev[0]>p.time)return
 const spotted=!!p.escort
 const loss=round(b.hull)-round(p.hull)
 if(spotted!==b.alert||loss>0)force=true
 if(!force&&prev&&p.time-prev[0]<(spotted||p.runs.length?2:6*b.interval))return
 const contacts=p.ships.filter(s=>s.sunk===null&&dist(s,p)<16000).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,16)
 const row=[p.time,round(p.x),round(p.z),round(p.depth*10)/10,round(p.hull),round(p.heading),contacts.map(s=>[s.i,round(s.x),round(s.z),round(s.course)])]
 if(prev?.[0]===p.time)b.frames.pop()
 b.frames.push(row)
 if(b.frames.length>640){
 b.frames=b.frames.filter((_,i)=>!(i%2))
 b.interval=Math.min(b.interval*2,300)
 }
 if(spotted!==b.alert)logEvent(p,spotted?'alert':'clear',spotted?'Detected · escort pursuing':'Pursuit ended')
 if(loss>0)logEvent(p,'damage','Hull −'+loss+'%')
 b.alert=spotted;b.hull=p.hull
}
export function logEvent(p,kind,label,point=p,line=null){
 const b=p.battle
 if(!b)return
 if(b.events.length>=500){
 const dropped=b.events.shift()
 b.earlier??={}
 b.earlier[dropped.kind]=(b.earlier[dropped.kind]||0)+1
 b.truncated=true
 }
 b.events.push({t:p.time,kind,label,x:round(point.x),z:round(point.z),line})
}
export function impact(p,q,s,reason,x,z){
 capture(p,true)
 const result=reason||(s?'Hit · '+name(s):'Miss')
 logEvent(p,reason==='Dud'?'dud':reason||!s?'miss':'hit',(q.gun?'Shell':'Torpedo')+' · '+result,{x,z},[q.start,q.from.x,q.from.z])
}
export function counter(p,q,loss){
 capture(p,true)
 const end=q.to||p
 logEvent(p,'enemy',q.kind+(loss?' · hit':' · missed'),end,[q.start,q.x,q.z])
}

const mint='#89f3dc',gold='#ffd08a',red='#ff886b',blue='#89bcdf'
const ink=k=>['enemy','alert','damage'].includes(k)?red:['sink','hit','clear'].includes(k)?mint:['miss','dud'].includes(k)?blue:gold
export function battleReplay(p,open,back){
 const b=p.battle,events=b?.events||[]
 const frames=b?.frames?.slice()||[]
 const partial=!frames.length||p.trail.some(s=>s.time<frames[0][0])
 const first=frames[0]?.[0]??Infinity
 const legacy=p.trail.filter(s=>Number.isFinite(s.time)&&s.time<first).map(s=>[s.time,s.x,s.z,s.depth??null,s.hull??null,null,[]])
 if(!frames.length)frames.push([p.time,p.x,p.z,p.depth,p.hull,p.heading,[]])
 frames.unshift(...legacy)
 const begin=frames[0][0],end=frames.at(-1)[0],span=end-begin
 const count=k=>events.filter(e=>e.kind===k).length+(Number.isInteger(b?.earlier?.[k])?b.earlier[k]:0)
 const hit=count('hit'),miss=count('miss'),dud=count('dud')
 const note=partial?'Earlier route only · contact and shot history incomplete':b.truncated?'Showing the latest 500 events':miss>hit?'More misses than hits · review target lead and range.':events.some(e=>e.kind==='alert'&&events.some(f=>f.kind==='damage'&&f.t>=e.t&&f.t-e.t<60))?'Hull damage within 60 s of detection · check your escape turn.':dud?'Duds are counted separately from aiming misses.':'Nearby contacts include ships unseen during the patrol.'
 open('Battle replay',`<section id="battle">
 <div class="brStats">${[[clock(span),'Duration'],[p.kills,'Sunk'],[hit,'Hits'],[miss,'Misses'],[dud,'Duds'],[count('alert'),'Detections']].map(([v,k])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')}</div>
 <div class="brGrid"><div><canvas id="battleMap" width="1200" height="660" aria-label="Patrol chart with ship tracks and weapon paths"></canvas>
 <div class="brKey"><span style="color:${mint}">▲ You</span><span style="color:${gold}">▲ Ships</span><span style="color:${red}">▲ Escort</span> × Sunk</div>
 <div id="brTicks"></div><input id="scrub" aria-label="Battle time" type="range" min="0" max="${span}" step="any">
 <div class="brTools"><button id="playTrack" class="gold">Play</button><button id="brRate">1×</button><button id="brFit">Full route</button><button id="brOut" aria-label="Zoom out">−</button><button id="brIn" aria-label="Zoom in">+</button></div>
 <output id="elapsed"></output></div><div class="brLog"><h3>Battle events</h3><div id="brList"></div></div></div>
 <p id="brNote"></p><button id="backReport">Back to report</button></section>`)
 const el=(id):any=>document.getElementById(id)
 el('brNote').textContent=note
 const canvas=el('battleMap'),ctx=canvas.getContext('2d'),bar=el('scrub'),play=el('playTrack'),list=el('brList')
 const xs=frames.map(f=>f[1]),zs=frames.map(f=>f[2])
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2
 const full=Math.max(1000,(Math.max(...xs)-Math.min(...xs))*1.22,(Math.max(...zs)-Math.min(...zs))*2.35)
 let time=begin,range=4500,overview=false,rate=0,playing=false,stamp=0,selected=-1,handle=0
 const rates=[1,5,15,60,300,1200]
 rate=Math.max(0,rates.findIndex(v=>span/v<=100))
 if(span>120000)rate=rates.length-1
 const speed=()=>el('brRate').textContent=rates[rate]+'×'
 speed()
 const buttons=[]
 function row(t,label,k,x,z){
 const btn=document.createElement('button')
 btn.style.color=ink(k);btn.textContent=clock(t-begin)+'  '+label
 btn.onclick=()=>{
 time=t;pause();overview=false
 const f=frames.findLast(a=>a[0]<=t)||frames[0]
 range=Math.max(2200,Math.hypot(x-f[1],z-f[2])*3.6)
 draw()
 }
 list.append(btn);buttons.push(btn)
 }
 row(begin,'Start of track','start',xs[0],zs[0])
 for(const e of events){
 row(e.t,e.label,e.kind,e.x,e.z)
 const tick=document.createElement('i')
 tick.title=clock(e.t-begin)+' · '+e.label;tick.onclick=()=>btn.click()
 tick.style.left=100*(e.t-begin)/(span||1)+'%';tick.style.background=ink(e.kind)
 el('brTicks').append(tick)
 }
 row(end,'End of track','end',xs.at(-1),zs.at(-1))
 const sea=document.createElement('canvas');sea.width=1200;sea.height=660
 let last=''
 function draw(){
 const i=Math.max(0,frames.findLastIndex(f=>f[0]<=time)),f=frames[i],next=frames[i+1]||f
 const u=(time-f[0])/(next[0]-f[0]||1),lerp=(a,b)=>a+(b-a)*u
 const x=lerp(f[1],next[1]),z=lerp(f[2],next[2]),scale=1200/(overview?full:range)
 const ox=overview?cx:x,oz=overview?cz:z
 const X=a=>600+(a-ox)*scale,Y=a=>330-(a-oz)*scale
 const key=[ox,oz,scale].join()
 if(key!==last&&Number.isFinite(scale)&&scale>0){
 last=key
 const c=sea.getContext('2d')
 c.fillStyle='#0c2d3b';c.fillRect(0,0,1200,660)
 c.save();c.translate(X(0),Y(0));c.scale(scale,scale)
 c.fillStyle='#555949';c.fill(coast,'evenodd');c.strokeStyle='#b9b08a';c.lineWidth=2/scale;c.stroke(coast);c.restore()
 const step=10**Math.floor(Math.log10(175/scale))
 const unit=([1,2,5,10].find(v=>v*step*scale>=110)??10)*step
 c.fillStyle='#ffffff15'
 for(let j=X(0)%(unit*scale);j<1200;j+=unit*scale)c.fillRect(j,0,1.5,660)
 for(let j=Y(0)%(unit*scale);j<660;j+=unit*scale)c.fillRect(0,j,1200,1.5)
 c.fillStyle='#bdd8df';c.font='20px monospace';c.fillText('N ↑',1127,40);c.fillText(unit>=1000?unit/1000+' km':unit+' m',24,604);c.fillRect(24,618,unit*scale,3)
 }
 ctx.drawImage(sea,0,0);ctx.font='bold 22px monospace'
 function path(points,col,width=3,dash=[]){
 ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=width
 for(const [a,b] of points)ctx.lineTo(X(a),Y(b))
 ctx.stroke();ctx.setLineDash([])
 }
 function mark(a,b,col,label,heading=null){
 ctx.save();ctx.translate(X(a),Y(b));ctx.fillStyle=col;ctx.shadowColor='#061720';ctx.shadowBlur=5
 if(heading!==null){
 ctx.save();ctx.rotate(heading*rad);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(10,14);ctx.lineTo(0,9);ctx.lineTo(-10,14);ctx.closePath();ctx.fill();ctx.restore()
 }else ctx.fillText('×',-7,7)
 ctx.fillText(label,16,-11);ctx.restore()
 }
 // Keep the full voyage readable even at the first time sample.
 path([[x,z],...frames.slice(i+1).map(a=>[a[1],a[2]])],'#88edd378',2,[6,8])
 path(frames.slice(0,i+1).map(a=>[a[1],a[2]]).concat([[x,z]]),mint,4)
 for(const [id,a,b,h] of f[6]){
 const s=p.ships[id]
 if(!s||s.sunk!=null&&s.sunk<=time)continue
 const terminal=s.sunk!=null&&next[0]>=s.sunk
 const q=next[6].find(a=>a[0]===id)||(terminal?[id,s.x,s.z,s.course]:[id,a,b,h])
 const k=terminal?clamp((time-f[0])/(s.sunk-f[0]||1),0,1):u
 const px=a+(q[1]-a)*k,pz=b+(q[2]-b)*k,col=isEscort(s)?red:gold
 const trail=[[px,pz]]
 for(let j=i;j>=0&&time-frames[j][0]<240;j--){
 const r=frames[j][6].find(a=>a[0]===id);if(!r)break
 trail.push([r[1],r[2]])
 }
 path(trail,col+'90',2);mark(px,pz,col,name(s),h+delta(q[3]-h)*u)
 }
 for(const e of events){
 if(e.kind==='sink'&&e.t<=time)mark(e.x,e.z,'#c7d5da',e.label.split(' · ')[0])
 if(!e.line||time<e.line[0]||time>e.t+20)continue
 const [start,a,b]=e.line,k=clamp((time-start)/(e.t-start||.001),0,1),tx=a+(e.x-a)*k,tz=b+(e.z-b)*k
 const col=e.kind==='enemy'?red:'#fff6d8'
 path([[a,b],[tx,tz]],col,3,[10,7])
 ctx.strokeStyle=k<1?col:ink(e.kind);ctx.beginPath();ctx.arc(X(tx),Y(tz),k<1?5:12,0,Math.PI*2);ctx.stroke()
 }
 mark(x,z,mint,'YOU',f[5]==null?0:f[5]+delta(next[5]-f[5])*u)
 bar.value=time-begin
 const stat=k=>f[k]==null?'—':round(k===4?f[k]:lerp(f[k],next[k]??f[k]))
 el('elapsed').textContent=clock(time-begin)+' / '+clock(span)+' · Depth '+stat(3)+' m · Hull '+stat(4)+'%'
 el('brFit').textContent=overview?'Follow boat':'Full route'
 if(!playing)play.textContent=time>=end?'Restart':'Play'
 const pick=time>=end?buttons.length-1:events.findLastIndex(e=>e.t<=time)+1
 if(pick!==selected){
 buttons[selected]?.classList.remove('current');buttons[pick].classList.add('current')
 list.scrollTop=buttons[pick].offsetTop-list.clientHeight/3;selected=pick
 }
 }
 function pause(){playing=false;cancelAnimationFrame(handle);play.textContent=time>=end?'Restart':'Play'}
 function loop(now){
 if(!canvas.isConnected||!canvas.closest('dialog').open||!playing)return
 time=Math.min(end,time+(now-stamp)*rates[rate]/1000);stamp=now;draw()
 if(time>=end)pause();else handle=requestAnimationFrame(loop)
 }
 play.disabled=!span
 play.onclick=()=>{
 if(playing)return pause()
 if(time>=end)time=begin
 stamp=performance.now();playing=true;play.textContent='Pause';handle=requestAnimationFrame(loop)
 }
 el('brRate').onclick=()=>{rate=(rate+1)%rates.length;speed()}
 el('brFit').onclick=()=>{overview=!overview;draw()}
 for(const [id,m] of [['brOut',2],['brIn',.5]] as const)el(id).onclick=()=>{range=clamp((overview?full:range)*m,350,1200000);overview=false;draw()}
 bar.oninput=()=>{time=begin+Number(bar.value);pause();draw()}
 el('backReport').onclick=()=>{pause();back()}
 draw()
}
