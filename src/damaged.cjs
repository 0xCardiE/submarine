const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export {shipSpeed} from './encounter';export {dist,move} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
new Function('module',src.outputFiles[0].text)(api)
const {advanceTraffic,shipSpeed,sector,lineAt,move,dist}=api.exports
const line=sector(0).index
for(const type of [0,3])for(const hp of [11,6,2]){
 const s={...lineAt(line,4500),progress:4500,i:0,hp,maxHp:12,type,pace:5,sunk:null,line}
 const p={...move(s,34,400),mode:'career',time:1,ships:[s],guard:0,escort:60}
 const limit=shipSpeed(s,23)
 assert(limit<2.1)
 let travel=0
 for(let j=0;j<3200;j++){
 if(j===80){
 if(type===3)s.excursion={x:s.x,z:s.z}
 else Object.assign(s,{breakAt:p.time,breakOrigin:s.course,flee:p.time+60})
 }
 if(j===320)p.escort=0
 const prev={...s}
 p.time+=.25;advanceTraffic(p,.25,()=>{})
 const d=dist(s,prev);travel+=d
 assert(d<=limit*.25+.00001,JSON.stringify({j,type,hp,d,limit}))
 }
 assert(travel>1)
 assert(!s.excursion&&!s.returning)
 console.log('PASS',type,hp,'maximum kt', (limit/.51444).toFixed(2))
}
