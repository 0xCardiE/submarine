const assert=require('node:assert/strict')
global.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
const api={}
new Function('module',require('esbuild').buildSync({stdin:{contents:"export * from './world';export * from './traffic';export * from './encounter';export * from './ships'",resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api)
const {loadWorld,lineAt,advanceTraffic,alarm,land,dist,move,classes,delta}=api.exports
const noop=()=>{}
async function run(){
 await loadWorld()
 const results=[]
 for(const type of [0,1,2,4,5]){
 let count=0,returns=0,stuck=0,ground=0,loops=0,joined=0,closest=Infinity,net=0
 for(const [line,start] of [[9,9100],[0,64500],[3,17200],[12,13300],[11,9400],[15,23000],[7,43700],[15,30600]]){
 for(const angle of [0,45,90,180,270,315]){
 const a=lineAt(line,start)
 const sub=move(a,a.course+angle,550)
 if(land(sub.x,sub.z))continue
 const c=classes[type],s={...a,i:0,type,convoy:0,progress:start,line,pace:c.min*.51444,independent:c.max*.51444,hp:c.hp,maxHp:c.hp,sunk:null}
 const p={...sub,mode:'battle',depth:8,difficulty:1+count%3,speed:0,time:30,ships:[s],runs:[],start:43200,front:0}
 alarm(p,s,noop)
 let far=0,back=false,aground=false,turn=0,loop=false,dry=0,longest=0
 for(let t=0;t<900;t++){
 const prev={...s}
 p.time++;advanceTraffic(p,1,noop)
 const range=dist(s,sub)
 if(range<700&&far>=1050)back=true
 if(far>=1050)closest=Math.min(closest,range)
 far=Math.max(range,far)
 if(land(s.x,s.z))aground=true
 if(dist(prev,s)<.1&&!s.docked)dry++;else dry=0
 longest=Math.max(dry,longest)
 turn+=delta(s.course-prev.course)
 if(Math.abs(turn)>460)loop=true
 assert(Number.isFinite(s.x+s.z+s.course))
 }
 returns+=back;stuck+=longest>40;ground+=aground;loops+=loop;joined+=!s.breakAt;count++;net+=dist(s,sub)
 if(process.env.DETAIL&&(back||aground||loop||longest>40))console.log(type,line,start,angle,{back,aground,loop,longest,range:dist(s,sub),decision:s.decision})
 }}
 results.push({type,count,returns,stuck,ground,loops,joined,closest:Math.round(closest),meanRange:Math.round(net/count)})
 }
 console.table(results)
 if(!process.env.BASELINE)for(const r of results){assert.equal(r.returns,0);assert.equal(r.ground,0);assert.equal(r.stuck,0);assert.equal(r.loops,0)}
}
run()
