const el=(id:string)=>document.getElementById(id) as any
// Use the same keypad for a course, a telegraph order, depth or a camera angle.
export function orderPad(open,dialog,index:number,current:number,max:number,commit){
 const names=['Heading','Speed','Depth','Scope bearing'],unit=['°',' kt',' m','°'][index]
 const format=(n:number)=>String(n).padStart(max===359?3:1,'0')+unit
 const entered=Math.min(max,Math.max(0,Math.round(current)))
 let digits=String(entered),fresh=true
 open('Set '+names[index],'<section id="pad"><div id="orderDisplay"><small>New order</small><strong id="digits"></strong><small id="range"></small></div><div id="keypad">'+[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(k=>'<button data-digit="'+k+'">'+k+'</button>').join('')+'</div><input id="scrub" type="range" min="0" max="'+max+'" step="1" value="'+entered+'" aria-label="'+names[index]+'"><button class="gold full" id="commit">Set '+names[index]+'</button></section>')
 const paint=()=>{
 const valid=digits!==''&&+digits<=max
 el('digits').textContent=digits?format(+digits):'—'
 el('range').textContent='0 – '+max+unit
 el('digits').classList.toggle('bad',!valid)
 el('commit').disabled=!valid
 if(valid)el('scrub').value=+digits
 }
 const press=k=>{
 if(k==='C')digits=''
 else if(k==='⌫')digits=digits.slice(0,-1)
 else if(fresh||digits.length<String(max).length)digits=(fresh||digits==='0'?'':digits)+k
 fresh=false;paint()
 }
 el('keypad').querySelectorAll('button').forEach(b=>b.onclick=()=>press(b.dataset.digit))
 el('scrub').oninput=e=>{digits=e.target.value;fresh=true;paint()}
 el('commit').onclick=()=>{dialog.close();commit(+digits)}
 const key=e=>{
 if(/^\d$/.test(e.key))press(e.key)
 else if(e.key==='Backspace')press('⌫')
 else if(e.key==='Delete')press('C')
 else if(e.key==='Enter')el('commit').click()
 else return
 e.preventDefault();e.stopPropagation()
 }
 dialog.addEventListener('keydown',key)
 dialog.addEventListener('close',()=>dialog.removeEventListener('keydown',key),{once:true})
 paint()
}
// An ordinary press gives one step. A held press repeats until capture is released.
export function repeatPress(button,step){
 let timer,active=false
 function end(){clearTimeout(timer);active=false}
 button.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 end();button.setPointerCapture(e.pointerId);active=true
 let n=0
 function repeat(){
 if(!active)return
 step(n++)
 timer=setTimeout(repeat,n===1?300:92)
 }
 repeat()
 }
 button.onpointercancel=button.onlostpointercapture=button.onpointerup=end
 button.onclick=e=>{if(!e.detail)step(0)}
 window.addEventListener('blur',end)
 document.addEventListener('visibilitychange',end)
}
export function drawOrder(c,angle,light=false){
 c.save();c.rotate(angle)
 c.fillStyle=light?'#086470':'#73eddb';c.strokeStyle=light?'#092f36':'#001a20';c.lineWidth=2
 c.beginPath();c.moveTo(-14,-128);c.lineTo(14,-128);c.lineTo(0,-103);c.closePath();c.fill();c.stroke()
 c.restore()
}
