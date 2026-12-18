const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const src=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
export {scar,flooding} from './damage'
export {hydro,airWatch,regional,disruption} from './patrol'
export {recorder} from './reel'
export {commission,skill} from './crew'
export {classes} from './ships'
export {move} from './world'`},platform:'node',bundle:true,write:false}).outputFiles[0].text
const lib={}
new Function('module','exports',src)(lib,lib)
const {scar,flooding,hydro,airWatch,regional,disruption,recorder,commission,skill,classes,move}=lib.exports
let maxDrop=0,maxRoll=0,maxPitch=0,n=0
for(let type=0;type<6;type++)for(const course of [0,90,177,308])for(const x of [-45,0,45]){
 const s={x:-83130,z:11970,type,course,seed:8,i:3}
 const at=move(move(s,course,-x*classes[type].span),course+90,5)
 scar(s,at.x,at.z,false,11)
 assert(Math.abs(s.scars[0].x-x)<.00001)
 assert.equal(s.scars[0].side,-1)
 const pose=flooding(s,.55)
 if(x)assert(Math.sign(pose.pitch)===-Math.sign(x))
 let last=flooding(s,0)
 const steps=88*60
 for(let k=1;k<=steps;k++){
 const next=flooding(s,k/steps)
 assert(next.drop>=last.drop)
 maxDrop=Math.max(maxDrop,next.drop-last.drop)
 maxPitch=Math.max(maxPitch,Math.abs(next.pitch-last.pitch)*180/Math.PI)
 maxRoll=Math.max(maxRoll,Math.abs(next.roll-last.roll)*180/Math.PI)
 last=next
 }
 assert(last.drop>90);n++
}
assert(maxDrop<.08&&maxPitch<.1&&maxRoll<.1)
console.log({n,maxDrop,maxPitch,maxRoll})
const p={...commission(),x:-83130,z:11970,time:0,depth:0,start:43200,heading:359,front:0,mode:'career',patrol:3,difficulty:1,hull:100,speed:0,flood:[0,0,0,0,0],ships:[]}
assert(!p.crew&&skill(p,0)===1)
p.flood[2]=30;assert(skill(p,0)<1)
const noop=()=>{}
for(const dive of [true,false]){
 const b={...p,flight:{...move(p,180,2900),start:0,heading:0}}
 for(let t=0;t<=100;t++){
 b.time=t
 if(dive&&t>25)b.depth=20
 airWatch(b,noop,noop,noop)
 }
 assert.equal(b.hull,dive?100:92);assert(!b.flight)
}
const s={...move(p,359,1234),sunk:null,type:0,convoy:2,destination:'Split'}
p.ships=[s];p.listenAt=1
assert(hydro(p)[0].signal>.5);p.listenAt=180;assert(hydro(p)[0].signal<.01)
disruption(p,s)
const next={ships:[s]};regional(next,{...p,leave:14,end:'Patrol complete'})
assert.equal(s.layover,2400)
regional(next,{...next,leave:60,end:'Patrol complete'});assert.equal(s.layover,1500)
const reel=recorder()
p.runs=[];p.wrecks=[]
for(let k=0;k<700;k++){p.time=k*.25;p.heading=k%2?1:359;reel.sample(p,[],k,{})}
assert.equal(reel.frames.length,600);assert.equal(reel.read(25.125).body.heading,360)
console.log('PASS command, damage, aircraft, listening, trade recovery and replay')
