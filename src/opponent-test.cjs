const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
function current(){
 const mod={}
 const src=require('esbuild').buildSync({stdin:{contents:"export * from './traffic';export * from './encounter';export {loadWorld,dist,land,move,az,delta} from './world'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false})
 new Function('module',src.outputFiles[0].text)(mod)
 return mod.exports
}
const base=process.argv[2]
const {advanceTraffic,stepGuard,alarm,play,sweep,dist,move,land,az,delta,lineAt,loadWorld,pressure}=base?require(base):current()
const noop=()=>{}
function boat(difficulty){
 return {x:0,z:-50000,mode:'battle',difficulty,depth:0,start:43200,time:30,heading:0,front:0,fire:-1,speed:0,runs:[],ships:[],foam:true}
}
function escort(p,range,angle,i){
 const g={...move(p,angle,range),type:3,course:(angle+180)%360,sunk:null,i,hp:9,maxHp:9,pace:5,independent:17,convoy:0,name:'Guard',line:i,progress:3000}
 p.ships[i]=g
 for(let k=0;k<i;k++)p.ships[k]={type:0,sunk:0}
 alarm(p,g,noop)
 return g
}
async function run(){
 await loadWorld()
 for(const level of [0,1,2,3]){
 let hits=0,attack=0,offset=0,close=0,led=0
 for(let i=0;i<24;i++){
 for(const lead of [false,true]){
 const p=boat(level),g=escort(p,850+(i%6)*110,i*15,i%4)
 p.ships=[g];p.guard=g.i=0
 for(let t=0;t<40;t++){p.time+=.25;stepGuard(g,p,.25)}
 if(!lead)offset+=Math.abs(delta(g.course-az(g,p)))
 p.heading=az(p,g)
 if(lead)p.heading+=Math.asin((g.motionSpeed??g.pace)*Math.sin(delta(g.course-p.heading)*Math.PI/180)/(70*.51444))*180/Math.PI
 const q=play(p,false,1);p.runs.push(q)
 for(let t=0;t<480;t++){
 const prev=new Map([[g,{...g}]])
 p.time+=.25;stepGuard(g,p,.25)
 if(p.runs.length){
 const hit=sweep(q,p,.25,prev)
 if(hit||p.time>=q.when){if(hit?.ship){if(lead)led++;else hits++};p.runs=[]}
 }
 pressure(p,.25)
 if(p.incoming&&!p.runs.length){if(!lead)attack++;break}
 }
 }
 const b=boat(level),s=escort(b,125,i*15,0)
 b.heading=az(b,s)
 const r=play(b,false,1);b.runs.push(r)
 for(let n=0;n<20;n++){b.time+=.25;stepGuard(s,b,.25);if(sweep(r,b,.25)?.ship){close++;break}}
 }
 let returns=0,maxTurn=0
 for(let j=0;j<12;j++){
 const p=boat(level)
 const a=lineAt(9,9000+j*300),s={...a,type:0,i:j%3,sunk:null,hp:11,maxHp:11,pace:4,independent:5,line:9,progress:9000+j*300,convoy:0}
 Object.assign(p,move(s,a.course+90,480))
 p.ships=[s];alarm(p,s,noop)
 let worst=Infinity
 for(let n=1;n<=1200;n++){
 const old=s.course;p.time+=.25;advanceTraffic(p,.25,noop)
 if(n>440)worst=Math.min(worst,dist(s,p))
 maxTurn=Math.max(maxTurn,Math.abs(delta(s.course-old)))
 assert(!land(s.x,s.z))
 }
 if(worst<670)returns++
 }
 console.log({level,hits,led,close,attack,meanAngle:Math.round(offset/24),returns,maxTurn})
 if(!base){assert(close===24);if(level){assert(hits<20);assert(led>hits);assert(attack>=20);assert(returns===0)}}
 }
}
run()
