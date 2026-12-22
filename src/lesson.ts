import {dist,az,delta,wrap,move} from './world'
import {passable} from './navigation'
import {isEscort} from './ships'
import {quietSpeed} from './lookout'

// Second watch. The attack is only half the job, so the watch ends when the
// boat has slipped away. Each step reads the real boat state, never a script.
export const steps=[
 {title:'Go deep',action:'Dive'},
 {title:'Turn away',action:'Turn away'},
 {title:'Creep away',action:'Creep at 3 kt'},
 {title:'Break contact',action:'Drop decoy'}
] as const
const clear=70,floor=35
export function begin(p,limit){
 const guard=p.ships.find(s=>isEscort(s)&&!s.convoy&&s.sunk===null)
 p.assignment.lesson={step:0,from:{x:p.x,z:p.z},since:p.time,depth:Math.max(12,Math.min(30,limit-4)),guard:guard?.i??-1}
 return guard
}
// Away from the escort, but never toward water too shallow to stay hidden.
export function escapeCourse(p,s){
 const bearing=az(p,s)
 const open=[165,-165,140,-140,180,115,-115].find(a=>passable(p,move(p,bearing+a,360),p.assignment.lesson.depth+2))
 return Math.round(wrap(bearing+(open??165)))%360
}
// Pursuit may not end the lesson early, and damage stops short of a loss.
export const cushion=(p,loss)=>p.assignment?.lesson&&!p.assignment.done?Math.max(0,Math.min(loss,p.hull-floor)):loss
export function advance(p){
 const l=p.assignment?.lesson
 if(!l||p.assignment.done)return null
 const s=p.ships[l.guard]
 if(!s||s.sunk!==null||s.disabled||p.time-l.since>600)return finish(p)
 const before=l.step
 if(l.step===0&&p.depth>=l.depth-2){l.step=1;l.course=escapeCourse(p,s)}
 if(l.step===1&&(Math.abs(delta(p.heading-l.course))<=12||Math.abs(delta(p.heading-az(p,s)))>=110))l.step=2
 if(l.step===2&&dist(p,l.from)>=clear&&p.depth>=l.depth-4&&Math.abs(p.speed)<=quietSpeed+.2)l.step=3
 // Losing the escort early counts, but only once the boat is deep.
 if(!p.escort&&(l.step===3||l.step>0&&p.time-l.since>45))return finish(p)
 return l.step>before?'step':null
}
function finish(p){p.assignment.done=true;delete p.assignment.lesson;return 'done'}
export function hint(p){
 const l=p.assignment.lesson
 return [
 'Order '+l.depth+' m. Shells and eyes cannot follow · '+Math.round(p.depth)+' m',
 'Put your stern to the escort · steer '+String(l.course??0).padStart(3,'0')+'°',
 'Slow screws are quiet · '+Math.min(clear,Math.round(dist(p,l.from)))+' / '+clear+' m clear',
 !p.decoys?'No decoys left · stay slow until the escort gives up':p.incoming?'Ride out this attack, then drop the decoy':'The decoy holds the escort while you leave'
 ][l.step]
}
