"""Separa os sprites da folha em cabeças e corpos com a região de cada pixel (pele, cabelo, roupa...).
Saída: public/img/visual.webp (metade de cima = cores originais, metade de baixo = região em R e tom em G)."""
import sys, collections
from pathlib import Path
from PIL import Image
RAIZ = Path(__file__).resolve().parent.parent; W, H = 24, 32
folha = Image.open(RAIZ / 'public/img/gente.webp').convert('RGBA')
R = {c: i for i, c in enumerate('FPOCATDBS')}   # Fixo Pele Olhos Cabelo Acento Topo Detalhe Baixo Sapato
ANDA = (0, 2, 4, 5)                              # nos passos, tronco e cabeça descem 1 pixel
hexa = lambda p: '%02x%02x%02x' % p[:3]
def m(**k): return {c: r for r, cs in k.items() for c in cs.split()}
PRETO = ('100e18', '180829')

# n = primeira linha do corpo (parado); cab/corpo = região de cada cor; baixo/pes = linha onde começam calça e sapato
S = {
 4: dict(n=17, cab=m(C='31444c 526a7b 9295b3 f5f6f7', P='f6deb4 f8b369', O='025498 3877bf 21b8f1', A='e6254d 9a171c'), solto='31444c 526a7b 9295b3 e6254d 9a171c',
         corpo=m(T='da73b5 f6c7ff e6254d', D='3877bf 21b8f1 025498', P='f6deb4 f8b369', B='526a7b 9295b3 31444c'), pes=(27, 'e6254d 9a171c')),
 5: dict(n=15, cab=m(A='025498 103f7c', F='ffffff bdc0c0', C='4a3110 945a20', P='f6deb4 eaa763'), corpo=m(T='fffe01 aca804', F='ffffff bdc0c0', D='e6254d 127f27', P='f6deb4 eaa763 945a20 4a3110', B='306e73 5b9da3'), pes=(27, '945a20 4a3110')),
 8: dict(n=15, cab=m(C='b48e27 845a40 644142 e5ab4d 4d404d', P='f6d5c5 fbb624', O='3877bf 313939', F='ededed c5c5c7'), nuca='644142', corpo=m(T='ededed c5c5c7 898d97', P='f6d5c5 fbb624 aca804', B='4d404d'), baixo=(23, '898d97'), pes=(27, 'aca804 7b482a')),
 9: dict(n=17, cab=m(A='0000cb 21b8f1', C='5a3110', P='f6deb4 e5ab4d', O='025498', F='ffffff a1a3a6'), corpo=m(T='8bbee4 21b8f1 025498 0000cb', D='cd6b17 ac4121', P='f6deb4 e5ab4d', B='3f4141 a1a3a6'), pes=(27, '025498 21b8f1')),
 10: dict(n=16, cab=m(C='ffffff fcf156 fbb624 cd6b17', P='f6dacd f3c073 cd8b54', O='8bbee4 236993'), corpo=m(T='373162 5a5793 9295b3 8bbee4 ffffff 236993', D='e6254d 9a171c', P='f6dacd f3c073 cd8b54'), pes=(23, '236993 8bbee4 ffffff')),
 12: dict(n=14, cab=m(A='396af6 21b8f1', C='495361 65788f 393939', P='f6deb4 eaa763 b87543 cd6b17', F='ededed b0b1b4'), gola='bdac00 9b7b00', corpo=m(T='bdac00 9b7b00', D='21b8f1 cd6b17', P='f6deb4 eaa763 b87543', B='495361 65788f 393939 ededed b0b1b4'), pes=(27, 'ededed b0b1b4')),
 13: dict(n=15, cab=m(C='306e73 31444c 183131', P='f3c073 b49660', A='898d97', F='ededed'), rosto=18, nuca='183131'),
 16: dict(n=15, cab=m(P='fece81 f3c073 c8a874 b87543', F='ffffff'), tons=dict(P={'fece81': 0, 'f3c073': 0, 'c8a874': -1, 'b87543': -1})),
 18: dict(n=15, cab=m(A='313131 393139', C='67411b 945a20 a06234', P='f6deb4 eaa763', F='ededed b0b1b4 585258'), nuca='67411b', corpo=m(T='6c6a65 585258 313131 393139', D='ededed b0b1b4', P='f6deb4 eaa763 a06234', B='306e73 5b9da3'), baixo=(23, '313131 393139'), pes=(27, '945a20 67411b a06234')),
 19: dict(n=15, cab=m(C='585258 737075 4d404d', P='f6dacd e6c518 aca804 cdc5cd 9295b3', A='644142 a282ef d5deee', F=''), rosto=8),
 20: dict(n=15, cab=m(C='4a3118 94623d eaa763', P='ffe6bd f8b369', A='3877bf 103f7c 8bbee4', F='f5f6f7 bdc0c0 393939'), rosto=23, corpo=m(T='f5f6f7 bdc0c0 737075 393939', D='8bbee4 3877bf 103f7c', P='ffe6bd f8b369'), baixo=(21, '8bbee4 3877bf 103f7c'), pes=(27, 'e6254d ff9caf f5f6f7')),
 21: dict(n=15, cab=m(C='313939 535a5a 898d97', A='e6254d 9a171c', P='f6d5c5 eeac73', O='025498 3877bf 8bbee4 236993', F='ffffff'), solto='313939 535a5a 898d97'),
 22: dict(n=16, cab=m(C='5f3910 94623d c8a874 f5f6f7 bdc0c0 815c25', P='f6deb4 f8b369 fece81', O='3877bf 103f7c 8bbee4'), corpo=m(D='f5f6f7 bdc0c0 737075', T='b48e27 fece81 815c25 c8a874 94623d 5f3910', P='f6deb4 f8b369', B='103f7c 3877bf 8bbee4'), pes=(27, '8bbee4 f5f6f7 3877bf 103f7c')),
 23: dict(n=15, cab=m(C='4a3118 7b482a a06234', P='ffe6bd f8b369', O='a282ef 6c46b7', F='f5f6f7 bdc0c0'), corpo=m(T='a282ef 6c46b7 373162', D='f6c7ff fffe01 fbb624', P='ffe6bd f8b369'), baixo=(23, 'a282ef 6c46b7 373162'), pes=(27, '737075 bdc0c0 f5f6f7')),
}
CABECAS = [23, 8, 19, 22, 10, 21, 4, 13, 16, 18, 5, 9, 12]
CORPOS = [18, 5, 23, 8, 20, 12, 9, 4, 22, 10]

