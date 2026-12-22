from pathlib import Path
import base64,re,json
def measures(path):
 return {a:round(float(b)) for a,b in re.findall(r'^(\w+) ([\d.]+)$',Path('/tmp/'+path).read_text(),re.M)}
before,after=map(measures,['old30','final30'])
print(before,after)
names=['dawn6','storm13','loss14','plunge14','under12','pier14','reef12','coast12']
def photo(tag):
 return 'data:image/jpeg;base64,'+base64.b64encode(Path('/tmp/'+tag+'.jpg').read_bytes()).decode()
pairs=[[photo('old30-'+key),photo('final30-'+key),before[key.rstrip('0123456789')],after[key.rstrip('0123456789')]] for key in names]
Path('../output/Visuals.html').write_text('''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Eternal Patrol: Adriatic · Sea trials</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:4vw 18px;max-width:1030px;background:#081822;color:#eee6d4;font:16px/1.5 system-ui}h1{font:42px Georgia;margin:.4em 0}small,b{font:600 13px monospace;letter-spacing:1.6px;color:#edc681;text-transform:uppercase}nav{display:flex;flex-wrap:wrap;gap:6px;margin:18px 0}button{background:#173340;color:inherit;font:inherit;border:1px solid #39616c;border-radius:4px;padding:.4em .8em;cursor:pointer}button.active{background:#f2c578;color:#142730}figure{position:relative;margin:0;aspect-ratio:16/9}img,input{position:absolute;width:100%;height:100%;margin:0;inset:0}input{opacity:0;cursor:ew-resize}figure:focus-within{outline:2px solid #f4bb74}i{position:absolute;height:100%;width:2px;background:#ffdea3}i:after{content:'↔';position:absolute;top:48%;left:-17px;border-radius:50%;background:#ffdea3;color:#123442;text-align:center;width:36px;font:24px/36px system-ui}b{position:absolute;top:10px;left:10px;background:#03131ddd;padding:7px}b+b{left:auto;right:10px}p{color:#a7c3ca}strong{color:#ace6da}section{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}article{padding:14px;background:#102732;flex:1;min-width:215px}article strong{display:block;font:25px Georgia}a{color:#e8c180}</style>
<small>Eternal Patrol: Adriatic &nbsp; / &nbsp; Sea trials</small><h1>Before and after</h1>
<p>Choose a scene and drag the dividing line. Each pair uses the same camera, simulation time, weather and random seed.</p><nav></nav>
<figure><img id="newer" alt="Updated"><img id="older" alt="Baseline"><b>Before</b><b>After</b><i></i><input aria-label="Before and after" type="range" min="0" max="100" value="50"></figure>
<section><article>Render time, ms per frame<strong id="cost"></strong></article><article>Change in time<strong id="delta"></strong></article></section>
<p id="note"></p>
<p>The left image comes from d3400d4. The right uses Cinematic with standard anti-aliasing. The wreck scene represents a new sinking that records the ship class. Older saves keep the generic wreck.</p>
<p>Staged scenes at 960 × 540 in Chromium software WebGL. Each time averages two frames after one warm-up, including a GPU readback. Lower times are faster. These short samples are sensitive to machine load. Check Frame stats in the Watch menu for performance on your device.</p>
<script>const pairs='''+json.dumps(pairs)+''';
const slider=document.querySelector('input'),nav=document.querySelector('nav')
slider.oninput=()=>{older.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)';document.querySelector('i').style.left=slider.value+'%'}
;['Sunrise','Storm','Flooding','Final plunge','Wreck','Komiža','Shoal','Coast'].forEach((label,i)=>{
 const b=document.createElement('button');nav.append(b);b.textContent=label;b.onclick=()=>{
 const [a,c,t,u]=pairs[i];older.src=a;newer.src=c;cost.textContent=t+' → '+u
 document.getElementById('delta').textContent=(u>t?'+':'')+Math.round(100*(u/t-1))+'%'
 document.getElementById('note').textContent=[
 'Check the railings and the shaded side of the conning tower.',
 'Follow the white water on the foreground wave and the reflected sky between crests.',
 'Look for loose cargo and churning water where the forward deck dips into the sea.',
 'The hull takes on a different list as the bow sinks. Foam spreads around the wreck.',
 'The freighter keeps its deckhouses, hull and damaged rigging. Look for silver fish over the casing.',
 'Compare the reflections at the quay and the colour of the shallows.',
 'Follow the shafts of light from the surface to the school of fish.',
 'Look at the boundary between the harbour water and the shoreline.'
 ][i]
 for(const x of nav.children)x.classList.toggle('active',x===b)
 }
})
nav.children[4].click();slider.oninput()
</script>''')
