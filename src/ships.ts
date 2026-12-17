// The first four IDs are also used by existing patrol saves. Speeds are
// independent, undamaged game ratings. A convoy shares its slowest pace.
export const classes=[
 {name:'Older cargo steamer',example:'Orione',tons:6200,min:7,max:10,span:.92,beam:9.55,hp:11,hint:'Paired derricks flank a tall striped funnel.'},
 {name:'Oil tanker',example:'Alba',tons:3800,min:9,max:13,span:1.08,beam:10.6,hp:12,hint:'Look for the low pipe deck and separate aft engine house.'},
 {name:'Passenger liner',example:'Levante',tons:7600,min:15,max:25,span:1.23,beam:10.2,hp:13,hint:'Twin funnels rise above long promenade decks.'},
 {name:'Destroyer',example:'Stella',tons:1400,min:30,max:37,span:.68,beam:8.25,hp:9,hint:'A narrow grey hull carries a tripod mast and shielded mounts.'},
 {name:'Small coastal freighter',example:'Brina',tons:1250,min:5,max:8,span:.46,beam:11.2,hp:7,hint:'Two low holds sit ahead of the wheelhouse and short funnel.'},
 {name:'Liberty ship',example:'Concordia',tons:10800,min:11,max:11,span:.90,beam:9.75,hp:14,hint:'Three kingposts serve five holds around a compact midships house.'}
]
export const knot=.51444
export const rating=c=>(c.min===c.max?c.min:c.min+'–'+c.max)+' kt'
export function cruise(type:number,seed:number){
 const c=classes[type]
 return (c.min+seed%(1+c.max-c.min))*knot
}
