import * as T from 'three'

// Independent periodic patches, in metres. The real part of each travelling
// complex spectrum is a real wave field. Its imaginary part is discarded.
const N=64, count=N*N, tau=2*Math.PI
const reverse=new Int32Array(N),sin=new Float64Array(N),cos=new Float64Array(N)
for(let i=0;i<N;i++){
 reverse[i]=(reverse[i>>1]>>1)|((i&1)<<5)
 sin[i]=Math.sin(i*tau/N);cos[i]=Math.cos(i*tau/N)
}
function transform(re,im,stride){
 for(let line=0;line<N;line++){
 const base=stride===1?line*N:line
 for(let j=0;j<N;j++)if(j<reverse[j]){
 const a=base+j*stride,b=base+reverse[j]*stride
 const x=re[a],y=im[a];re[a]=re[b];im[a]=im[b];re[b]=x;im[b]=y
 }
 for(let half=1;half<N;half*=2){
 for(let start=0;start<N;start+=2*half)for(let j=0;j<half;j++){
 const i=base+(start+j)*stride,k=i+half*stride,w=j*N/(2*half)
 const x=re[k]*cos[w]-im[k]*sin[w],y=im[k]*cos[w]+re[k]*sin[w]
 re[k]=re[i]-x;im[k]=im[i]-y;re[i]+=x;im[i]+=y
 }
 }
 }
}
function patch(length,peak,rms,gale,wind){
 const re=new Float32Array(count),im=new Float32Array(count)
 const terms=[]
 let seed=length*17419|0,variance=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)+1)/4294967297
 for(let i=0;i<count;i++){
 const x=(i%N+32)%64-32,z=((i>>6)+32)%64-32,k=Math.hypot(x,z)
 if(k<1||k>25)continue
 const dir=(x*Math.cos(wind)+z*Math.sin(wind))/k
 // Wind-aligned deep-water spectrum with a low-frequency cutoff.
 const power=Math.exp(-1.25*(peak/k)**4)/k**4*(.035+Math.max(0,dir)**5)
 const amp=Math.sqrt(-2*Math.log(rand())*power)
 if(amp<.00001)continue
 variance+=amp*amp*.5
 terms.push({i,amp,phase:rand()*tau,omega:Math.sqrt(9.81*tau*k/length)})
 }
 const pixels=new Uint8Array(count*4),texture=new T.DataTexture(pixels,N,N)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true
 let scale=0,last=-1
 function update(t,storm){
 const elapsed=t<last||t-last>1?10:t-last
 last=t
 scale=rms+(gale-rms)*storm
 const norm=scale/Math.sqrt(variance)
 re.fill(0);im.fill(0)
 for(const q of terms){
 const a=q.phase-q.omega*t
 re[q.i]=q.amp*norm*Math.cos(a);im[q.i]=q.amp*norm*Math.sin(a)
 }
 transform(re,im,1);transform(re,im,N)
 const slope=N/(2*length),decay=Math.exp(-elapsed*2.15)
 const byte=n=>Math.max(0,Math.min(255,Math.round(n)))
 for(let i=0;i<count;i++){
 const l=re[(i&~63)|((i-1)&63)],r=re[(i&~63)|((i+1)&63)]
 const b=re[(i-N)&4095],f=re[(i+N)&4095],j=i*4
 pixels[j]=byte(128+re[i]*30/scale)
 pixels[j+1]=byte(128+(r-l)*slope*300)
 pixels[j+2]=byte(128+(f-b)*slope*300)
 const fold=(4*re[i]-l-r-b-f)*slope
 pixels[j+3]=byte(Math.max(pixels[j+3]*decay,255*(fold-.091+.012*storm)*14))
 }
 texture.needsUpdate=true
 return scale
 }
 function sample(x,z){
 const u=x*N/length,v=z*N/length,a=Math.floor(u),b=Math.floor(v)
 const at=(i,j)=>re[(i&63)+N*(j&63)]
 const mix=(l,r,s)=>l+(r-l)*s
 return mix(mix(at(a,b),at(a+1,b),u-a),mix(at(a,b+1),at(a+1,b+1),u-a),v-b)
 }
 return {texture,update,sample,length}
}
export function spectrum(){
 const bands=[patch(233,4,.119,.89,.54),patch(47,4,.052,.214,.97),patch(9,4,.018,.042,.38),patch(1.73,4,.0038,.008,1.3)]
 const scales=new T.Vector4()
 return {bands,scales,update(t,storm){bands.forEach((b,i)=>scales.setComponent(i,b.update(t,storm)))},
 height(x,z){return bands[0].sample(x,z)+bands[1].sample(x,z)}}
}

