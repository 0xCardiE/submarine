const el=(id:string)=>document.getElementById(id) as any
export function orderPad(open,dialog,index:number,current:number,max:number,commit){
 const compass=index===0||index===3
 const name=['Heading','Engine telegraph','Depth',el('turnText').textContent==='Bearing'?'Binocular bearing':'Scope bearing'][index]
 const unit=['°',' kt',' m','°'][index]
 const format=n=>String(n).padStart(compass?3:1,'0')+unit
 const min=index===1?-Math.min(5,max):0,span=max-min
 const angle=n=>compass?n:-132+264*(n-min)/(span||1)
 let value=Math.min(max,Math.round(current)),typed='',ticks=''
 const count=compass?72:index===1?span:Math.min(50,max)
 for(let i=0;i<=(compass?71:count);i++){
 const n=compass?i*5:min+Math.round(span*i/(count||1)),a=angle(n)
 const major=compass?i%6===0:index===1?(i===0||i===count||n===0||n%5===0&&max-n!==1):i===count||i%(count>20?5:count>10?2:1)===0
 const cardinal=compass&&i%18===0
 const label=cardinal?'NESW'[i/18]:n
 ticks+='<g transform="rotate('+a+')"><path d="M0 -120v'+(major?14:7)+'" stroke="'+(major?'#ffd493':'#859da0')+'" stroke-width="'+(major?2.5:1)+'"/>'
 if(major)ticks+='<text transform="translate(0 -91) rotate('+(-a)+')" fill="'+(n<0?'#ff9b73':cardinal?'#ffcd79':'#eee5ce')+'" font-size="'+(cardinal?21:13)+'">'+label+'</text>'
 ticks+='</g>'
 }
 open(name,`<section id="pad">
 <small>Drag the needle or type an order</small>
 <svg id="helmDial" role="slider" aria-label="${name}" aria-valuemin="${min}" aria-valuemax="${max}" tabindex="0" viewBox="-136 -136 272 272">
 <circle r="130" stroke="#b48b50" stroke-width="3" fill="#19282d"/>
 <circle r="123" stroke="#796846" fill="#08171d"/>
 <g text-anchor="middle" dominant-baseline="central">${ticks}</g>
 <circle r="70" stroke="#38484b" fill="none"/>
 <g id="pointer"><path fill="#f3b35f" d="M0 -122L5 -106H-5ZM0 -78L7 -54H-7Z"/><path fill="#9a693c" d="M0 -78L0 -54H7Z"/></g>
 ${index===2&&max>=8?'<path transform="rotate('+angle(8)+')" d="M0 -128V-102" stroke="#ff9262" stroke-width="5"/>':''}
 <circle r="55" fill="#12292e" stroke="#927650"/>
 <text id="digits" text-anchor="middle" y="6"></text>
 <text id="legend" fill="#b9c9c4" text-anchor="middle" y="26" font-size="10"></text></svg>
 ${index===1?'<div class="presets"><button data-set="'+Math.max(-3,min)+'">Astern '+Math.min(3,max)+' kt</button><button data-set="0">Stop</button></div>':index===2&&max>=8?'<button data-set="8">Periscope · 8 m</button>':''}
 <div id="trimOrder"><button id="less" aria-label="Decrease">−</button><button class="gold" id="commit">Set ${index===1?'speed':name}</button><button id="more" aria-label="Increase">+</button></div></section>`)
 const dial=el('helmDial')
 function paint(n){
 value=compass?(n+360)%360:Math.min(max,Math.max(min,n))
 el('pointer').setAttribute('transform','rotate('+angle(value)+')')
 el('digits').textContent=format(value)
 el('legend').textContent=compass?['N','NE','E','SE','S','SW','W','NW'][Math.round(value/45)%8]:index===1?(value<0?'ASTERN':!value?'STOP':value===max?'FULL':value<max*.35?'SLOW':value<max*.65?'HALF':'AHEAD'):(value?'DEPTH':'SURFACE')
 dial.setAttribute('aria-valuenow',value)
 dial.setAttribute('aria-valuetext',format(value))
 }
 function drag(e){
 const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=r.top+r.height/2-e.clientY
 if(Math.hypot(x,y)<r.width*.17)return
 typed=''
 const a=Math.atan2(x,y)*180/Math.PI
 paint(Math.round(compass?a:min+(a+132)*span/264))
 }
 dial.onpointerdown=e=>{dial.setPointerCapture(e.pointerId);drag(e)}
 dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId))drag(e)}
 const step=d=>{typed='';paint(value+d)}
 dialog.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{typed='';paint(+b.dataset.set)})
 el('less').onclick=()=>step(-1)
 el('more').onclick=()=>step(1)
 el('commit').onclick=()=>{dialog.close();commit(value)}
 const key=e=>{
 if(index===1&&e.key==='-'){typed='-';paint(0)}
 else if(/^\d$/.test(e.key)){
 const digits=typed+e.key
 typed=digits.startsWith('-')?'-'+e.key:digits.length>String(max).length?e.key:digits
 if(+typed>max){typed='';return}
 paint(+typed)
 }else if(e.key==='Backspace'){typed=typed.slice(0,-1);paint(+typed||0)}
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
export function periscopeMark(c,angle,light=false){
 c.save()
 c.fillStyle=light?'#8b3214':'#ffb16b'
 c.rotate(angle);c.fillRect(-4,-132,8,31);c.rotate(-angle)
 c.font='26px B';c.fillText('PD 8',0,39)
 c.restore()
}
