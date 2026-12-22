import {sample,stopSample,travel} from './sound'
import {classes} from './ships'
const groups={
 'Gunnery and combat':{deck:'Deck gun and reload',shell:'Shell hitting steel',splash:'Shell splash',torpedo:'Torpedo detonation',charge:'Depth charge',hit:'Tanker explosion',collision:'Hull collision'},
 'Damage and rescue':{sink:'Sinking and escaping air',collapse:'Mast collapse',fire:'Fuel fire',damage:'Flooding and electrical faults',rescue:'Survivors and whistles'},
 'Propulsion and contacts':{diesel:'Diesel cylinders',screw:'Propeller and cavitation',ship:'Passing ship',hydro:'Hydrophone contact',plane:'Aircraft flyover'},
 'Dive and surroundings':{vent:'Ballast vents',pressure:'Deep hull strain',scope:'Periscope lift',rotate:'Periscope rotation',lens:'Water on the lens',wind:'Wind, rain and waves',storm:'Thunder',dock:'Harbour activity'}
}
document.body.innerHTML=`<style>
body{display:block;overflow:auto;background:radial-gradient(ellipse at top,#193943,#061419);height:100dvh}
#studio{margin:auto;padding:3vw;max-width:1080px}#studio h2{font:32px B;margin:0;color:#ffce81}
#studio .rack{display:grid;grid-template-columns:1fr 1.15fr;gap:24px;margin-top:22px}
#studio .rack>div{background:#091b22;border:1px solid #405b62;padding:18px;border-radius:6px}
#studio button{display:inline-flex;font-size:16px;padding:8px;margin:2px;white-space:normal;height:auto}
#studio label{display:grid;gap:5px;margin:14px 0;color:#92cfc6}
#studio select{padding:9px;color:inherit;background:#102832;font:14px M}
#studio h3{margin:18px 0 7px;font:18px B;text-transform:uppercase;letter-spacing:1px;color:#84c9c0}
#studio .panel{position:sticky;top:10px;align-self:start;max-height:calc(100dvh - 20px);overflow:auto}#studio output{display:block;color:#ffcd83;margin:14px 0;line-height:1.6}
@media(max-width:680px){#studio .rack{display:flex;flex-direction:column-reverse}#studio .panel{position:static;width:100%;max-height:none}}
</style><section id="studio"><div class="row"><h2>Sound review</h2><button id="review">Simulation review</button><button id="home">Menu</button></div>
<div class="rack"><div id="list"></div><div class="panel"><h2 id="name"></h2>
<label>Listening position<select id="position"><option value="bridge">Bridge</option><option value="deck">Gun deck</option><option value="scope">Periscope</option><option value="view">External camera</option><option value="engine">Machinery room</option><option value="sound">Hydrophone</option></select></label>
<label>Source distance<select id="range">${[0,50,200,500,1000,2000].map(d=>'<option value="'+d+'">'+d+' m</option>').join('')}</select></label>
<label>Listener depth<select id="level">${[0,8,25,60,100].map(d=>'<option value="'+d+'">'+d+' m</option>').join('')}</select></label>
<label>Direction<select id="side"><option value="0">Ahead</option><option value="-.85">Port</option><option value=".85">Starboard</option></select></label>
<div id="mach"><label>Vessel<select id="vessel">${classes.map((v,i)=>'<option value="'+i+'">'+v.name+'</option>').join('')}</select></label>
<label>Shaft speed<select id="rpm"><option value="1">Cruise</option><option value=".68">Slow</option><option value="1.55">Full</option></select></label><input id="fault" type="checkbox"> Damaged shaft</div>
<output id="report"></output><button class="gold" id="listen">▶ Play</button><button id="silence">Stop</button>
<p>Choose a sound, set the listening conditions and press Play. Change one setting and replay to compare.</p></div></div></section>`
const el=(s):any=>document.getElementById(s)
let id='shell'
function select(key){
 stopSample();id=key
 for(const b of el('list').querySelectorAll('button'))b.classList.toggle('on',b.id===key)
 el('name').textContent=el(key).textContent
 el('vessel').parentElement.hidden=key==='diesel'
 el('mach').hidden=!['ship','hydro','diesel','screw'].includes(key)
 info()
}
function info(){
 el('report').textContent='Arrival · '+travel(+el('range').value,+el('level').value).toFixed(2)+' s  /  '+(+el('level').value>1?'water':'air')
}
for(const [title,entries] of Object.entries(groups)){
 const head=document.createElement('h3');head.textContent=title;el('list').append(head)
 for(const [key,name] of Object.entries(entries)){
 const b=document.createElement('button');b.id=key;b.textContent=name;b.onclick=()=>select(key);el('list').append(b)
 }
}
el('studio').onchange=info
el('listen').onclick=()=>sample(id,+el('range').value,+el('side').value,+el('level').value,el('position').value,+el('vessel').value,+el('rpm').value,el('fault').checked)
el('silence').onclick=stopSample
el('home').onclick=()=>{location.hash='';location.reload()}
el('review').onclick=()=>{location.hash='review';location.reload()}
select(id)
