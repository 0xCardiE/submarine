"""Generate original stereo game cues. Run with NumPy, SciPy and ffmpeg."""
import numpy as np
from scipy import signal
import json,base64,subprocess
r=np.random.default_rng(42)
rate=32000
tau=np.pi*2
bank={}
def start(seconds):
 global out
 out=np.zeros((round(rate*seconds),2))
def put(at,s,pan=0):
 i=round(rate*at)
 n=min(len(s),len(out)-i)
 if n>0:out[i:i+n]+=s[:n,None]*np.sqrt([1-pan,1+pan])
def hiss(at,length,lo,hi,amp,peak=.1,pan=0):
 n=round(rate*length)
 t=np.arange(n)/n
 src=signal.sosfilt(signal.butter(3,[lo,hi],fs=rate,btype='bandpass',output='sos'),r.normal(size=n))
 ripple=np.interp(t,np.linspace(0,1,int(length*21)+3),r.uniform(.45,1.15,int(length*21)+3))
 put(at,src/np.std(src)*amp*ripple*np.interp(t,[0,peak,peak+.35*(1-peak),1],[0,1,.48,0]),pan)
def ring(at,hz,decay,gain,bend=0,pan=0):
 t=np.arange(int(rate*decay*6))/rate
 put(at,np.sin(tau*hz*(t+bend*decay*.5*(1-np.exp(-2*t/decay))))*gain*np.exp(-t/decay)*(1-np.exp(-t*1600)),pan)
def latch(at,tone,amp):
 for lag,power in [(0,.45),(.072,1)]:
  hiss(at+lag,.068,740,7000,amp*power*.28,.016)
  for hz,d,j in [(117,.14,.71),(381,.09,.38),(572,.18,.31),(812,.12,.19),(1310,.21,.11),(2178,.066,.19)]:
   ring(at+lag,hz*tone,d,j*amp*power,-.02)
def bubbles(at,dur,count,volume,rise):
 for _ in range(count):
  a=r.random();k=r.uniform(.5,2.4)
  freq=(105+200*(a if rise else 1-a))*k
  ring(at+dur*a,freq,r.uniform(3,10)/freq,volume*r.uniform(.09,1)*np.sin(a*np.pi)**.7,-.32,r.uniform(-.88,.88))
def finish(key):
 for i in range(2):
  t=np.arange(rate)/rate
  ir=r.normal(size=rate)*np.exp(-7*t)*(t>.027)
  ir/=np.linalg.norm(ir)
  out[:,i]+=signal.fftconvolve(out[:,i],ir)[:len(out)]*.23
 out[-3200:]*=np.linspace(1,0,3200)[:,None]
 audio=np.tanh(out/np.std(out)*.24)*.88
 data=subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-b:a','128k','-f','mp3','-'],input=audio.astype('<f4').tobytes())
 bank[key]=base64.b64encode(data).decode()
 print(key,len(data),np.std(audio))
start(4.5)
latch(.01,.83,.68)
hiss(.09,1.94,1250,7200,.125,.09,-.36)
hiss(.2,3.8,58,420,.23,.33,.2)
bubbles(.18,3.65,410,.13,False)
ring(.28,61,.64,.24,.68)
for j in range(8):ring(1.48+j*.073,171+j*3,.16,.053,.17,-.41)
finish('dive')
start(4.1)
latch(.01,1.16,.52)
hiss(.1,2.5,50,235,.26,.13)
hiss(.18,3.6,340,1850,.16,.28,.35)
hiss(.39,2.2,1700,7200,.064,.24,-.63)
bubbles(.04,3.64,570,.15,True)
ring(.19,96,.41,.26,-.46)
finish('rise')
start(3.8)
for pan in [-.81,.81]:
 hiss(.01,2.5,95,890,.23,.16,pan)
 hiss(.13,3.4,950,9600,.109,.13,pan)
 for i in range(150):
  a=r.exponential(.7)
  hiss(.15+a,r.uniform(.026,.13),r.uniform(400,2000),5900,.075*np.exp(-a),.08,pan)
bubbles(.1,1.5,160,.12,True)
finish('breach')
start(4.4)
latch(.01,.79,.8)
latch(.153,.55,.72)
ring(.24,42,.35,1.2,1.62)
ring(.26,83,.19,.59,.63)
hiss(.239,.42,280,4100,.39,.013)
hiss(.26,1.8,32,175,.46,.04)
hiss(.32,2.86,150,1100,.24,.11,.24)
bubbles(.21,2.85,520,.18,False)
for j in range(43):
 ring(.41+j*.065,124-j*1.6,.062,.125*np.exp(-j*.058),.11,.2+j*.012)
finish('launch')
open('effects.json','w').write(json.dumps(bank,separators=(',',':'))+'\n')
