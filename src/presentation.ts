import {coast,ports} from './world'
import {voyages} from './voyages'
import {upgrades,has,buy,command,standingLabel,progress} from './career'
import {fleet} from './endurance'
export function drawBrief(canvas,a){
 const c=canvas.getContext('2d')
 const pts=[...a.route,a.point],x=pts.map(q=>q.x),y=pts.map(q=>q.z)
 const left=Math.min(...x),bottom=Math.min(...y),s=Math.min(355/Math.max(1,Math.max(...x)-left),100/Math.max(1,Math.max(...y)-bottom))
 function draw(n){
 c.fillStyle='#dbc99e';c.fillRect(0,0,820,144)
 c.strokeStyle='#75624244';c.beginPath()
 for(let i=0;i<820;i+=24){c.moveTo(i,0);c.lineTo(i,144);c.moveTo(0,i);c.lineTo(820,i)}c.stroke()
 c.fillStyle='#28383a'
 c.fill(new Path2D('M36 88 L145 81 L166 75 L175 53 H216 L225 75 L344 88 L374 68 L367 102 L334 99 Q110 123 36 88 M188 60 V30 H202 V35 H192 V60 M207 60 V41 H210 V60'))
 c.font='15px monospace';c.fillText('FIG. '+String(a.task+1).padStart(2,'0')+'   /   '+a.port.toUpperCase(),40,133)
 c.strokeStyle='#973a26';c.lineWidth=3;c.setLineDash([8,5]);c.lineDashOffset=-n
 c.beginPath();for(const q of pts)c.lineTo(420+(q.x-left)*s,124-(q.z-bottom)*s);c.stroke()
 c.setLineDash([]);c.lineWidth=1
 for(const r of [5,11,15+n%19]){
 c.beginPath();c.arc(420+(a.point.x-left)*s,124-(a.point.z-bottom)*s,r,0,2*Math.PI);c.stroke()
 }
 if(canvas.isConnected&&n<150)setTimeout(()=>draw(n+1),67)
 }
 draw(0)
}
// Upgrades stay with the hull. Losing that boat loses them.
export function shopList(p,host,refresh,model=p.model){
 const c=command(p),seen=p.model
 const intro=document.createElement('p')
 intro.textContent=c.credits+' yard credits · fitting '+fleet[model].name+'. Upgrades stay with this boat until it is lost.'
 host.append(intro)
 for(const u of upgrades){
 p.model=model
 const owned=has(p,u.id),locked='score' in u&&p.score<u.score
 const b=document.createElement('button');b.className='upgrade';b.dataset.upgrade=u.id
 b.innerHTML='<strong></strong><b></b><small></small>'
 b.children[0].textContent=u.name;b.children[1].textContent=owned?'Fitted':u.cost+' credits';b.children[2].textContent=u.note
 b.classList.toggle('on',owned);b.disabled=!owned&&(locked||c.credits<u.cost)
 b.onclick=()=>{p.model=model;const ok=buy(p,u.id);p.model=seen;p.veteran=has(p,'series');if(ok)refresh()}
 host.append(b)
 p.model=seen
 }
}
export function shoreOffice(p,open,back,save,orders,dispatch,walk,ended){
 const $=id=>document.getElementById(id) as any
 const h=p.history||[]
 let chapter=h.length-1
 function show(page){
 open(['Naval station','Orders desk','Engine works','War room','The Adriatic Post','Years at sea'][page],'<small id="pier"></small><div class="row" id="rooms"></div><section id="story"></section><button class="full gold" id="backOffice">Patrol report</button>')
 document.querySelector('dialog').classList.add('yardView')
 $('pier').textContent=(p.assignment?.port||'Base')+'  /  '+p.rank+'  /  '+p.score+' pts'
 $('backOffice').onclick=back
 const add=(name,action,where='story',chosen=false)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=action;b.classList.toggle('on',chosen);$(where).append(b)
 }
 const para=text=>{const el=document.createElement('p');el.textContent=text;$('story').append(el)}
 ;['Quay','Orders','Yard shop','War room','Press','Film'].forEach((label,i)=>add(label,()=>show(i),'rooms',i===page))
 if(page===0){
 para('Berth inspection · Walk along the quay or step back for a view of the harbour.')
 for(const [label,d] of [['Stern',-31],['Midships',0],['Bow',31],['Harbour',null]] as const)add(label,()=>walk(d))
 para(h.length+' patrols completed · '+h.reduce((n,r)=>n+r.miles,0)+' nautical miles · '+h.reduce((n,r)=>n+r.saved,0)+' rescued')
 }else if(page===1){
 para(dispatch)
 const c=command(p)
 if(!ended)para('Command review after patrol '+c.review+' · '+progress(c)+' · Standing '+standingLabel(c))
 if(ended)para('No further orders.')
 else if(p.patrol<2)para('Escorted crossing · A second watch to complete your induction.')
 else{
 para('Request a posting or leave the next sailing to headquarters.')
 add('Automatic',()=>{delete p.chosenOrder;save();show(1)},'story',p.chosenOrder==null)
 voyages.forEach((v,i)=>add(v[2],()=>{p.chosenOrder=i;save();show(1)},'story',p.chosenOrder===i))
 if(p.chosenOrder!=null)para(voyages[p.chosenOrder][3])
 }
 }else if(page===2){
 para(p.receipt||'Inspection pending')
 if(!ended){
 for(const [i,b] of fleet.entries())add(b.name,()=>{p.shopFor=i;show(2)},'story',i===(p.shopFor??p.model))
 shopList(p,$('story'),()=>{save();show(2)},p.shopFor??p.model)
 }
 }else if(page===3){
 const map=document.createElement('canvas')
 map.width=760;map.height=450;map.style.width='100%';$('story').append(map)
 const c=map.getContext('2d')
 c.fillStyle='#132e36';c.fillRect(0,0,760,450)
 c.save();c.translate(390,210);c.rotate(.77);c.scale(.00071,.00071);c.translate(72000,-122000)
 c.fillStyle='#90866a';c.fill(coast,'evenodd')
 c.strokeStyle='#c9b986';c.lineWidth=1070;c.stroke(coast)
 for(const q of ports){
 const state=p.fronts?.[q.name]||0
 c.fillStyle=state>1?'#ef7752':state?'#ffc869':'#94efdf'
 c.beginPath();c.arc(q.x,-q.z,state?7700:3200,0,Math.PI*2);c.fill()
 }
 c.restore()
 para('Adriatic services · Red indicates severe disruption, amber indicates delays and green indicates normal service.')
 para(dispatch)
 for(const [name,n] of Object.entries(p.fronts||{}))para(name+' · '+n+' disruption · '+Number(n)*15+' min extra turnaround')
 para('Local resupply loses one reserve torpedo and three shells per level. Loaded stores stay aboard. Every 30 days of shore leave restores one level.')
 para('Shipyard finish · retained between patrols')
 for(const [i,name] of ['Slate grey','Deep Atlantic','Weathered ochre'].entries())add(name,()=>{p.paint=i;save();show(3)},'story',i===(p.paint||0))
 }else{
 const r=h[chapter]
 if(!r)para('No completed patrols yet.')
 else{
 $('story').className=page===4?'gazette':'film'
 para(r.date+'   /   '+r.port+'   /   '+r.boat)
 para(r.saved?r.saved+' brought home alive':r.hull<45?'Battered boat makes port':orders[r.order]+' · crew returns')
 para('Watch '+r.patrol+' · '+r.miles+' nmi · '+r.tons+' tons · Hull '+Math.round(r.hull)+'%')
 para(r.rank+' · '+r.award)
 if(page===4)para(r.bulletin||r.log[0]||dispatch)
 else for(const entry of r.log.slice(0,4).reverse())para(entry)
 if(page===5)add('From the beginning',()=>{chapter=0;show(5)})
 add('‹ Earlier',()=>{chapter=Math.max(0,chapter-1);show(page)})
 add('Later ›',()=>{chapter=Math.min(h.length-1,chapter+1);show(page)})
 if(page===5){
 const current=$('story')
 setTimeout(()=>{if(current.isConnected&&current.closest('dialog').open&&chapter<h.length-1){chapter++;show(5)}},6500)
 }
 }
 }
 }
 if(ended)chapter=0
 show(ended?5:0)
}
