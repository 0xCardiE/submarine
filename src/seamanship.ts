import {isEscort} from './ships'
import {az,clamp,delta,dist,land,move,wrap,rad} from './world'
import {conditions} from './conditions'
import {clearWater} from './lookout'
import {has} from './career'

// Each captain keeps the same preferences over a pursuit and across saves.
export function temperament(s){
 const n=Math.sin((s.i+1)*45.03+(s.line||0)*2.71+(s.type+1)*8.71)*12971.08
 return n-Math.floor(n)
}
export function alertHelm(p,s){
 const level=p.difficulty??1,style=temperament(s)
 const away=az(p,s),side=delta(s.course-away)<0?-1:1
 // Keep the original incident on the chart until another report arrives.
 s.danger={x:p.x,z:p.z,time:p.time}
 const fan=(s.i%3-1)*13
 const offset=side*(21+style*24)+fan
 s.escapeCourse=wrap(away+offset)
 s.respondAt=p.time+Math.max(.7,4.4-level*.91+style*2.7)+(s.bridgeDamage?4:0)
 s.flee=p.time+105+level*21+style*35
 s.breakAt=p.time||.00001
 s.breakOrigin=s.course
 s.returning=true;s.docked=false
}

// React to a visible stretch of wake. No access to the launcher's aim,
// selected target, future impact or dud flag. Hold one turn through a salvo.
export function wakeTurn(p,s){
 const level=p.difficulty??1
 if(!level||s.disabled||s.docked)return null
 if(s.evasion&&p.time<s.evasion.end)return p.time>=s.evasion.begin?s.evasion.heading:null
 if(!p.runs?.length)return null
 for(const q of p.runs){
 if(q.gun||q.start===s.seenWake||p.time-q.start<.65||p.time>=q.when)continue
 const u=(p.time-q.start)/(q.when-q.start),dx=q.to.x-q.from.x,dz=q.to.z-q.from.z
 const point={x:q.from.x+dx*u,z:q.from.z+dz*u}
 const d=dist(s,point)
 if(d>620)continue
 const w=conditions(p),style=temperament(s)
 const reach=(190+level*70+(isEscort(s)?70:0)+60*style)*(1-.45*w.storm-.23*(1-w.day)-.24*w.fog)*(has(p,'electric')?.55:1)
 if(d>reach||!clearWater(point,s))continue
 const track=az(q.from,point),angle=delta(az(point,s)-track)
 if(Math.abs(angle)>56||Math.abs(Math.sin(angle*rad)*d)>145)continue
 s.seenWake=q.start
 const delay=Math.max(.55,2.9-.59*level+style-(isEscort(s)?.6:0))+(s.bridgeDamage?3:0)
 const side=Math.sin((s.course-track)*rad)
 const sign=Math.abs(side)>.24?Math.sign(side):Math.abs(angle)>2?Math.sign(angle):style<.5?-1:1
 // A beam-on merchant has more to gain by turning end-on.
 const heading=Math.abs(side)>.78&&!isEscort(s)?track+180:track+sign*114
 s.evasion={origin:move(point,track+180,620),begin:p.time+delay,end:p.time+delay+5+style*3,heading:wrap(heading)}
 break
 }
 return null
}

export function approachAngle(p,s,d,heading,search,run){
 const level=p.difficulty??1,style=temperament(s)
 if(run)return heading
 const evade=wakeTurn(p,s)
 if(evade!=null)return evade
 if(!level)return heading+(search?0:clamp((245-d)*1.12,0,124))
 const sign=s.flank||1
 if(search&&d<430)return heading
 // Curve across the line of sight. Close enough to attack, then carry
 // through the pass instead of staying bow-on in the same patch of sea.
 const age=p.time-(s.sortie??p.time)
 const pattern=Math.sin(age*(.13+.05*style)+style*6.28)
 const bias=11+4*level+style*12+pattern*(3+level*2)
 const offset=d>260?bias:clamp(bias+(260-d)*.61,bias,125)
 if(!search&&d<310&&p.depth<4&&p.time>=p.pulse-4&&!s.engineDamage)return heading
 if(s.shear&&p.time<s.shear.end)return s.shear.heading
 return heading+sign*offset
}

export function escapeHelm(s,p,elapsed){
 const level=p.difficulty??1,style=temperament(s)
 const evade=wakeTurn(p,s)
 if(evade!=null)return evade
 if(p.time<s.respondAt)return s.breakOrigin
 const bias=Math.sin(elapsed*(.075+.018*style)+style*6.28)
 const weave=Math.tanh(2*bias)*(5+level*5)
 return wrap(s.escapeCourse+weave)
}

// Check the whole chord before accepting a return to the convoy lane.
export function setback(a,b,threat){
 const dx=b.x-a.x,dz=b.z-a.z
 const u=clamp(((threat.x-a.x)*dx+(threat.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
 return Math.hypot(a.x+dx*u-threat.x,a.z+dz*u-threat.z)
}
export function avoidCoast(s,desired,pace){
 const reach=Math.max(65,pace*16)
 for(const offset of [0,26,-26,55,-55,90,-90,135,-135,180]){
 const course=desired+offset
 let clear=true
 for(const f of [.33,.66,1]){
 const point=move(s,course,reach*f)
 if(land(point.x,point.z)){clear=false;break}
 }
 if(clear)return wrap(course)
 }
 return s.course
}
