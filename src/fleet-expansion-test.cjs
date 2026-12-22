const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
function current(){
 const mod={}
 const src=require('esbuild').buildSync({stdin:{contents:"export * from './fleet';export * from './ships';export * from './traffic';export * from './encounter';export {loadWorld,dist,land,move,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
 new Function('module',src.outputFiles[0].text)(mod)
 return mod.exports
}
const {classes,shipModel,openCrossing,loadWorld,land,outfit,alarm,advanceTraffic,pressure}=current()
loadWorld().then(()=>{
 for(let i=6;i<classes.length;i++){
 const geo=shipModel(i).geometry
 assert(geo.attributes.position.array.every(Number.isFinite))
 assert(geo.attributes.color.array.every(Number.isFinite))
 }
 for(const [episode,expected] of [[11,[6,1,9,3]],[12,[7,8,9,3]],[13,[8,9]]]){
 const p={mode:'battle',difficulty:1,episode,depth:8,start:43200,time:30,front:0,fire:-1,speed:0,ships:(episode===13?[0,3]:[0,1,3]).map((type,i)=>({i,type,sunk:null,convoy:0,hp:2}))}
 openCrossing(p)
 assert.deepEqual(p.ships.map(s=>s.type),expected)
 p.ships.forEach(outfit)
 alarm(p,p.ships.find(s=>s.type===9),()=>{})
 assert.equal(p.ships[p.guard].type,9)
 for(let n=0;n<200;n++){
 p.time+=.25;advanceTraffic(p,.25,()=>{});pressure(p,.25)
 for(const s of p.ships)assert(Number.isFinite(s.hp+s.x+s.z+s.course)&&!land(s.x,s.z))
 }
 }
 console.log('PASS four ship models and three naval crossings')
})
