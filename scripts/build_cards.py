"""Monta o banco de cartas do formato GOAT com set de estreia, data, era e textos PT.
Uso: python3 -I build_cards.py <raw_dir> <out_dir>
"""
import json, sqlite3, sys, re, os, csv
from collections import Counter

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

# 1) Whitelist + banlist GOAT
limits = {}
for line in open(f'{raw}/lflists/GOAT.lflist.conf', encoding='utf-8'):
    m = re.match(r'^(\d+)\s+(\d)', line)
    if m:
        limits[int(m.group(1))] = int(m.group(2))

# 2) Dados das cartas (cdb principal + entradas GOAT com texto pré-errata)
def load_cdb(path):
    c = sqlite3.connect(path)
    rows = c.execute('select d.id,d.alias,d.type,d.atk,d.def,d.level,d.race,d.attribute,t.name,t.desc '
                     'from datas d join texts t using(id)').fetchall()
    return {r[0]: r for r in rows}
main = load_cdb(f'{raw}/babel/cards.cdb')
goat = load_cdb(f'{raw}/babel/goat-entries.cdb')
unof = load_cdb(f'{raw}/babel/cards-unofficial.cdb')
goat.update({k: v for k, v in unof.items() if k in limits})

TYPE = {0x1:'Monstro',0x2:'Magia',0x4:'Armadilha'}
SUB = {0x10:'Normal',0x20:'Efeito',0x40:'Fusão',0x80:'Ritual',0x200:'Espírito',0x400:'União',
       0x800:'Gêmeo',0x1000:'Regulador',0x200000:'Flip',0x400000:'Toon',
       0x10000:'Rápida',0x20000:'Contínua',0x40000:'Equipamento',0x80000:'Campo',0x100000:'Marcador'}
ATTR = {1:'TERRA',2:'ÁGUA',4:'FOGO',8:'VENTO',16:'LUZ',32:'TREVAS',64:'DIVINO'}
RACE = {1:'Guerreiro',2:'Mago',4:'Fada',8:'Demônio',16:'Zumbi',32:'Máquina',64:'Aqua',128:'Piro',
        256:'Rocha',512:'Besta Alada',1024:'Planta',2048:'Inseto',4096:'Trovão',8192:'Dragão',
        16384:'Besta',32768:'Besta-Guerreira',65536:'Dinossauro',131072:'Peixe',262144:'Serpente Marinha',
        524288:'Réptil',1048576:'Psíquico',2097152:'Besta Divina'}

# 3) Sets e datas (YGOJSON)
cards_j = json.load(open(f'{raw}/ygojson/cards.json', encoding='utf-8'))
sets_j = json.load(open(f'{raw}/ygojson/sets.json', encoding='utf-8'))
by_pw = {}
for c in cards_j:
    for pw in c.get('passwords', []):
        m2 = re.match(r"\d+", str(pw))
        if m2:
            k = int(m2.group())
            by_pw.setdefault(k, []).append(c)
set_fallback = {}
for s in sets_j:
    ds = [l.get('date') for l in s.get('locales', {}).values() if l.get('date') and l.get('language') != 'ja']
    if ds: set_fallback[s['id']] = min(ds)
first = {}  # card uuid -> (date, set name, prefix, rarity)
for s in sets_j:
    locs = s.get('locales', {})
    for cont in s.get('contents', []):
        if 'tcg' not in cont.get('formats', []):
            continue
        for lk in (cont.get('locales') or list(locs.keys())):
            loc = locs.get(lk, {})
            if loc.get('language') != 'en':
                continue
            d = loc.get('date') or set_fallback.get(s['id'])
            if not d:
                continue
            for pr in cont.get('cards', []):
                k = pr['card']
                if k not in first or d < first[k][0]:
                    first[k] = (d, s['name'].get('en'), loc.get('prefix', ''), pr.get('rarity'))

