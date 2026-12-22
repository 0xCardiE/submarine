"""Generate a self-contained frame comparison from trials.cjs captures."""
from pathlib import Path
import base64, json, statistics, re
from PIL import Image
import numpy as np
from io import BytesIO

def path(tag,scene,i):
 return Path('/tmp/'+tag+scene+str(i)+'.jpg')
def cover(tag):
 counts=[]
 for k in range(2,20):
  r,g,b=np.asarray(Image.open(path(tag,'splash',k)),int)[294:314,367:402].transpose(2,0,1)
  counts.append(int(((r>107)&(b-r>15)&(g>145)).sum()))
 return sum(v>=70 for v in counts)
def encode(p):
 out=BytesIO()
 Image.open(p).save(out,'WEBP',quality=84,method=3)
 return base64.b64encode(out.getvalue()).decode()
def cost(tag):
 return {a:round(float(b)) for a,b in re.findall(r'^(\w+) ([\d.]+)$',Path('/tmp/'+tag).read_text(),re.M)}
tags=['pre31','done31']
a,b=map(cost,tags)
records=[]
for scene,n,title,fps,caption in [
 ('splash',32,'Shell splash',10,'Watch the base of the spray from 0.2 to 1.9 s. The old plume leaves a gap. Successive jets and returning droplets now overlap.'),
 ('fire',20,'Deck fire',8,'Look for embers drifting above the forward hold, soot below it and the firelight on the sea. This staged fire is already established.'),
 ('loss',53,'Sinking',6,'Each frame samples two seconds of a 105-second sinking. Playback runs at 12×. Track the waterline and the last visible end of the hull.'),
 ('hull',1,'Ship detail',1,'Inspect the lines of rivets, patchy paint, drain pipes and window sills. This is a still frame.')]:
 records.append([title,fps,caption,a[scene],b[scene],[[encode(path(t,scene,i)) for t in tags] for i in range(n)]])
old,new=map(cover,tags)
print(a,b,old,new)
assert new>=16 and new>old
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Eternal Patrol: Adriatic • Motion trials</title>
<style>
*{box-sizing:border-box}body{background:#07171d;color:#e3e5d7;max-width:1220px;margin:auto;padding:3vw;font:16px/1.53 system-ui}h1{font:clamp(34px,5vw,63px) Georgia;margin:.12em 0}small,b{font:bold 12px monospace;text-transform:uppercase;letter-spacing:1.6px;color:#edc681}
p{color:#a7c3ca;max-width:84ch}nav,section,footer{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}
button{color:#eee6d4;background:#132e38;border:1px solid #45636d;border-radius:4px;padding:9px 16px;cursor:pointer;font:inherit}button.on{color:#07171d;background:#f1c270}figure{position:relative;margin:0;flex:1;min-width:min(100%,395px)}img{width:100%;display:block;aspect-ratio:16/9}b{position:absolute;background:#03131ded;top:7px;left:8px;padding:5px 8px}article{min-width:215px;flex:1;background:#102732;padding:16px;color:#b8cacf}strong{display:block;color:#9be2d6;font:28px Georgia}input{flex:1;accent-color:#edc681;min-width:80px}footer{align-items:center}output{font:14px monospace}h2{font:26px Georgia;margin-bottom:0}button:disabled{opacity:.5}
</style><small>Eternal Patrol: Adriatic &nbsp; / &nbsp; Sea trials 31</small><h1>One event, two renders</h1>
<nav></nav><section><figure><img alt="Baseline"><b>Before · fb930b8</b></figure><figure><img alt="Current"><b>After</b></figure></section>
<footer><button id="play">Play</button><input id="seek" type="range" min="0" aria-label="Frame"><output></output><button id="next">Step ›</button></footer>
<p id="note"></p>
<section><article>Spray at the waterline<strong>OLDCOUNT → NEWCOUNT / 18</strong>frames passing the coverage check</article><article>Hull motion<strong>72 / 72</strong>cases passed continuity checks</article><article id="cost"></article></section>
<h2>How to read the results</h2>
<p>106 matched frames per build. Both runs used the same staged ship, seed, camera and weather in Cinematic at 768 × 432. The performance figure is median time for rendering and JPEG readback on software WebGL. The hull view is a single cold frame. The viewer uses compressed WebP copies.</p>
<p>The spray check counts frames with at least 70 pale blue pixels in a 35 × 20 patch at the impact point between 0.2 and 1.9 seconds. It measures the visible connection to the sea. Other lighting or camera positions can change the result.</p>
<p>The motion test covers six classes, four headings and three hit locations. Over an 88-second sinking sampled at 60 Hz, the descent curve must move down monotonically, advance less than 0.08 model metres per step and rotate less than 0.1° per axis per step. These limits apply to the base animation, before waves and split-hull effects. They do not establish historical accuracy.</p>
<script>const scenes=DATASET;
const nav=document.querySelector('nav'),imgs=[...document.images],seek=document.querySelector('#seek'),play=document.querySelector('#play'),next=document.querySelector('#next')
let idx,frames,timer
function show(k){
 seek.value=k
 imgs.forEach((img,j)=>img.src='data:image/webp;base64,'+frames[k][j])
 document.querySelector('output').textContent=(idx===2?(3+2*k):k/scenes[idx][1]).toFixed(2)+' s'
}
function stop(){clearInterval(timer);timer=null;play.textContent='Play'}
function step(){show((+seek.value+1)%frames.length)}
play.onclick=()=>{if(timer)return stop();play.textContent='Hold';timer=setInterval(step,1000/scenes[idx][1])}
seek.oninput=()=>{stop();show(+seek.value)}
next.onclick=()=>{stop();step()}
scenes.forEach(([label,fps,note,a,b,list],i)=>{
 const btn=document.createElement('button');nav.append(btn);btn.textContent=label
 btn.onclick=()=>{stop();idx=i;frames=list;seek.max=frames.length-1
 for(const el of nav.children)el.classList.toggle('on',el===btn)
 play.disabled=next.disabled=seek.disabled=list.length===1
 document.querySelector('#note').textContent=note
 document.querySelector('#cost').innerHTML='Software render time<strong>'+a+' → '+b+' ms</strong>'+(list.length===1?'Single frame':'Median per frame')
 show(i===0?7:i===2?18:0)}
})
nav.children[0].click()
</script></html>"""
Path('../output/Trials.html').write_text(html.replace('OLDCOUNT',str(old)).replace('NEWCOUNT',str(new)).replace('DATASET',json.dumps(records)))
