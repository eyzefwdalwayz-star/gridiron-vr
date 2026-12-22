#!/bin/bash
# copies the game to ./site, checks it loads as a module, opens a test door (window.__T) and serves it on port 8790
cd "$(dirname "$0")"; R=../..; rm -rf site; mkdir -p site
cp "$R/js/game.js" site/check.mjs && node --check site/check.mjs || exit 1
cp -r $R/js $R/css $R/assets $R/index.html site/
python3 - <<'PY'
p='site/js/game.js';s=open(p,encoding='utf-8').read();i=s.rfind('\nboot();');assert i>0
open(p,'w',encoding='utf-8').write(s[:i]+'\nwindow.__T=(c)=>eval(c);'+s[i:])
PY
cd site && exec python3 -m http.server 8790 --bind 127.0.0.1
