// Nominal game ratings. Electrical demand scales with actual shaft speed,
// even when silent running or a flooded compartment limits the order.
export const fleet=[
 {name:'Petrel',role:'Coastal',max:20,sub:10,turn:5,dive:1.55,cap:.72,stores:6,response:1.2,draw:123},
 {name:'Nautilus',role:'Patrol',max:17,sub:9,turn:3.6,dive:1.1,cap:1,stores:9,response:1,draw:108},
 {name:'Atlas',role:'Ocean',max:15,sub:8,turn:2,dive:.78,cap:1.6,stores:12,response:.78,draw:104}]
export function discharge(b,speed,cells=false){
 const fraction=Math.min(1,Math.abs(speed)/b.sub)
 return (3.4+b.draw*fraction**3)/(b.cap*(cells?1.35:1))
}
export function batteryTime(percent,draw){
 const mins=Math.floor(60*percent/draw)
 return mins<60?mins+' min':Math.floor(mins/60)+' h '+mins%60+' min'
}
