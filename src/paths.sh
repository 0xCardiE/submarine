set -e
node_modules/.bin/esbuild lanes.ts --bundle --platform=node --outfile=lanes.cjs
node -e "global.Path2D=class{moveTo(){}lineTo(){}closePath(){}};require('./lanes.cjs')"
