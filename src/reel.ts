import {clamp,delta} from './world'

// Time-limited snapshots, deliberately separate from patrol saves and simulation.
export function recorder(){
 const frames=[]
 function sample(p,targets,t,weather){
 const last=frames.at(-1)
 if(last&&p.time-last.body.time<.25)return
 const {x,z,time,heading,bearing,hull,vertical,yaw,pitch,depth,propPhase,foamTravel,washTrack,launches,slicks,paint,speed,mode,start,front,splash}=p
 const body={x,z,time,heading,bearing,hull,vertical,yaw,pitch,depth,propPhase,foamTravel,washTrack,launches,slicks,paint,speed,mode,start,front,splash,gunReady:0,runs:p.runs.map(q=>({...q})),wrecks:p.wrecks.slice(-6)}
 body.slicks=slicks?.map(q=>({...q}));body.launches=launches?.slice()
 const ships=targets.filter(s=>s.visible&&s.d<3600).sort((a,b)=>a.d-b.d).slice(0,10).map(s=>s.control?{...s,control:{...s.control}}:s)
 frames.push({body,ships,t,weather})
 while(frames.length>600||time-frames[0].body.time>150)frames.shift()
 }
 function read(sec){
 let i=frames.findIndex(f=>f.body.time>=sec)
 if(i<=0)return frames[i===0?0:frames.length-1]
 const a=frames[i-1],b=frames[i],u=clamp((sec-a.body.time)/(b.body.time-a.body.time),0,1)
 function tween(p,q){
 if(!q)return p
 const r={...p}
 for(const k of ['x','z','depth','speed','foamTravel','time','propPhase'])if(Number.isFinite(q[k]))r[k]+=u*(q[k]-p[k])
 for(const k of ['heading','course','bearing'])if(Number.isFinite(q[k]))r[k]+=u*delta(q[k]-p[k])
 return r
 }
 return {body:tween(a.body,b.body),t:a.t+(b.t-a.t)*u,weather:a.weather,ships:a.ships.map(s=>tween(s,b.ships.find(q=>q.i===s.i)))}
 }
 return {sample,read,frames,clear:()=>frames.length=0}
}
