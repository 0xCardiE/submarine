// The form fields remain the source of truth for saved options.
export function styleControls(root:HTMLElement){
 let list:HTMLDivElement,trigger:HTMLButtonElement
 function close(){
 if(!list)return
 list.remove();trigger.setAttribute('aria-expanded','false');list=null
 }
 function prepare(){
 root.querySelectorAll<HTMLSelectElement>('select:not([hidden])').forEach(field=>{
 const b=document.createElement('button')
 field.hidden=true;field.after(b)
 b.className='choice';b.dataset.for=field.id;b.setAttribute('aria-expanded','false')
 b.setAttribute('aria-haspopup','listbox')
 const refresh=()=>b.textContent=field.selectedOptions[0]?.textContent
 refresh();field.addEventListener('change',refresh)
 b.onclick=()=>{
 const already=list&&trigger===b
 close();if(already)return
 trigger=b;list=document.createElement('div')
 list.className='picklist';list.setAttribute('role','listbox');root.append(list)
 b.setAttribute('aria-expanded','true')
 Array.from(field.options).forEach((opt,i)=>{
 const item=document.createElement('button')
 item.setAttribute('role','option');item.setAttribute('aria-selected',String(opt.selected))
 item.textContent=opt.text;item.disabled=opt.disabled
 item.onclick=()=>{field.selectedIndex=i;close();field.dispatchEvent(new Event('change',{bubbles:true}));b.focus({preventScroll:true})}
 list.append(item)
 })
 const r=b.getBoundingClientRect(),up=innerHeight-r.bottom<Math.min(260,list.scrollHeight+6)&&r.top>innerHeight-r.bottom
 const width=Math.min(innerWidth-16,Math.max(180,r.width))
 Object.assign(list.style,{left:Math.min(innerWidth-width-8,r.left)+'px',width:width+'px',maxHeight:Math.min(285,(up?r.top:innerHeight-r.bottom)-12)+'px',[up?'bottom':'top']:(up?innerHeight-r.top+4:r.bottom+4)+'px'})
 const active=list.children[field.selectedIndex] as HTMLElement
 active?.focus({preventScroll:true});list.scrollTop=Math.max(0,active.offsetTop-70)
 }
 })
 }
 new MutationObserver(prepare).observe(root,{childList:true,subtree:true})
 root.addEventListener('close',close)
 root.addEventListener('scroll',close)
 root.addEventListener('pointerdown',e=>{if(list&&!list.contains(e.target as Node)&&e.target!==trigger)close()})
 root.addEventListener('keydown',e=>{
 if(!list)return
 if(['Escape','Tab'].includes(e.key)){close();trigger.focus();if(e.key==='Escape'){e.preventDefault();e.stopPropagation()}return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
 e.preventDefault()
 const j=[...list.children].indexOf(document.activeElement)
 ;(list.children[(j+(e.key==='ArrowUp'?-1:1)+list.children.length)%list.children.length] as HTMLElement).focus()
 }
 })
 window.addEventListener('resize',close)
}
