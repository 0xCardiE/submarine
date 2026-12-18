import {clamp} from './world'
const roster=[['Elena Vuk','Pilot'],['Luca Marin','Engineer'],['Petar Kovač','Chief'],['Nina Barić','Pilot'],['Marco Silva','Engineer'],['Ivan Riva','Chief']]
export function commission(prev=null){
 return {crew:prev?prev.crew.map(m=>({...m,fatigue:0,injury:0})):roster.map(([name,role],j)=>({name,role,fatigue:j<3?8:0,injury:0,xp:12+j*4})),watch:0,automatic:true,relief:14400,spirits:prev?Math.min(100,prev.spirits+18):86,leaks:[0,0,0,0,0],blackout:0,smoke:0,medic:0,rudder:0,vertical:0,pitch:0,yaw:0,wear:0,noise:0}
}
export function skill(p,role){
 const m=p.crew[p.watch*3+role]
 return clamp(.86+((m.trust??45)-45)*.001+m.xp*.002+p.spirits*.0016-m.fatigue*.003-m.injury*.004,.42,1.22)
}
export function relieve(p,record){
 p.watch=1-p.watch;p.relief=14400
 record((p.watch?'Blue':'Gold')+' watch · '+p.crew[p.watch*3].name+' has the helm')
}
export function injury(p,i){
 const m=p.crew[p.watch*3+i%3]
 m.injury=Math.min(100,m.injury+24)
 p.leaks[i]=Math.min(1,p.leaks[i]+.65)
 p.spirits=Math.max(0,p.spirits-7)
 p.wear=Math.min(1,p.wear+.18)
 if(i===2||i===1)p.blackout=36
}
export function standWatch(p,dt,record){
 p.relief-=dt
 if(p.automatic&&p.relief<=0)relieve(p,record)
 const task=p.party>=0?1:0
 for(let i=0;i<6;i++){
 const m=p.crew[i]
 if(Math.floor(i/3)===p.watch){
 m.fatigue=Math.min(100,m.fatigue+dt*(.0028+task*.002+p.smoke*.00004))
 m.xp=Math.min(100,m.xp+dt*(.00032+task*.015))
 }else{
 m.fatigue=Math.max(0,m.fatigue-dt*.004)
 m.injury=Math.max(0,m.injury-dt*.0004)
 }
 }
 const eff=skill(p,2)
 p.smoke=clamp(p.smoke+dt*(p.fire>=0?2.45:p.depth>0?-.08:-.86),0,100)
 p.blackout=Math.max(0,p.blackout-dt*eff*(p.party===2?3:1))
 p.spirits=clamp(p.spirits+dt*(p.fire>=0?-.12:p.crew[p.watch*3].fatigue>75?-.001:p.depth===0?.00025:-.00012),0,100)
 for(let j=0;j<5;j++){
 if(p.party===j)p.leaks[j]=Math.max(0,p.leaks[j]-dt*.032*eff)
 p.flood[j]=clamp(p.flood[j]+dt*p.leaks[j]*.56,0,100)
 if(p.flood[j]>68)p.hull-=dt*.15
 }
 if(p.blackout>0)p.battery=Math.max(0,p.battery-dt*.03)
}
export function harbourRest(p){
 for(let m of p.crew){m.injury=0;m.fatigue=0}
 p.spirits=Math.min(100,p.spirits+15)
 p.leaks.fill(0);p.wear=p.blackout=p.smoke=p.vertical=p.yaw=p.pitch=0
}
export function maneuver(p,b,dt,turn,speed,storm){
 let pilot=skill(p,0),eng=skill(p,1)
 const toward=(a,v,step)=>a+clamp(v-a,-step,step)
 const maxTurn=b.turn*pilot*(.74+.26*Math.min(Math.abs(p.speed)/6,1))*(1-p.wear*.38)
 p.yaw=toward(p.yaw,clamp(turn*.7,-maxTurn,maxTurn),dt*maxTurn*.74)
 p.heading=(p.heading+clamp(p.yaw*dt,-Math.abs(turn),Math.abs(turn))+360)%360
 if(Math.abs(turn)<.02){p.heading=p.course;p.yaw=0}
 let error=p.dive-p.depth,limit=b.dive*pilot*(1-p.wear*.32)
 p.vertical=toward(p.vertical,Math.sign(error)*Math.min(limit,Math.sqrt(Math.abs(error)*limit*1.25)),dt*limit*.85)
 p.depth=clamp(p.depth+p.vertical*dt,0,100)
 p.pitch=toward(p.pitch,p.vertical*3+p.trim*.26,dt*1.5)
 if(Math.abs(error)<.018||error*(p.dive-p.depth)<=0){p.depth=p.dive;p.vertical=0}
 let resistance=1-(p.depth===0?.13*storm:0)-p.wear*.23-Math.min(.15,Math.abs(p.yaw)*.014)
 const desired=speed*resistance*(p.blackout>0?.25:1)
 p.speed=toward(p.speed,desired,dt*(Math.abs(p.speed)>Math.abs(desired)||p.speed*desired<0?.58:.36)*eng*(b.response??1))
}
export function crewMarkup(){
 return '<h2>Watch bill</h2><p id="standing"></p><div id="crewlist">'+roster.map(([name,role],i)=>'<section><label>'+(i<3?'Gold':'Blue')+' / '+role+'</label><h3>'+name+'</h3><span></span><progress max="100"></progress></section>').join('')+'</div><div class="row"><button id="swapWatch">Relieve watch</button><button id="autoWatch">Auto rotation</button><button id="voiceBtn">Voice</button></div><p id="health"></p>'
}
export function displayCrew(p,$){
 $('standing').textContent=(p.watch?'Blue':'Gold')+' on duty · morale '+Math.round(p.spirits)+'% · '+(p.automatic?Math.ceil(p.relief/60)+' min until relief':'manual relief')
 $('autoWatch').classList.toggle('on',p.automatic)
 Array.from($('crewlist').children).forEach((el:any,i)=>{
 let m=p.crew[i];el.classList.toggle('duty',Math.floor(i/3)===p.watch)
 el.querySelector('span').textContent='XP '+Math.floor(m.xp)+' · fatigue '+Math.round(m.fatigue)+'% · trust '+(m.trust??45)+' · '+(m.injury>0?'injured '+Math.ceil(m.injury)+'%':'fit')
 el.querySelector('progress').value=100-m.fatigue
 })
 $('health').textContent='Pilot '+Math.round(skill(p,0)*100)+'% · Engineering '+Math.round(skill(p,1)*100)+'% · Repairs '+Math.round(skill(p,2)*100)+'%'
}
