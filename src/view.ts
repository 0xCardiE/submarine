import {wreckage} from './wreckage'
import {warView} from './warView'
import {details} from './details'
import {surfaceLife} from './surfaceLife'
import {propulsion,screwAngle} from './propulsion'
import {damagedMesh,lost,attached} from './breakage'
import {barrelReach} from './gunner'
import {swimmer} from './rescue'
import {tornSteel} from './steel'
import {hullPose,bedField} from './resting'
import {airScene,lineOfSight} from './airview'
import {recoil as flakKick} from './flak'
import {shellPoint} from './shell'
import {casualty} from './damage'
import {profile,level,resolution,supersample} from './graphics'
import {crossings} from './adriatic'
import {penView} from './pens'
import {watchmen} from './life'
import {headlands,seabed} from './scenery'
import {relief} from './coast'
import {classes} from './ships'
import {makeOcean,oceanglsl} from './ocean'
import {shipEffects,breeze} from './foundering'
import {deckModel} from './deck'
import {littoral} from './marine'
import {land,bottom,ports} from './world'
import {vessel} from './vessel'
import {duration,shipSpeed} from './encounter'
import {portsView} from './harbour'
import {heave} from './conditions'
import * as T from 'three'
import {distantHull,shipModel,sizeOf,funnel,floatShip,settleHull} from './fleet'
export const rad=Math.PI/180
const surfaceEffects=`
 // Small remnants of breakers sit in the water after their crests pass.
 // Keep the patch centres in chart space. Local coordinates preserve
 // centimetre detail even hundreds of kilometres from the map origin.
 if(sightSea>.5&&z<310.){
 vec2 metre=direction*z;
 vec2 wind=mat2(.8,-.6,.6,.8)*metre+driftOrigin;
 float footprint=max(length(dFdx(metre)),length(dFdy(metre)));
 float resolveFoam=(1.-smoothstep(.26,1.6,footprint))*(1.-smoothstep(80.,310.,z));
 vec2 patchCoord=wind*vec2(.5,.25);
 float swath=n(patchCoord*.5);
 float bend=n(patchCoord+swath*1.7);
 vec2 strand=wind*vec2(2.,.5)+vec2(1.7*bend,swath);
 float veil=n(strand);
 float wash=n(wind*vec2(4.,2.)+bend*2.);
 float pores=mix(n(wind*vec2(16.,8.)+vec2(bend,veil)),.5,smoothstep(.04,.23,footprint));
 float drift=swath*.34+bend*.29+veil*.37;
 // Residual foam collects in branching ribbons. Break up each
 // ribbon without sliding its silhouette along with the wave phase.
 float line=abs(bend-.56+.13*(veil-.5)+.07*(wash-.5));
 float seam=(1.-smoothstep(.012,.097,line))*smoothstep(.52,.81,swath);
 float film=smoothstep(.57,.81,drift+.04*storm);
 float froth=smoothstep(.46,.79,wash*.6+pores*.4+.17*(veil-.5));
 float lace=film*(.18+.82*froth)+seam*(.31+.51*froth);
 float beads=smoothstep(.73,.92,pores*.64+wash*.36)*smoothstep(.51,.68,drift);
 vec3 silver=vec3(.78,.89,.91)*(.18+.82*day)*(1.-storm*.22);
 c*=1.+resolveFoam*(.19*(swath-.5)+.12*(bend-.5));
 c=mix(c,silver,resolveFoam*min(.88,lace+.53*beads));
 }

 for(int j=0;j<3;j++){
 vec4 size=extent[j];
 if(size.w<=0.)break;
 vec4 hull=foundering[j];
 vec2 d=direction*z-hull.xy;
 vec2 local=vec2(dot(d,hull.zw),dot(d,vec2(hull.w,-hull.z)));
 float r=length(local/size.xy);
 if(r<1.6){
 float churn=f(local*.15+vec2(.31,-.34)*t+yy*.31);
 float lace=n(local*1.35+t*.3)*.51+yy2*.37;
 float wash=(1.-smoothstep(.46,1.28,r+churn*.46-.23))*size.w;
 float ripple=.5+.5*cos(r*31.-t*3.+churn*5.);
 c=mix(c,vec3(.035,.38,.43)*(.26+.74*day),wash*.32);
 c=mix(c,vec3(.85,.96,.96)*(.22+.78*day),wash*.56*smoothstep(.98,1.61,churn+lace+ripple*.21));
 }
 }
 for(int j=0;j<3;j++){
 vec4 fire=hearth[j];
 if(fire.w<=0.)break;
 float along=dot(fire.xy,direction);
 if(along<z||along-z>135.)continue;
 float beam=dot(fire.xy,vec2(direction.y,-direction.x));
 float width=fire.z+.13*(along-z);
 float warmth=exp(-abs(beam+(yy-.5)*width)*2./width-(along-z)*.025);
 float poolGlow=exp(-length(vec2(beam,along-z))*.082);
 c+=vec3(.62,.19,.026)*fire.w*poolGlow*(.38+.62*yy);
 c+=vec3(.98,.33,.041)*fire.w*warmth*smoothstep(.35,.8,yy2*.65+yy*.45);
 }
 for(int oi=0;oi<6;oi++){
 vec4 oil=pools[oi];if(oil.w<=0.)break;
 vec2 v=direction*z-oil.xy;
 float stain=1.-smoothstep(.59,1.08,length(v*vec2(.78,1.26))/oil.z+.43*(f(v*.108)-.5));
 c=mix(c,c*.32+vec3(.039,.015,.057)+.029*cos(vec3(0.,2.,4.)+yy*14.),stain*oil.w);
 }
 if(dot(pen.zw,pen.zw)>.5){
 vec2 v=direction*z-pen.xy;
 float along=dot(v,pen.zw),side=abs(dot(v,vec2(pen.w,-pen.z)));
 float shade=(1.-smoothstep(100.,119.,along))*(1.-smoothstep(9.,14.,side));
 float light=exp(-abs(mod(along+6.+2.*(yy-.5),12.)-6.)*.73);
 c*=1.-.81*shade;
 c+=vec3(.79,.408,.126)*light*shade*smoothstep(1.,9.,side)*smoothstep(.26,.64,yy2);
 }
 for(int i=0;i<6;i++){
 if(i>=hullCount)break;
 vec2 st=hullSpace(i,direction*z);
 float speed=drives[i].y;
 float aft=st.x,beam=abs(st.y);
 if(aft< -5.||aft>410.||beam>99.)continue;
 float run=max(0.,aft-144.);
 float fan=abs(beam-(1.6+.28*aft)*drives[i].z/9.4);
 float bow=(1.-smoothstep(.2,3.8+.027*abs(aft),fan))*smoothstep(-3.,9.,aft)*(1.-smoothstep(24.,156.,aft));
 float wake=1.-smoothstep(.25,4.2+.034*run,abs(beam-4.-.24*run));
 float churn=(1.-smoothstep(1.,8.+.085*run,beam))*(.74+.26*cos(.35*beam));
 float wash=smoothstep(131.,154.,aft)*(churn+.78*wake)*(1.-smoothstep(0.,65.+55.*speed,run));
 float margin=drives[i].z*pow(max(0.,1.-pow(abs(aft-72.)/74.,3.)),.93);
 float shoulder=(1.-smoothstep(.1,2.7,abs(beam-margin)))*(1.-smoothstep(55.,75.,abs(aft-72.)));
 float heel=clamp(1.+sign(st.y)*drives[i].w*12.,.72,1.28);
 float froth=clamp(speed*(bow*1.52*heel+wash+shoulder*heel),0.,1.);
 if(froth>.001){
 vec2 drift=st-vec2(t*5.,0.);
 float holes=n(drift*.34)+.42*n(drift*1.7)+.12*sin(.4*aft-.89*beam-t);
 float plume=mix(.37,smoothstep(.22,.96,holes),1.-smoothstep(400.,1700.,z));
 c=mix(c,vec3(.78,.93,.95)*(.24+.76*day),froth*(.23+.72*plume));
 }
 }
 if(storm>.24&&z<85.){
 vec2 cell=(direction*z+worldEye)*1.6;
 float seed=fract(137.*n(floor(cell)*.739));
 float life=fract(t*2.7+seed*37.);
 vec2 drop=fract(cell)-.5+.14*sin(vec2(53.,77.)*seed);
 float rim=1.-smoothstep(.012,.074,abs(length(drop)-.34*life));
 c+=vec3(.12,.15,.16)*smoothstep(.3,1.,storm)*day*rim*step(.54,seed)*(1.-life)*(1.-smoothstep(15.,85.,z));
 }
 if(boat.w>0.||exterior>.5){
 vec2 vpos=direction*z+boat.xy;
 vec2 forward=vec2(sin(boat.z),cos(boat.z));
 float station=dot(vpos,forward),off=abs(dot(vpos,vec2(forward.y,-forward.x)));
 if(exterior>.5){
 float hull=length(vec2(station/35.,off/3.5))+.26*(yy-.5)+.19*(yy2-.5);
 c=mix(c,vec3(.006,.039,.05)*(.3+.7*day),.68*(1.-smoothstep(.58,1.22,hull)));
 }
 float flow=clamp(35.-station,0.,160.);
 float edge=clamp(sqrt(flow)*.83,0.,3.7);
 float water=abs(off-edge)+1.2*(yy-.5);
 float side=(1.-smoothstep(.0,1.9,water))*(1.-smoothstep(27.,39.,abs(station)));
 float stern=(1.-smoothstep(2.,11.,off))*(1.-smoothstep(-39.,-25.,station)) * smoothstep(-132.,-40.,station);
 float ripple=abs(off-flow*.17);
 float curl=(1.-smoothstep(.4,2.1,ripple))*smoothstep(1.,16.,flow)*(1.-smoothstep(22.,104.,flow));
 float slip=station+foamTravel;
 float lateral=dot(vpos,vec2(forward.y,-forward.x));
 float laceNoise=f(vec2(lateral*1.8,slip*.53)+yy2);
 float turbulence=.53*f(vec2(lateral,slip)*.71)+.47*laceNoise;
 float bow=(1.-smoothstep(.05,1.3,abs(off-edge-.5)))*smoothstep(20.,34.,station)*(1.-smoothstep(34.,37.,station));
 float froth=(1.-smoothstep(.35,2.7,abs(off-3.2-.027*max(0.,-station-35.))))*smoothstep(-143.,-48.,station)*(1.-smoothstep(-36.,-30.,station));
 float age=max(0.,-station-33.);
 float twist=sin(age*.94-t*4.2)*.37;
 float jet=abs(off-2.22-twist);
 float screws=(1.-smoothstep(.3,1.4+.081*age,jet))*smoothstep(0.,3.,age)*(1.-smoothstep(6.,62.,age));
 float ridge=off-flow*.245+.62*(laceNoise-.5);
 float fan=smoothstep(3.,21.,flow)*(1.-smoothstep(42.,152.,flow));
 float crestLine=fan*(1.-smoothstep(.1,2.4,abs(ridge)))*(.4+laceNoise);
 float waves=fan*smoothstep(.72,1.,sin(ridge*2.4+slip*.22+yy))*smoothstep(-6.,0.,ridge)*(1.-smoothstep(0.,8.,ridge));
 float fringe=(1.-smoothstep(.1,3.4,abs(off-edge-.9)))*(1.-smoothstep(25.,37.,abs(station)));
 float trail=(1.-smoothstep(42.,75.,-station))*(side*.76+.38*stern+.52*curl+bow*1.65+froth*.73+screws*1.23+crestLine+.48*waves+fringe*laceNoise);
 c=mix(c,vec3(.11,.52,.52)*(.3+.7*day),boat.w*.46*min(1.,trail)*(1.-smoothstep(.3,2.,immersion)));
 float aft=.8-station;
 float feather=(1.-smoothstep(.02,.38+.025*abs(aft),abs(off-.15-.19*aft)))*smoothstep(-.4,.4,aft)*(1.-smoothstep(1.,17.,aft));
 trail=mix(trail,feather*2.6,smoothstep(.15,2.,immersion));
 c+=vec3(.012,.43,.58)*(1.-day)*boat.w*min(trail,1.)*smoothstep(.49,.76,turbulence);
 c=mix(c,vec3(.76,.92,.92)*(.32+.68*day),clamp(trail*smoothstep(.31,.77,turbulence+.38*(yy2-.5))*boat.w,0.,.92));
 }
 for(int id=0;id<5;id++){
 vec4 trail=wakes[id],track=courses[id];
 if(trail.x>0.){
 vec2 rel=direction*z-track.xy;
 float along=dot(rel,track.zw);
 float across=dot(rel,vec2(track.w,-track.z));
 float back=trail.x-along;
 float age=back/max(1.,trail.y);
 float fade=smoothstep(.0,5.,along)*(1.-smoothstep(.15,1.08,age))*smoothstep(-2.,1.,back);
 if(fade>0.){
 float grain=f(vec2(across*2.,along*.74)+vec2(t*.54,-t*.83));
 float turbulence=(grain-.5)*(.55+age*3.)+(yy-.5)*.51;
 float halfWidth=.24+age*1.6+.003*z;
 float offset=trail.w>.5?.013*along+.57:0.;
 float crossTrack=abs(abs(across+turbulence)-offset)/halfWidth;
 float curl=1.-smoothstep(.07,.67,abs(crossTrack-.91));
 float middle=1.-smoothstep(.18,1.15,crossTrack);
 float bubbles=smoothstep(.23,.82,grain*.54+yy2*.29+yy*.31);
 float core=exp(-abs(back)*.19)*middle;
 float froth=clamp((curl*.8+middle*.52+core)*bubbles,0.,1.);
 c=mix(c,vec3(.14,.46,.48)*(.3+.7*day),middle*.57*fade*trail.z);
 c=mix(c,vec3(.88,.97,1.)*(.44+.56*day),froth*fade*trail.z);
 }
 }
 }
 // Rings from the plunge spread across the surface in world metres.
 for(int i=0;i<4;i++){
 vec4 pulse=rollers[i];
 if(pulse.w>0.){
 float radius=length(direction*z-pulse.xy);
 float ridge=radius-pulse.z+(yy-.5)*8.+(yy2-.5)*3.;
 float foamLine=1.-smoothstep(.2,6.,abs(ridge));
 float trough=1.-smoothstep(1.,9.,abs(ridge+8.));
 c*=1.-.4*trough*pulse.w;
 c=mix(c,vec3(.8,.94,.98)*(.39+.61*day),foamLine*pulse.w*(.51+.43*r));
 }
 }
 if(splash.z>0.){
 float radius=length(direction*z-splash.xy);
 float dist=radius/(.44+sqrt(splash.z)*7.5);
 float lace=f((direction*z-splash.xy)*.74+yy*.31-t*.33);
 float crown=1.-smoothstep(.48,1.33,dist+.47*(lace-.5));
 c=mix(c,vec3(.75,.91,.94)*(.26+.74*day),crown*(1.-smoothstep(1.,4.,splash.z))*smoothstep(.3,.93,lace+yy2*.43));
 float ring=abs(radius-6.*sqrt(splash.z*2.)+(yy-.5)*3.);
 float churn=(1.-smoothstep(.2,4.+splash.z*2.,radius))*(1.-smoothstep(.5,3.8,splash.z));
 c=mix(c,vec3(.79,.9,.91)*(.4+.6*day),churn*smoothstep(.15,.69,yy2));
 c=mix(c,vec3(.84,.93,.97)*(.4+.6*day),(1.-smoothstep(.0,2.4,ring))*(1.-splash.z/4.)*r);
 }
`
const shared=`
uniform float spectral;
uniform float tiltUp,cover,slices;uniform vec4 skyDrift;uniform float t,ar,angle,spread,sun,light,offset,sub,elevation,eye,storm,day,swell;
uniform sampler2D tex,mirror;
uniform float mist,immersion,optics,sightSea;uniform vec2 driftOrigin;
uniform float exterior;uniform vec4 courses[5],wakes[5];
uniform vec4 hearth[3];
uniform vec4 foundering[3],extent[3];
uniform float foamTravel;uniform vec4 boat,rollers[4],pen;


uniform vec3 splash;uniform vec4 pools[6];
uniform vec2 worldEye;
float n(vec2 p){return texture2D(tex,p/256.).r;}
float f(vec2 p){return n(p)*.49+n(p*2.08)*.26+n(p*4.3)*.14+n(p*8.6)*.07+n(p*17.4)*.04;}
float wave(vec2 p){
 return f(p+vec2(t*.28,t*.54))+.4*f(p*2.6-vec2(t*.2,t*.83));}
`
const shader=shared+oceanglsl+`
varying vec2 v;
void main(){
 vec2 uv=vec2(v.x-.5,(v.y-.447-offset)*ar)*spread;
 // The flak sight tips the whole camera, so look along the tilted ray.
 if(tiltUp>0.)uv=vec2(uv.x,uv.y*cos(tiltUp)+sin(tiltUp))/max(.03,cos(tiltUp)-uv.y*sin(tiltUp));
 float a=angle+atan(uv.x),h=uv.y/sqrt(1.+uv.x*uv.x);
 float x=sin(a-sun),sx=length(vec2(x,1.-cos(a-sun)));
 float d=length(vec2(sx,h-elevation));
 vec3 amber=vec3(1.,.51,.21),cream=vec3(1.,.86,.52);
 vec3 c=mix(vec3(1.,.65,.39),vec3(.10,.196,.31),smoothstep(.015,.245,h));
 c=mix(c,vec3(.43,.58,.65),.52*smoothstep(.15,1.3,sx));
 vec2 p=vec2(sin(a)*5.+cos(a)*3.,h*18.);
 // Cumulus fill a slab above the sea. March the view ray through it, so near
 // clouds show their undersides and far ones close up towards the horizon.
 vec2 ray=vec2(sin(a),cos(a)),toSun=vec2(sin(sun),cos(sun));
 float up=max(h,0.),alpha=0.,edge=0.,low=.5,grey=0.;
 vec2 dome=ray/(up+.19);
 if(h>-.004){
 float through=1.,limit=mix(.63,.33,cover),jitter=n(gl_FragCoord.xy+.5);
 float slant=1.55/(up+.085);
 for(int k=0;k<22;k++){
 if(float(k)>=slices)break;
 float y=(float(k)+jitter)/slices;
 vec2 q=ray*slant*(1.+.27*y)+skyDrift.xy;
 float mass=n(q*.83)*.56+n(q*1.94+skyDrift.zw)*.27+n(q*4.3-skyDrift.zw)*.17;
 low=k==0?mass:low;
 // Flat bases, domed tops, and wisps where the edge is thin.
 float body=mass-limit-.20*y*y-.035*(1.-smoothstep(0.,.13,y));
 if(body<=0.)continue;
 // Drift the detail with height, so slices never repeat the same ragged edge.
 float fine=mix(n(q*7.3+vec2(y*2.6,-y*1.9)+skyDrift.zw*2.)*.62+n(q*16.+vec2(-y*4.1,y*5.3))*.38,.5,smoothstep(5.,13.,slant));
 float dense=smoothstep(.0,.13,body-.075*fine);
 float part=1.-exp(-dense*11./slices);
 vec2 s=q+toSun*.34;
 float shade=n(s*.83)*.56+n(s*1.94+skyDrift.zw)*.44-limit;
 float lit=exp(-max(0.,shade)*4.6)*(.52+.48*y)+.11*fine;
 edge+=through*part*clamp(lit,0.,1.);
 through*=1.-part;
 if(through<.03)break;
 }
 alpha=1.-through;edge/=max(alpha,.02);
 grey=1.-edge;
 }
 // High ice cloud, combed out by a faster wind.
 vec2 high=dome*1.3+skyDrift.xy*.42;
 vec2 comb=vec2(high.x*.55+high.y*.35,high.y*2.3-high.x*1.4);
 float cirrus=f(comb+.55*n(high*.8));
 float veil=smoothstep(.46,.78,cirrus)*smoothstep(.36,.62,n(high*.37+7.))*smoothstep(.03,.2,h)*(.5+.3*cover);
 // Distance swallows the lowest band in haze.
 float bank=alpha*smoothstep(-.004,.05,h);
 float clouds=mix(.46,.74-.12*edge,bank);
 float silver=bank*(1.-bank)*3.*exp(-d*3.);
 // Low sun: ice catches the light first, then the edges and undersides facing it.
 float facing=exp(-sx*1.15);
 c=mix(c,mix(vec3(.93,.66,.55),vec3(1.,.74,.45),facing),veil*.62);
 vec3 dusky=mix(vec3(.60,.42,.39),vec3(.145,.195,.265),smoothstep(.02,.22,h));
 c=mix(c,mix(dusky,mix(vec3(.80,.55,.48),vec3(1.,.64,.35),facing),edge*edge*1.15),bank*.93);
 c+=amber*.48*exp(-d*8.)+cream*.76*exp(-d*36.);
 c=mix(c,vec3(1.,1.,.9),1.-smoothstep(.018,.0195,d));

 float noon=smoothstep(.15,.72,elevation);
 vec3 blueSky=mix(vec3(.79,.88,.92),vec3(.135,.39,.61),smoothstep(.0,.42,h));
 vec3 cloudColour=mix(mix(vec3(.50,.58,.67),vec3(.36,.42,.50),cover),vec3(1.,.985,.95),smoothstep(.12,.86,edge));
 // Far cloud takes on the colour of the air in front of it.
 cloudColour=mix(vec3(.76,.84,.88),cloudColour,smoothstep(-.01,.16,h));
 blueSky=mix(blueSky,vec3(.93,.96,.98),veil*.7);
 blueSky+=vec3(.30,.27,.20)*exp(-d*3.4)+vec3(.9,.86,.7)*exp(-d*17.);
 blueSky=mix(blueSky,vec3(1.,1.,.96),1.-smoothstep(.019,.024,d));
 c=mix(c,mix(blueSky,cloudColour,bank),noon*.94);
 c+=vec3(.97,.44,.17)*bank*edge*.16*facing*(1.-noon);
 vec3 night=mix(vec3(.16,.233,.31),vec3(.012,.036,.088),smoothstep(0.,.43,h));
 vec2 stars=vec2(a,h)*255.;
 float seed=n(floor(stars)+.5);
 float star=step(.994,seed)*(1.-smoothstep(.01,.17,length(fract(stars)-.5)));
 // Stars near the horizon shimmer through more air.
 star*=.72+.28*sin(t*(2.1+fract(seed*991.)*4.)+seed*6283.)*(1.-.7*smoothstep(.1,.7,h));
 float moon=length(vec2(sx,h-.155));
 float galaxy=exp(-abs(h-.23-.18*sin(a*2.))*16.);
 vec2 dust=vec2(sin(a)*17.,h*29.);
 night+=galaxy*vec3(.21,.17,.26)*pow(f(dust),2.)+.5*galaxy*step(.987,n(floor(stars*2.8)));
 night+=vec3(.65,.83,1.)*(star*(1.-smoothstep(.016,.014,moon))+(.86-.3*smoothstep(.45,.62,n(vec2(x,h)*330.)))*(1.-smoothstep(.0142,.0152,moon))+.28*exp(-moon*22.));
 night=mix(night,vec3(.17,.21,.27),veil*.22);
 night=mix(night,mix(vec3(.035,.055,.088),vec3(.105,.142,.195),edge)+vec3(.24,.27,.31)*edge*exp(-moon*4.5),bank*.93);
 c=mix(night,c,day);
 c+=vec3(.98,.77,.53)*silver*day;
 vec3 squall=mix(vec3(.52,.62,.65),vec3(.12,.19,.24),smoothstep(.02,.31,h))+(low-.5)*.42-.10*grey*bank;
 float curtainDensity=n(vec2(sin(a)*4.7+cos(a)*2.+.018*t,.55+cos(a)*3.1));
 float rainVeil=smoothstep(.47,.86,curtainDensity)*smoothstep(.24,.91,storm)*(1.-smoothstep(.01,.32,h));
 float sheets=f(vec2(a*128.+h*38.-t*.52,h*2.+t*.26));
 float bolt=abs(sin(a-1.66)+.037*(n(vec2(floor(h*146.),3.))-.5)+.07*sin(22.*h));
 c=mix(c,(squall+vec3(.24,.23,.21)*(edge-.55)*bank)*(.21+.79*day),smoothstep(.05,.88,storm));
 c=mix(c,vec3(.32,.39,.45)*(.24+.76*day),rainVeil*(.48+.38*sheets));
 c+=swell*(1.-smoothstep(.0008,.006,bolt))*vec3(3.,3.,5.);
 float curtain=smoothstep(.45,.74,low+.09*n((dome*1.19+skyDrift.xy)*vec2(14.,1.4)));
 c=mix(c,vec3(.37,.45,.51)*(.21+.79*day),storm*curtain*(1.-smoothstep(.0,.21,h))*.62);
 if(h<0.&&spectral<.5&&sub<.5){
 float z=eye/max(-h,.0003);
 // Superimposed deep-water swells of different wavelengths.
 vec2 direction=vec2(sin(a),cos(a));
 vec2 sea=direction*z+worldEye;
 vec2 seaPoint=sea;
 float longA=dot(seaPoint,vec2(.034,.021))-t*.83;
 float longB=dot(seaPoint,vec2(.017,-.057))-t*1.01;
 float longC=dot(seaPoint,vec2(.09,.016))-t*1.39;
 float swell1=dot(sea,vec2(.51,.21))-t*2.32;
 float swell2=dot(sea,vec2(-.18,.81))-t*2.86;
 float swell3=dot(sea,vec2(.26,-.04))-t*1.6;
 float lift=(.03+.16*storm)*(sin(swell1)+.46*sin(swell2)+1.4*sin(swell3));
 z*=1.-lift/eye*(1.-smoothstep(24.,85.,z));
 // Keep wave phases in chart coordinates at every magnification.
 float crest=sin(dot(sea,vec2(.38,.57))-t*1.9+sin(swell3)*.9)+.55*sin(dot(sea,vec2(-1.22,.96))+t*2.52);
 // Favour coherent wave faces over unresolved ripples in the distance.
 float resolve=optics*(1.-smoothstep(80.,290.,z));
 float irregular=n(sea*.105+vec2(.016,-.026)*t)+.53*n(sea*.29);
 vec2 patchUV=sea*.31+vec2(.04,-.07)*t;
 float chop=n(patchUV)+.44*n(patchUV*2.45);
 float roll=dot(sea,vec2(.36,.76))-2.62*t+1.23*sin(dot(sea,vec2(.37,-.084))+.45*t)+chop*1.14+irregular*4.2;
 float crossSea=dot(sea,vec2(-.66,.35))+.91*t+.8*sin(swell3)+irregular*3.;
 float face=sin(roll)+.45*sin(crossSea)+.5*(chop-.7);
 float breaking=smoothstep(.72,1.42,face);

 z*=1.+.054*storm*crest*(1.-smoothstep(12.,65.,z));
 vec2 dir=vec2(sin(a),cos(a));
 vec2 pp=dir*z+worldEye;
 float far=exp(h*12.);
 float calm=1.-smoothstep(45.,350.,z);
 float detail=1.-smoothstep(12.,125.,z);
 vec2 wp=mat2(.79,.613,-.613,.79)*pp*1.35;
 float r=n(wp*.74+vec2(.27*t,.11*t));
 vec2 uv1=wp*.95+vec2(-.37*t,.18*t)+r*.64;
 vec2 uv2=mat2(.75,-.66,.66,.75)*wp*3.5+vec2(.27*t,-.73*t)+r*.91;
 float yy=n(uv1),yy2=n(uv2);
 vec2 slope=vec2(n(uv1+vec2(.32,0.)),n(uv1+vec2(0.,.32)))-yy;
 slope+=.53*detail*(vec2(n(uv2+vec2(.39,0.)),n(uv2+vec2(0.,.39)))-yy2);
 vec2 rip=pp*vec2(4.,14.)+vec2(t*.57,t*1.48)+yy;
 slope+=.32*detail*detail*(vec2(n(rip),n(rip+.36))-.5);
 slope*=.23+.72*detail;
 slope+=(vec2(n(pp*.12+t*.12),n(pp*.21-t*.18))-.5)*.17;
 slope+=(.11+.69*storm)*(vec2(.034,.021)*cos(longA)+.56*vec2(.017,-.057)*cos(longB)-.27*vec2(.09,.016)*sin(longC))*(1.-smoothstep(180.,850.,z));
 slope*=1.-.24*resolve;
 slope+=resolve*(.065+.06*storm)*(vec2(.36,.76)*cos(roll)+vec2(-.34,.19)*cos(crossSea));
 slope+=storm*vec2(.085*sin(swell2),.125*crest)*calm;
 slope+=calm*(.055+.12*storm)*(vec2(.51,.21)*cos(swell1)+vec2(-.11,.48)*cos(swell2)+vec2(.37,-.07)*cos(swell3));
 vec3 N=normalize(vec3(slope.x,1.,slope.y));
 vec3 refl=reflect(normalize(vec3(dir.x,h,dir.y)),N);
 float spec=dot(refl,normalize(vec3(sin(sun),elevation,cos(sun))));
 float br=smoothstep(-.2,.35,refl.y+h*.75);
 vec3 deep=vec3(.014,.083,.118),blue=vec3(.33,.51,.61);
 c=mix(deep,blue,br*(.55+.33*far))+.035*(r-.5);
 c+=vec3(.025,.11,.115)*smoothstep(.59,.9,r)*(1.-far);
 float gold=exp(-sx*5.)*(1.-storm)*(1.-noon);
 c+=vec3(.64,.32,.17)*br*gold*(.56+.44*far)+vec3(.175,.074,.042)*(1.-storm)*(1.-noon)*br;
 spec*=1.-.16*storm;
 c+=vec3(1.,.61,.26)*pow(max(0.,spec),110.)*1.65;
 c+=vec3(1.,.94,.76)*pow(max(0.,spec),830.)*2.;
 c=mix(c,vec3(.325,.467,.54)+amber*gold*.34,1.-smoothstep(0.,.028,-h));
 // Broken crests travel past the observer in world space, even with a fixed horizon.
 float comb=sin(dot(seaPoint,vec2(.34,.21))-t*.74+1.6*n(seaPoint*.28));
 float flecks=smoothstep(.72,.93,n(seaPoint*.66+vec2(.23*t,.12*t))+.17*(yy2-.5));
 c=mix(c,vec3(.76,.87,.91),.69*flecks*smoothstep(.65,.97,comb)*(1.-smoothstep(26.,135.,z)));
 // Broken foam and glints ride the moving ridge, fading before the horizon.
 float lace=n(sea*vec2(2.6,.93)+vec2(.05,-.09)*t);
 float spindrift=f(sea*vec2(4.6,2.7)+vec2(.22,-.4)*t);
 float whitecap=smoothstep(.71,.95,spindrift+.33*chop)*smoothstep(.2,.82,face);
 c=mix(c,vec3(.76,.87,.91),resolve*.51*whitecap);
 float cap=breaking*smoothstep(.49,.85,.67*lace+.29*chop+.14*yy);
 c*=1.+resolve*(.16*face-.05);
 c=mix(c,vec3(.75,.875,.91),resolve*(.04*breaking+.49*cap));
 float foam=smoothstep(1.02,1.52,crest+.43*(yy2-.5))*smoothstep(.38,.96,storm)*calm;
 c=mix(c,vec3(.7,.82,.84),foam*.75);
 c=mix(c*.28+vec3(.005,.028,.052)+vec3(.18,.29,.45)*gold*br,c,day);
 float lunar=max(0.,dot(refl,normalize(vec3(sin(sun),.155,cos(sun)))));
 c+=vec3(.47,.68,.94)*(1.-day)*(1.-storm)*(.6*pow(lunar,95.)+pow(lunar,610.));
 c=mix(c,vec3(.48,.58,.64)*(.19+.81*day),storm*exp(h*19.));
 vec2 samplePt=vec2(v.x,1.-v.y)+slope*(.013+abs(h)*.93);
 samplePt.y+=slope.y*min(.32,abs(h)*3.2);
 vec4 mirrored=texture2D(mirror,samplePt);
 float weight=(1.-smoothstep(.0,.16,-h))*.41*mirrored.a;
 c=mix(c,pow(max(mirrored.rgb,vec3(0.)),vec3(.455)),weight);
${surfaceEffects}
 }
 c=mix(c,vec3(.67,.75,.80)*(.26+.74*day),mist*exp(-abs(h)*6.)*smoothstep(.0,560.,eye/max(.0001,-h)));
 c+=vec3(.44,.55,.69)*swell;
 c+=.038*(n(gl_FragCoord.xy)-.5);
 if(sub>0.) {
 vec2 l=vec2(v.x*8.,v.y*2.);
 float rays=f(l+vec2(.04*t,v.y*.3));
 c=mix(vec3(.008,.045,.089),vec3(.05,.46,.54),pow(v.y,2.)*(.25+rays));
 c+=.095*smoothstep(.86,1.,n(v*vec2(145.,195.)-vec2(0.,t*3.)));
 c+=vec3(.072,.138,.152)*smoothstep(.72,1.,v.y)*(.74+sin(v.x*8.+t*.21)*.24);
 c+=vec3(.19,.21,.16)*smoothstep(.95,.995,n(v*vec2(280.,155.)+vec2(-t*1.72,t*.5)));
 if(spectral>.5){
 // View the moving ceiling through the water column. Fade its contrast
 // and the scattered light with the distance to the surface.
 float depth=max(1.,immersion-eye);
 vec2 p=vec2(sin(a),cos(a))*depth/max(.08,h+.16);
 vec4 broad=texture2D(band0,origins[0]+p/233.);
 vec4 chop=texture2D(band1,origins[1]+p/47.);
 float beam=smoothstep(.35,.68,chop.r*.46+broad.r*.54);
 float lightPath=exp(-depth*.028)*(.14+.86*day);
 float ceiling=smoothstep(-.05,.42,h);
 float column=(v.x-.5)*spread/(.8+v.y)+angle*.37+.026*sin(t*.4);
 float shafts=pow(n(vec2(column*49.,t*.11)),3.)*.52+pow(n(vec2(column*137.,t*.17)),3.)*.23;
 c+=vec3(.15,.37,.36)*shafts*lightPath*smoothstep(.16,1.,v.y);
 c*=.77+.2*day;
 c+=vec3(.18,.46,.49)*lightPath*(ceiling*(.16+beam*.65)+.36*rays*beam);
 c+=vec3(.26,.39,.39)*lightPath*pow(beam,6.)*ceiling;
 }
 c=mix(vec3(.08235,.27843,.33725),c,smoothstep(-.19,.17,h));
 }
 gl_FragColor=vec4(c,1.);
}`
const waves=shared+oceanglsl+`
 uniform sampler2D shoreTex;
 uniform vec2 shoreOrigin;
 varying vec2 localSea;
 varying float crestHeight;
 uniform vec2 viewport;
 void main(){
 vec2 v=gl_FragCoord.xy/viewport;
 float z=max(.01,length(localSea));
 vec2 direction=localSea/z;
 float h=(crestHeight-eye)/z;
 vec4 a=texture2D(band0,origins[0]+localSea/233.);
 vec4 b=texture2D(band1,origins[1]+localSea/47.);
 vec4 d=texture2D(band2,origins[2]+localSea/9.,-.42*optics);
 vec4 e=texture2D(band3,origins[3]+localSea/1.73,-.56*optics);
 float distanceFade=1.-smoothstep(80.,750.,z);
 vec2 slope=((a.gb+b.gb+d.gb+e.gb)*255.-512.)/300.;
 // Short ripples break up reflections, including under magnification.
 vec2 ripples=(localSea+mod(worldEye,256.))*vec2(5.,9.)+vec2(.51,-1.34)*t;
 float pixelSpan=max(length(dFdx(localSea)),length(dFdy(localSea)));
 float capillary=1.-smoothstep(.07,.38,pixelSpan);
 float micro=n(ripples);
 // Short crossing wavelets vary in steepness across wind lanes.
 vec2 fetch=mat2(.8,-.6,.6,.8)*localSea+driftOrigin;
 float gust=n(fetch*vec2(.25,.125));
 vec2 wavelet=fetch*vec2(1.,.25)+vec2(t*.67,.13*t)+gust;
 float flank=n(wavelet);
 vec2 facets=vec2(n(wavelet+vec2(.39,0.)),n(wavelet+vec2(0.,.39)))-flank;
 slope+=facets*(.12+.16*gust)*(1.-smoothstep(.25,1.65,pixelSpan))*sightSea;
 slope+=vec2(micro-.5,n(ripples+3.)-.5)*(.056+.038*optics)*capillary*(1.-smoothstep(10.,94.+80.*optics,z));
 vec2 chart=(worldEye-shoreOrigin+localSea)/2048.;
 vec2 sound=texture2D(shoreTex,.5+chart).rg*255.;
 float edge=1.-smoothstep(.42,.495,max(abs(chart.x),abs(chart.y)));
 float shoal=edge*(1.-smoothstep(4.,76.,sound.g));
 vec2 coastPoint=worldEye+localSea;
 float surf=1.-smoothstep(6.,46.+storm*36.,sound.r);
 float phaseBreak=sound.r*.48+t*2.15+3.*n(coastPoint*.08)+3.*b.r;
 float curl=max(0.,cos(phaseBreak))*surf*edge;
 slope+=curl*vec2(.14,-.12)*sin(phaseBreak);
 if(storm>.24&&z<56.){
 vec2 cell=coastPoint*1.6;
 float seed=fract(137.*n(floor(cell)*.739));
 vec2 dr=fract(cell)-.5+.14*sin(vec2(53.,77.)*seed);
 float age=fract(t*2.7+seed*37.);
 slope+=dr*storm*step(.54,seed)*(1.-age)*exp(-23.*abs(length(dr)-age*.34));
 }
 slope*=mix(.54,1.19,distanceFade);
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y));
 vec3 I=normalize(vec3(direction.x,h,direction.y));
 vec3 R=reflect(I,N);
 float incidence=clamp(dot(-I,N),0.,1.);
 float fresnel=.025+.975*pow(1.-incidence,5.3);
 vec3 L=normalize(vec3(sin(sun),day<.5?.155:elevation,cos(sun)));
 float glow=max(0.,dot(R,L));
 float dawn=1.-smoothstep(.15,.64,elevation);
 float dusk=dawn*day*(1.-storm);
 float high=smoothstep(.0,.42,R.y);
 vec3 horizon=mix(vec3(.71,.81,.9),vec3(1.,.61,.39),dusk*(.32+.68*pow(glow,6.)));
 vec3 sky=mix(horizon,vec3(.125,.29,.44),high);
 sky+=vec3(.34,.18,.11)*dusk*(1.-high);
 sky+=vec3(.16,.29,.43)*(1.-day);
 sky=mix(sky,vec3(.54,.62,.68)-.25*high,storm);
 sky*=mix(.74,.48,optics)+mix(.26,.52,optics)*smoothstep(-.035,.035,R.y);
 float transmission=smoothstep(.42,1.65,crestHeight/max(.019,scales.x))*max(.0,dot(-I,L));
 float back=clamp(crestHeight/(scales.x*3.)+.39,0.,1.);
 vec3 deep=mix(vec3(.014,.064,.097),vec3(.047,.245,.292),back*(.4+.6*glow));
 deep+=vec3(.061,.191,.178)*transmission*(.6+.7*day);
 if(shoal>.001){
 vec2 sand=coastPoint*.62+slope*1.8;
 float laceLight=pow(1.-min(1.,abs(sin(sand.x+sin(sand.y+t*.68))+cos(sand.y+cos(sand.x-t*.45)))),5.);
 vec3 reef=mix(vec3(.026,.29,.31),vec3(.22,.62,.49),n(sand*.21));
 deep=mix(deep,reef+vec3(.26,.26,.17)*laceLight,shoal*(1.-.7*storm));
 }
 vec3 c=mix(deep,sky,.08+.63*fresnel)*(.18+.82*day)*(1.-storm*.28);
 float spec=max(0.,dot(normalize(L-I),N));
 float glint=pow(glow,145.)*.34+pow(glow,1850.)*1.74+pow(spec,2300.)*.84;
 c+=vec3(.36,.54,.79)*pow(glow,270.)*(1.-day)*(1.-storm);
 c+=mix(vec3(.94,.97,1.),vec3(1.,.65,.32),dusk)*glint*(1.-storm)*(.46+.54*day);
 c=mix(c,horizon*(.19+.57*day),.66*smoothstep(95.,1250.,z));
 vec2 reflected=vec2(v.x,1.-v.y)-slope*(.023+.74*abs(h))*(1.+optics*1.7);
 reflected.y-=slope.y*min(.32,abs(h)*3.2);
 vec2 blur=vec2(.001,.005)*(.35+storm+length(slope));
 vec4 mirrored=.5*texture2D(mirror,reflected)+.25*(texture2D(mirror,reflected+blur)+texture2D(mirror,reflected-blur));
 c=mix(c,pow(max(mirrored.rgb,vec3(0.)),vec3(.455)),.41*mirrored.a*(1.-smoothstep(.014,.19,-h))*smoothstep(.0,.045,reflected.y));
 float yy=d.r,yy2=e.r,r=b.r;
 if(edge*surf>.001){
 float froth=n(coastPoint*.77+vec2(.45*t,-.26*t))+.34*micro;
 float breaker=surf*edge*smoothstep(.43,1.08,froth+.62*curl+.32*(1.-smoothstep(.0,12.,sound.r)));
 c=mix(c,vec3(.81,.95,.94)*(.17+.83*day),breaker*.92);
 }
 float broken=smoothstep(.64,1.66,crestHeight/max(.019,scales.x)+length(slope)*.77);
 float foam=max(max(max(a.a,b.a),d.a*.76),broken*storm);
 float lace=smoothstep(.23,.79,yy2*.58+yy*.42+.26*(micro-.5)*capillary);
 c=mix(c,vec3(.82,.93,.97)*(.22+.78*day),foam*lace*(.29+.70*storm)*distanceFade);
 ${surfaceEffects}
 c=mix(c,vec3(.67,.75,.80)*(.26+.74*day),mist*exp(-abs(h)*6.)*smoothstep(.0,560.,z));
 gl_FragColor=vec4(c+vec3(.44,.55,.69)*swell,1.);
 }`
