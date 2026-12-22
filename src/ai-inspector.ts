import {captain,risks,condition} from './decisions'
import {move} from './world'

// Required only by a local review build. Press I on the chart.
let panel,select,readout,owner
export function toggle(p){
 if(!panel){
 panel=document.createElement('aside')
 panel.id='captainInspector'
 panel.style.cssText='position:fixed;left:14px;top:18%;max-height:58vh;overflow:auto;z-index:5;width:min(325px,80vw);padding:14px;background:#061821ec;color:#b1e6db;border:1px solid #deb274;font:12px/1.5 M'
 panel.innerHTML='<b>CAPTAIN INSPECTOR · I to close</b><select aria-label="Inspect ship" style="display:block;width:100%;margin:12px 0"></select><div style="white-space:pre-wrap"></div>'
 select=panel.querySelector('select');readout=panel.querySelector('div')
 document.body.append(panel)
 }else if(!panel.hidden&&owner===p){panel.hidden=true;return}
 owner=p;panel.hidden=false
 select.replaceChildren(...p.ships.map((s,i)=>new Option((i+1)+' · '+s.name,i)))
}
export function hide(){if(panel)panel.hidden=true}
export function inspect(p,c,X,Y,factor){
 if(owner!==p||!panel||panel.hidden)return
 const s=p.ships[+select.value]
 if(!s)return
 const areas=risks(s,p)
 const dest=s.join??move(s,s.pilot?.angle??s.course,380)
 c.save()
 for(const q of areas){
 c.beginPath();c.arc(X(q.x),Y(q.z),q.radius*factor,0,Math.PI*2);c.fillStyle='#ff623025';c.fill()
 c.strokeStyle='#ff8960';c.stroke()
 }
 c.strokeStyle='#8effdd';c.lineWidth=2;c.beginPath();c.arc(X(s.x),Y(s.z),15,0,Math.PI*2);c.stroke()
 c.setLineDash([6,4]);c.beginPath();c.moveTo(X(s.x),Y(s.z));c.lineTo(X(dest.x),Y(dest.z));c.stroke();c.restore()
 const age=q=>Math.round(p.time-q.time)+'s ago'
 const current=s.sunk!=null?'Sunk':s.disabled?'Disabled':s.docked?'In port':s.decision?.order??(s.alertness>.25?'Suspicious':'Underway')
 readout.textContent=[captain(s)+' · '+Math.round(condition(s)*100)+'% hull',current+' · '+(s.destination||'At sea'),s.decision?.reason||'',s.join?'Committed lane intercept':'Projected heading',...areas.map(q=>'Risk '+Math.round(q.radius)+' m · '+age(q)),'','Route costs · lower is better',...(s.options||[]).map(q=>q.destination+' · '+Math.round(q.cost)),'','Recent orders',...(s.decisions||[]).map(q=>age(q)+' · '+q.order)].join('\n')
}