// A radial grid follows the observer. Keep the texture origin in chart
// coordinates so the waves do not turn or translate with the camera.
export function makeOcean(uniforms,fragmentShader){
 const field=spectrum()
 const origin=field.bands.map(()=>new T.Vector2())
 field.bands.forEach((b,i)=>uniforms['band'+i]={value:b.texture})
 uniforms.origins={value:origin}
 uniforms.scales={value:field.scales}
 uniforms.hulls={value:Array.from({length:6},()=>new T.Vector4())}
 uniforms.drives={value:Array.from({length:6},()=>new T.Vector4())}
 uniforms.hullCount={value:0}
 const geometry=new T.PlaneGeometry(2,1,224,184)
 const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,fragmentShader,side:T.DoubleSide,
 vertexShader:oceanglsl+`
 uniform float angle,immersion,t; uniform vec4 boat;
 varying vec2 localSea;
 varying float crestHeight;
 void main(){
 float a=angle+position.x*1.59;
 float r=.25+1.6*(exp((position.y+.5)*9.85)-1.);
 vec2 q=vec2(sin(a),cos(a))*r;
 vec3 large=textureLod(band0,origins[0]+q/233.,0.).rgb;
 vec3 mid=textureLod(band1,origins[1]+q/47.,0.).rgb;
 float detail=1.-smoothstep(20.,90.,r);
 float small=textureLod(band2,origins[2]+q/9.,0.).r;
 vec3 heights=(vec3(large.x,mid.x,small)*255.-128.)*scales.xyz/30.;
 float fade=1.-smoothstep(500.,2500.,r);
 float y=(heights.x+heights.y*(1.-smoothstep(120.,480.,r))+detail*heights.z)*fade;
 q+=((large.yz*255.-128.)*.007+(mid.yz*255.-128.)*.002)*fade;
 // A moving hull lifts water near the shoulders and leaves a trough aft.
 for(int i=0;i<6;i++){
 if(i>=hullCount)break;
 vec2 st=hullSpace(i,q);
 float off=abs(st.y);
 float arc=abs(off-(1.6+.28*st.x)*drives[i].z/9.4);
 float lift=(1.-smoothstep(0.,6.,arc))*smoothstep(-2.,10.,st.x)*(1.-smoothstep(18.,96.,st.x));
 float trough=(1.-smoothstep(2.,16.,off))*(1.-smoothstep(0.,37.,abs(st.x-145.)));
 y+=drives[i].y*drives[i].x*(lift*(.94+.14*sin(st.x*.4-t*3.)+sign(st.y)*drives[i].w*9.)-.28*trough)*(1.-smoothstep(260.,790.,r));
 }
 // Player wake in boat space. The keel displaces less water as it submerges.
 if(boat.w>0.&&immersion<4.&&r<320.){
 vec2 axis=vec2(sin(boat.z),cos(boat.z)),d=q+boat.xy;
 float aft=35.-dot(d,axis),side=abs(dot(d,vec2(axis.y,-axis.x)));
 float run=max(aft-69.,0.);
 float shoulder=abs(side-min(4.,sqrt(max(0.,aft))*.98)-.13*max(0.,aft-14.));
 float wedge=(1.-smoothstep(.0,3.8,shoulder))*smoothstep(-2.,6.,aft)*(1.-smoothstep(8.,65.,aft));
 float channel=(1.-smoothstep(1.,5.+.14*run,side))*smoothstep(61.,74.,aft)*(1.-smoothstep(12.,89.,run));
 y+=boat.w*boat.w*(1.-smoothstep(.1,4.,immersion))*(.54*wedge+channel*(.13*sin(run*.66-t*3.)-.18));
 }
 localSea=q;crestHeight=y;
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition.x+q.x,y,cameraPosition.z-q.y,1.);
 }`}))
 mesh.frustumCulled=false;mesh.layers.set(1)
 return {mesh,height:field.height,update(t,storm,x,z){
 field.update(t,storm)
 field.bands.forEach((b,i)=>origin[i].set(x/b.length%1+.5/N,z/b.length%1+.5/N))
 }}
}
export const oceanglsl=`
 uniform sampler2D band0,band1,band2,band3;
 uniform vec2 origins[4];
 uniform vec4 scales;
 uniform vec4 hulls[6];
 uniform vec4 drives[6];
 uniform int hullCount;
 // Longitudinal distance aft of the stem and lateral distance in model metres.
 vec2 hullSpace(int i,vec2 point){
 vec4 h=hulls[i];
 vec2 d=(point-h.xy)/drives[i].x;
 return vec2(72.-dot(d,h.zw),dot(d,vec2(h.w,-h.z)));
 }
`
