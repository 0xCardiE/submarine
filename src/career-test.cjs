// Career rules, and the escape watch played through in every starting area.
const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './career';export * as escape from './lesson';export * from './world';export * from './traffic';export {alarm,pressure,outfit,decoy,recall} from './encounter';export {maneuver,commission} from './crew';export {fleet} from './endurance';export {machinery} from './lookout'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {settle,buy,has,carry,command,movesOn,relieved,prize,nextReview,target,validCommand,machinery,escape,loadWorld,firstWatch,populate,outfit,alarm,pressure,advanceTraffic,decoy,recall,maneuver,commission,fleet,wrap,delta,move,dist,underHull,draft}=api.exports
const boat=(patrol,tonnage=0,extra={})=>({mode:'career',patrol,tonnage,model:1,difficulty:1,score:700,...extra})
// Tonnage reviews, rewards and dismissal.
assert.deepEqual([1,5,6,8,9,11].map(nextReview),[5,5,8,8,11,11])
assert(prize(5,10800)>prize(4,1250)*5&&prize(3,1400)===120)
assert(target(1944)>target(1940)&&target(1940,3)>target(1940,1))
{
 let p=boat(3,6200);const c=command(p,1940)
 settle(p,'Patrol complete',1940);assert.equal(c.credits,8);assert.equal(c.tons,6200)
 p.patrol=5;p.tonnage=3800;settle(p,'Patrol complete',1940)
 assert.equal(c.standing,4);assert.equal(c.tons,0);assert.equal(c.review,8);assert.equal(c.credits,17)
 assert(buy(p,'mounts')&&!buy(p,'mounts')&&!buy(p,'plates'))
 assert(has(p,'mounts')&&!has({...p,model:0},'mounts'))
 assert(machinery({...p,speed:8})<machinery({...boat(5),speed:8}))
 const next=boat(6);carry(next,p,1940);assert(has(next,'mounts')&&next.cmd!==p.cmd&&validCommand(next.cmd))
 next.tonnage=9000;const notes=settle(next,'Hull breached',1940)
 assert(!has(next,'mounts')&&next.cmd.standing===3&&next.cmd.tons===0&&/cannot be confirmed/.test(notes[0]))
 assert(movesOn({...next,end:'Hull breached'})&&!movesOn({...next,patrol:2,end:'Hull breached'}))
 for(const patrol of [8,11,14])settle(Object.assign(next,{patrol,tonnage:0}),'Patrol complete',1941)
 assert(relieved(next))
 const easy=boat(5,0,{difficulty:0});for(const patrol of [5,8,11,14,17])settle(Object.assign(easy,{patrol}),'Patrol complete',1941)
 assert(!relieved(easy))
 const old=boat(9,0);carry(old,{...boat(8),refit:'tank',veteran:true},1942)
 assert(has(old,'tank')&&has(old,'series')&&old.veteran&&old.cmd.review===11)
 const saved={...boat(8),refit:'cells'};settle(saved,'Patrol complete',1942);const after=boat(9);carry(after,saved,1942);assert(has(after,'cells'),'A finished older save keeps its refit')
 assert(!validCommand({...old.cmd,fitted:{1:['laser']}}))
}
const noop=()=>{}
loadWorld().then(()=>{
 const rows=[]
 for(let zone=0;zone<6;zone++)for(const [model,hull] of fleet.entries())for(const lazy of [false,true]){
 const p={zone,model,patrol:2,assignment:{},mode:'career',dayOffset:-1500,start:20400,time:86400,front:0,fire:-1,speed:0,runs:[],difficulty:1,hull:100,decoys:2,trim:0,flood:[0,0,0,0,0],...commission(),ships:[0,1].map(i=>({i,hp:2,sunk:null}))}
 populate(p);p.ships.push({i:p.ships.length,type:3,convoy:0,sunk:null,hp:2})
 firstWatch(p);p.ships.forEach(outfit)
 const deepest=Math.floor(Math.min(100,underHull(p,p.heading)-draft-.25))
 const guard=escape.begin(p,deepest)
 assert(guard)
 alarm(p,guard,noop,{x:p.x,z:p.z});assert(p.escort>0)
 let hits=0,clear=Infinity,t=0,seen=0
 for(;t<700&&!p.assignment.done;t+=.25){
 p.time+=.25
 const l=p.assignment.lesson
 seen=Math.max(seen,l.step);assert(escape.hint(p))
 if(!lazy){
 if(l.step===0)p.dive=l.depth
 if(l.step===1)p.course=l.course
 if(l.step>0)p.throttle=3
 if(l.step===3)decoy(p)
 }
 maneuver(p,hull,.25,delta(p.course-p.heading),p.throttle,0)
 Object.assign(p,move(p,p.heading,p.speed*.51444*.25))
 clear=Math.min(clear,underHull(p,p.heading)-draft-p.depth)
 advanceTraffic(p,.25,noop)
 const loss=escape.cushion(p,pressure(p,.25));if(loss){hits++;p.hull-=loss}
 escape.advance(p)
 }
 assert(p.assignment.done&&p.hull>=35&&clear>0)
 if(!lazy)assert(t<240&&seen===3,'Escape '+[zone,hull.name,t,seen])
 rows.push({zone,boat:hull.name,player:lazy?'idle':'follows',seconds:Math.round(t),hits,hull:Math.round(p.hull),clear:Math.round(clear)})
 }
 console.table(rows)
 console.log('PASS career rules and 36 escape watches')
})
