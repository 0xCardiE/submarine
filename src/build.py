import argparse,json,base64,gzip,subprocess,pathlib
P=pathlib.Path
args=argparse.ArgumentParser()
args.add_argument('--local',action='store_true',help='Build the private review tools under src/local/')
local=args.parse_args().local
target=P('local/index.html' if local else '../output/Eternal-Patrol-Adriatic.html')
target.parent.mkdir(exist_ok=True)
a=json.load(open('map.json'))
land=[l['outer'] for l in a['lands']]
enc=lambda b:base64.b64encode(b).decode()
P('data.json').write_text(json.dumps(dict(land=land,ports=a['ports'],tiles={f.name.split('.')[0]:enc(f.read_bytes()) for f in sorted(P('tiles').glob('*.gz'))},relief=enc(P('relief.gz').read_bytes()),depth=enc(P('depth.gz').read_bytes()))))
subprocess.run(['node_modules/.bin/esbuild','boot.ts' if local else 'game.ts','--define:PLAYER_BUILD='+str(not local).lower(),'--bundle','--minify','--outfile=bundle.js'],check=True)
s=P('index.html').read_text().replace('STYLEHERE',P('style.css').read_text()+(P('review.css').read_text() if local else '')).replace('COVERART',enc(P('cover.jpg').read_bytes()))
for f,w in [('barlow-condensed',700),('ibm-plex-mono',500)]:
 d=P('node_modules/@fontsource')/f
 for subset,tag in [('latin','FONT'),('latin-ext','EXTENDED')]:
  s=s.replace(f+tag,enc((d/f'files/{f}-{subset}-{w}-normal.woff2').read_bytes()))
s=s.replace('BUNDLE',P('bundle.js').read_text().replace('</script','<\\/script'))
P('../output').mkdir(exist_ok=True)
s=s.replace('</html>', '<!--'+P('NOTICES.txt').read_text().replace('--','- -')+'--></html>')
target.write_text(s)
