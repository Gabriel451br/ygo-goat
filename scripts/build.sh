#!/bin/bash
# Build da Vercel: gera dados das cartas e do motor a partir das fontes abertas no GitHub.
set -euo pipefail
RAW=/tmp/ygo-raw; rm -rf "$RAW"; mkdir -p "$RAW"
git clone -q --depth 1 https://github.com/ProjectIgnis/LFLists.git "$RAW/lflists"
git clone -q --depth 1 https://github.com/ProjectIgnis/BabelCDB.git "$RAW/babel"
git clone -q --depth 1 https://github.com/ProjectIgnis/CardScripts.git "$RAW/cardscripts"
git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/ProjectIgnis/Distribution.git "$RAW/dist"
(cd "$RAW/dist" && git checkout -q HEAD -- config/strings.conf "config/languages/Português/strings.conf")
git clone -q --depth 1 -b v1/aggregate --filter=blob:none --no-checkout https://github.com/iconmaster5326/YGOJSON.git "$RAW/ygojson"
(cd "$RAW/ygojson" && git checkout -q HEAD -- cards.json sets.json)

# 1) banco de cartas do jogo
python3 -I scripts/build_cards.py "$RAW" /tmp/ygo-data
python3 -I - <<'PY'
import json
c=json.load(open('/tmp/ygo-data/cartas_goat.json'))
slim=[{k:v for k,v in x.items() if k not in('imagem','arte')} for x in c]
json.dump(slim,open('public/data/cartas_goat.json','w'),ensure_ascii=False,separators=(',',':'))
print('cartas no jogo:',len(slim))
PY
cp /tmp/ygo-data/eras.json public/data/eras.json
python3 -I scripts/build_campaign.py public

# 2) motor (EDOPro em WebAssembly) + IA
bash scripts/casca.sh
mkdir -p public/engine/ocgcore
cp node_modules/ocgcore-wasm/dist/*.js public/engine/ocgcore/
for f in duel ai; do sed "s#from 'ocgcore-wasm'#from '/engine/ocgcore/index.js'#" "engine-src/$f.mjs" > "public/engine/$f.mjs"; done
# correções de scripts com bug no original
mkdir -p engine-patches
sed 's/return s.cfilter2(Duel.GetAttacker()) or s.cfilter2(Duel.GetAttackTarget())/return s.cfilter2(Duel.GetAttacker(),tp) or s.cfilter2(Duel.GetAttackTarget(),tp)/' "$RAW/cardscripts/goat/c504700151.lua" > engine-patches/c504700151.lua
# Casulo da Evolução: equipar da mão não gasta a Invocação-Normal
sed '/e1:SetCost(s.eqcost)/d' "$RAW/cardscripts/goat/c504700067.lua" > engine-patches/c504700067.lua
python3 -I scripts/build_engine.py "$RAW" public engine-patches

# 3) bonecos do mapa: img/gente.webp + gente.json já vêm prontos (recorte em tools/recortar_sprites.py)
