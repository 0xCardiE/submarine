const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './encounter';export {dist,zones,az,land,move} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
const api={};new Function('module',src.outputFiles[0].text)(api)
const {advanceTraffic,populate,outfit,play,sweep,alarm,pressure,dist,hearts,lineAt,zones,land,move,sinkTime,at,az}=api.exports
assert.equal(new Set(hearts).size,6);assert(hearts.every(v=>v>4));assert(sinkTime>=60)
const blank=()=>({...zones[0],time:0,heading:90,bearing:90,tilt:0,depth:8,mode:'patrol',difficulty:2,zone:0,ships:[]})
for(let gun of [false,true]){
 let p={...blank(),bearing:gun?270:45,heading:270},q=play(p,gun,1);p.bearing=0
 assert.equal(q.to.z,q.from.z);assert(!('i' in q))
 p.time=q.when;assert.equal(sweep(q,p,q.when).reason,'Open water')
}
let p=blank()
const random=Math.random;Math.random=()=>.01
const q=play({...p,unreliable:true},false,1)
Math.random=random
p.time=6
const ship={...at(q,6),type:0,course:0,sunk:null}
p.ships=[ship];// The step must start outside the hull, so that the torpedo crosses its side.
assert.equal(sweep(q,p,.6).reason,'Dud')
ship.z+=300;assert(!sweep(q,p,.6))
const other={...at(q,6),type:3,course:0,sunk:null}
p.ships.push(other);assert.equal(sweep({...q,dud:false},p,.2).ship,other)
console.log('PASS · fixed courses, empty water, moving pieces, dud, crossing, durability, sinking time')
for(let area=0;area<6;area++){
 const p={...blank(),...zones[area],zone:area,ships:Array.from({length:3},(_,i)=>({i,hp:2,course:0,flee:0,pace:4.4,sunk:null,flash:-20}))}
 populate(p)
 for(let s of p.ships.slice(0,3))Object.assign(s,lineAt(s.line,0))
 const a=p.ships[2],g={...a,...lineAt(a.line,805),type:3,i:p.ships.length,progress:805,pace:3.3,name:'Vento'}
 p.ships.push(g);p.ships.forEach(outfit)
 p.time=.1;alarm(p,p.ships[0],()=>{})
 let loss=0,mind=dist(g,p),start=mind,distance=p.ships.slice(0,3).map(s=>dist(s,p))
 for(let i=0;i<2400;i++){
 p.time+=.25;advanceTraffic(p,.25,()=>{});loss+=pressure(p,.25)
 mind=Math.min(mind,dist(p,g))
 if(i===240){
 const gains=p.ships.slice(0,3).map((s,k)=>Math.round(dist(s,p)-distance[k]))
 console.log('Area',area,'ship separation change',gains)
 assert(gains.every(d=>d>0))
 }
 for(const s of [...p.ships.slice(0,3),g])assert(!land(s.x,s.z))
 }
 console.log('Escort closest',Math.round(mind),'loss',loss,'rejoined',!g.excursion)
 assert(mind<start&&loss>0&&!p.escort&&!g.excursion)
}