def quadro(i, f): x, y = (i % 4) * 168 + f * W, (i // 4) * 32; return folha.crop((x, y, x + W, y + H))
VIZ = [(-1, 0), (1, 0), (0, -1), (0, 1)]
def separar(i, f):
    s, q = S[i], quadro(i, f); px = q.load(); dy = 1 if f in ANDA else 0; n = s['n'] + dy
    cor = lambda x, y: hexa(px[x, y]) if 0 <= x < W and 0 <= y < H and px[x, y][3] else None
    solto = set(s.get('solto', '').split()); limite = n + 6
    cab, corpo = {}, {}
    nuca = set(s.get('nuca', '').split()); gola = set(s.get('gola', '').split())
    eh_solto = lambda x, y: f >= 5 and cor(x, y) in nuca and n <= y < n + 3 or cor(x, y) in solto and n <= y < limite and (f >= 5 and (i != 4 or x < 7 or x > 16) or i == 21 and (x < 6 or x > 16 or f in (2, 3, 4) and x > 12) or i == 4 and (x < 7 or x > 16))
    for y in range(H):
        for x in range(W):
            c = cor(x, y)
            if not c: continue
            if c in PRETO: na_cab = y < n or any(eh_solto(x + a, y + b) for a, b in VIZ); (cab if na_cab else corpo)[x, y] = 'F'; continue
            if c in gola: corpo[x, y] = 'T'; continue
            if i == 12 and c == '21b8f1' and y >= n - 3 and y < n: corpo[x, y] = 'D'; continue
            if i == 21 and c == '236993' and y < n: cab[x, y] = 'P'; continue
            if y < n or eh_solto(x, y):
                r = s['cab'].get(c, '?'); yy = y - dy
                if i == 9 and c == '025498' and yy < 12: r = 'A'                                   # aba do boné
                if i == 13 and yy >= 9 and (f < 2 and 8 <= x <= 15 or 1 < f < 5 and x <= 9) and r == 'C': r = 'A'  # lente e bigode
                cab[x, y] = r
            elif 'corpo' in s:
                r = s['corpo'].get(c, '?')
                for k, a in (('baixo', 'B'), ('pes', 'S')):
                    if k in s and y >= s[k][0] + (dy if s[k][0] < 27 else 0) and c in s[k][1].split(): r = a
                corpo[x, y] = r
    # sobras soltas do contorno da cabeça não ficam no corpo
    resta, maior = set(corpo), set()
    while resta:
        pilha, g = [resta.pop()], set()
        while pilha:
            x, y = pilha.pop(); g.add((x, y))
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    if (x + a, y + b) in resta: resta.remove((x + a, y + b)); pilha.append((x + a, y + b))
        if len(g) > len(maior): maior = g
    return q, cab, {k: r for k, r in corpo.items() if k in maior}

PERNA = {10: 23, 22: 24, 4: 25, 9: 25}
def partes(i, qs):
    """Divide o corpo em tronco e pernas; juntos dão exatamente o sprite original."""
    cima, baixo = [], []
    for f, d in enumerate(qs):
        yp = PERNA.get(i, 26) + (1 if f in ANDA else 0)
        tipo = {k: None if r == 'F' and c in PRETO else 'b' if r in 'BS' or r == 'P' and k[1] >= yp else 'c' for k, (c, r) in d.items()}
        a, b = {}, {}
        for (x, y), v in d.items():
            t = tipo[x, y]
            if t is None:
                viz = {tipo.get((x + p, y + o)) for p in (-1, 0, 1) for o in (-1, 0, 1)} - {None}
                t = 'bc' if len(viz) == 2 else viz.pop() if viz else ('b' if y >= 24 else 'c')
            if 'c' in t: a[x, y] = v
            if 'b' in t: b[x, y] = v
        cima.append(a); baixo.append(b)
    return cima, baixo

def nivel(cores, pele=False):
    """Tom de cada cor da região: 0 = cor principal, negativo = sombra, positivo = brilho."""
    lum = lambda h: .3 * int(h[:2], 16) + .59 * int(h[2:4], 16) + .11 * int(h[4:], 16)
    l = sorted(cores, key=lum); soma, base = 0, l[-1]
    for c in ([] if pele else l):
        soma += cores[c]
        if soma * 2 >= sum(cores.values()): base = c; break
    out = {}; n = 0
    for lado in (1, -1):
        n, ult = 0, lum(base); seq = l[l.index(base) + 1:] if lado > 0 else l[:l.index(base)][::-1]
        for c in seq:
            if abs(lum(c) - ult) > 9: n += lado
            ult = lum(c); out[c] = n
    out[base] = 0; return out

def montar(parte, i):
    """7 quadros de {(x, y): (cor, região)}, já com o rosto trocado onde o original usa óculos."""
    qs = []
    for f in range(7):
        q, a, b = separar(i, f); d = {k: (hexa(q.getpixel(k)), r) for k, r in (a if parte == 'cab' else b).items()}
        if parte == 'cab' and 'rosto' in S[i] and f < 5:
            dq, da, _ = separar(S[i]['rosto'], f); pele = next(c for c, r in S[S[i]['rosto']]['cab'].items() if r == 'P')
            zona = [k for k, (c, r) in d.items() if k[1] >= 8 and (r in 'PA' or r == 'F' and c not in PRETO)]
            xs = [k[0] for k in zona]; ys = [k[1] for k in zona]
            zona += [(x, y) for (x, y), (c, r) in d.items() if c in PRETO and min(xs) < x < max(xs) and min(ys) < y < max(ys) and sum((x + p, y + o) in zona for p, o in VIZ) >= 2]
            for k in zona:
                r = da.get(k); d[k] = (hexa(dq.getpixel(k)), r) if r and r in 'POF' else (pele, 'P')
        qs.append(d)
    if i == 16 and parte == 'cab':  # tira a cicatriz
        for f in (0, 1):
            for y in range(6, 14):
                if qs[f].get((10, y), ('', ''))[0] in ('b87543', 'c8a874'): qs[f][10, y] = ('fece81', 'P')
    tons = {}
    for r in 'POCATDBS':
        c = collections.Counter(c for d in qs for c, x in d.values() if x == r)
        if c: tons[r] = nivel(c, r == 'P')
    tons.update(S[i].get('tons', {}))
    return qs, tons

def avulso(i):
    """Parte de baixo que serve em qualquer tronco: sobe a primeira linha de tecido até a cintura."""
    qs, t = montar('corpo', i); out = []
    for f, d in enumerate(partes(i, qs)[1]):
        y0 = next(y for y in range(H) if sum(v[1] == 'B' for (x, yy), v in d.items() if yy == y) >= 3)
        d = {k: v for k, v in d.items() if k[1] >= y0}; lin = {x: v for (x, y), v in d.items() if y == y0}
        for y in range(22 + (f in ANDA), y0):
            for x, v in lin.items(): d[x, y] = v
        out.append(d)
    return out, t

def oculos():
    """Só a armação do sprite 20, para servir de acessório."""
    out = []
    for f in range(7):
        q, a, _ = separar(20, f); out.append({k: (hexa(q.getpixel(k)), 'A') for k, r in a.items() if r == 'A' and f < 5})
    return out

if __name__ == '__main__':
    pecas = [montar('cab', i) for i in CABECAS] + [(q, t) for i in CORPOS for qs, t in [montar('corpo', i)] for q in partes(i, qs)] + [avulso(i) for i in (18, 9, 22)] + [(oculos(), {'A': {'3877bf': 0, '103f7c': -1, '8bbee4': 1}})]
    alt = len(pecas) * H; im = Image.new('RGBA', (7 * W, alt * 2)); p = im.load()
    for n, (qs, tons) in enumerate(pecas):
        for f, d in enumerate(qs):
            for (x, y), (c, r) in d.items():
                if r == '?': print('sem região', n, c, f, x, y); r = 'F'
                rgb = (0x10, 0x0e, 0x18) if c in PRETO else tuple(int(c[k:k + 2], 16) for k in (0, 2, 4))
                p[f * W + x, n * H + y] = rgb + (255,); p[f * W + x, alt + n * H + y] = (R[r] * 16, 128 + 16 * tons.get(r, {}).get(c, 0), 0, 255)
    im.save(RAIZ / 'public/img/visual.webp', lossless=True, exact=True, quality=100)
    print(im.size, 'n cabeças', [S[i]['n'] for i in CABECAS], 'n corpos', [S[i]['n'] for i in CORPOS])