// Shared, feathered patches of spray. Break up the edge into small droplets.
let sprayMap:T.CanvasTexture
function seaSpray(){
 if(sprayMap)return sprayMap
 const c=document.createElement('canvas');c.width=256;c.height=96
 const pen=c.getContext('2d')
 let seed=441
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 pen.fillStyle='#fff'
 for(let i=0;i<3200;i++){
 const x=rand()*2-1,y=(rand()+rand()+rand()-1.5)*.64
 pen.globalAlpha=.68*(1-x*x)*(1-Math.abs(y))
 pen.beginPath();pen.ellipse(128+x*116,48+y*44,1+rand()*6,.66+rand()*2,0,0,Math.PI*2);pen.fill()
 }
 sprayMap=new T.CanvasTexture(c)
 return sprayMap
}
// Fractal density and soft directional light baked once, shared by every funnel.
let sootMap:T.CanvasTexture
function exhaust(){
 if(sootMap)return sootMap
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d'),img=ctx.createImageData(256,256)
 const hash=(x,y)=>((Math.imul(x,9973)^Math.imul(y,11717))*16807>>>0)%65521/65521
 function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y)
 let a=x-i,b=y-j
 a*=a*(3-2*a);b*=b*(3-2*b)
 return (1-b)*((1-a)*hash(i,j)+a*hash(i+1,j))+b*((1-a)*hash(i,j+1)+a*hash(i+1,j+1))
 }
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 const u=(x-128)/128,v=(y-128)/128,r=Math.hypot(u,v)
 let n=0
 for(let f=4;f<=128;f*=2)n+=(noise(u*f+17,v*f+6)-.5)*Math.pow(4/f,.69)
 const a=4*(y*256+x),light=164-42*v+82*n
 img.data.fill(light,a,a+3)
 img.data[a+3]=255*(1-T.MathUtils.smoothstep(r,.64,1))*T.MathUtils.smoothstep(.86-r+.58*n,0,.68)
 }
 ctx.putImageData(img,0,0)
 sootMap=new T.CanvasTexture(c)
 return sootMap
}

