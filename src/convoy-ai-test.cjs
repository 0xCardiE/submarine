const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './world';export * from './traffic';export * from './encounter';export * from './decisions';export * from './ships'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {loadWorld,advanceTraffic,openCrossing,alarm,land,dist,move,classes,delta,pressure,updateWatch}=api.exports
const noop=()=>{}
function scenario(episode,difficulty){
 const types=[[0],[0,0],[0,0,0],[0,0],[0],[0,0],[0,0,0],[0,0,0],[0,0],[0],[0,0]][episode]
 const p={mode:'battle',difficulty,episode,depth:8,start:43200,time:30,front:0,fire:-1,speed:0,runs:[],escort:0,guard:-1,
 ships:[...types,3].map((type,i)=>({i,type,sunk:null,convoy:0,hp:2}))}
 openCrossing(p)
 p.ships.forEach(api.exports.outfit)
 return p
}
async function run(){
 await loadWorld()
 // A delayed warning survives a save. It must not move to the hidden player's new position.
 {
 const p=scenario(2,2),fix={x:p.x,z:p.z,error:175}
 alarm(p,p.ships[0],noop,fix)
 assert(p.ships[2].radioOrder&&!p.ships[2].danger)
 const other=JSON.parse(JSON.stringify(p))
 Object.assign(other,move(p,90,900));other.depth=35
 for(const state of [p,other])for(let n=0;n<40;n++){state.time+=.25;advanceTraffic(state,.25,noop)}
 assert.equal(other.ships[2].danger.x,fix.x)
 assert.equal(other.ships[2].danger.z,fix.z)
 assert(dist(p.ships[2],other.ships[2])<.001)
 const s=other.ships[2]
 const radius=api.exports.risks(s,other)[0].radius
 api.exports.remember(s,other,fix,true)
 assert(api.exports.risks(s,other)[0].radius>radius)
 other.time+=3600
 assert.equal(api.exports.risks(s,other).length,0)
 }
 {
 const p=scenario(2,2)
 const s=p.ships[0]
 s.hp=s.maxHp*.45
 alarm(p,s,noop)
 for(let n=0;n<50;n++){p.time+=.25;advanceTraffic(p,.25,noop)}
 assert.equal(s.decision.order,'Seek shelter')
 const extra={...p.ships[3],convoy:4,i:p.ships.length,excursion:null}
 p.ships.push(extra)
 p.ships.push({...p.ships[1],convoy:4,i:p.ships.length})
 alarm(p,extra,noop,{x:p.x,z:p.z})
 advanceTraffic(p,.25,noop)
 assert.equal(extra.decision.order,'Cover')
 }
 let totals={runs:0,merchants:0,guards:0,closeReturns:0,ground:0,stop:0,jump:0,overlap:0,spins:0}
 for(let episode=0;episode<11;episode++)for(const difficulty of [1,2,3]){
 let p=scenario(episode,difficulty)
 const sub={x:p.x,z:p.z}
 const log=p.ships.map(()=>({far:0,close:false,land:false,stop:0,max:0,jump:0,overlap:0,turn:0,spin:false}))
 alarm(p,p.ships[0],noop,{...sub,error:75})
 totals.runs++
 for(let j=1;j<=3600;j++){
 if(j===400)p=JSON.parse(JSON.stringify(p))
 const old=p.ships.map(s=>({x:s.x,z:s.z,course:s.course}))
 if(j===80)p.depth=25
 if(j<640)Object.assign(p,move(p,p.heading+90,.2))
 p.time+=.25
 advanceTraffic(p,.25,noop);pressure(p,.25);updateWatch(p,.25,noop,noop)
 for(const s of p.ships){
 const a=log[s.i],d=dist(sub,s)
 if(a.far>1250&&d<700)a.close=true
 a.far=Math.max(a.far,d)
 if(land(s.x,s.z))a.land=true
 const step=dist(old[s.i],s)
 if(step<.01&&!s.docked)a.stop+=.25;else a.stop=0
 a.max=Math.max(a.max,a.stop)
 a.turn+=delta(s.course-old[s.i].course)
 if(Math.abs(a.turn)>500)a.spin=true
 a.jump=Math.max(a.jump,step)
 for(const b of p.ships)if(b.i>s.i&&dist(s,b)<28)a.overlap++
 assert(Number.isFinite(s.course+step))
 }
 }
 for(const s of p.ships){
 const a=log[s.i],merchant=s.type!==3
 if(merchant)totals.merchants++;else totals.guards++
 totals.closeReturns+=merchant&&a.close;totals.ground+=a.land;totals.stop+=a.max>40;totals.jump+=a.jump>6.5;totals.overlap+=a.overlap>0;totals.spins+=merchant&&a.spin
 if(a.close&&merchant||a.land||a.max>40||a.jump>6.5||a.overlap||merchant&&a.spin)console.log(episode,difficulty,s.i,s.type,'close',a.close,'land',a.land,'stop',a.max,'jump',a.jump.toFixed(1),'overlap',a.overlap,'turn',a.turn.toFixed(),s.decision?.order)
 }
 }
 console.log(totals)
 assert.equal(totals.jump+totals.ground+totals.stop+totals.closeReturns+totals.overlap+totals.spins,0)
}
run()
