"""Ajustes finais dos dados do motor: correções de scripts, textos em português e fichas (tokens).
Uso: python3 -I ajustes_motor.py <public_dir> <patches_dir>   (roda depois de build_engine.py; pode repetir)"""
import json, os, re, sys
pub, pat = sys.argv[1], sys.argv[2]
P = f'{pub}/engine/data'
ler = lambda f: json.load(open(f, encoding='utf-8'))
def por(f, d): json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
pool, scripts, textos, ocg = ler(f'{pub}/data/cartas_goat.json'), ler(f'{P}/scripts.json'), ler(f'{P}/strings.json'), ler(f'{P}/cards_ocg.json')

for f in os.listdir(pat):
    if f.endswith('.lua'): scripts[f] = open(f'{pat}/{f}', encoding='utf-8').read()
por(f'{P}/scripts.json', scripts)

# frases dos efeitos em português
pt = ler(f'{pat}/textos_pt.json'); falta = set()
ids = {str(c['id']) for c in pool} | {str(c['senha']) for c in pool}; feitas = set(pt.values())
for k, v in textos['cards'].items():
    if k in ids: textos['cards'][k] = [pt.get(x.strip(), x) for x in v]; falta |= {x for x in textos['cards'][k] if x and x not in feitas}
textos['system'].update({
    '30': 'O campo mudou durante o ataque. Quer continuar atacando?', '31': 'Quer atacar diretamente?', '32': 'Fazer outra Fase de Batalha?',
    '95': 'Usar o efeito desta carta?', '96': 'Usar o efeito desta carta para evitar a destruição?', '97': 'Colocar esta carta na Zona de Magias e Armadilhas?',
    '200': 'Usar este efeito agora?', '218': 'Pagar PV pelo efeito desta carta, em vez do custo normal?', '221': 'Ativar este efeito agora?',
    '500': 'Escolha o tributo', '501': 'Escolha a carta para descartar', '502': 'Escolha a carta para destruir', '503': 'Escolha a carta para banir',
    '504': 'Escolha a carta para enviar ao Cemitério', '505': 'Escolha a carta para voltar à mão', '506': 'Escolha a carta para adicionar à mão', '507': 'Escolha a carta para voltar ao Deck',
    '508': 'Escolha a carta para Invocar', '509': 'Escolha o monstro para Invocação-Especial', '510': 'Escolha a carta para Baixar', '511': 'Escolha o material da Fusão',
    '514': 'Escolha uma carta virada para cima', '515': 'Escolha uma carta virada para baixo', '518': 'Escolha a carta para equipar', '520': 'Escolha o monstro que vai mudar de controle',
    '526': 'Escolha a carta para revelar', '527': 'Escolha a carta para colocar no campo', '528': 'Escolha o monstro para mudar a posição', '529': 'Escolha a sua carta',
    '549': 'Escolha o alvo do ataque', '550': 'Escolha o efeito', '551': 'Escolha o alvo do efeito', '569': 'Escolha a zona para colocar a carta', '576': 'Escolha a carta que vai ter ATK/DEF alterado',
    '72': 'Cartas de Armadilha', '81': 'Entrando na Fase Final', '1105': 'Devolver à mão'})
por(f'{P}/strings.json', textos)

# fichas: qual carta cria cada uma (a arte da ficha vem da carta que a criou)
NOME = {'Slime Token': 'Ficha Geleia', 'Sheep Token': 'Ficha Ovelha', 'Poisonous Snake Token': 'Ficha Cobra Venenosa', 'Wicked Token': 'Ficha Maligna', 'Wicked Plant Token': 'Ficha Planta Maligna',
        'Mirage Token': 'Ficha Miragem', 'Ojama Token': 'Ficha Ojama', 'Lekunga Token': 'Ficha Lekunga', 'Army Ant Token': 'Ficha Formiga-Soldado', 'Lamb Token': 'Ficha Cordeiro', 'Insect Monster Token': 'Ficha Monstro Inseto'}
ATR = {1: 'TERRA', 2: 'ÁGUA', 4: 'FOGO', 8: 'VENTO', 16: 'LUZ', 32: 'TREVAS'}
RACA = {1: 'Guerreiro', 2: 'Mago', 4: 'Fada', 8: 'Demônio', 16: 'Zumbi', 32: 'Máquina', 64: 'Aqua', 1024: 'Planta', 2048: 'Inseto', 8192: 'Dragão', 16384: 'Besta', 524288: 'Réptil'}
CHAVE = {21770261: 'Slime Token', 86801872: 'Poisonous Snake Token', 65810490: 'Wicked Token', 12965762: 'Wicked Plant Token', 63442605: 'Mirage Token', 62543394: 'Lekunga Token', 22493812: 'Army Ant Token', 91512836: 'Insect Monster Token'}
fichas = {}
for c in pool:
    if 'CreateToken' not in scripts.get(f"c{c['id']}.lua", ''): continue
    for k in range(1, 7):
        q = c['senha'] + k; o = ocg.get(str(q))
        if not o or not o[2] & 0x4000: continue
        n = CHAVE.get(q) or ('Sheep Token' if c['senha'] == 73915051 else 'Ojama Token' if c['senha'] == 29843091 else 'Lamb Token' if c['senha'] == 60764581 else None)
        fichas[str(q)] = {'nome': NOME.get(n, f"Ficha de {c['nome_pt'] or c['nome']}"), 'de': c['id'], 'nivel': o[3], 'atributo': ATR.get(o[4]), 'raca': RACA.get(o[5]), 'atk': max(o[6], 0), 'def': max(o[7], 0)}
por(f'{pub}/data/fichas.json', fichas)
print('fichas', len(fichas), '| frases ainda em inglês', len(falta), sorted(falta)[:5])
