import {hullPose} from './resting'
import {advanceOil} from './spill'
import {passage} from './passage'
import {breachShip,controlDamage} from './damage'
import {trail} from './propulsion'
import {fracture} from './breakage'
import {classes,knot} from './ships'
import {conditions} from './conditions'
import {bottom,move,ports,az} from './world'
import {berth,departure} from './pens'
import {waterfront} from './harbour'
import {play} from './encounter'

export const scenes=[
 ['Below water','Sardine • close pass','Check the gill, eye, scales and flexible fork. Scrub slowly through a tail beat.',8],
 ['Below water','School alongside','Look for independent swimming and clearance from the pressure hull.',18],
 ['Below water','Stern and screws','Check both blade circles against the casing and planes.',15],
 ['Below water','Seabed and wreck','Follow the outline of the wreck into the rock and grass.',20],
 ...classes.map(c=>['Fleet',c.name,c.hint+' Check deck fittings, lights, waterline and wake.',18]),
 ['Abandon ship','Secured lifeboats','Follow both ends of a boat to the davits, support brackets and deck. Boats remain stowed.',18],
 ['Abandon ship','Jump and swim','Watch the rail, arc into the water and transition to floating.',24],
 ['Abandon ship','Bow first','Follow the bow down, stern lift, steam, rollers and final wash.',105],
 ['Abandon ship','Stern first','Check that the damaged end settles first and flames die at the water.',105],
 ['Abandon ship','Capsize','Watch the list increase and check the waterline against the bridge.',105],
 ['Abandon ship','Tanker rupture','Check the flash, separation, drifting smoke and two sinking halves.',105],
 ['Abandon ship','Under the surface','Watch the low end touch sand first, then the other end settle without passing through.',62],
 ['Abandon ship','Survivors','Watch lifebelts and hands track the moving surface after the ship disappears.',18],
 ['Effects','Fire and smoke','Watch the forward mast and aft derricks fall, followed by a funnel collapse. Check that the fires stay separate.',20],
 ['Effects','Hull strike','Watch the shell burst at 1 s, sparks, falling plates and smoke. The torn hull should remain without a lasting fire.',8],
 ['Effects','Shell splash','Check spray height, falling droplets and the fading foam ring.',4],
 ['Effects','Torpedo splash','Compare the wider spray with the shell splash.',4],
 ['Effects','Outgoing wake','Watch the track grow from the bow along a single heading.',10],
 ['Effects','Incoming wake','Follow the track from the escort towards the camera.',8],
 ['Effects','Depth charge','Follow the rotating casing through the water.',9],
 ['Effects','Gun mount recoil','Check full barrel travel, recoil, case ejection and return to minimum elevation.',10],
 ['Boat','Surface passage','Watch bow foam and wake persistence at cruising speed.',18],
 ['Boat','Running astern','Compare screw direction with the forward stern view.',16],
 ['Boat','Periscope depth','Check the exposed mast at eight metres as crests pass.',18],
 ['Boat','Exterior damage','Inspect the casing and pressure hull at low hull integrity.',15],
 ['Weather','Dawn','Check the sky gradient and long reflected highlights.',18],
 ['Weather','Night','Check ship lighting and the horizon against the sky.',18],
 ['Weather','Heavy sea','Watch the ship respond to long waves without snapping.',20],
 ['Weather','Fog bank','Check distance haze across the superstructure and shoreline.',18],
 ['Coast','Komiža waterfront','Inspect harbour traffic, buildings and shoreline reflections.',24],
 ['Coast','Rock pen departure','Check the transition from shelter lamps to daylight.',14],
 ['Coast','Concrete pen departure','Check roof clearance, bollards and the exit camera.',14]
] as [string,string,string,number][]

