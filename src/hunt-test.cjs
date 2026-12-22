const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
function current(){
 const mod={}
 const src=require('esbuild').buildSync({stdin:{contents:"export * from './lookout';export * from './traffic';export * from './encounter';export {loadWorld,dist,land,move,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
 new Function('module',src.outputFiles[0].text)(mod)
 return mod.exports
}
const {runningQuiet,machinery,contactSense,loadWorld,move,updateWatch,pressure,stepGuard,alertGroup,decoy}=current()
const noop=()=>{}
function approach(range,depth,speed=0){
 const p={mode:'battle',difficulty:1,depth,start:0,time:30,heading:0,front:0,fire:-1,speed,decoys:1,x:0,z:-50000,runs:[]}
 p.ships=[{...move(p,0,range),type:3,i:0,sunk:null,convoy:0,course:180,hp:9,maxHp:9,line:0,independent:17}]
 return p
}
function watch(p,seconds){
 for(let j=0;j<seconds*4;j++){
 p.time+=.25
 updateWatch(p,.25,noop,noop)
 if(p.escort)stepGuard(p.ships[0],p,.25)
 }
}
loadWorld().then(()=>{
 const fast=approach(850,24,10),quiet=approach(850,24,2)
 for(const speed of [-4,-3,0,2,3,3.1,5,10]){
 assert.equal(runningQuiet({speed}),Math.abs(speed)<=3)
 assert.equal(machinery({speed,quiet:true}),machinery({speed,quiet:false}))
 assert.equal(machinery({speed}),machinery({speed:-speed}))
 }
 for(let i=1;i<=100;i++)assert(machinery({speed:i/10})>machinery({speed:(i-1)/10}))
 watch(fast,4);assert(fast.suspicion>.25&&!fast.escort)
 watch(fast,9);watch(quiet,60)
 assert(fast.escort&&fast.sensor==='Engines');assert(!quiet.escort&&!quiet.suspicion)
 fast.speed=1;watch(fast,6);assert(fast.searching)
 // Keep running after detection. Check the guard can close on a moving
 // submarine and reach an attack position under its own steering.
 const launcher=approach(2000,8)
 const listener=launcher.ships[0]
 assert(!contactSense(launcher,listener))
 launcher.launchUntil=launcher.time+4
 assert.equal(contactSense(launcher,listener).kind,'Launch noise')
 assert(alertGroup(launcher,listener))
 assert.equal(launcher.lock,1)
 watch(launcher,11)
 assert(launcher.searching)
 // Allow three minutes for a guard accelerating into a stern chase.
 const fleeing=approach(850,24,10)
 fleeing.heading=180
 for(let j=0;j<720&&!fleeing.incoming;j++){
 Object.assign(fleeing,move(fleeing,fleeing.heading,.25*10*.51444))
 watch(fleeing,.25);pressure(fleeing,.25)
 }
 assert.equal(fleeing.incoming?.kind,'Depth charge')
 const night=approach(2400,0)
 assert.equal(contactSense(night,night.ships[0]).kind,'Radar')
 night.depth=10;assert(!contactSense(night,night.ships[0]))
 night.depth=0;night.mode='career';night.dayOffset=-1400
 assert(!contactSense(night,night.ships[0]))
 const sonar=approach(310,32,1)
 sonar.difficulty=2;watch(sonar,7)
 assert(sonar.ping&&sonar.sensor==='Sonar')
 for(const [range,depth,kind] of [[1200,0,'Gun salvo'],[450,0,'Torpedo'],[125,0,'Ram'],[170,25,'Depth charge']]){
 const p=approach(range,depth)
 if(kind==='Depth charge'){
 // A warning alone must not grant targeting data. A local echo can.
 const hidden=structuredClone(p)
 alertGroup(hidden,hidden.ships[0],{x:hidden.x,z:hidden.z})
 pressure(hidden,.25)
 assert(hidden.searching&&!hidden.incoming)
 p.ships[0].echoUntil=p.time+2
 assert.equal(contactSense(p,p.ships[0]).kind,'Sonar')
 }
 alertGroup(p,p.ships[0]);pressure(p,.25)
 assert.equal(p.incoming.kind,kind)
 if(kind==='Ram')continue
 if(kind==='Depth charge')assert.equal(p.incoming.pattern.length,3)
 if(kind!=='Torpedo')assert(!decoy(p))
 p.time=p.incoming.end
 p.ships[0].sunk=p.time
 const dodged=structuredClone(p);dodged.depth+=15
 assert.equal(pressure(dodged,.25),0)
 assert(pressure(p,.25)>0,kind)
 }
 console.log('PASS noise, silent evasion, night radar, active sonar, ramming, gunfire, torpedoes and three-charge spreads')
})
