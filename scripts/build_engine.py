"""Gera os dados do motor para o navegador.
Uso: python3 -I build_engine.py <raw_dir> <public_dir> <patches_dir>
Saída: <public>/engine/data/{cards_ocg.json, scripts.json, strings.json}
"""
import json, os, re, sqlite3, sys

raw, pub, patches = sys.argv[1], sys.argv[2], sys.argv[3]
out = f'{pub}/engine/data'
os.makedirs(out, exist_ok=True)
pool = json.load(open(f'{pub}/data/cartas_goat.json', encoding='utf-8'))

# 1) dados das cartas no formato do core (todas, para tokens e referências)
cards, card_str = {}, {}
for f in ['cards.cdb', 'goat-entries.cdb', 'cards-unofficial.cdb']:
    c = sqlite3.connect(f'{raw}/babel/{f}')
    for r in c.execute('select id,alias,setcode,type,level,attribute,race,atk,def from datas'):
        id_, alias, sc, typ, lvl, attr, race, atk, df = r
        sets = [s for s in ((sc >> (16 * i)) & 0xffff for i in range(4)) if s]
        link = df if typ & 0x4000000 else 0
        cards[str(id_)] = [alias, sets, typ, lvl & 0xff, attr, race, atk, 0 if link else df, (lvl >> 24) & 0xff, (lvl >> 16) & 0xff, link]
    cols = ', '.join(f'str{i}' for i in range(1, 17))
    for r in c.execute(f'select id, name, {cols} from texts'):
        strs = list(r[2:])
        if any(strs):
            card_str[str(r[0])] = [s or '' for s in strs]

# 2) scripts: bibliotecas da raiz + scripts das cartas do pool (com dependências)
base = f'{raw}/cardscripts'
bundle = {f: open(f'{base}/{f}', encoding='utf-8').read() for f in os.listdir(base) if f.endswith('.lua')}
def find(name):
    for d in [patches, f'{base}/official', f'{base}/goat', f'{base}/pre-errata', f'{base}/unofficial']:
        p = f'{d}/{name}'
        if os.path.exists(p):
            return open(p, encoding='utf-8').read()
queue = [f'c{c["id"]}.lua' for c in pool] + [f'c{c["senha"]}.lua' for c in pool]
seen = set()
while queue:
    n = queue.pop()
    if n in seen:
        continue
    seen.add(n)
    s = find(n)
    if s is None:
        continue
    bundle[n] = s
    queue += re.findall(r'LoadScript\("([^"]+)"\)', s)

# 3) textos do sistema (inglês com português por cima) e textos de efeito das cartas do pool
def conf(path):
    d = {}
    if not os.path.exists(path):
        return d
    for line in open(path, encoding='utf-8'):
        m = re.match(r'^!(system|victory|counter)\s+(\S+)\s+(.*)$', line.rstrip('\n'))
        if m:
            d.setdefault(m.group(1), {})[str(int(m.group(2), 0))] = m.group(3)
    return d
en = conf(f'{raw}/dist/config/strings.conf')
pt = conf(f'{raw}/dist/config/languages/Português/strings.conf')
system = {k: {**en.get(k, {}), **pt.get(k, {})} for k in ['system', 'victory', 'counter']}
ids = {str(c['id']) for c in pool} | {str(c['senha']) for c in pool}
strings = {'system': system['system'], 'victory': system['victory'], 'counter': system['counter'],
           'cards': {k: v for k, v in card_str.items() if k in ids}}

for name, data in [('cards_ocg.json', cards), ('scripts.json', bundle), ('strings.json', strings)]:
    json.dump(data, open(f'{out}/{name}', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('motor:', len(cards), 'cartas,', len(bundle), 'scripts,', len(strings['cards']), 'cartas com textos,', len(system['system']), 'textos do sistema')
