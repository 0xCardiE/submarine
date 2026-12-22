const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
function current(){
 const mod={}
 const src=require('esbuild').buildSync({stdin:{contents:"export * from './damage';export * from './traffic';export * from './encounter';export {loadWorld,dist,land,move,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
 new Function('module',src.outputFiles[0].text)(mod)
 return mod.exports
}
const {alarm,advanceTraffic,openCrossing,loadWorld,pressure,decoy,controlDamage,breachShip,land}=current()
loadWorld().then(()=>{
 for(const difficulty of [1,2,3])for(const episode of [2,6,7]){
 const p={mode:'battle',difficulty,episode,depth:0,start:43200,time:30,front:0,fire:-1,speed:0,decoys:1,
 ships:[0,0,0,3].map((type,i)=>({i,type,sunk:null,convoy:0,hp:i===1?6:9,maxHp:9}))}
 openCrossing(p)
 assert.equal(p.ships.length,5)
 alarm(p,p.ships[0],()=>{})
 for(let n=0;n<80;n++){
 p.time+=.25;advanceTraffic(p,.25,()=>{});pressure(p,.25)
 for(const s of p.ships)assert(Number.isFinite(s.x+s.z)&&!land(s.x,s.z))
 }

 assert.equal(p.screen.protect,1)
 const backup=p.screen.i
 if(p.incoming){
 if(p.incoming.kind==='Gun salvo'){assert(!decoy(p));assert.equal(p.decoys,1)}
 p.time=p.incoming.end;pressure(p,.25)
 }
 if(episode===2){assert(decoy(p));assert(!p.screen&&!p.escort);continue}
 if(episode===6)p.ships[p.guard].disabled=true
 else p.ships[p.guard].sunk=p.time
 pressure(p,.25)
 assert.equal(p.guard,backup);assert.equal(p.lock,0);assert(!p.incoming&&p.searching)
 }
 for(const type of [0,1]){
 const m={x:type?0:-23,y:9,z:-5,r:3,time:350,side:-1}
 let s={type,hp:type?6:10,maxHp:type?12:11,sunk:null,fires:[m],scars:[m],burning:true}
 breachShip(s,m)
 for(let i=1;i<=128;i++){
 controlDamage(s,350+i/4,.25)
 if(i===60)s=JSON.parse(JSON.stringify(s))
 }
 if(type){assert.equal(s.secondary.time,367);assert.equal(s.fires.length,2)}
 else assert(!s.burning&&!s.secondary)
 }
 console.log('PASS 9 crossings, cover, handover, decoy, containment and flashover after restore')
})
