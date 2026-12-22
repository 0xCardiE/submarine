import {clamp} from './world'
import {isEscort} from './ships'

// Career rules. Command reviews confirmed tonnage, a lost boat costs its
// upgrades and standing, and yard credits buy lasting improvements.
export const upgrades=[
 {id:'cells',name:'Larger battery',cost:8,note:'35% more electrical endurance'},
 {id:'tank',name:'Extra fuel tank',cost:5,note:'30% more cruising range'},
 {id:'pumps',name:'Improved pumps',cost:6,note:'Drains flooded rooms twice as fast'},
 {id:'mounts',name:'Rubber engine mounts',cost:10,note:'25% less machinery noise'},
 {id:'loader',name:'Quick-load gear',cost:8,note:'Tubes reload in two thirds of the time'},
 {id:'plates',name:'Reinforced frames',cost:12,note:'20% less damage from attacks'},
 {id:'electric',name:'Low-wake torpedoes',cost:14,note:'Ships notice an incoming wake much later'},
 {id:'series',name:'Series II refit',cost:15,score:600,note:'20% more endurance · needs 600 points'}
] as const
const ids=new Set<string>(upgrades.map(u=>u.id))
export const losses=['Hull breached','Power lost','Lost on the shoal']
export const failures=['Window missed','Courier exposed','Out of stores']
export const survivorLeave=45
export const maxStanding=5
const reviewEvery=3,firstReview=5
export const nextReview=n=>n<=firstReview?firstReview:firstReview+reviewEvery*Math.ceil((n-firstReview)/reviewEvery)

// Tons expected by the next review. Early war traffic is thinner.
export function target(year,difficulty=1){
 const base=year<1942?8000:year<1944?12000:15000
 return Math.round(base*[.6,1,1.25,1.5][clamp(Math.round(difficulty),0,3)]/500)*500
}
export function command(p,year=1940){
 if(p.cmd)return p.cmd
 // Careers from before the yard shop keep the refits they already had.
 const kept=[p.refit,p.veteran?'series':null].filter(id=>ids.has(id))
 return p.cmd={standing:3,credits:0,tons:0,review:nextReview(p.patrol||1),target:target(year,p.difficulty),fitted:kept.length?{[p.model]:kept}:{},lost:0}
}
export const fittings=(p,model=p.model)=>p.cmd?.fitted?.[model]||[]
export const has=(p,id)=>p.refit===id||p.mode==='career'&&fittings(p).includes(id)

// Ship value follows tonnage. Escorts are worth more than their size.
export const prize=(type,tons)=>isEscort({type})?type===9?160:120:Math.max(25,Math.round(tons/50))
export const relieved=p=>p.mode==='career'&&p.cmd?.standing===0
// The two induction watches can be repeated. Later careers always move on.
export const movesOn=(p,end=p.end)=>p.mode==='career'&&(end==='Patrol complete'||p.patrol>2&&[...losses,...failures].includes(end))

// Settle one finished patrol. Returns the lines shown in the report.
export function settle(p,end,year){
 const c=command(p,year),notes=[]
 if(!movesOn(p,end))return notes
 if(losses.includes(end)){
 const gone=fittings(p).length
 c.fitted[p.model]=[];delete p.refit;p.veteran=false
 c.standing--;c.lost++
 notes.push('Boat lost. The crew reached shore. '+(p.tonnage?p.tonnage.toLocaleString('en-US')+' tons sank with the log and cannot be confirmed. ':'')+(gone?gone+(gone===1?' upgrade':' upgrades')+' lost with the boat. ':'')+'Standing −1.')
 }else{
 c.tons+=p.tonnage||0
 const paid=Math.floor((p.tonnage||0)/1000)+(end==='Patrol complete'?2:0)
 c.credits+=paid
 notes.push((p.tonnage||0).toLocaleString('en-US')+' tons confirmed · +'+paid+' yard credits'+(end==='Patrol complete'?'':' · orders not carried out')+'.')
 }
 if(p.patrol>=c.review){
 const met=c.tons>=c.target,double=c.tons>=c.target*2
 if(met){c.standing+=double?2:1;c.credits+=double?8:4}else c.standing--
 notes.push('Command review · '+c.tons.toLocaleString('en-US')+' of '+c.target.toLocaleString('en-US')+' tons. '+(met?'Target met. Standing +'+(double?2:1)+' · +'+(double?8:4)+' credits.':'Target missed. Standing −1.'))
 c.tons=0;c.review=nextReview(p.patrol+1);c.target=target(year,p.difficulty)
 }
 // Easy is a cruise: command stays patient however the war goes.
 c.standing=clamp(c.standing,p.difficulty===0?1:0,maxStanding)
 if(!c.standing)notes.push('Command has lost confidence in you. You are relieved.')
 return notes
}
export function buy(p,id){
 const u=upgrades.find(v=>v.id===id),c=command(p)
 if(!u||has(p,id)||c.credits<u.cost||'score' in u&&p.score<u.score)return false
 c.credits-=u.cost
 c.fitted[p.model]=[...fittings(p),id]
 return true
}
// A new patrol keeps the record. Fittings belong to the hull they were bought for.
export function carry(p,prev,year){
 delete p.refit;p.veteran=false
 if(prev)p.cmd=structuredClone(command(prev,year))
 const c=command(p,year)
 if(c.review<p.patrol)c.review=nextReview(p.patrol)
 p.veteran=fittings(p).includes('series')
}
export function validCommand(c){
 const whole=(v,hi)=>Number.isInteger(v)&&v>=0&&v<=hi
 return !!c&&whole(c.standing,maxStanding)&&[c.credits,c.tons,c.review,c.target,c.lost].every(v=>whole(v,1e8))&&
 !!c.fitted&&typeof c.fitted==='object'&&Object.values(c.fitted).every((a:any)=>Array.isArray(a)&&a.every(id=>ids.has(id)))
}
export const standingLabel=c=>'●'.repeat(c.standing)+'○'.repeat(maxStanding-c.standing)
export const progress=c=>c.tons.toLocaleString('en-US')+' / '+c.target.toLocaleString('en-US')+' t'