# 4) Eras do modo história (por data de estreia no TCG)
ERAS = [
    ('1-classico',        '2002-03-08', '2002-12-31', 'Reino dos Duelistas (LOB, MRD, SRL, PSV)'),
    ('2-reino-duelistas', '2003-01-01', '2003-12-31', 'Cidade Batalha (LON, LOD, PGD, MFC, DCR)'),
    ('3-memoria',         '2004-01-01', '2004-12-31', 'Doma / Mundo da Memória (IOC, AST, SOD, RDS)'),
    ('4-goat',            '2005-01-01', '2005-12-31', 'GOAT final (FET, TLM e promos de 2005)'),
]
OVERRIDE_ERA = {'Archfiend of Gilfer': '2-reino-duelistas'}
def era_of(d):
    if d < ERAS[0][1]:
        return ERAS[0][0]
    for k, a, b, _ in ERAS:
        if a <= d <= b:
            return k
    return 'sem-data'

out_cards, missing = [], []
for cid, lim in limits.items():
    r = goat.get(cid) or main.get(cid)
    if not r:
        missing.append(cid); continue
    _, alias, typ, atk, df, lvl, race, attr, name, desc = r
    real = alias if cid in goat and alias else cid
    name = re.sub(r'\s*\((GOAT|Pre-Errata|Anime|Manga)\)', '', name)
    cands = by_pw.get(real, [])
    # mesma senha pode ter vários registros; escolhe o de nome igual e a estreia mais antiga entre todos
    named = [x for x in cands if x['text'].get('en', {}).get('name') == name] or cands
    j = max(named, key=lambda x: len(x.get('sets', []))) if named else None
    fs = [first[x['id']] for x in cands if x['id'] in first]
    f = min(fs) if fs else None
    kind = next((v for k, v in TYPE.items() if typ & k), '?')
    subs = [v for k, v in SUB.items() if typ & k]
    if kind == 'Monstro' and 'Efeito' not in subs and 'Normal' not in subs and typ & 0x20 == 0:
        pass
    pt = (j or {}).get('text', {}).get('pt', {}) if j else {}
    card = {
        'id': cid, 'senha': real, 'nome': name, 'nome_pt': pt.get('name'),
        'tipo': kind, 'subtipos': subs,
        'atributo': ATTR.get(attr) if kind == 'Monstro' else None,
        'raca': RACE.get(race) if kind == 'Monstro' else None,
        'nivel': (lvl & 0xff) if kind == 'Monstro' else None,
        'atk': atk if kind == 'Monstro' else None, 'def': df if kind == 'Monstro' else None,
        'texto': desc, 'texto_pt': pt.get('effect'),
        'limite': lim,
        'estreia': f[0] if f else None, 'set': f[1] if f else None,
        'codigo_set': f[2] if f else None, 'raridade': f[3] if f else None,
        'era': OVERRIDE_ERA.get(name) or (era_of(f[0]) if f else 'sem-data'),
        'imagem': f'https://images.ygoprodeck.com/images/cards/{real}.jpg',
        'arte': f'https://images.ygoprodeck.com/images/cards_cropped/{real}.jpg',
    }
    out_cards.append(card)

# remove duplicatas (mesma senha listada duas vezes na whitelist)
seen, dedup = set(), []
for c in sorted(out_cards, key=lambda c: (c['estreia'] or '9999', c['codigo_set'] or '', c['nome'])):
    if c['senha'] in seen or c['nome'] in seen:
        continue
    seen.add(c['senha']); seen.add(c['nome']); dedup.append(c)

json.dump(dedup, open(f'{out}/cartas_goat.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump([{'id': k, 'inicio': a, 'fim': b, 'nome': n} for k, a, b, n in ERAS],
          open(f'{out}/eras.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with open(f'{out}/cartas_goat.csv', 'w', newline='', encoding='utf-8-sig') as fh:
    cols = ['senha','nome','nome_pt','tipo','subtipos','atributo','raca','nivel','atk','def','limite','era','estreia','set','codigo_set','raridade']
    w = csv.DictWriter(fh, fieldnames=cols, delimiter=';', extrasaction='ignore')
    w.writeheader()
    for c in dedup:
        w.writerow({**c, 'subtipos': '/'.join(c['subtipos'])})

print('ids sem dados:', missing)
print('cartas:', len(dedup), '| sem dados no cdb:', len(missing))
print('por era:', Counter(c['era'] for c in dedup))
print('com nome PT:', sum(1 for c in dedup if c['nome_pt']), '| texto PT:', sum(1 for c in dedup if c['texto_pt']))
print('sets de estreia:', Counter(c['set'] for c in dedup).most_common(40))