// Keep the last eight seconds of motion in world coordinates. A turn should
// leave old exhaust behind the ship instead of swinging it around the mast.
function trackFunnel(g,s,time,speed){
 const history=g.userData.plume??=[],last=history.at(-1)
 if(last&&(time<last.time||time-last.time>2||Math.hypot(s.x-last.x,s.z-last.z)>65))history.length=0
 if(!history.length||time-last.time>=.2){
 history.push({time,x:s.x,z:s.z,course:s.course*rad,speed})
 if(history.length>42)history.shift()
 }
 return history
}
function plumeOffset(track,s,age,time,stack,span){
 const when=time-age
 let j=track.length-1
 while(j>0&&track[j].time>when)j--
 const a=track[j],b=track[j+1]||s
 const u=Math.max(0,(when-a.time)/Math.max(.001,(b===s?time:b.time)-a.time))
 const behind=Math.max(0,a.time-when)*a.speed
 const angle=b===s?s.course*rad:b.course
 const yaw=a.course+u*Math.atan2(Math.sin(angle-a.course),Math.cos(angle-a.course))
 const x=a.x+(b.x-a.x)*u-s.x-(behind+stack*span)*Math.sin(yaw)
 const z=a.z+(b.z-a.z)*u-s.z-(behind+stack*span)*Math.cos(yaw)
 const h=s.course*rad
 return [-(x*Math.sin(h)+z*Math.cos(h))/span,(z*Math.sin(h)-x*Math.cos(h))/span]
}
function freighter(i){
 const g=new T.Group()
 g.add(shipModel(i))
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 let ctx=canvas.getContext('2d'),gr=ctx.createRadialGradient(32,32,1,32,32,32)
 gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(canvas)
 for(let k=0;k<44;k++){
 const s=new T.Sprite(new T.SpriteMaterial({map:k<20?map:seaSpray(),color:k<20?0x242831:0xfff6df,transparent:true,depthWrite:false}))
 if(k>=20)s.layers.set(1)
 g.add(s)
 }
 const wake=new T.Group()
 for(let j=0;j<32;j++){
 const puff=new T.Sprite(new T.SpriteMaterial({map:seaSpray(),color:0xdbf8f2,transparent:true,depthWrite:false}))
 puff.layers.set(1);wake.add(puff)
 }
 g.add(wake);g.userData.wake=wake
 return g
}
// Warship crew stations: [along, height, side, facing, length of beat].
const deckhands={6:[
 [-63.8,16,1.4,0,0],[-55.5,16,7.6,1.6,0],[-53.6,16,1,0,2.2],[-47,16,-3.4,3,0],[-45,16,-6.4,2.4,0],[-40,16,-.8,0,0],
 [-29.5,16,2.6,-1.2,0],[-24.4,16,2.2,-1.4,0],[-18.6,16,1.4,0,3],[-14.4,16,-3.4,1,0],[-3,16,2.4,-1.5,0],[2.4,16,-1.2,0,3.4],[7.4,16,-2,.4,0],
 [18.8,16,.6,2.6,0],[20.4,16,8,1,0],[27.8,16,3.2,0,0],[29,16,-4.4,0,1.2],[33.5,9.75,-3.6,1,0],
 [-9.4,26.3,-11.2,1.6,0],[-6,26.3,-8.7,-1.6,0],[-9,23.62,-7.6,-1.6,0],[-6,23.62,-12.4,1.6,0]
],7:[
 [-61.4,10,5.2,.4,0],[-59.6,9.85,-4.6,2.8,0],[-42,9.05,8.4,0,2.4],[-37,9,-8,0,2.6],[-26.5,12.45,3.6,0,0],[-26.4,12.45,-3.4,0,0],
 [-6.6,12.45,1,0,1.2],[-1,12.45,-6.4,1.4,0],[2.4,12.45,6.6,-1.4,0],[11.6,12.45,4.4,1,0],[13.4,12.45,3.2,.4,0],[18,12.45,-2.6,2.7,0],
 [37.5,9,8.4,0,2.8],[43.2,9,-7.6,0,2],[54,9.15,4,0,1.4],[57.4,9.2,-3.4,.7,0],[63,9.4,.8,0,1.6],
 [-18.8,26.25,1.7,0,0],[-17,26.25,-3.3,1.6,0],[25.4,19.05,2.3,-1.6,0]
],8:[
 [-60.6,9.95,3.4,.4,0],[-57,9.7,-1.4,2.8,0],[-42.4,9.05,6.2,0,2],[-37,9,-6,0,2.6],[-25.4,12.45,1.4,0,0],[-24.6,12.45,-2.6,.4,0],
 [-2,12.45,.2,0,1.6],[8.9,12.45,4.6,1.2,0],[10.2,12.45,-2.8,.4,0],[14.6,12.45,2.8,2.4,0],
 [38,9,6,0,2.6],[43.6,9,-5.4,0,2],[54,9.15,2.6,0,1.4],[62,9.35,-1.2,0,1.6],
 [-20.8,23.25,-1.6,0,0],[-13.8,26.05,2,-1.6,0],[-17.3,26.05,-1.4,1.6,0],[-19.2,16.15,4.2,-1.5,0]
],3:[
 [-58.4,9.95,2.4,.4,0],[-47.6,9.1,-3.6,2.8,0],[-44,9.05,4.6,0,1.8],[-7.2,12.45,-.2,0,1.8],[4.4,12.45,-1.8,1.2,0],[13.4,12.45,2.4,.4,0],
 [21.6,12.45,.6,0,1.6],[30.6,9.05,-2.4,.4,0],[36.6,9.05,3.8,0,1.6],[53,9.05,2.6,.7,0],[62.4,9.35,-2.4,0,1.4],[62.8,9.4,1.6,2.2,0],[-14.4,16,1.6,-1.5,0],[-25,19.3,.8,0,0]
],9:[
 [-58.4,9.95,2.4,.4,0],[-47.6,9.1,-3.6,2.8,0],[-44,9.05,4.6,0,1.8],[-7.2,12.45,-.2,0,1.8],[4.4,12.45,-1.8,1.2,0],[13.4,12.45,2.4,.4,0],
 [21.6,12.45,.6,0,1.6],[30.6,9.05,-2.4,.4,0],[36.6,9.05,3.8,0,1.6],[53,9.05,2.6,.7,0],[62.4,9.35,-2.4,0,1.4],[62.8,9.4,1.6,2.2,0],[-14.4,16,1.6,-1.5,0],[-25,19.3,.8,0,0]
],0:[
 [-8,15.95,8.4,-1.5,0],[-8.4,15.95,-8.4,1.5,0],[-30,9,6.4,0,2],[25,9,-6.6,0,2.4],[-1,12.55,7.2,0,1.6],[-9.4,19.35,-1.4,0,0]
],1:[
 [-16,13.95,7.8,-1.5,0],[-16.4,13.95,-7.8,1.5,0],[-30,10.35,.3,0,3],[20,10.35,-.3,0,3.4],[5,7,4.2,1.2,0],[26,7,-7.6,.4,0]
],2:[
 [-35,23,7.6,-1.5,0],[-35.4,23,-7.6,1.5,0],[-22,19.55,5.6,0,3],[12,19.55,-5.4,0,3],[-20,16.05,6.8,0,3],[8,16.05,-6.7,0,4],[24,16.05,6.8,0,3],[-6,12.55,7.3,0,4],[26,12.55,-7.3,0,4],[34.6,23,3,2.4,0],[-46.6,12.55,1,0,0]
],4:[
 [28.6,18.25,7.6,-1.5,0],[28.6,18.25,-7.6,1.5,0],[-22,9,8,0,0],[-6,9,-8.4,0,2.6]
],5:[
 [-4,19.25,6.6,-1.5,0],[-4.2,19.25,-6.6,1.5,0],[-30,9,6.6,0,2],[24,9,-6.4,0,2.4],[1,12.55,7.1,0,1.8],[-61.8,14.6,1.6,0,0],[58.8,13.4,-1.4,0,0]
]}
function dress(g,i){
 let group=new T.Group();g.add(group)
 const cube=new T.BoxGeometry()
 const piece=(parent,x,y,z,w,h,d,m)=>{
 const box=new T.Mesh(cube,m);box.position.set(x,y,z);box.scale.set(w,h,d);parent.add(box);return box
 }
 g.userData.topside=group
 const people=watchmen(group,10+(deckhands[i]?.length||0))
 const lit=new T.MeshBasicMaterial({color:0xffc97e})
 const lamps=[]
 for(const side of [-1,1])for(let j=-2;j<=2;j++){
 const step=[1.25,1.4,1.6,1.4,1,.85,2,2,2,1.4][i]
 const x=[-8,-15.4,-33.5,-22,29.2,-2.15,-5,-16,-16,-22][i]+step*j
 lamps.push(piece(group,x,[17.94,15.88,24.94,17.8,20.72,21.12,22,21.6,21.6,17.8][i],(i===6?-10:0)+side*[4.76,4.96,5.16,4.04,5.36,4.16,2.1,7.68,6.18,4.04][i],Math.min(1.22,step*.72),1.08,.1,lit))
 }
 return (s,t,day,age,watchTime)=>{
 people.clear()
 if(s.hp>0&&(s.d??0)<1550)for(let j=0;j<6;j++){
 const side=j%2?1:-1,phase=.24*t+1.5*j
 const x=(j<2?i===6?-41:-31:j<4?18:39)+(j<4?5*Math.sin(phase):0)
 const width=classes[i].beam*Math.pow(1-Math.pow(Math.abs(x)/75,x<0?2.75:3.85),x<0?1.06:.58)
 const moving=j<4
 people.pose(j,t,x,i===1?7:i===6?16:9,side*(width-.72),moving?Math.cos(phase)>0?0:Math.PI:-side*1.57,1/sizeOf[i],moving?Math.abs(Math.cos(phase)):0,s.burning||j===4)
 }
 // Working parties keep to their stations. Officers watch from the bridge.
 if(deckhands[i]&&s.hp>0&&(s.d??0)<1550){
 for(let k=0;k<deckhands[i].length;k++){
 const [x,y,z,yaw,walk]=deckhands[i][k],j=k+10
 if(y>(i===6?16:9.5)&&lost(s,'house'))continue
 const phase=t*.21+j*1.7,moving=walk&&!s.burning
 people.pose(j,t,x+(walk?walk*Math.sin(phase):0),y,z,moving?Math.cos(phase)>0?0:Math.PI:yaw,1/sizeOf[i],moving?Math.abs(Math.cos(phase)):0,s.burning||!walk&&Math.sin(t*.6+j)>.8,y<17)
 }
 }
 if((i===3||i>=7)&&s.hp>0&&!lost(s,'house')&&(s.d??0)<1800){
 for(let j=6;j<10;j++){
 const side=j%2?1:-1
 const destroyer=i===3||i===9
 people.pose(j,t,destroyer?-23+(j-6): -21+(j-6)*3,destroyer?19.3:23.24,side*(destroyer?4.4:i===8?5.7:7.08),-side*1.57,1/sizeOf[i],0,s.burning||j===7&&Math.sin(t*.73)>.64)
 }
 }
 people.finish()
 const flooding=s.control?.water||0,blackout=lost(s,'house')||flooding>.86
 lamps.forEach((v,j)=>{
 const live=s.hp>0||s.sunk!=null&&watchTime<s.sunk+3+j*.46
 const unstable=s.engineDamage||flooding>.37||s.hp<=0
 v.visible=day<.6&&!blackout&&live&&(!unstable||Math.sin(t*14+j*.7)+Math.cos(t*2.7+j)>.95*flooding-.45)
 })

 }
}

