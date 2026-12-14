const el=(id:string)=>document.getElementById(id) as any
export function orderPad(open,dialog,index:number,current:number,max:number,commit){
 const compass=index===0||index===3
 const name=['Heading','Engine telegraph','Depth',el('turnText').textContent==='Bearing'?'Binocular bearing':'Scope bearing'][index]
 const unit=['°',' kt',' m','°'][index]
 const format=n=>String(n).padStart(compass?3:1,'0')+unit
 const angle=n=>compass?n:-132+264*n/(max||1)
 let value=Math.min(max,Math.round(current)),typed='',ticks=''
 const count=compass?72:index===1?max:Math.min(50,max)
 for(let i=0;i<=(compass?71:count);i++){
 const n=compass?i*5:Math.round(max*i/(count||1)),a=angle(n)
 const major=compass?i%6===0:i===count||i%(count>20?5:count>10?2:1)===0
 const cardinal=compass&&i%18===0
 const label=cardinal?'NESW'[i/18]:n
 ticks+='<g transform="rotate('+a+')"><path d="M0 -120v'+(major?14:7)+'" stroke="'+(major?'#ffd493':'#859da0')+'" stroke-width="'+(major?2.5:1)+'"/>'
 if(major)ticks+='<text transform="translate(0 -91) rotate('+(-a)+')" fill="'+(cardinal?'#ffcd79':'#eee5ce')+'" font-size="'+(cardinal?21:13)+'">'+label+'</text>'
 ticks+='</g>'
 }
 open(name,`<section id="pad">
 <small>Drag the needle or type an order</small>
 <svg id="helmDial" role="slider" aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}" tabindex="0" viewBox="-136 -136 272 272">
 <circle r="130" stroke="#b48b50" stroke-width="3" fill="#19282d"/>
 <circle r="123" stroke="#796846" fill="#08171d"/>
 <g text-anchor="middle" dominant-baseline="central">${ticks}</g>
 <circle r="70" stroke="#38484b" fill="none"/>
 <g id="pointer"><path fill="#f3b35f" d="M0 -122L5 -106H-5ZM0 -78L7 -54H-7Z"/><path fill="#9a693c" d="M0 -78L0 -54H7Z"/></g>
 <circle r="55" fill="#12292e" stroke="#927650"/>
 <text id="digits" text-anchor="middle" y="6"></text>
 <text id="legend" fill="#b9c9c4" text-anchor="middle" y="26" font-size="10"></text></svg>
 <div id="trimOrder"><button id="less" aria-label="Decrease">−</button><button class="gold" id="commit">Set ${index===1?'speed':name}</button><button id="more" aria-label="Increase">+</button></div></section>`)
 const dial=el('helmDial')
 function paint(n){
 value=compass?(n+360)%360:Math.min(max,Math.max(0,n))
 el('pointer').setAttribute('transform','rotate('+angle(value)+')')
 el('digits').textContent=format(value)
 el('legend').textContent=compass?['N','NE','E','SE','S','SW','W','NW'][Math.round(value/45)%8]:index===1?(!value?'STOP':value===max?'FULL':value<max*.35?'SLOW':value<max*.65?'HALF':'AHEAD'):(value?'DEPTH':'SURFACE')
 dial.setAttribute('aria-valuenow',value)
 dial.setAttribute('aria-valuetext',format(value))
 }
 function drag(e){
 const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=r.top+r.height/2-e.clientY
 if(Math.hypot(x,y)<r.width*.17)return
 typed=''
 const a=Math.atan2(x,y)*180/Math.PI
 paint(Math.round(compass?a:(a+132)*max/264))
 }
 dial.onpointerdown=e=>{dial.setPointerCapture(e.pointerId);drag(e)}
 dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId))drag(e)}
 const step=d=>{typed='';paint(value+d)}
 el('less').onclick=()=>step(-1)
 el('more').onclick=()=>step(1)
 el('commit').onclick=()=>{dialog.close();commit(value)}
 const key=e=>{
 if(/^\d$/.test(e.key)){
 const digits=typed+e.key
 typed=digits.length>String(max).length?e.key:digits
 if(+typed>max){typed='';return}
 paint(+typed)
 }else if(e.key==='Backspace'){typed=typed.slice(0,-1);paint(+typed)}
 else if(['ArrowRight','ArrowUp'].includes(e.key))step(1)
 else if(['ArrowLeft','ArrowDown'].includes(e.key))step(-1)
 else if(e.key==='Enter'&&(!e.target.matches('button')||e.target.id==='close'))el('commit').click()
 else return
 e.preventDefault();e.stopPropagation()
 }
 dialog.addEventListener('keydown',key)
 dialog.addEventListener('close',()=>dialog.removeEventListener('keydown',key),{once:true})
 paint(value);dial.focus()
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
