import subprocess,base64,json
lines=['Damage reported!','Aye, captain.','Diving.','Coming up.','Ahead, aye.','All stop.','Level, sir.','Surfaced.','Assignment complete.','Taking over the watch.','Fire extinguished.','Moored.','Course set.','Heavy seas ahead.','Power restored.','Ship identified.']
voices={}
for i,line in enumerate(lines):
 voice=['rms','slt','awb'][i%3]
 wav=subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f"flite=text='{line}':voice={voice}",'-af','highpass=f=280,lowpass=f=3400,volume=1.6','-ar','24000','-b:a','48k','-f','mp3','pipe:1'])
 voices[line]=base64.b64encode(wav).decode()
open('voices.json','w').write(json.dumps(voices))