export function createView(canvas,height){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:false})
 renderer.shadowMap.type=T.PCFShadowMap;renderer.autoClear=false;renderer.localClippingEnabled=true
 const scene=new T.Scene(),sky=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.5,48000),fixed=new T.Camera()
 let noise=new T.DataTexture(Uint8Array.from({length:65536},()=>Math.random()*256),256,256,T.RedFormat)

 for(let tx of [noise]){tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.magFilter=tx.minFilter=T.LinearFilter;tx.needsUpdate=true}
 const mirror=new T.WebGLRenderTarget(640,320)
 const reflectedEye=new T.PerspectiveCamera()
 const waterClip=[new T.Plane(new T.Vector3(0,1,0),0)]
 const shade={tex:{value:null},strength:{value:0},transform:{value:new T.Vector4()}}
 const towns=portsView(scene,shade)
 const wildlife=crossings(scene)
 const skiffs=[]
 const crossing=new T.Scene()
 const wash={value:0},washTime={value:0}
 crossing.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthTest:false,depthWrite:false,
 uniforms:{wash,seconds:washTime,grain:{value:noise}},
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uv0;uniform sampler2D grain;uniform float wash,seconds;
 void main(){
 vec2 uv=uv0*vec2(.084,.035)+vec2(.012,-.06)*seconds;
 float a=texture2D(grain,uv).r;
 float b=texture2D(grain,uv*4.+a*.02).r;
 float foam=smoothstep(.57,.98,a*.74+b*.45);
 vec3 c=mix(vec3(.048,.22,.28),vec3(.52,.77,.79),foam*.53+.21*uv0.y);
 gl_FragColor=vec4(c,smoothstep(.0,.93,wash)*(.64+.36*wash));
 }`
 })))
 const shore=littoral()
 let u:any={foamTravel:{value:0},sightSea:{value:0},driftOrigin:{value:new T.Vector2()},hearth:{value:Array.from({length:3},()=>new T.Vector4())},foundering:{value:Array.from({length:3},()=>new T.Vector4())},extent:{value:Array.from({length:3},()=>new T.Vector4())},shoreTex:{value:shore.map},shoreOrigin:{value:shore.center},worldEye:{value:new T.Vector2()},rollers:{value:Array.from({length:4},()=>new T.Vector4())},boat:{value:new T.Vector4()},exterior:{value:0},courses:{value:Array.from({length:5},()=>new T.Vector4())},wakes:{value:Array.from({length:5},()=>new T.Vector4())},splash:{value:new T.Vector3()},mirror:{value:mirror.texture},mist:{value:0},tex:{value:noise}}
 for(let name of 'optics immersion t ar angle spread sun light offset sub elevation eye storm day swell'.split(' '))u[name]={value:0}
 u.pools={value:Array.from({length:6},()=>new T.Vector4())}
 const fittings=details(scene)
 const activity=surfaceLife(scene,seaSpray(),u.pools.value)
 u.pen={value:new T.Vector4()}
 const shelters=penView(scene,u.pen.value)
 u.spectral={value:0};u.cover={value:.3};u.slices={value:16};u.skyDrift={value:new T.Vector4(3.1,7.7,0,0)};let skyClock=null;
 u.tiltUp={value:0};u.viewport={value:new T.Vector2()}
 const ocean=makeOcean(u,waves)
 scene.add(ocean.mesh)
 sky.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:shader,depthTest:false,depthWrite:false})))
 const sun=new T.DirectionalLight(0xffcc89,3.2);sun.position.set(-5,3,-2)
 const ambient=new T.HemisphereLight(0xfff4e3,0x8db4d8,1.32)
 scene.add(sun,ambient);scene.fog=new T.FogExp2(0xb99c81,.000071)
 const terrain=new T.PlaneGeometry(40960,40960,384,384);terrain.rotateX(-Math.PI/2)
 const pos=terrain.attributes.position
 // Keep 16 m cells across the harbour, widening gradually toward the horizon.
 const axis=n=>Math.sign(n)*(16*Math.abs(n)+Math.max(0,Math.abs(n)-144)**2*7.55)
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,axis(i%385-192),0,axis(Math.floor(i/385)-192))
 const surface=new T.Mesh(terrain,new T.ShaderMaterial({
 uniforms:{mirroring:{value:0},shadeMap:shade.tex,shadeOrigin:shade.transform,shadeStrength:shade.strength,modelOffset:{value:new T.Vector2()},origin:{value:new T.Vector2()},grain:{value:noise},light:u.light,solar:u.sun,alt:u.elevation,veil:u.mist},side:T.DoubleSide,
 vertexShader:`
 varying vec3 pt,normalV;

 void main(){pt=position;normalV=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
 fragmentShader:`
 uniform sampler2D grain,shadeMap;
 uniform vec4 shadeOrigin;
 uniform float shadeStrength,mirroring;
 uniform vec2 origin,modelOffset;
 uniform float light,veil,solar,alt;
 varying vec3 pt,normalV;
 float layer(vec2 u){return texture2D(grain,u/256.).r;}
 void main(){
 if(pt.y<0.) discard;
 vec2 uv=origin+pt.xz+pt.y*vec2(.26,.64);
 float f=.4*layer(uv*.017)+.27*layer(uv*.065)+.2*layer(uv*.21)+.13*layer(uv*.64);
 float sun=max(0.,dot(normalize(normalV),normalize(vec3(sin(solar),max(.15,alt),-cos(solar)))));
 float slope=1.-normalize(normalV).y;
 float strata=layer(vec2(uv.x*.026+uv.y*.017,pt.y*.18+1.9*f));
 float cliff=smoothstep(.18,.48,slope*1.7+f*.24+.09*strata);
 vec3 brush=mix(vec3(.055,.122,.115),vec3(.205,.246,.186),f);
 vec3 rock=mix(brush,vec3(.34,.294,.26),max(cliff,1.-smoothstep(.0,4.,pt.y)));
 vec3 lit=rock*(.63+sun*1.14)*(.6+f*.82)+vec3(.043,.047,.07);
 float elevation=clamp(pt.y*.003,0.,1.);
 float trees=smoothstep(.35,.68,layer(uv*.004)+.27*(f-.5))*(1.-cliff);
 lit=mix(lit,vec3(.06,.116,.082)*(.64+.46*f)*(.66+sun*.92),trees*.66);
 // Limestone shelves and wind-shadowed pockets of scrub.
 float ledges=layer(vec2(uv.x*.009+uv.y*.014,pt.y*.21+.86*f));
 float stone=cliff*smoothstep(.33,.75,ledges);
 lit=mix(lit,vec3(.53,.48,.39)*(.51+sun*.93),stone*.81);
 float vein=abs(fract(.109*pt.y+.014*uv.x+.012*uv.y+.54*f)-.5);
 lit*=1.+cliff*(.59*(strata-.47)-.36*(1.-smoothstep(.0,.076,vein)));
 // Fractured limestone on steep faces and mottled evergreen cover in hollows.
 vec2 faceUV=vec2(uv.x-uv.y*.73,pt.y+.17*uv.x+.06*uv.y);
 float seam=layer(faceUV*vec2(.084,.014)+.54*f);
 float chips=layer(faceUV*vec2(.37,.54)+seam);
 float bedding=layer(faceUV*vec2(.012,.33)+chips*.19);
 float ravine=smoothstep(.35,.68,layer(uv*.008)+.42*(seam-.5));
 float bare=cliff*smoothstep(.17,.72,ravine+.45*slope);
 float shade=.58+.76*sun;
 vec3 lime=mix(vec3(.23,.222,.193),vec3(.69,.66,.57),seam*.53+chips*.22+bedding*.25);
 lime*=.63+.56*smoothstep(.04,.44,seam+.22*chips)+.22*strata;
 lit=mix(lit,lime*shade,bare*.87);
 float canopy=smoothstep(.32,.68,layer(uv*.0086)+.34*(f-.5)+.1)*(1.-bare);
 vec3 forest=mix(vec3(.033,.073,.054),vec3(.18,.24,.122),layer(uv*.16));
 lit=mix(lit,forest*shade*(.57+.97*layer(uv*.064)),canopy*.82);
 lit*=.83+.28*layer(uv*.00054+solar*.7);
 lit+=vec3(.039,.042,.022)*layer(uv*.001)*elevation;
 float grove=layer(uv*vec2(.34,.21))*.46+layer(uv*.12)*.54;
 float terraces=smoothstep(.71,.93,fract(pt.y*.18+.21*f));
 float arid=layer(uv*.0031);
 lit=mix(lit,vec3(.39,.34,.23)*(.55+.84*sun),terraces*arid*.17*(1.-cliff));
 lit*=.64+.75*grove;
 float brushline=smoothstep(.35,.76,arid+.35*grove)*(1.-cliff);
 lit=mix(lit,vec3(.132,.162,.083)*(.53+grove*1.25)*(.64+.92*sun),brushline*.56);
 lit=mix(lit,vec3(.45,.412,.33)*(.65+.4*f+sun*.51),1.-smoothstep(.2,4.7,pt.y+f*2.));
 float closeDetail=1.-smoothstep(600.,4400.,length(pt.xz+modelOffset));
 float grit=layer(uv*1.1)*.52+layer(uv*2.7)*.29+layer(uv*6.)*.19;
 lit*=1.+closeDetail*((grit-.5)*.81+.45*(f-.5));
 if(shadeStrength>0.){
 vec2 offset=pt.xz+origin-shadeOrigin.xy;
 vec2 st=mat2(shadeOrigin.z,shadeOrigin.w,-shadeOrigin.w,shadeOrigin.z)*offset/2048.;
 float strength=shadeStrength*(1.-smoothstep(.42,.5,max(abs(st.x),abs(st.y))));
 lit*=mix(1.,texture2D(shadeMap,st+.5).r,strength);
 }
 float haze=1.-exp(-length(pt.xz+modelOffset)*(.00013+.00054*veil));
 float dawn=1.-smoothstep(.14,.46,alt);
 float along=max(0.,dot(normalize(pt.xz+modelOffset),vec2(sin(solar),-cos(solar))));
 float glow=pow(along,12.)*dawn*(1.-veil);
 float ridge=exp(-max(pt.y,0.)*.006);
 lit=mix(lit*vec3(.86,.91,1.),vec3(.365,.474,.574),haze*.89);
 lit+=vec3(.41,.19,.085)*glow*(.17+.48*ridge)*(.25+.75*haze);
 lit+=vec3(.12,.12,.13)*ridge*haze;
 // The reflection pass samples linear RGB, unlike the display.
 vec3 rgb=max(vec3(.0),lit*light);
 gl_FragColor=vec4(mirroring>.5?pow(rgb,vec3(2.2)):rgb,1.);
 }`
 }))
 scene.add(surface)
 const groves=headlands(surface),floor=seabed(scene)
 let ox=Infinity,oz=Infinity
 function rebuild(p){
 ox=Math.round(p.x/160)*160;oz=Math.round(p.z/160)*160
 surface.material.uniforms.origin.value.set(ox,-oz)
 shore.update(ox,oz)
 for(let i=0;i<pos.count;i++){
 let x=ox+pos.getX(i),z=oz-pos.getZ(i),h=height(x,z)
 if(Math.abs(h)<25&&Math.abs(x-ox)<3500&&Math.abs(z-oz)<3500)h=land(x,z)?Math.max(.65,h):-2
 pos.setY(i,relief(x,z,h))
 }
 groves(ox,oz)
 terrain.computeVertexNormals();pos.needsUpdate=true;terrain.computeBoundingSphere()
 }
 // Reuse a single depth-tested spray cloud for sea impacts.
 const particles=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(9400*3),3)
 particles.setAttribute('position',dots)
 const spray=new T.Points(particles,new T.ShaderMaterial({
 uniforms:{size:{value:1},opacity:{value:1}},
 vertexShader:`uniform float size;varying float height;
 void main(){
 vec4 pos=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*pos;
 height=position.y;gl_PointSize=clamp(size*(.34+.66*fract(float(gl_VertexID)*.618034)) /max(1.,-pos.z),1.,9.);
 }`,
 fragmentShader:`uniform float opacity;varying float height;
 void main(){
 float a=length(gl_PointCoord-.5);
 vec3 spray=mix(vec3(.42,.56,.63),vec3(.91,.97,.99),smoothstep(0.,6.,height));
 spray+=.17*(1.-smoothstep(.1,2.1,height));
 gl_FragColor=vec4(spray,opacity*(1.-smoothstep(.04,.49,a))*(.47+.36*smoothstep(.0,4.,height)));
 }`,transparent:true,depthWrite:false,depthTest:true
 }))
 spray.layers.set(1);spray.frustumCulled=false;scene.add(spray)
 // One shared draw for ballistic droplets across the fleet.
 const crests=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array(3*4800),3).setUsage(T.DynamicDrawUsage)
 crests.setAttribute('position',drops)
 const breakers=new T.Points(crests,spray.material.clone())
 breakers.layers.set(1);breakers.frustumCulled=false;scene.add(breakers)
 const dropPoint=new T.Vector3()
 const charge=new T.Group()
 const casing=new T.Mesh(new T.CylinderGeometry(.42,.42,1.35,20),new T.MeshStandardMaterial({color:0x303a36}))
 charge.add(casing)
 for(const y of [-.51,.51]){
 const band=new T.Mesh(new T.CylinderGeometry(.44,.44,.08,20),new T.MeshStandardMaterial({color:0xaaa57c}))
 band.position.y=y;charge.add(band)
 }
 const charges=[charge,charge.clone(),charge.clone()]
 scene.add(...charges)
 const tracer=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffdd85,fog:false}))
 scene.add(tracer)
 const battle=warView(scene,seaSpray(),exhaust())
 const shellTrail=Array.from({length:16},(_,i)=>{
 const tail=new T.Mesh(tracer.geometry,new T.MeshBasicMaterial({color:0xff9a41,transparent:true,opacity:.8*(1-i/16),depthWrite:false,fog:false}))
 tracer.add(tail)
 return tail
 })
 const muzzle=new T.Sprite(new T.SpriteMaterial({map:seaSpray(),transparent:true,depthWrite:false,color:0xffbb61,blending:T.AdditiveBlending}))
 const powder=new T.Sprite(new T.SpriteMaterial({map:exhaust(),transparent:true,depthWrite:false,color:0xcbc8bf}))
 muzzle.layers.set(1);powder.layers.set(1);scene.add(muzzle,powder)
 const own=vessel();scene.add(own.group)
 const air=airScene(scene)
 const mount=deckModel();own.group.add(mount.base)
 let ride:ReturnType<typeof settleHull>
 let lensWet=0,lastBoat,shotAt=-1,burst=10,previous=0,lastLook=null,sway=0
 scene.add(sun.target)
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-88,right:88,top:88,bottom:-88,near:1,far:410})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.09;sun.shadow.bias=-.00015
 own.group.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 let ruin=null
 // Shared transient light for fuel on the water. Keep the light count stable.
 const poolLight=new T.PointLight(0xff7629,0,85,2)
 scene.add(poolLight)
 const railPoint=new T.Vector3(),railInverse=new T.Matrix4()
 const pool=new Map()
 function getActor(s){
 let key=s.i+':'+s.type
 if(!pool.has(key)){
 const g=freighter(s.type),update=dress(g,s.type)
 // Clip against the moving waterline in scene coordinates, including during sinking.
 const body=g.children[0] as T.Mesh<any,any>,paint=body.material
 body.castShadow=body.receiveShadow=true
 const wet=body.material=paint.clone()
 wet.customProgramCacheKey=()=> 'fleet-waterline-v1'
 wet.userData.patina={value:.45};wet.userData.dent={value:new T.Vector4()};wet.userData.helm={value:new T.Vector4()};wet.userData.hits={value:Array.from({length:16},()=>new T.Vector4())}
 wet.userData.train={value:new T.Vector4(0,0,0,0)};wet.userData.livery={value:0}
 wet.userData.part={value:0};wet.userData.buckle={value:0};wet.userData.under={value:0}
 wet.onBeforeCompile=function(shader){
 shader.uniforms.train=wet.userData.train;shader.uniforms.livery=wet.userData.livery
 shader.uniforms.patina=wet.userData.patina;shader.uniforms.dent=wet.userData.dent;shader.uniforms.helm=wet.userData.helm
 shader.uniforms.hits=wet.userData.hits
 shader.uniforms.part=this.userData.part;shader.uniforms.buckle=wet.userData.buckle;shader.uniforms.diveLevel=wet.userData.under
 paint.onBeforeCompile(shader,renderer)
 shader.uniforms.spectral=u.spectral
 shader.uniforms.seaEye=u.worldEye;shader.uniforms.waveClock=u.t;shader.uniforms.severity=u.storm
 shader.vertexShader='attribute float rudder,mount;uniform vec4 train;uniform vec4 helm,dent;uniform float buckle,diveLevel; varying float freeboard;\n uniform vec2 seaEye; uniform float waveClock,severity,spectral;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 float traverse=mount<0.?train.x:mount<90.&&mount>0.?train.y:0.;
 mat2 rotateGun=mat2(cos(traverse),sin(traverse),-sin(traverse),cos(traverse));
 if(traverse!=0.)objectNormal.xz=rotateGun*objectNormal.xz;
 if(rudder>.5){
 float c=cos(helm.x),s=sin(helm.x);
 objectNormal.xz=mat2(c,s,-s,c)*objectNormal.xz;
 }`).replace('#include <project_vertex>',`
 if((mount==-52.||mount==58.)&&position.y>12.&&position.y<14.2||(mount==-37.||mount==46.)&&position.y>16.&&position.y<18.){
 float reach=(position.x-mount)*sign(mount);
 if(reach>3.){
 transformed.x-=sign(mount)*train.z;
 transformed.y+=reach*train.w;
 }
 }
 if(traverse!=0.)transformed.xz=rotateGun*(transformed.xz-vec2(mount,0.))+vec2(mount,0.);
 // Only the blade and its straps swing about the fixed stock.
 if(rudder>.5){
 float dx=transformed.x-helm.y;
 transformed.x=helm.y+dx*cos(helm.x)-transformed.z*sin(helm.x);
 transformed.z=dx*sin(helm.x)+transformed.z*cos(helm.x);
 }
 if(mount>90.&&transformed.x>70.&&transformed.y>13.){
 float reach=clamp((transformed.x-70.)/3.92,0.,1.);
 float flutter=reach*7.-waveClock*(4.+helm.w*3.)+.45*transformed.y;
 transformed.z=(position.z<-5.?-10.9:0.)+reach*(helm.z*2.1+(.28+.32*helm.w)*sin(flutter)+.12*sin(flutter*2.3));
 transformed.y+=reach*(.54*helm.w+.18*cos(flutter));
 }
 if(dent.w>0.){
 vec3 d=transformed-dent.xyz;
 float crush=exp(-dot(d,d)*.075)*dent.w;
 transformed.z-=sign(dent.z)*crush*(1.+.18*sin(transformed.x*4.));
 transformed.x-=sign(dent.x)*crush*.41;
 }
 float mast=max(0.,transformed.y-(abs(transformed.z)>5.5?26.:(abs(transformed.x)>24.?15.:19.)));
 transformed.y+=mast*(cos(buckle)-1.);
 transformed.z+=mast*sin(buckle);
 vec3 atSea=(modelMatrix*vec4(transformed,1.)).xyz;
 vec2 q=atSea.xz-cameraPosition.xz;
 vec2 seaPos=seaEye+vec2(q.x,-q.y);
 float waterLevel=(.11+severity*.69)*(sin(dot(seaPos,vec2(.034,.021))-waveClock*.83)+.56*sin(dot(seaPos,vec2(.017,-.057))-waveClock*1.01)+.27*cos(dot(seaPos,vec2(.09,.016))-waveClock*1.39));
 freeboard=diveLevel>0.?diveLevel+waterLevel-atSea.y:spectral>.5?max(0.,atSea.y):atSea.y-waterLevel;
 #include <project_vertex>
 `)
 shader.fragmentShader=tornSteel+'uniform float diveLevel,waveClock;uniform vec4 hits[16]; uniform float part;varying float freeboard;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','if(freeboard<0.||part*(steel.x+sin(steel.y*1.7)+.4*sin(steel.z*3.))<0.) discard;\n#include <clipping_planes_fragment>').replace('#include <roughnessmap_fragment>',`
 float scarWidth=length(fwidth(steel.xy));
 for(int j=0;j<16;j++){
 vec4 wound=hits[j];
 if(wound.z<0.)continue;
 if(wound.z==0.)break;
 if(abs(steel.z-wound.w)>wound.z*1.65)continue;
 vec2 delta=(steel.xy-wound.xy)/wound.z;
 diffuseColor.rgb=rupture(diffuseColor.rgb,delta,wound.x*.47+wound.y,1.,scarWidth/wound.z);
 }
 if(diveLevel>0.){
 // Refracted bands of sunlight fade as the hull drops into deep water.
 vec2 uv=vec2(steel.x,steel.y+.65*steel.z);
 float phase=waveClock*.76;
 float rays=sin(.92*uv.x+.56*uv.y+sin(uv.y-phase)+phase)
           +.71*cos(.46*uv.x-1.6*uv.y-phase+.55*sin(.8*uv.x+phase));
 float glow=exp(-2.8*abs(rays))*(1.-smoothstep(.24,1.4,scarWidth));
 diffuseColor.rgb*=.84+exp(-.073*freeboard)*(.95+1.85*glow);
 }
 diffuseColor.rgb*=.65+.35*smoothstep(0.,1.4,freeboard);\n#include <roughnessmap_fragment>`)
 }
 const core=new T.Sprite(new T.SpriteMaterial({map:(g.children[1] as T.Sprite).material.map,color:0xffb33e,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 core.layers.set(1)
 core.material.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),0)]
 if(s.type===1){
 const half=body.clone()
 half.material=wet.clone()
 half.material.userData.part={value:1}
 half.material.onBeforeCompile=wet.onBeforeCompile
 half.material.customProgramCacheKey=wet.customProgramCacheKey
 half.visible=false;g.add(half);g.userData.half=half
 }
 const drive=propulsion(s.type)
 body.add(drive.group)
 scene.add(core,g);pool.set(key,{g,core,update,drive})
 }
 return pool.get(key)
 }
 return (w,h,p,targets,spread,t,weather,station,orbit,rise,sternView,zoom=1,wide=false,enhanced=true,launch=null,poses=null,lens=1)=>{
 poses?.clear()
 const follow=station==='view'&&p.follow!=null?targets.find(s=>s.i===p.follow&&s.visible&&s.sunk!==null):null
 const boat=p
 const deep=!!(p.deepWatch&&follow)
 if(follow&&!deep&&p.depth>10.55)p={...p,depth:0}
 let focusDepth=0
 if(deep){
 const pose=hullPose(follow,p.time,Math.min(1,(p.time-follow.sunk)/duration(follow)))
 focusDepth=-pose.parts.reduce((sum,v)=>sum+v.y,0)/pose.parts.length
 p={...p,x:follow.x,z:follow.z,depth:Math.max(4,Math.min(bottom(follow.x,follow.z)-3,focusDepth+6))}
 }
 const scope=station==='scope',deck=station==='deck',flak=station==='flak',bridge=station==='bridge'||deck||flak,outside=station==='view',rear=outside&&sternView,below=deep||outside&&!follow&&(p.depth>10.55||!!p.projectile||!!launch?.keel||!!launch?.under)
 const waterline=outside&&!follow&&!p.projectile&&!launch?.keel&&!launch?.under?T.MathUtils.smoothstep(p.depth,2,7)*(1-T.MathUtils.smoothstep(p.depth,10.55,16)):0
 const fired=p.gunReady-3.6
 if(lastBoat!==boat){
 ride=undefined
 for(const {g} of pool.values()){
 g.userData.ride=undefined;g.userData.bank=0
 delete g.userData.track;delete g.userData.lastFrame;delete g.userData.lastCourse
 }
 lensWet=0;lastBoat=boat;shotAt=-1;burst=10;lastLook=null}
 const elapsed=Math.max(0,t-previous)
 // Let the camera lean into a turn, then settle behind the rotating prop.
 const turn=deck&&lastLook!==null?Math.sin((p.bearing-lastLook)*rad):0
 sway=deck?T.MathUtils.clamp(sway*Math.exp(-elapsed*7)+turn*3.1,-.38,.38):0
 lastLook=deck?p.bearing:null
 if(fired>=0&&shotAt!==fired&&p.time-fired<.6){shotAt=fired;burst=.038}
 else burst+=elapsed
 previous=t
 const age=Math.min(10,burst),recoil=Math.exp(-age*7)
 const yaw=p.heading*rad,a=outside?yaw+orbit:p.bearing*rad
 // Pull back from the screws as the stern camera moves around the hull.
 const close=rear?Math.max(0,Math.cos(orbit))**2:0
 const rescueZoom=!deep&&follow?.people&&!follow.rescued?T.MathUtils.smoothstep((p.time-follow.sunk)/duration(follow),.76,1):0
 const focus=rescueZoom?swimmer(follow,p.time-follow.sunk,Math.min(follow.people-1,2)):follow
 const focusX=follow?T.MathUtils.lerp(follow.x,focus.x,rescueZoom)-p.x:0
 const focusZ=follow?T.MathUtils.lerp(follow.z,focus.z,rescueZoom)-p.z:0
 const radiusBoat=deep?96:launch?launch.radius:follow?T.MathUtils.lerp(165*sizeOf[follow.type]+60,15,rescueZoom):rear?15.8+Math.max(0,.95-close)*52:T.MathUtils.lerp(Math.max(68,80/spread*1.15),21,waterline)
 if(outside)spread/=lens
 // Allow room to see the breech and ejected brass on wide screens.
 const setback=deck&&zoom===3?1.2:3.92+2.05*T.MathUtils.smoothstep(w/h,.83,1.8)
 const east=outside?(launch?.dx||0)+(launch?.walk||0)*Math.sin(yaw)+focusX-Math.sin(a)*radiusBoat-(32*close*Math.sin(yaw)):deck?18*Math.sin(yaw)-setback*Math.sin(a)+sway*Math.cos(a):flak?-6.4*Math.sin(yaw):bridge?4.16*Math.sin(yaw)+.43*Math.cos(yaw):0
 const north=outside?(launch?.dz||0)+(launch?.walk||0)*Math.cos(yaw)+focusZ-Math.cos(a)*radiusBoat-(32*close*Math.cos(yaw)):deck?18*Math.cos(yaw)-setback*Math.cos(a)-sway*Math.sin(a):flak?-6.4*Math.cos(yaw):bridge?4.16*Math.cos(yaw)-.43*Math.sin(yaw):0

 if(Math.hypot(p.x-ox,p.z-oz)>470)rebuild(p)
 surface.position.set(ox-p.x,0,p.z-oz);surface.material.uniforms.modelOffset.value.set(ox-p.x,p.z-oz);surface.visible=p.depth<=12
 const ratio=Math.min(devicePixelRatio*(supersample?1.35:1),profile.dpr*(supersample?1.35:1),profile.width/w)*(launch?.dx!=null?1:resolution)
 const mw=profile.mirror,mh=Math.round(mw*h/w)
 if(mirror.width!==mw||mirror.height!==mh)mirror.setSize(mw,mh)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setSize(w*ratio,h*ratio,false)
 const fx=p.splash?.gun&&p.splash.miss===false?null:p.splash
 u.boat.value.set(east,north,yaw+(p.speed<0?Math.PI:0),(outside||bridge||scope)&&!below?Math.min(1,Math.abs(p.speed)*.088):0)
 u.wakes.value.forEach(v=>v.set(0,0,0,0));u.splash.value.set(0,0,0)
 p.runs.filter(q=>!q.gun).concat(p.fade?[p.fade]:[]).slice(0,4).forEach((q,i)=>{
 const x=q.to.x-q.from.x,y=q.to.z-q.from.z,len=Math.hypot(x,y)||1
 const progress=q.time?1:(p.time-q.start)/(q.when-q.start)
 u.courses.value[i].set(q.from.x-p.x-east,q.from.z-p.z-north,x/len,y/len)
 u.wakes.value[i].set(len*progress,1140,(q.foam?1:.52)*(q.time?Math.max(0,1-(p.time-q.time)/4):1),q.count-1)
 })
 const threat=p.incoming?.kind==='Torpedo'?{from:p.incoming,to:p.incoming.to,start:p.incoming.start,when:p.incoming.end}:p.diversion?.track
 if(threat?.to&&p.time<threat.when){
 const {from,to,start,when}=threat,dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)||1
 u.courses.value[4].set(from.x-p.x-east,from.z-p.z-north,dx/len,dz/len)
 u.wakes.value[4].set(len*(p.time-start)/(when-start),102,1,0)
 }
 // Air-dropped torpedoes borrow the wake slots that our own shots leave free.
 let slot=Math.min(4,p.runs.filter(q=>!q.gun).length+(p.fade?1:0))
 for(const f of p.raid?.fish||[]){
 if(slot>3)break
 if(f.y>0||!f.from)continue
 u.courses.value[slot].set(f.from.x-p.x-east,f.from.z-p.z-north,Math.sin(f.heading*rad),Math.cos(f.heading*rad))
 u.wakes.value[slot++].set(f.run,1140,1,0)
 }
 u.exterior.value=waterline
 if(fx&&p.time-fx.time<4)u.splash.value.set(fx.x-p.x-east,fx.z-p.z-north,p.time-fx.time)
 spray.visible=!below&&!!fx&&p.time-fx.time>=0&&p.time-fx.time<3.6&&p.depth<=12
 if(spray.visible){
 const age=p.time-fx.time,scale=fx.dud?.22:fx.gun?.51:1.16
 spray.position.set(fx.x-p.x,0,p.z-fx.z)
 spray.material.uniforms.size.value=ratio*w*scale*(.67+age*.037)/spread
 spray.material.uniforms.opacity.value=(1-T.MathUtils.smoothstep(age,1.1,3.55))*(.36+.49*weather.day)
 let total=0
 const count=[1500,3300,6200,9400][level]
 for(let j=0;j<count;j++){
 const r=(j*.61803399)%1,q=(j*.34713)%1,jet=j%23
 const a=jet*2.39996+(.08+.45*q)*Math.sin(74*j)
 const base=j%4===0
 const delay=base?r*2.25:q*q*.45
 const u=age-delay
 if(u<0)continue
 const energy=base?1-delay*.38:1-q*.59
 const vy=energy*(base?5+3*q:10+13*Math.abs(Math.sin(jet*8.46)))*(.42+.58*r)
 const y=u*(vy-8.6*u)
 if(y<0)continue
 const d=(base?1.7*q+age*3.6:.23+u*(1.1+3.8*(1-r)+3.3*Math.sin(jet)+q*2.6))*scale
 dots.setXYZ(total++,d*Math.sin(a)+u*u*.69,y*scale+.12,d*Math.cos(a))
 }
 dots.needsUpdate=true;particles.setDrawRange(0,total)
 }
 u.foamTravel.value=p.foamTravel??t*(.65+u.boat.value.w*7.9)
 u.worldEye.value.set(p.x+east,p.z+north)
 u.immersion.value=p.depth
 u.sightSea.value=+(scope||bridge&&!deck)
 const cx=p.x+east,cz=p.z+north
 u.driftOrigin.value.set((.8*cx+.6*cz-t*.19)%2048,(-.6*cx+.8*cz+t*.055)%2048)
 u.optics.value=scope||bridge&&!deck?Math.log2(zoom)*.5:0
 const {phase,day,sunHeight,storm,flash}=weather
 u.mist.value=weather.fog
 shelters(p,t,east,north,below,day)
 let bob=heave(t,storm)-(p.tilt||0)+p.pitch*.002,light=(.15+.85*day)*(1-.42*storm)+flash*.4
 scene.fog.color.setHex(storm>.3?0x85969f:day<.5?0x22334b:0xb9a68c).multiplyScalar(light)
 scene.fog.density=.000071+.00042*storm*storm+.00036*weather.fog
 const activeOcean=enhanced&&!below&&p.depth<=12
 ocean.mesh.visible=activeOcean
 u.spectral.value=+enhanced
 u.viewport.value.set(canvas.width,canvas.height)
 if(enhanced)ocean.update(t,storm,p.x+east,p.z+north)
 if(spray.visible&&activeOcean)spray.position.y=ocean.height(fx.x,fx.z)
 activity(p,targets,t,weather,below,activeOcean?ocean.height:()=>0,east,north)
 skiffs.length=0
 towns(p,t,day,below,activeOcean?ocean.height:undefined,skiffs)
 if(!launch||p.projectile||launch.dx!=null)wildlife(p,t,weather,below,activeOcean?ocean.height:()=>0,skiffs)
 else wildlife(p,t,{...weather,storm:1},false,()=>0,skiffs)
 const target=floatShip({x:p.x,z:p.z,course:p.heading},t,storm,.61,activeOcean?ocean.height:undefined)
 ride=settleHull(ride,target,t,.61)
 const trim=ride.pose
 const coupling=1-.86*T.MathUtils.smoothstep(p.depth,1,11)
 const wave=trim.rise*coupling
 const lift=outside?radiusBoat*rise*h/w*spread:0
 let eye=rear&&below?lift-3.02:outside?lift+1:bridge?(deck?3.5:7.32)+wave:1.65+Math.max(0,1-p.depth/8)*4
 if(flak)eye=7.9+wave-6.4*trim.pitch*coupling
 else if(scope||bridge&&!deck){
 // The observer rides the settled hull. Keep the angular sight independent
 // of magnification and use lens height for near-water parallax.
 const running=Math.min(1,Math.abs(p.speed)/15)
 eye+=coupling*running*(4.16*trim.pitch+.43*trim.roll)
 }
 if(activeOcean&&scope){
 eye+=wave*.48-Math.max(0,p.depth-8)*.375
 eye=Math.max(.24,eye)
 // Sample just ahead too, so spray arrives as the crest reaches the glass.
 const q=ocean.height(p.x+Math.sin(a)*1.3,p.z+Math.cos(a)*1.3)
 const flood=T.MathUtils.smoothstep(q-eye,-.28,.18)
 // Keep the near mesh below the lens. The wash overlay handles crest crossings.
 if(p.depth<=8)eye=Math.max(eye,ocean.height(p.x,p.z)+.68,q+.52)
 lensWet=Math.max(flood,lensWet*Math.exp(-elapsed*2.7))
 }else lensWet=0
 if(deck){
 const glass=zoom===3
 eye=(glass?3.72:4.18)+wave+.09*recoil
 bob=glass?.053+eye*w/(h*spread*(180+barrelReach(p.arc)+setback+16.2*p.arc))+.22*heave(t,storm):bob+.003+.075*p.arc/100
 bob+=recoil*(.058+.016*Math.cos(age*56))+.004*Math.sin(38*age)*Math.exp(-age*3)
 }
 let lift3=0
 if(flak){
 // Low angles shift the picture. Steep ones tip the camera to avoid stretching.
 const kick=flakKick(),aim=lineOfSight(p)+.0045*kick*Math.sin(t*71)
 const low=Math.min(.16,aim);lift3=aim-low
 bob=.053-Math.tan(low)*w/(h*spread)
 }
 if(outside){
 const crest=activeOcean?ocean.height(p.x+east,p.z+north):0
 if(rear&&!below)eye=Math.max(crest+1.6,3.8+lift)
 if(!below)eye=follow?Math.max(1.7,crest+1.25,6+lift-4.45*rescueZoom):T.MathUtils.lerp(eye,Math.max(crest+1.6,3.8+rise*10+storm*1.15),waterline)
 bob=follow?T.MathUtils.lerp(rise-.03,(eye-.29)/(radiusBoat*spread*h/w)+.053,rescueZoom):T.MathUtils.lerp(rise-.045,(eye-(10-p.depth))/(radiusBoat*spread*h/w)+.05,waterline)
 }
 if(rear&&!below)bob=(eye-(2.3-Math.min(1,p.depth)))/((radiusBoat+close*32)*spread*h/w)-.04
 mount.base.visible=p.depth<1.6&&!(deck&&zoom===3)
 mount.pose(yaw-(deck?p.bearing:p.mountLook??p.heading)*rad,p.arc??30,age)
 own.group.visible=!deep&&boat===p&&(outside||bridge)&&!launch?.remote
 if(own.group.visible){
 const clearance=activeOcean&&p.depth<2?ocean.height(p.x+34*Math.sin(yaw),p.z+34*Math.cos(yaw))-wave+34*trim.pitch*coupling:0
 own.finish(p.paint||0)
 own.show(bridge&&!deck&&!flak,below,storm,p.propPhase||0,p.speed,p.depth,p.hull,activeOcean,t,clearance,p.vertical||0,p.yaw||0,p.systems,p)
 own.mount.visible=!flak
 own.group.position.set(0,below?0:wave-p.depth,0)
 own.group.rotation.set(-trim.pitch*coupling,-yaw,trim.roll*coupling+(p.yaw||0)*Math.min(1,Math.abs(p.speed)/10)*.012*coupling,'YXZ')
 }
 if(ruin)ruin.group.visible=!!launch?.wreck
 if(launch?.wreck){
 if(!ruin){ruin=wreckage(own,mount.base);scene.add(ruin.group)}
 own.finish(p.paint||0)
 own.show(false,below,storm,p.propPhase||0,0,p.depth,0,activeOcean,t)
 ruin.group.visible=true
 ruin.group.position.set(0,below?0:wave,0);ruin.group.rotation.set(0,-yaw,0)
 ruin.update(launch.wreck,launch.age,{depth:p.depth},below)
 if(!below)ruin.group.position.y-=p.depth
 }
 if(below){
 if(deep){
 const bed=bedField(p.x,p.z)
 eye=Math.max(0,p.depth+bed(p.x+east,p.z+north)+4)
 eye=Math.min(eye,p.depth-1)
 bob=(eye-p.depth+focusDepth+2)/(radiusBoat*spread*h/w)+.03
 }
 else if(rear){
 const bed=p.depth-bottom(p.x+east,p.z+north)
 eye=T.MathUtils.clamp(eye,bed+1.1,p.depth-1)
 bob=(eye+2.7)/(radiusBoat*spread*h/w)-.045
 }
 else if(!p.projectile&&!launch?.keel){
 eye=T.MathUtils.lerp(eye,p.depth-1.25,waterline)
 bob=T.MathUtils.lerp(rise-.045,(eye-2)/(radiusBoat*spread*h/w)+.05,waterline)
 const bed=p.depth-bottom(p.x+east,p.z+north)
 eye=T.MathUtils.clamp(eye,bed+2,p.depth-1.25)
 // Keep room for a passing keel above the sail.
 const lookUp=Math.min(12,p.depth*.36)
 bob=(eye-lookUp)/(radiusBoat*spread*h/w)+.035
 }
 surface.visible=false;scene.fog.color.setHex(0x154756);scene.fog.density=.0082+.004*storm+.000037*p.depth+(ports.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<1300)?.005:0)
 }

 if(launch?.aimY!=null)bob=.053+(eye-launch.aimY)/(radiusBoat*spread*h/w)
 // Clouds ride the wind. Add up small steps, so a change of wind bends their path
 // instead of moving the whole sky at once. Long gaps are skipped.
 const elapsedSky=skyClock==null?0:t-skyClock;skyClock=t
 if(elapsedSky>0&&elapsedSky<2){
 const v=u.skyDrift.value,pace=.032+.06*storm,course=.72+.25*Math.sin(t*.0021)
 v.x-=pace*Math.sin(course)*elapsedSky;v.y-=pace*Math.cos(course)*elapsedSky
 // Slow shear between the noise layers makes clouds grow and dissolve.
 v.z+=.0061*elapsedSky;v.w-=.0043*elapsedSky
 }
 u.slices.value=[9,13,18,22][level]??18
 u.cover.value=T.MathUtils.clamp(.24+1.25*storm+.12*Math.sin((p.time||0)*.0013),.12,1)
 Object.entries({ar:h/w,angle:a,t,spread,sun:day<.5?phase+1.66:phase-.069,elevation:sunHeight,eye,light,offset:bob,sub:p.depth>12||below?1:0,storm,day,swell:flash}).forEach(([k,v])=>u[k].value=v)
 floor(p,t,below,east,north,eye)
 cam.fov=2*Math.atan(spread*h/w/2)/rad;cam.aspect=w/h;cam.updateProjectionMatrix()
 cam.projectionMatrix.elements[9]=.106-2*bob
 cam.position.set(east,eye,-north);cam.rotation.set(lift3,-a,0,'YXZ');u.tiltUp.value=lift3
 sun.position.set(Math.sin(u.sun.value),Math.max(.18,sunHeight),-Math.cos(u.sun.value))
 ambient.intensity=rear&&below?3.5:below?2.45:1.65*light;sun.intensity=rear&&below?3.15:below?2.45:3.2*light*(1-.64*storm)
 ambient.color.setHex(below?0x8be4f3:day<.5?0x94b9ed:0xe6efff)
 if(!below&&day<.5)ambient.intensity+=.29*(1-day)
 if(launch?.wreck&&below){ambient.intensity*=1.45;sun.intensity*=1.3}
 sun.color.setHex(below?0xb5e7ee:day<.5?0xa9d2ff:storm>.3?0xddedfb:sunHeight<.3?0xffbe80:0xffebcc)
 if(launch?.inside){sun.intensity*=.17;ambient.intensity*=.72;ambient.color.setHex(0xffcc88)}
 const wind=breeze(t,storm)
 poolLight.intensity=0
 if(!below)for(const pool of p.slicks||[]){
 const age=p.time-pool.lit
 if(pool.lit==null||!(age>=0&&age<105))continue
 const power=(1-T.MathUtils.smoothstep(age,91,105))*(1320+180*Math.sin(t*7)+3900*Math.exp(-age*3.6))
 if(power>poolLight.intensity){
 poolLight.position.set(pool.x-p.x,4,p.z-pool.z)
 poolLight.intensity=power
 }
 }
 let dropCount=0
 let waveIndex=0,lossIndex=0,fireIndex=0
 u.hearth.value.forEach(v=>v.w=0)
 u.extent.value.forEach(v=>v.w=0)
 u.hullCount.value=0
 u.rollers.value.forEach(v=>v.set(0,0,0,0))
 const falling=p.incoming?.kind==='Depth charge'?p.incoming:null
 const salvo=p.incoming?.kind==='Gun salvo'?p.incoming:null
 muzzle.visible=powder.visible=false
 tracer.visible=!!salvo&&!below
 if(tracer.visible){
 const u=T.MathUtils.clamp((p.time-salvo.start)/(salvo.end-salvo.start),0,1)
 tracer.position.set(salvo.x-p.x+(salvo.to.x-salvo.x)*u,(10+190*u)*(1-u),p.z-salvo.z+(salvo.z-salvo.to.z)*u)
 const size=.32+1.55*(1-u)
 tracer.scale.setScalar(size)
 shellTrail.forEach((tail,i)=>{
 const t=Math.max(0,u-(i+1)*.0015),lag=(u-t)/size
 tail.position.set((salvo.x-salvo.to.x)*lag,((10+190*t)*(1-t)-tracer.position.y)/size,(salvo.to.z-salvo.z)*lag)
 tail.scale.setScalar(.88*(1-i/16))
 })
 }
 for(let i=0;i<charges.length;i++){
 const mine=charges[i],target=falling?.pattern?.[i]??(i===0?falling?.to:null)
 mine.visible=!!target&&below
 if(!mine.visible)continue
 const u=(p.time-falling.start)/(falling.end-falling.start)
 mine.position.set(target.x-p.x,p.depth-falling.level*u,p.z-target.z)
 mine.rotation.set(t*.51+i,t*.24,1.34+.42*Math.sin(t+i))
 }
 const disturbance=falling||p.diversion
 if(disturbance){
 const age=p.time-(disturbance.start??disturbance.time)
 if(age<8)u.rollers.value[waveIndex++].set((falling?.to.x??disturbance.x)-p.x-east,(falling?.to.z??disturbance.z)-p.z-north,3+age*2,1-age/8)
 }
 for(const {g,core,fx,bubbles} of pool.values()){if(bubbles)bubbles.visible=false;g.visible=core.visible=false;if(fx)fx.group.visible=false}
 fittings.start()
 targets.filter(s=>{
 if(deep)return s===follow
 if(!s.visible)return false
 if(!below)return p.depth<=12
 // The seabed takes ownership when the final section settles.
 return (s.sunk===null||p.time-s.sunk<duration(s))&&Math.hypot(s.x-p.x,s.z-p.z)<270
 }).forEach(s=>{
 const dx=s.x-p.x-east,dz=s.z-p.z-north
 const ahead=dx*Math.sin(a)+dz*Math.cos(a),margin=220*sizeOf[s.type]+110
 if(!deep&&s!==follow&&(ahead < -margin||Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>Math.max(0,ahead)*spread*.53+margin))return
 const i=s.type,actor=getActor(s),{g,core,update}=actor
 const tiny=ahead*spread>[950,1700,2900,4700][level]*sizeOf[i]*(i===3||i>=6?.6:1)&&s.sunk===null
 g.userData.fullHull??=g.children[0].geometry
  const damaged=!!s.breakage?.length
 g.children[0].geometry=damaged?damagedMesh(g,s,p.time):tiny&&!s.fires?.some(m=>m.anchor)&&!s.scars?.some(m=>m.anchor)?distantHull(i):g.userData.fullHull
 if(g.userData.half)g.userData.half.geometry=damaged?g.children[0].geometry:g.userData.fullHull
 const sinking=s.sunk!==null
 let sink=sinking?Math.min(1,(p.time-s.sunk)/duration(s)):0
 if(sinking){
 if(lossIndex<3&&sink>.018&&sink<1){
 const k=lossIndex++,dx=Math.sin(s.course*rad),dz=Math.cos(s.course*rad)
 const shift=(casualty(s).x>12?-1:1)*(24-56*T.MathUtils.smoothstep(sink,.23,.74))*sizeOf[i]
 const force=T.MathUtils.smoothstep(sink,.018,.16)*(1-T.MathUtils.smoothstep(sink,.79,.98))
 u.foundering.value[k].set(s.x-p.x-east+dx*shift,s.z-p.z-north+dz*shift,dx,dz)
 u.extent.value[k].set((76-32*sink)*sizeOf[i],(17+15*sink)*sizeOf[i],0,force)
 }
 const shock=s.blast?p.time-s.sunk-(s.blastAt??0):-1
 if(shock>=0&&shock<3&&waveIndex<4)u.rollers.value[waveIndex++].set(s.x-p.x-east,s.z-p.z-north,6+32*Math.sqrt(shock),.57*(1-T.MathUtils.smoothstep(shock,.1,3)))
 for(const onset of [.22,.39,.56,.69,.79,.84]){
 const sec=(sink-onset)*duration(s)
 if(sec<0||sec>11||waveIndex>=4)continue
 const shift=(casualty(s).x>12?-1:1)*(onset<.56?40:-24)*sizeOf[i]
 const strength=T.MathUtils.smoothstep(sec,0,1.3)*(1-T.MathUtils.smoothstep(sec,4,11))
 u.rollers.value[waveIndex++].set(s.x-p.x-east+shift*Math.sin(s.course*rad),s.z-p.z-north+shift*Math.cos(s.course*rad),12+sec*9,strength*.39)
 }
 }
 g.children[0].material.userData.buckle.value=T.MathUtils.smoothstep(sink,.26+.05*(i%3),.56)*(1.26+.2*Math.sin(s.i))
 const scars=s.scars?.length?s.scars:s.burning?[casualty(s)]:[]
 g.children[0].material.userData.hits.value.forEach((v,j)=>{
 const mark=scars[j]&&attached(g.children[0].geometry,scars[j])
 if(mark)v.set(mark.x,mark.y,mark.r,mark.z??mark.side*classes[i].beam*.85)
 else v.set(0,0,scars[j]?-1:0,0)
 })
 const span=sizeOf[i],raw=floatShip(s,t,storm,span,activeOcean?ocean.height:undefined)
 g.userData.ride=settleHull(g.userData.ride,raw,t,span)
 const motion=g.userData.ride.pose
 const turn=((s.course-(g.userData.lastCourse??s.course)+540)%360)-180
 const elapsed=Math.max(.001,t-(g.userData.lastFrame??t))
 const bank=T.MathUtils.clamp(turn/elapsed,-9,9)*.003
 g.userData.bank=T.MathUtils.lerp(g.userData.bank||0,bank,1-Math.exp(-elapsed*.6))
 g.userData.lastFrame=t;g.userData.lastCourse=s.course
 // Measure travel in simulation time so a limping convoy shares a slow wake.
 const old=g.userData.track
 const dt=old?p.time-old.time:0
 const moving=!s.docked&&!sinking
 const actual=dt>0&&dt<6?Math.hypot(s.x-old.x,s.z-old.z)/dt:dt===0?old?.speed:undefined
 const speed=moving?Math.min(20,Math.abs(s.lastDrive??actual??shipSpeed(s,s.pace))):0
 g.userData.track={x:s.x,z:s.z,time:p.time,speed}
 const strength=Math.min(1.17,speed/6)
 g.userData.flow=((g.userData.flow||0)+(dt>0&&dt<6?dt:0)*(3+speed/span))%144
 const accel=dt>0&&dt<3?T.MathUtils.clamp((speed-old.speed)/dt,-2,2):0
 g.userData.pressure=T.MathUtils.lerp(g.userData.pressure??0,accel,1-Math.exp(-elapsed*2.7))
 const impact=s.scrape
 g.children[0].material.userData.dent.value.set(impact?.x||0,impact?.y||0,impact?.z||0,Math.min(2,(impact?.force||0)*.16))
 g.children[0].material.userData.patina.value=Math.abs(Math.sin((s.i??0)*73.13+i*11.7))
 const paint=g.children[0].material.userData
 paint.livery.value=(i===3||i>=7)&&((s.i||0)*13+i*7+(s.name?.charCodeAt(0)||0)+(p.episode||0))%6===0?1:0
 // Train only on an observed surface contact. Rest on the centreline when lost.
 if(i===3||i>=7){
 const gunned=s.gunUntil>p.time&&p.depth<=8.5
 const seen=!launch?.subject&&(gunned||p.depth<=1&&p.escort&&!p.searching&&!sinking&&!s.disabled&&p.ships[p.guard]?.convoy===s.convoy)
 const rel=seen?Math.atan2(p.x-s.x,p.z-s.z)-s.course*rad:0
 const yaw=Math.atan2(Math.sin(rel),Math.cos(rel))
 const aft=seen?Math.atan2(-Math.sin(rel),-Math.cos(rel)):0
 const step=Math.min(.25,elapsed)*(i===7?.052:i===8?.09:.21)
 const approach=(v,q)=>damaged&&!gunned?0:v+T.MathUtils.clamp((Math.abs(q)<1.95?q:0)-v,-step,step)
 const firing=salvo?.source===s.i&&!sinking&&!below
 const since=Math.min(firing?p.time-salvo.start:10,s.lastGun!=null&&p.time>=s.lastGun?p.time-s.lastGun:10)
 const kick=Math.exp(-since*6)*Math.min(1,since*40)
 const elevation=seen?Math.min(.085,Math.hypot(dx,dz)*.00007):0
 const pitch=paint.train.value.w+T.MathUtils.clamp(elevation-paint.train.value.w,-step*.4,step*.4)
 paint.train.value.set(approach(paint.train.value.x,yaw),approach(paint.train.value.y,aft),kick,pitch)
 }
 g.children[0].material.userData.helm.value.set(s.rudder||0,i===2||i===3||i>=6?71:73,
 (wind.x*Math.cos(s.course*rad)-wind.z*Math.sin(s.course*rad))/(1+strength),Math.min(1,strength+.28+storm*.6))
 if(strength>.01&&u.hullCount.value<6){
 const n=u.hullCount.value++
 u.hulls.value[n].set(s.x-p.x-east,s.z-p.z-north,Math.sin(s.course*rad),Math.cos(s.course*rad))
 u.drives.value[n].set(span,strength*(1+.11*g.userData.pressure),classes[i].beam,g.userData.bank)
 }
 const bob=motion.rise*(s.docked?.25:1)-.13*strength*strength*span
 g.children[0].material.userData.under.value=below?p.depth:0
 const pose=hullPose(s,p.time,sink,bob,motion.roll+g.userData.bank,motion.pitch)
 g.position.set(s.x-p.x,pose.rise+(below?p.depth:0),p.z-s.z)
 g.rotation.set(pose.roll,-Math.PI/2-s.course*rad,pose.pitch,'YXZ')
 g.scale.setScalar(span)
 if(g.userData.half){
 g.userData.half.visible=pose.split>0
 g.children[0].material.userData.part.value=pose.split>0?-1:0
 }
 const bow=g.children[0]
 bow.position.set(0,0,0);bow.rotation.z=0
 for(const part of pose.parts||[]){
 const mesh=part.side===1?g.userData.half:bow
 mesh.rotation.z=part.rotation
 mesh.position.set(0,(part.y-pose.rise)/span,0).applyQuaternion(g.quaternion.clone().invert())
 mesh.position.x+=part.side*16*pose.split
 }
 if(salvo?.source===s.i&&!below&&!sinking&&p.time-salvo.start<2.2){
 const age=p.time-salvo.start,front=Math.cos(Math.atan2(p.x-s.x,p.z-s.z)-s.course*rad)>=0
 const angle=front?paint.train.value.x:paint.train.value.y
 const x=front?-52:58,length=front?-9:9
 if(!lost(s,'mount',x)){
 g.updateMatrixWorld(true)
 muzzle.position.set(x+length*Math.cos(angle),13.2+9*paint.train.value.w,length*Math.sin(angle)).applyMatrix4(g.matrixWorld)
 muzzle.visible=age<.27
 muzzle.scale.setScalar(5+age*18);muzzle.material.opacity=Math.max(0,1-age/.27)
 powder.visible=true;powder.position.copy(muzzle.position)
 powder.position.x+=wind.x*age*4;powder.position.y+=age*3;powder.position.z+=wind.z*age*4
 powder.scale.setScalar(4+age*7);powder.material.opacity=.62*(1-age/2.2)
 }
 }
 const sternMesh=pose.split?g.userData.half:bow
 const drive=actor.drive
 if(drive.group.parent!==sternMesh)sternMesh.add(drive.group)
 drive.group.visible=below||sinking
 drive.update(screwAngle(s,p.time,speed),below,p.depth,s)
 fittings.ship(g,s,p,t,below,wind,activeOcean?ocean.height:()=>0,speed)
 if(!below)battle.ship(s,g)
 poses?.set(s.i,pose)
 let hit=p.time-s.flash;update(launch?.subject?.i===s.i?{...s,d:0}:s,t,day,hit,p.time)
 const explosion=s.blast&&Math.abs(s.flash-s.sunk-(s.blastAt??0))<.5
 const latest=s.scars?.at(-1)
 g.visible=below||p.depth<=12&&s.visible
 g.userData.topside.visible=!below
 core.visible=g.visible&&hit>=0&&hit<(explosion?1.15:.32)
 if(core.visible){
 const mark=explosion?{x:0,y:8,z:0}:latest&&(attached(bow.geometry,latest)??latest)
 g.updateMatrixWorld(true)
 if(mark)core.position.set(mark.x,mark.y,mark.z??mark.side*8).applyMatrix4(mark.x>0&&g.userData.half?.visible?g.userData.half.matrixWorld:bow.matrixWorld)
 else core.position.copy(g.position)
 core.position.y+=hit*7
 const radius=explosion?11+Math.sqrt(hit)*54:(mark?.r??3)*(1.2+Math.sqrt(hit)*4)
 core.scale.set(radius,radius*(1+.48*hit),1)
 core.material.opacity=Math.max(0,1-hit/(explosion?1.15:.32));core.rotation.x=t
 }
 if(actor.bubbles)actor.bubbles.visible=false
 if(below&&sinking&&sink<1){
 if(!actor.bubbles){
 const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(360*3),3))
 actor.bubbles=new T.Points(geo,new T.PointsMaterial({color:0xb8eef2,size:.31,map:core.material.map,transparent:true,opacity:.8,depthWrite:false}))
 actor.bubbles.frustumCulled=false;scene.add(actor.bubbles)
 }
 const pts=actor.bubbles,xyz=pts.geometry.attributes.position
 pts.visible=true
 pts.material.opacity=.85*(1-T.MathUtils.smoothstep(sink,.76,1))
 const q=new T.Vector3()
 g.updateMatrixWorld(true)
 for(let j=0;j<xyz.count;j++){
 const u=(j*.61803399+t*(.16+.04*Math.sin(j)))%1
 const x=(j%5-2)*24+Math.cos(j*2.7)*3
 const section=x>0&&g.userData.half?.visible?g.userData.half:bow
 q.set(x,3,(j%2?1:-1)*classes[i].beam).applyMatrix4(section.matrixWorld)
 const y=q.y+u*24
 xyz.setXYZ(j,q.x+u*3*Math.sin(j*8+t),y<p.depth-.24?y:-9999,q.z+u*3*Math.cos(j+t))
 }
 xyz.needsUpdate=true
 }
 if(below){if(actor.fx)actor.fx.group.visible=false;core.visible=false;g.userData.wake.visible=false;g.children.slice(1,45).forEach(b=>b.visible=false);return}
 if(sinking||s.burning||scars.length||hit<14){
 if(!actor.fx){actor.fx=shipEffects(core.material.map);scene.add(actor.fx.group)}
 g.updateMatrixWorld(true)
 actor.fx.update(g,s,p,t,storm,span,sink,hit,day,activeOcean?ocean.height:undefined,a,speed)
 if(actor.fx.radiance.w>0&&fireIndex<3){
 const v=u.hearth.value[fireIndex++].copy(actor.fx.radiance)
 v.x-=east;v.y-=north
 }
 }

 if(level>0&&!sinking&&strength>.18&&!tiny&&ahead*spread<1200){
 const count=level*160
 for(const sign of [-1,1]){
 const root=dropPoint.set(-66,0,sign*3).applyMatrix4(g.matrixWorld)
 const sea=activeOcean?ocean.height(p.x+root.x,p.z-root.z):0
 const impact=T.MathUtils.clamp(.88+(sea-root.y)*.32+sign*g.userData.bank*8,.3,1.58)
 for(let j=0;j<count&&dropCount<drops.count;j++){
 const u=(j*.61803399+t*1.03+sign*.2+1)%1
 const seed=(j*.75487766)%1
 const x=-72+seed*17+u*(6+speed/span)
 const beam=classes[i].beam*(1-(Math.abs(x)/75)**2.75)**1.06
 const lift=4*u*(1-u)*strength*impact*(.3+2.35*((j*.3531)%1)**3)
 dropPoint.set(x,0,sign*(beam+.25+u*strength*(1+4*((j*.4271)%1)))).applyMatrix4(g.matrixWorld)
 drops.setXYZ(dropCount++,dropPoint.x,sea+.23+lift*span,dropPoint.z)
 }
 }
 }
 const wash=g.userData.wake
 wash.visible=!s.washTrack?.length&&(s.d??0)<(level+1)*800&&strength>.01&&!sinking
 if(wash.visible)wash.children.forEach((v,j)=>{
 const u=((j>>1)/16+t*.088)%1
 const swift=strength>.86&&(s.flee>p.time||s.excursion)
 const trail=61+u*(swift?145:90)*strength
 v.position.set(trail,.38+.29*Math.cos(j+t*2.32)-bob/span-motion.pitch*trail,(j%2?1:-1)*(5+u*22+1.6*Math.sin(j+t))+g.userData.bank*u*u*315)
 v.scale.set(30+u*24,3+u*(swift?6:2),1)
 v.material.opacity=.55*strength*T.MathUtils.smoothstep(u,0,.08)*(1-u)*(swift?.79:.46)*(.37+.63*day)*(.27+.73*Math.abs(Math.sin((s.bearing-s.course)*rad)))
 })
 railInverse.copy(g.matrixWorld).invert()
 const track=trackFunnel(g,s,p.time,speed)
 const twin=i===2||i===8||i===9
 const load=Math.min(1,strength*.74+Math.max(0,g.userData.pressure)*.42)
 g.children.slice(1,45).forEach((b:any,k)=>{
 if(k<20){
 const second=twin&&k%2===1
 const x=second?(i===2?-14:i===8?19:25):funnel[i][0]
 b.visible=!s.burning&&sink<.28&&!lost(s,'funnel',x)
 if(!b.visible)return
 // Dense continuous core, then widening eddies as the exhaust cools.
 const count=twin?10:20,index=twin?k>>1:k
 const seed=(s.i??0)*2.71+x*.41
 const u=index===0?0:((index-1+p.time*2.35+count)% (count-1))/(count-1)
 const age=7.6*u*u,phase=p.time-age
 const [aft,side]=plumeOffset(track,s,age,p.time,x,span)
 const drift=age*(1-Math.exp(-age*1.6))
 const wind=breeze(phase+age*.5,storm),yaw=g.rotation.y
 const east=wind.x*12*drift/span,north=wind.z*12*drift/span
 const lift=9.4*Math.log1p(age*1.65)
 const swirl=seed+phase*1.83
 const rise=lift+u*(2.5*Math.sin(swirl)+1.2*Math.sin(phase*3.1+seed))
 const top=second&&i===9?25:funnel[i][1]
 b.position.set(aft+east*Math.cos(yaw)-north*Math.sin(yaw)+u*Math.sin(swirl*.72),
 top+.5+rise,(i===6?-10:0)+side+east*Math.sin(yaw)+north*Math.cos(yaw)+u*3.4*Math.sin(swirl*.82))
 b.material.map=exhaust()
 b.material.rotation=.61*Math.sin(swirl*.47)+.4*Math.sin(k*43)+age*.31
 const width=(i===6?3.6:i===9?4.7:6.4)+u*(12+16*u)*(1+.18*Math.cos(swirl))
 b.scale.set(width*(1+.36*u),width,1)
 const soot=(.043+.21*u*u)*(.32+.68*day)*(1-.32*load)
 b.material.color.setRGB(soot,soot*1.02,soot*1.04)
 const pulse=.89+.11*Math.cos(phase*3.7+seed)
 const density=s.docked?.055:s.engineDamage?.65+.21*Math.sin(phase*3):.145+.25*load
 b.material.opacity=density*pulse*(twin?1.42:1)*(.78+.46*u)*(1-T.MathUtils.smoothstep(u,.45,1))*(1-T.MathUtils.smoothstep(sink,.06,.28))
 }
 else {
 // Both rails carry foam. A head-on crossing must never flip a whole row of sprites.
 const side=k<32?1:-1,u=(((k-20)%12)/12+g.userData.flow/144)%1,x=-72+144*u
 const facing=side*Math.sin(Math.atan2(dx,dz)-s.course*rad)
 const fade=T.MathUtils.smoothstep(u,0,.038)*(1-T.MathUtils.smoothstep(u,.86,1))
 const beam=1+classes[i].beam*Math.pow(1-Math.pow(Math.abs(x)/75,x<0?2.75:3.85),x<0?1.06:.58)
 if(sinking||below||strength<.01){b.material.opacity=0;return}
 // Pin the foam to the sea on each side, even when the hull is listing.
 railPoint.set(x,0,side*beam).applyMatrix4(g.matrixWorld)
 const level=activeOcean?ocean.height(p.x+railPoint.x,p.z-railPoint.z):0
 const climb=T.MathUtils.clamp((level-railPoint.y)*.45+.16*g.userData.pressure,-.4,.86)
 const ridge=Math.exp(-((x+60)**2)/180)*strength
 railPoint.y=level+.18+.1*Math.sin(k+t*3)+ridge*(.63+.32*Math.sin(k*12+t*4))
 b.position.copy(railPoint.applyMatrix4(railInverse))
 const bow=1-T.MathUtils.smoothstep(x,-62,-30)
 b.scale.set(15+4*Math.abs(facing),1.2+bow*(3+storm*1.7+climb*2.3)*strength,1)
 b.material.opacity=s.docked||sinking?0:strength*fade*(.88+.3*climb)*(.21+.53*T.MathUtils.smoothstep(facing,-.28,.28))
 }
 })
 })
 breakers.visible=dropCount>0
 if(dropCount){
 crests.setDrawRange(0,dropCount);drops.needsUpdate=true
 breakers.material.uniforms.size.value=ratio*w*.4/spread
 breakers.material.uniforms.opacity.value=.18+.5*day
 }
 battle.update(p,t,below,day,wind,activeOcean?ocean.height:undefined)
 fittings.finish()
 air.draw(p,t,{east,north,eye,day,storm,scale:ratio*w/spread,below,flak,yaw:a,lift:flak?lineOfSight(p):0,height:activeOcean?ocean.height:()=>0})
 // Nearby fishing craft use spare wake slots after the convoy.
 for(const boat of skiffs){
 if(u.hullCount.value===6)break
 const n=u.hullCount.value++
 u.hulls.value[n].set(boat.x-p.x-east,boat.z-p.z-north,boat.dx,boat.dz)
 u.drives.value[n].set(.105,.69*boat.speed,8,0)
 }
 // Foam, spray and luminous effects are already on the water. Mirroring
 // their billboards produces a second, unstable light source below the hull.
 renderer.shadowMap.enabled=(level===3||level===2&&!!launch?.subject)&&!below&&day>.15
 sun.castShadow=renderer.shadowMap.enabled
 const subject=launch?.subject||follow||targets.find(s=>s.visible&&s.sunk===null&&Math.abs(Math.atan2(Math.sin(s.bearing*rad-a),Math.cos(s.bearing*rad-a)))<spread*.35)
 const halfSize=subject?Math.max(82,84*sizeOf[subject.type]):88
 if(sun.shadow.camera.right!==halfSize){
 Object.assign(sun.shadow.camera,{left:-halfSize,right:halfSize,top:halfSize,bottom:-halfSize})
 sun.shadow.camera.updateProjectionMatrix()
 }
 sun.target.position.set(subject?subject.x-p.x:0,0,subject?p.z-subject.z:0)
 sun.position.normalize().multiplyScalar(180).add(sun.target.position)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=renderer.shadowMap.enabled
 cam.layers.set(0)
 if(p.depth<=12&&!below){
 // Look up from the mirrored eye so the hull and its reflection meet
 // at the sea plane, even when the bow is lifted far above the water.
 reflectedEye.copy(cam)
 reflectedEye.position.y=-eye;reflectedEye.rotation.x=-lift3
 reflectedEye.projectionMatrix.elements[9]*=-1
 reflectedEye.projectionMatrixInverse.copy(reflectedEye.projectionMatrix).invert()
 renderer.clippingPlanes=waterClip
 surface.material.uniforms.mirroring.value=1
 renderer.setRenderTarget(mirror);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,reflectedEye);renderer.setRenderTarget(null)
 renderer.clippingPlanes=[]
 surface.material.uniforms.mirroring.value=0
 }
 cam.layers.enable(1)
 const radius=Math.ceil(Math.min(h*.45,w*.465)*ratio)+3
 if(scope&&!wide){renderer.setScissor(Math.floor(canvas.width/2-radius),Math.floor(canvas.height/2-radius),radius*2,radius*2);renderer.setScissorTest(true)}
 renderer.setClearColor(0,1);renderer.clear();renderer.render(sky,fixed);renderer.render(scene,cam)
 if(waterline>0&&Math.abs(p.depth-10.55)<1.12&&Math.abs(p.vertical||0)>.01){
 wash.value=1-Math.abs(p.depth-10.55)/1.12;washTime.value=t
 renderer.render(crossing,fixed)
 }
 if(scope)renderer.setScissorTest(false)
 if(scope)return {wash:lensWet}
 if(flak)return {place:q=>{
 // cam.matrixWorldInverse is current after the render above.
 const v=new T.Vector3(q.x-p.x,q.y,p.z-q.z).applyMatrix4(cam.matrixWorldInverse),ahead=v.z<-1
 v.applyMatrix4(cam.projectionMatrix)
 return {x:(1+v.x)*w/2,y:(1-v.y)*h/2,ahead}
 }}
 if(deck){
 const pos=mount.tip.getWorldPosition(new T.Vector3()).project(cam)
 const shot=p.runs.find(r=>r.gun)
 const tracer=u=>{
 const q=shellPoint(shot,u)
 const v=new T.Vector3(q.x-p.x,q.y,p.z-q.z).project(cam)
 return v.z>1||v.z< -1?null:[(1+v.x)*w/2,(1-v.y)*h/2]
 }
 const aimY=(.553-bob)*h+eye*w/(spread*(180+barrelReach(p.arc)+setback+16.2*p.arc))
 return {x:(1+pos.x)*w/2,y:(1-pos.y)*h/2,age,tracer,aimY,drift:Math.cos(a)*wind.x-Math.sin(a)*wind.z}
 }
 }
}
