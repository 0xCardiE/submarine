import {approach,passingOrders,passAlongside} from './passing'
import {move} from './world'
import {drive,trail} from './propulsion'

// Deterministic straight lanes for the review camera, using patrol helm orders.
export function passage(x,z,crossing){
 const ships=[0,1].map(i=>{
 const course=i?(crossing?180:270):90
 const from=move({x,z},course+180,285)
 return {...from,from,course,goal:course,i,type:i?1:0,sunk:null,visible:true,progress:0,pace:5,lastDrive:5,seed:i+7,flash:-20,hp:11,maxHp:11}
 })
 let time=0
 return {ships,advance(to){
 while(time<to){
 const dt=Math.min(.25,to-time)
 time+=dt
 const orders=passingOrders(ships,time)
 for(const s of ships){
 const prev={...s},order=orders.get(s)
 const speed=5*approach(s,order,dt)
 s.progress+=speed*dt
 Object.assign(s,move(s.from,s.goal,s.progress))
 passAlongside(s,order,time,dt,speed)
 drive(s,prev,dt);trail(s,350+time,speed,68)
 }
 }
 }}
}