// Scripted states feed the same renderer as a patrol. Times are local to each clip.
export function clip(i,render){
 const p:any={x:-83130,z:11970,mode:'career',heading:0,bearing:0,pitch:0,depth:0,hull:100,start:43200,front:0,time:350,speed:0,ships:[],runs:[],gunReady:0}
 const s:any={i:0,type:i>=4&&i<10?i-4:i===15?1:i===14||i===23?3:0,hp:10,maxHp:10,flash:-20,visible:true,sunk:null,seed:8,course:90,pace:4,bearing:0}
 s.maxHp=s.hp=classes[s.type].hp
 s.pace=classes[s.type].min*knot
 const pen=i>=35&&i<=36?departure(berth(i===35?'Komiža':'Pula'),p):null
 if(i===34){
 const q=waterfront(ports.find(v=>v.id==='komiza'))
 Object.assign(p,move(q,180-q.angle*180/Math.PI,330));p.bearing=az(p,q)
 }
 let runLanes,previous=-1
 return (u,w,h,zoom)=>{
 let station='scope',angle=0,rise=.16,rear=false,spread=.55,targets=[]
 const t=19+u
 p.time=350+u
 if(i===202||i===203){
 const type=i===202?1:0,mark={x:i===202?0:-23,y:9,z:-5,r:3,time:350,side:-1}
 const ship={...s,type,x:p.x,z:p.z+225,course:90,sunk:null,scars:[mark],fires:[mark],burning:true,hp:i===202?6:10,maxHp:classes[type].hp}
 breachShip(ship,mark);fracture(ship,mark)
 for(let j=1;j<=Math.floor(u*4);j++)controlDamage(ship,350+j*.25,.25)
 if(ship.secondary)fracture(ship,ship.secondary)
 return render(w,h,p,[ship],.85/zoom,t,{...conditions(p),storm:.07,flash:0},'view',.06,.14,false,1,true,true,{radius:i===202?95:69,dx:-mark.x*classes[type].span,dz:225,aimY:10,remote:true})
 }
 if(i>=196&&i<202){
 const type=i-196,span=classes[type].span
 p.z=13880
 const age=32+u
 Object.assign(s,{type,course:90,x:p.x,z:p.z+320,sunk:p.time-age,duration:104,lossMark:{x:-36,y:1,side:1,time:318},lastDrive:4,rudder:.55*Math.sin(u*.75)})
 const pose=hullPose(s,p.time,age/104)
 const dx=-(72*Math.cos(pose.pitch)+3*Math.sin(pose.pitch))*span
 const aimY=pose.rise+(72*Math.sin(pose.pitch)-3*Math.cos(pose.pitch))*span
 return render(w,h,p,[s],1.05/zoom,t,{...conditions(p),storm:.07,flash:0},'view',.24*Math.sin(u*.35),.12,false,1,true,true,{radius:21*span,dx,dz:320,aimY,remote:true})
 }
 if(i===191||i===192){
 p.z=13880
 const x=p.x,z=p.z+320,oil=i===192
 const lost={...s,x,z,course:86,sunk:254,hp:0,people:0,duration:90,seed:8}
 p.slicks=oil?[{x:x-26,z,time:345,limit:48,lit:u>=12?362:undefined},{x:x+23,z:z+5,time:349,limit:43}]:[]
 if(oil){
 for(let j=350;j<p.time;j+=.5)advanceOil({...p,time:j})
 advanceOil(p)
 }
 return render(w,h,p,oil?[]:[lost],(oil?1.32:1.04)/zoom,t,{...conditions(p),storm:.07,flash:0},'view',oil?.25:.12,oil?.44:.55,false,1,true,true,{radius:oil?133:18,dx:oil?0:30+.23*(u-21),dz:oil?320:326-.125*(u-21),remote:true})
 }
 if(i===185||i===186){
 if(!runLanes||u<previous)runLanes=passage(p.x,p.z+400,i===186)
 runLanes.advance(u);previous=u
 const [a,b]=runLanes.ships
 const range=Math.max(315,Math.hypot(a.x-b.x,a.z-b.z)*1.12+125)
 return render(w,h,p,[a,b],1.38/zoom,t,{...conditions(p),flash:0,storm:.08},'view',i===186?-1.03:.12,.53,false,1,true,true,{radius:range,dx:(a.x+b.x)/2-p.x,dz:(a.z+b.z)/2-p.z,remote:true})
 }
 if(i===187){
 const k=Math.sin(Math.PI*u/32)**2
 const ships=[{...s,x:p.x-100,z:p.z+700,pace:0},{...s,i:1,type:2,x:p.x+460,z:p.z+2920,pace:0}]
 return render(w,h,p,ships,.57/zoom,t,{...conditions(p),flash:0,storm:.1+k*.89,fog:.84*k},'scope',0,0,false,1,true,true)
 }
 if(i>=179&&i<=182){
 const aft=i===180,small=i===181,run=i===182
 const hull={...s,type:0,course:90,seed:1,x:p.x,z:p.z+225,hp:small?8:run?11:3,maxHp:11,lastDrive:0,duration:94}
 const speed=run?8*Math.sin(Math.PI*u/28)**2:0
 hull.lastDrive=speed
 p.follow=null
 if(run){
 hull.x+=4*(u-14)-56/Math.PI*Math.sin(Math.PI*u/14)
 }else if(u>=2){
 const m={x:aft?41:-41,y:small?.25:-1.6,z:-7,side:-1,time:352,r:small?3.2:6.4}
 hull.scars=[m];hull.flash=m.time;hull.disabled=aft
 fracture(hull,m);breachShip(hull,m)
 if(!small)p.splash={x:hull.x-m.x*classes[0].span,z:hull.z-7,time:m.time,gun:false,miss:false}
 for(let at=352;at<p.time;){
 const dt=Math.min(.25,p.time-at);at+=dt
 controlDamage(hull,at,dt)
 if(hull.hp<=0){hull.sunk=at;hull.lossMark=m;break}
 }
 }else delete p.splash
 return render(w,h,p,[hull],(run?.89:.81)/zoom,t,{...conditions(p),flash:0,storm:run?.52:.16},'view',run?-.86:.06,.095,false,1,true,true,{radius:220,dx:hull.x-p.x,dz:hull.z-p.z,remote:true})
 }
 if(i===175){
 const turn=u*.079
 p.x=-83130+116*Math.sin(turn);p.z=11970+116*Math.cos(turn)
 p.heading=turn*180/Math.PI+90;p.speed=18;p.foamTravel=8.55*u;p.propPhase=u*13
 p.washTrack=[]
 for(let j=35;j>=0;j--){
 const a=turn-j*.75*.079
 const q={x:-83130+116*Math.sin(a),z:11970+116*Math.cos(a),heading:a*180/Math.PI+90}
 trail(q,p.time-j*.75,9,35);p.washTrack.push(q.washTrack[0])
 }
 return render(w,h,p,[],1.75/zoom,t,{...conditions(p),flash:0,storm:.12},'view',1.04,.63,false,1,true,true,{radius:157,dx:-27*Math.sin(turn),dz:-27*Math.cos(turn)})
 }
 if(i===176||i===177){
 const deep=i===177,age=deep?u+49:Math.max(0,u-8)
 p.start=deep?43200:79800;p.follow=0;p.deepWatch=deep
 Object.assign(s,{x:p.x,z:p.z+220,course:90,sunk:p.time-age,hp:deep||age>0?0:11,duration:100,
 control:{water:deep?0:Math.min(.94,u*.098),side:1},lossMark:{x:-40,y:1,side:1,time:350},lastDrive:3})
 if(deep)p.wrecks=[{...s,time:s.sunk,span:classes[s.type].span}]
 return render(w,h,p,[s],(deep?1.95:.86)/zoom,t,{...conditions(p),flash:0,storm:.18},'view',.17,.11,false,1,true,true)
 }
 if(i===173){
 const a=.52*Math.sin(u*Math.PI/10)
 p.heading=p.bearing=(360+a*180/Math.PI)%360
 p.speed=14;p.tilt=-.21;p.foamTravel=8.55*u
 p.x=-83130+11.5*(1-Math.cos(u*Math.PI/10));p.z=11970+6.6*u
 return render(w,h,p,[],1.32/zoom,t+900,{...conditions(p),flash:0,storm:.12},'bridge',0,0,false,1,true,true)
 }
 if(i>=170){
 const type=i===170?0:2,span=classes[type].span
 const sinking=i===172,speed=type===0?3.5:7
 const a=.62*Math.cos(u*.28)
 const age=Math.max(0,u-4),run=u-age
 p.depth=5
 p.z=11970+(sinking?run:u)*speed
 Object.assign(s,{type,course:0,x:p.x,z:p.z+(type===0?71:69)*span,pace:speed,
 lastDrive:speed,shaftPhase:(sinking?run:u)*speed*1.04,sunk:sinking&&u>=4?354:null,duration:140,
 lossMark:{x:-35,y:1,side:1,time:354},d:80})
 if(i===174)Object.assign(s,{rudder:.49*Math.sin(u*.87),failedSide:u>4?1:0,lockAngle:4*speed*1.04})
 return render(w,h,p,[s],1.22/zoom,t,{...conditions(p),flash:0,storm:.09},'view',a,-.06,false,1,true,true,{radius:(type===0?12:19)+age*.83,remote:true,keel:true})
 }
 if(pen){
 const q=pen(u,w/h)
 return render(w,h,q.boat,[],q.spread/zoom,u,{...conditions(q.boat),flash:0,storm:.1},'view',q.orbit,q.rise,false,1,true,true,q)
 }
 const storm=i===32?.97:.12
 if(i===30)p.start=20400
 if(i===31)p.start=82800
 if(i<4||i===24||i>=26&&i<=29){
 station='view';spread=1.48;angle=-1.24
 p.depth=i===26?0:i===28?8:16
 p.speed=i===27?-4:i===26?14:6
 p.propPhase=u*p.speed*.78
 if(i!==0&&i!==3&&i!==24)p.z=11970+u*p.speed*knot
 else if(i!==0)p.speed=p.propPhase=0
 if(i===0){angle=0;rise=.02;p.inspectFish=true;spread=.86;p.speed=p.propPhase=0}
 if(i===2||i===27){rear=true;angle=0;rise=.02;spread=.92}
 if(i===3){p.depth=Math.max(14,bottom(p.x,p.z)-10);p.wrecks=[{type:0,x:p.x+9,z:p.z+32,time:0,course:75,span:.92}];angle=0;rise=.43}
 if(i===24){angle=0;rise=.05;p.incoming={kind:'Depth charge',start:350,end:359,level:24,to:move(p,180,51)}}
 if(i===29){p.hull=28;angle=-1.52;rise=.05}
 }else if(i===34)spread=.69
 else if(i===25){station='deck';spread=1.15;p.arc=100*Math.max(0,Math.min(1,(u-1)/2,(9-u)/2));p.gunReady=u<4?0:357.6}
 else if(i===20||i===21){p.splash={...move(p,0,180),time:350,gun:i===20};spread=.49}
 else if(i===22){p.runs=[play({...p,time:350,foam:true},false,1)];station='bridge';spread=.83}
 else{
 const span=classes[s.type].span
 s.z=p.z+(i===10?95:i===11?108:i===33?880:240)
 s.x=p.x+(i<10||i>=30?(u-9)*s.pace:i===10?9*span:0)
 if(i===18||i===19)s.x+=u*.28
 if(i===23)s.docked=true
 targets=[s];spread=i===10?.335:i===11?.82:i===33?.28:.89*span
 if(i===10)p.tilt=.54
 if(i===11)p.tilt=.036
 if(i>=10&&i<=19){
 const age=u+(i===16?43:i===17?110:0)
 const hit=i===13?39:i===14?0:-27
 Object.assign(s,{burning:true,hp:i>=18?4:0,ignition:344,scars:[{x:hit,y:4,side:i===19?-1:1,r:5,time:344}]})
 if(i<18)Object.assign(s,{sunk:p.time-age,duration:105,people:8,oil:i===15,split:i===15,blast:i===15&&age>=5,blastAt:5,flash:i===15&&age>=5?355:-20})
 if(i===18){
 s.scars=[]
 if(u>=1)s.scars.push({x:-39,y:6,z:-8,side:-1,r:3,time:351})
 if(u>=6)s.scars.push({x:36,y:6,z:-9,side:-1,r:3,time:356})
 s.fires=s.scars.slice()
 s.burning=!!s.fires.length
 if(u>=11)s.scars.push({x:10,y:12,z:-7,side:-1,r:3.2,time:361})
 if(u>=15)s.scars.push({x:-5,y:10,z:-7.5,side:-1,r:3,time:365})
 s.flash=s.scars.at(-1)?.time??-20
 spread=.64
 }
 if(i===19){
 s.burning=false;s.scars=u<1?[]:[{time:351,x:-27,y:5,z:-8.9,side:-1,r:2.65}]
 s.flash=u<1?-20:351;spread=.18;s.x=p.x-27*span+u*.28
 }
 if(i===18||i===19){
 s.breakage=[]
 for(const m of s.scars)fracture(s,m)
 }
 if(i>=12&&i<=17){station='view';p.follow=0;p.deepWatch=i===16;if(i===16)p.wrecks=[{...s,time:s.sunk,span}];spread=i===16?1.64:i===17?.67:1.06;rise=i===17?.075:.23}
 }
 if(i===23)p.incoming={...s,kind:'Torpedo',start:350,end:358,to:{x:p.x,z:p.z}}
 }
 render(w,h,p,targets,spread/zoom,t,{...conditions(p),flash:0,storm,fog:i===33?.95:0},station,angle,rise,rear,1,true,true)
 }
}
