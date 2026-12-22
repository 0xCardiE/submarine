import * as S from './plant'
import {setting} from './torpedo'
import {az,delta,wrap,clamp} from './world'

const pages=['Damage','Repairs','Emergency','Engineering','Tubes','TDC']
const pct=n=>Math.round(n)+'%',deg=n=>wrap(Math.round(n))+'°'
const tile=(name,value)=>'<div class="readout"><small>'+name+'</small><strong>'+value+'</strong></div>'
const bank=i=>i<2?'Bow':'Stern'
const gauge=(name,n)=>'<div class="readout"><small>'+name+'</small><strong>'+pct(n)+'</strong><div class="sbar"><i style="width:'+clamp(n,0,100)+'%"></i></div></div>'

export function controlRoom(p,api){
 const {open,dlg,article,rooms,dive,throttle,depthLimit,speedLimit,power,record,setRate,station}=api
 const m=S.plant(p),d=m.loss,level=p.difficulty||0
 const contact=api.nearest?.sunk===null&&api.nearest.d<=20000&&level<3?api.nearest:null
 const round=(n,unit)=>Math.round(n/unit)*unit
 const unit=[1,50,200][level]
 const t=m.solution?{...m.solution}:{
 bearing:contact?wrap(round(az(p,contact),level===0?.1:1)):wrap(Math.round(p.bearing)),
 range:contact?Math.max(1,round(contact.d,unit)):1000,
 speed:contact?round(Math.abs(contact.lastDrive??contact.pace??0)/.51444,[.1,.5,2][level]):0,
 course:contact?wrap(round(contact.course,[1,5,15][level])):0,
 fast:true,depth:2.2,spread:3,pair:false}
 let page=0,room=S.zone[m.last]??2,handlers=[],manual=!!m.solution
 const button=(label,fn,on=false,off=false)=>'<button data-op="'+(handlers.push(fn)-1)+'" aria-pressed="'+!!on+'" class="'+(on?'on':'')+'" '+(off?'disabled':'')+'>'+label+'</button>'
 const nav=i=>button(pages[i],()=>page=i,i===page)
 const ready=i=>S.tubeReady(p,i)&&p.racks[i]===0
 const dispatch=i=>button('Send damage party',()=>p.party=i,p.party===i)
 const group=(...items)=>'<div class="sgrid">'+items.join('')+'</div>'
 const row=(...items)=>'<div class="srow">'+items.join('')+'</div>'
 const note=text=>'<p>'+text+'</p>'
 const toggle=(key,name)=>button(name+(m[key]?' · On':' · Off'),()=>m[key]=!m[key],m[key])
 function diagram(){
 const hull='M14 92L116 61L641 61Q772 61 783 87Q775 131 644 131H157Z'
 return '<svg viewBox="0 0 800 158" class="cutaway" aria-label="Compartment damage, stern to bow"><defs><clipPath id="sections"><path d="'+hull+'"/></clipPath></defs>'+
 '<path d="M12 69L42 82V103L12 122Z M76 96L104 136H129L121 102 M308 61L343 48L350 26H436L444 54L490 61 M381 26V6H391V10H385V26 M419 26V12 M109 61H712" stroke="#94b7bc" fill="#28444c"/>'+
 '<g clip-path="url(#sections)">'+rooms.map((name,i)=>{
 const x=i*150+25,bad=p.fire===i||d.some((n,k)=>S.zone[k]===i&&n>15)
 return '<g data-op="'+(handlers.push(()=>room=i)-1)+'" style="cursor:pointer"><rect x="'+x+'" y="60" width="149" height="73" fill="'+(bad?'#813628':i===room?'#84602b':'#163f49')+'"/><rect x="'+x+'" y="'+(131-.7*p.flood[i])+'" width="149" height="73" fill="#287998"/><text x="'+(x+75)+'" y="91">'+name+'</text><text x="'+(x+75)+'" y="113">'+(p.fire===i?'FIRE':pct(p.flood[i]))+'</text></g>'
 }).join('')+'</g><path d="'+hull+'" fill="none" stroke="#b3d2cf" stroke-width="2"/><text x="54" y="151">AFT</text><text x="745" y="151">BOW</text></svg>'
 }
 function damage(){
 return group(gauge('Hull',p.hull),tile('Safe depth',S.hullLimit(p)+' m'),tile('Faults',d.filter(n=>n>15).length),tile('Fire',p.fire<0?'None':rooms[p.fire]))+
 diagram()+row(...rooms.map((n,i)=>button(n,()=>room=i,room===i)))+
 note(rooms[room]+' · '+pct(p.flood[room])+' flooded · '+(p.leaks[room]>0?'Leaking':'Sealed')+(p.party===room?' · Party here':''))+
 '<div class="parts">'+S.parts.map((name,i)=>S.zone[i]!==room?'':'<div><b>'+name+'</b><span class="'+(d[i]>15?'fault':'')+'">'+S.condition(d[i])+' · '+pct(100-d[i])+'</span><small>'+S.effects[i]+'</small></div>').join('')+'</div>'+
 row(dispatch(room),nav(1),nav(2))
 }
 function repairs(){
 const teams=S.teams(p)
 const job=i=>i<0?'Stand by':S.parts[i]
 const bad=S.parts.map((_,i)=>i).filter(i=>d[i]>0).sort((a,b)=>d[b]-d[a])
 return group(tile('Damage party',p.party<0?'Stand by':rooms[p.party]),tile('Mechanics',job(teams[0])),tile('Electricians',job(teams[1])))+
 note('The damage party fights fires, seals leaks and pumps water. Choose its compartment below.')+
 row(...rooms.map((n,i)=>button(n+' · '+pct(p.flood[i]),()=>p.party=i,p.party===i)))+
 note('Repair priority for both specialists')+row(...['Worst first','Survival','Propulsion','Combat','Manual'].map((n,i)=>button(n,()=>{if(i===4)m.orders=teams;m.policy=i},m.policy===i)))+
 (bad.length?bad.map(i=>{
 const k=+S.electrical.includes(i),blocked=S.blocked(p,i)
 return row('<b>'+S.parts[i]+' · '+rooms[S.zone[i]]+'</b>',blocked||(d[i]<=15?'Patched':Math.ceil((d[i]-15)/(p.blackout?.32:.8))+' s work'),button(k?'Electricians':'Mechanics',()=>{m.orders=teams;m.policy=4;m.orders[k]=i},teams[k]===i,!!blocked||d[i]<=15))
 }).join(''):note('All components serviceable. Specialists will respond automatically unless you select Manual.'))+
 note('A patch restores 85% condition. Destroyed equipment needs a port. Close this panel to let work proceed.')
 }
 function emergency(){
 const order=(label,fn,off=false)=>button(label,()=>{setRate(1);fn();record(label);dlg.close()},false,off||p.ground)
 return group(tile('Depth',p.depth.toFixed(1)+' m'),tile('Dive limit',depthLimit()+' m'),gauge('Compressed air',m.air),gauge('Breathing air',p.air))+
 row(order('Emergency blow · 35%',()=>{m.air-=35;m.blow=true;m.crash=false;dive(0)},!p.depth||m.air<35),order('Crash dive',()=>{m.crash=true;m.blow=false;dive(Math.min(depthLimit(),p.depth+30))},depthLimit()<=p.depth),order('Level off',()=>{m.crash=m.blow=false;dive(p.depth)}),order('All stop',()=>throttle(0)),order('Full astern',()=>throttle(-5)))+
 note('Crash dive orders up to 30 m deeper. Air bottles recharge on the surface. Engine orders cancel the plotted route.')+
 row(button('Seal bulkheads',()=>p.closed.fill(true),p.closed.every(Boolean)),button('Open all',()=>p.closed.fill(false),!p.closed.some(Boolean)),toggle('pumps','Boost pumps'),toggle('isolate','Isolate cells'),toggle('vent','Shut vents'),toggle('red','Red lights'))+
 note('Boost pumps double drainage but draw power and make noise. Assign the damage party to the wet room. Isolating flooded cells prevents shorts at the cost of endurance. Shut vents help contain fire and stop fresh air replenishment.')+
 row(nav(1),nav(3))
 }
 function engineering(){
 const rate=power().charge
 return group(...[0,1].map(j=>gauge((j?'Starboard':'Port')+' thrust available',S.shaft(p,j)*100)),tile('Speed limit',speedLimit()+' kt'),tile('Plant',p.blackout?'Blackout':p.depth?'Electric':'Diesel'))+
 group(...[0,1].map(j=>tile((j?'Starboard':'Port')+' shaft',Math.round(Math.abs(p.speed)*.78*60/(2*Math.PI)*S.shaft(p,j))+' rpm')),tile('Safe depth',S.hullLimit(p)+' m'))+
 group(gauge('Battery',p.battery),gauge('Fuel',p.fuel),tile('Battery / hour',rate.toFixed(1)+'%'),tile('Machinery',m.pumps?'Pumping':m.noise?'Repairing':'Normal'))+
 group(tile('Pitch',p.pitch.toFixed(1)+'°'),tile('Descent',p.vertical.toFixed(2)+' m/s'),tile('Yaw',p.yaw.toFixed(1)+'°/s'),tile('Trim bias',(m.trim||0)+'°'))+
 row(button('Bow up',()=>m.trim=Math.max(-10,(m.trim||0)-1)),button('Neutral trim',()=>m.trim=0),button('Bow down',()=>m.trim=Math.min(10,(m.trim||0)+1)),toggle('red','Red lights'))+
 note('Counter uneven flooding to improve depth response. Red lighting reduces battery drain below the surface. Readings update when you resume the watch.')
 }
 function tubes(){
 return group(tile('Bow inventory',p.bank[0]),tile('Stern inventory',p.bank[1]),tile('Running',p.runs.filter(q=>!q.gun).length+' / 4'))+
 p.racks.map((v,i)=>row('<b>'+bank(i)+' '+(i%2+1)+' · '+deg(p.heading+(i>=2?180:0))+'</b>',v<0?'Empty':!S.tubeReady(p,i)?'Blocked':v?Math.ceil(v/S.efficiency(p,i<2?21:6))+' s':'Ready',button('Select',()=>{m.tube=i;m.solution=null},m.tube===i,!ready(i)))).join('')+
 note('Manual selection fires along the chosen axis. Auto keeps classic forward firing. The computer can steer a shot up to 60° either side of the selected axis. Selection resets after firing.')+
 row(button('Auto · clear solution',()=>{m.tube=-1;m.solution=null},m.tube<0),nav(5))
 }
 function computer(){
 const a=S.compute(t),inRange=a.seconds*a.v<=a.reach
 const ideal=Math.abs(delta(a.angle-p.heading))<=90?0:2
 const i=m.tube>=0?m.tube:ready(ideal)?ideal:ideal+1
 const gyro=delta(a.angle-p.heading-(i>=2?180:0))
 const blocked=!ready(i)||t.pair&&!ready(i^1)
 const reason=blocked?'Select ready tubes':!inRange?'Beyond reach':Math.abs(gyro)+(t.pair?t.spread/2:0)>60?'Align boat first':'Within arc'
 const field=(key,label,min,max,step=1)=>'<label>'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+Number(t[key].toFixed(2))+'"></label>'
 return note('Torpedo data computer · '+(manual?'Manual settings':contact?['Measured contact','Estimated contact','Coarse estimate'][level]:'Manual entry required')+' · Boat '+deg(p.heading)+' / '+p.speed.toFixed(1)+' kt')+
 group(field('bearing','Bearing °',0,359.99,.1),field('range','Range m',1,20000),field('course','Target course °',0,359.99,.1),field('speed','Target kt',0,45,.1),field('depth','Run depth m',1,8,.1),field('spread','Pair spread °',0,12,.5))+
 '<section id="solutionReadout">'+row(button(['Fast','Long'][+!t.fast]+' · '+Math.round(setting(t.fast).speed/.51444)+' kt · '+setting(t.fast).reach+' m',()=>t.fast=!t.fast),button(t.pair?'Pair':'Single',()=>t.pair=!t.pair),nav(4))+
 group(tile('Intercept',deg(a.angle)),tile('Run time',a.seconds.toFixed(1)+' s'),tile(bank(i)+' gyro',gyro.toFixed(1)+'°'),tile('Check',reason))+
 note('Solution assumes steady target motion. Set it for the next shot, then fire from the watch. Align changes heading and cancels your route.')+
 row(button('Align boat',()=>{p.way=null;p.route=[];p.course=wrap(a.angle-(i>=2?180:0));m.tube=i;m.solution=null;dlg.close()},false,p.ground),button('Set next shot',()=>{m.tube=i;m.solution={...t};record('TDC · '+deg(a.angle));dlg.close();station(p.depth?'scope':'bridge')},false,reason!=='Within arc'))+'</section>'
 }
 function render(update=false){
 handlers=[]
 const body='<div id="systemsPanel"><div class="stabs">'+pages.map((_,i)=>nav(i)).join('')+'</div>'+[damage,repairs,emergency,engineering,tubes,computer][page]()+'<div class="sfoot">WATCH PAUSED · CLOSE TO RESUME</div></div>'
 const top=dlg.open?dlg.scrollTop:0
 if(update){
 const template=document.createElement('template')
 template.innerHTML=body
 article.querySelector('#solutionReadout').replaceWith(template.content.querySelector('#solutionReadout'))
 article.querySelector('#systemsPanel p').textContent=template.content.querySelector('#systemsPanel p').textContent
 }else open('Control room',body)
 dlg.scrollTop=top
 article.querySelectorAll('[data-op]').forEach(el=>el.onclick=()=>{
 const before=page
 handlers[+el.dataset.op]()
 if(dlg.open){render();if(before!==page)dlg.scrollTop=0}
 })
 article.querySelectorAll('[data-field]').forEach(el=>{el.onchange=()=>{el.value=t[el.dataset.field]}
 el.oninput=()=>{
 t[el.dataset.field]=clamp(+el.value,+el.min,+el.max);manual=true
 // Keep focus while recomputing the intercept and replacing its controls.
 render(true)
 }})
 }
 render()
}
