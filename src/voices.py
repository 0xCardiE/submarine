# Run with kokoro-onnx and the v1.0 model directory as the first argument.
from pathlib import Path
import subprocess,base64,json,sys
from kokoro_onnx import Kokoro
folder=Path(sys.argv[1])
tts=Kokoro(str(folder/'kokoro-v1.0.onnx'),str(folder/'voices-v1.0.bin'))
lines=['Damage reported!','Aye, captain.','Diving.','Coming up.','Ahead, aye.','All stop.','Level, sir.','Surfaced.','Assignment complete.','Taking over the watch.','Fire extinguished.','Moored.','Course set.','Heavy seas ahead.','Power restored.','Ship identified.','All quiet, captain.','We have been spotted!','Incoming!','Back under cover.','Standing by.']
calls=['Help! Over here!','Over here!','Help us!']
lines+=calls+['Short of the ship.','Beyond the ship.','Depth charges!','Collision warning!','Decoy away!','Survivors in the water.','Survivors aboard.']
voices={}
for line in lines:
 samples,rate=tts.create(line,voice=('bm_george' if line in calls else 'am_michael'),speed=(1.12 if line in calls else 1.0),lang='en-us')
 data=subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-af','highpass=f=110,lowpass=f=7600,acompressor=threshold=0.1:ratio=2:makeup=1.6,alimiter=limit=0.90','-b:a','80k','-f','mp3','pipe:1'],input=samples.astype('<f4').tobytes())
 voices[line]=base64.b64encode(data).decode()
 print(line,len(data),flush=True)
Path('voices.json').write_text(json.dumps(voices))
