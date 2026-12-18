import {storage as localStorage} from './sandbox'
export const profiles=[
 {name:'Low',width:960,dpr:.82,mirror:320,range:3400,fish:18,info:'Lightweight water · reduced scenery distance'},
 {name:'Medium',width:1280,dpr:1,mirror:480,range:6000,fish:40,info:'Spectral waves · compact reflections'},
 {name:'High',width:1728,dpr:1.5,mirror:800,range:9500,fish:84,info:'Detailed shallows · marine life · full effects'},
 {name:'Cinematic',width:2560,dpr:2,mirror:1280,range:12000,fish:140,info:'Vessel shadows · fine reflections · dense marine life'}
]
function read(key){try{return localStorage.getItem('aw-'+key)}catch{return null}}
function write(key,value){try{localStorage.setItem('aw-'+key,String(value))}catch{}}
export let level=profiles[Number(read('graphics')??2)]?Number(read('graphics')??2):2
export let profile=profiles[level]
export let supersample=read('supersample')==='1'
let adaptive=read('adaptive')==='1',monitor=read('monitor')==='1',last=0,total=0,n=0,slow=0
export let resolution=1
export function configure(host,water){
 host.insertAdjacentHTML('beforeend','<section id="graphics"><small>Graphics quality</small><div class="row">'+profiles.map((q,i)=>'<button data-quality="'+i+'">'+q.name+'</button>').join('')+'</div><p></p><div class="row"><button id="adaptive"></button><button id="monitor"></button></div><button id="smoothEdges" class="full"></button></section>')
 const root=host.querySelector('#graphics'),auto=root.querySelector('#adaptive'),meter=root.querySelector('#monitor')
 const aa=root.querySelector('#smoothEdges')
 const refresh=()=>{
 aa.textContent='Anti-aliasing · '+(supersample?'Extra sampling':'Standard')
 root.querySelectorAll('[data-quality]').forEach((b,i)=>b.classList.toggle('on',i===level))
 root.querySelector('p').textContent=profile.info+' · up to '+profile.width+' px'
 auto.textContent='Adaptive resolution · '+(adaptive?'On':'Off')
 meter.textContent='Frame stats · '+(monitor?'On':'Off')
 }
 root.querySelectorAll('[data-quality]').forEach((b,i)=>b.onclick=()=>{
 setLevel(i);write('graphics',i);water(i>0);refresh()
 })
 aa.onclick=()=>{supersample=!supersample;write('supersample',+supersample);refresh()}
 auto.onclick=()=>{adaptive=!adaptive;resolution=1;write('adaptive',+adaptive);refresh()}
 meter.onclick=()=>{monitor=!monitor;write('monitor',+monitor);refresh()}
 refresh()
}
let stats
export function measure(now,live,canvas){
 if(!stats){stats=document.createElement('output');stats.id='frameStats';document.body.append(stats)}
 stats.hidden=!live||!monitor
 if(!live||(!adaptive&&!monitor)){last=total=n=slow=0;return}
 if(!last){last=now;return}
 const ms=now-last;last=now
 if(ms<=0||ms>3000)return
 total+=ms;slow=Math.max(slow,ms);n++
 if(total<1200)return
 const mean=total/n
 stats.textContent=(1000/mean).toFixed(1)+' fps · '+mean.toFixed(1)+' ms · peak '+Math.round(slow)+' ms · '+canvas.width+'×'+canvas.height
 if(adaptive){
 const next=resolution+(mean>32?-.08:mean<19?.04:0)
 resolution=Math.min(1,Math.max(.64,Math.round(next*100)/100))
 }
 total=n=slow=0
}
export function setLevel(i){level=i;profile=profiles[i];resolution=1}
