import json,base64,gzip,subprocess,pathlib
P=pathlib.Path
a=json.load(open('map.json'))
land=[l['outer'] for l in a['lands']]
enc=lambda b:base64.b64encode(b).decode()
P('data.json').write_text(json.dumps(dict(land=land,ports=a['ports'],tiles={f.name.split('.')[0]:enc(f.read_bytes()) for f in sorted(P('tiles').glob('*.gz'))},relief=enc(P('relief.gz').read_bytes()),depth=enc(P('depth.gz').read_bytes()))))
subprocess.run(['node_modules/.bin/esbuild','boot.ts','--bundle','--minify','--outfile=bundle.js'],check=True)
s=P('index.html').read_text().replace('STYLEHERE',P('style.css').read_text()).replace('COVERART',enc(P('cover.png').read_bytes()))
for f,w in [('barlow-condensed',700),('ibm-plex-mono',500)]:
 d=P('node_modules/@fontsource')/f
 s=s.replace(f+'FONT',enc((d/f'files/{f}-latin-{w}-normal.woff2').read_bytes()))
s=s.replace('BUNDLE',P('bundle.js').read_text().replace('</script','<\\/script'))
P('../output').mkdir(exist_ok=True)
s=s.replace('</html>', '<!--'+P('NOTICES.txt').read_text().replace('--','- -')+'--></html>')
P('../output/Adriatic-Watch.html').write_text(s)
