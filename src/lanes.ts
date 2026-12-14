import {water,bottom,zones,ports,move,dist} from './world'
import {loadWorld} from './world'
import {writeFileSync} from 'node:fs'
const ocean=(a,b,step=18)=>{
 let n=Math.ceil(dist(a,b)/step)
 for(let j=1;j<=n;j++)if(bottom(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n)<5)return false
 return true
}
function pier(port){
 for(let r=320;r<22000;r*=1.24)for(let angle=0;angle<360;angle+=15){
 const q=move(port,angle,r)
 if(bottom(q.x,q.z)>9&&[0,90,180,270].every(h=>{let v=move(q,h,140);return bottom(v.x,v.z)>6}))return q
 }
 throw Error(port.name)
}
function path(a,b,step=1300){
 if(ocean(a,b))return [a,b]
 let candidates=[{...a,g:0,weight:0,key:0,parent:null}],seen=new Set()
 while(candidates.length&&seen.size<18000){
 let at=0;for(let i=1;i<candidates.length;i++)if(candidates[i].weight<candidates[at].weight)at=i
 const cur=candidates[at];candidates[at]=candidates.at(-1);candidates.pop()
 if(seen.has(cur.key))continue
 seen.add(cur.key)
 if((seen.size<6||dist(cur,b)<step*4||seen.size%18===0)&&ocean(cur,b)){
 let result=[b];for(let q=cur;q;q=q.parent)result.unshift({x:q.x,z:q.z})
 let out=[a]
 for(let j=0;j<result.length-1;){let k=result.length-1;while(k>j+1&&!ocean(result[j],result[k]))k--;out.push(result[k]);j=k}
 return out
 }
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
 let key=cur.key+dx+dz*10000,x=cur.x+dx*step,z=cur.z+dz*step
 if(seen.has(key)||bottom(x,z)<6||!ocean(cur,{x,z},18))continue
 let g=cur.g+Math.hypot(dx,dz)*step
 candidates.push({x,z,key,g,parent:cur,weight:g+1.35*dist({x,z},b)})
 }
 }
 return null
}
const named=id=>ports.find(p=>p.id===id)
loadWorld().then(()=>{
 let docks=Object.fromEntries(ports.map(p=>[p.id,pier(p)])),lines=[]
 Object.assign(docks,{venice:pier({x:-374500,z:271000}),chioggia:pier({x:-383000,z:251000}),sibenik:pier({x:-102000,z:76500})})
 const pairs='trieste-venice venice-pula rovinj-chioggia pula-ancona rijeka-pula zadar-ancona ancona-split split-vis vis-hvar komiza-vieste vela_luka-bari bari-dubrovnik dubrovnik-brindisi bar-bari brindisi-durres otranto-vlore corfu-brindisi pescara-vieste termoli-bari ancona-pescara pula-zadar vieste-dubrovnik sibenik-vis durres-corfu'.split(' ')
 const add=(a,b,start=docks[a],via=null)=>{
 let route=path(via||start,docks[b])||path(via||start,docks[b],420)
 if(!route){console.log('no route',a,b);return}
 if(via)route.unshift(start)
 lines.push({origin:named(a).name,destination:named(b).name,points:route})
 }
 for(let pair of pairs){let [a,b]=pair.split('-');add(a,b)}
 let groups=[]
 zones.forEach((v,k)=>{
 let list=[]
 for(let i=0;i<4;i++){
 let start=water(move(v,90+[3,17,-14,-25][i],[660,1090,1510,1870][i]),6)
 let via=move(start,0,320)
 let a=['komiza','venice','pula','dubrovnik','bari','otranto'][k],b=['vieste','trieste','ancona','brindisi','bar','vlore'][k]
 let n=lines.length;add(a,b,start,ocean(start,via)?via:null)
 if(n===lines.length)throw Error(a)
 list.push(n)
 }
 groups.push(list)
 })
 console.log('routes',lines.length)
 writeFileSync('lanes.json',JSON.stringify({docks,lines,groups,services:groups[0][0]}))
})
