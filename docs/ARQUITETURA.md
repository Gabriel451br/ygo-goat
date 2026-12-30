# Arquitetura técnica

> **Versão 2:** `css/ui.css` (sistema visual), `js/conta.js`, `js/economia.js`, `js/gente.js`, `js/online.js`, `js/fx.js`, `js/som.js` e `js/icones.js` são novos. Veja as seções 12 a 18 de `MECANICAS.md`.

É um site **100% estático** (HTML + JS em módulos ES, sem framework e sem bundler), com duas funções serverless opcionais para as imagens das cartas. O duelo roda inteiro no navegador, num Web Worker com o motor oficial do EDOPro compilado para WebAssembly.

```
 navegador ────────────────────────────────────────────────────────────────┐
 │ historia.html  (modo história: mapa, diálogos, missões, loja)           │
 │ jogo.html      (Duelo Livre, deck builder, coleção, mais/cheats)        │
 │ duelo.html     (interface do duelo) ── postMessage ──► engine/worker.js │
 │        ▲                                               │  ocgcore-wasm  │
 │        │ localStorage: save "ygo-goat-save-v1"         │  duel.mjs      │
 │        └── js/save.js · js/progresso.js · js/historia-dados.js  ai.mjs  │
 └──────────────────────────────────────────────────────────────────────────┘
        │ GET /api/carta?id=…  (imagem da carta, Blob privado da Vercel)
```

## Arquivos principais (`app/public`)

| Arquivo | Linhas | Função |
|---|---|---|
| `historia.html` | ~1000 | Modo história. Telas: título, criação de personagem, mapa andável (canvas 240×160 escalado, sprites LPC, colisão por retângulos `TELAS[].bloqueios`), mapas de nós (ilha e Battle City), diálogos com retratos, menus, loja, missões e pós-duelo. |
| `js/historia-dados.js` | ~380 | **Dados da história**: cenários, NPCs, falas, diálogos de duelistas, missões, nós da ilha e do Battle City, pacotes, portões. Para adicionar conteúdo, quase sempre é só mexer aqui. |
| `duelo.html` | ~660 | Interface do duelo: campo, mão, prompts do motor (cartas, posição, alvos, correntes, tributos), animações, cara ou coroa e tela final com XP e drops. Recebe `?op=<id>&volta=historia&nome=`. |
| `engine/worker.js` | ~160 | Web Worker. Carrega o core e os dados, monta o duelo, faz a ponte entre os prompts do motor e a tela (esconde as cartas do oponente), roda a IA no lado do computador e cuida da troca de lados do cara ou coroa. |
| `engine/duel.mjs` | ~150 | Wrapper do `ocgcore-wasm`: cria o duelo, carrega os decks, faz o loop de mensagens, consulta zonas e guarda o vencedor. A fonte é `engine-src/duel.mjs`. |
| `engine/ai.mjs` | ~375 | IA (veja `REGRAS.md`). A fonte é `engine-src/ai.mjs`. |
| `jogo.html` | ~355 | Duelo Livre, deck builder (vários decks), coleção com filtros e a aba Mais (exportar/importar save e códigos). |
| `js/boneco.js` + `img/visual.webp` | ~120 | Personagem do jogador: cabeça + tronco + pernas + óculos, recortados da folha de sprites por `tools/separar_personagem.py`. Cada pixel sabe a que parte pertence e o tom, por isso as cores nunca se misturam. |
| `img/verso.webp` | — | Verso das cartas (duelo e pacotes). |
| `js/deckbuilder.js` | ~210 | Construtor de decks: tela dividida, desfazer, meus decks, análise, mão de teste e completar automático. |
| `js/filtros.js` | ~150 | Busca sem acento, filtros combinados, ordem, "combina com o deck" e grade que carrega aos poucos. Serve ao deck e à coleção. |
| `js/save.js` | ~90 | Save: carregar/salvar, vários decks, validação de deck, novo jogo, sorteio de drops e códigos de trapaça. |
| `js/progresso.js` | ~95 | XP, níveis, arquétipos, trilhas e migração de saves antigos. |
| `js/retratos.js` | 8 | Recorte dos retratos nas folhas de sprites. |
| `personagens.html` | ~200 | Galeria: importa retratos do usuário (IndexedDB) que substituem os padrão. |
| `index.html` | — | Banco de cartas pesquisável. |

## Dados gerados

| Arquivo | Tamanho | Conteúdo |
|---|---|---|
| `data/cartas_goat.json` | ~1 MB | 1.698 cartas: `id`, `senha`, `nome`, `nome_pt`, `tipo`, `subtipos`, `raca`, `atributo`, `nivel`, `atk`, `def`, `texto`, `texto_pt`, `limite`, `estreia`, `set`, `codigo_set`, `raridade`, `era` |
| `data/campanha.json` | ~175 KB | `starters`, `arquetipos`, `oponentes`, `extras`, `genericos`, cada um com `deck {main, extra}` e `drops [[id, peso]]` |
| `data/decks.json` | — | Decks prontos para o "Duelo rápido" |
| `engine/data/cards_ocg.json` | ~1 MB | Dados de todas as cartas no formato do core |
| `engine/data/scripts.json` | ~2,7 MB | Scripts Lua das cartas do pool + utilitários. Os patches de `engine-patches/` têm prioridade |
| `engine/data/strings.json` | — | Textos do sistema e das cartas em PT |
| `img/atlas.json` | — | Coordenadas de retratos, cenários e artes de pacote |

## Formato do save (`localStorage["ygo-goat-save-v1"]`)

```jsonc
{
  "v": 1,
  "starter": "dragao",
  "colecao": { "89631139": 3, "...": 1 },       // idCarta → cópias
  "decks": [ { "nome": "Deck 1", "main": [ids], "extra": [ids] } ],
  "deckAtivo": 0,                                // "deck" aponta para decks[deckAtivo]
  "moedas": 1200, "xp": 5400,
  "vitorias": { "lia": 2, "kaiba": 1 }, "derrotas": { "lia": 1 }, "duelos": 9,
  "arquetipos": ["dragao", "magos"], "arquetipo": "magos", "trilha": { "magos": 6 },
  "cheats": { "moedas": false, "cartas": false },
  "historia": {                                   // estado do modo história
    "nome": "Gabriel", "visual": { ... }, "cap": 3, "tela": "praca_l", "x": 120, "y": 150,
    "flags": { "fim": true, "bc": true, "locOk": true, ... },
    "estrelas": 10, "missoes": { "yugi": "feita", "serenity": "ativa" },   // itens e objetos examinados ficam em flags
    "duelo": { "op": "marik", "antes": { "v": 0, "d": 0 }, "no": "dirigivel" }   // duelo em andamento
  }
}
```

- **Exportar e importar** pela aba Mais gera ou lê esse mesmo JSON.
- **Ida e volta do duelo:** `historia.html` grava `historia.duelo` e abre `duelo.html`. O duelo grava o resultado no save e volta. Ao voltar, `posDuelo()` compara as vitórias e derrotas com `antes` para saber o resultado e rodar as cenas.

## Pipeline de build (`app/scripts/build.sh`)

1. **Clona as fontes abertas:**
   - `ProjectIgnis/LFLists`: banlist GOAT;
   - `ProjectIgnis/BabelCDB`: bancos `.cdb`;
   - `ProjectIgnis/CardScripts`: Lua;
   - `ProjectIgnis/Distribution`: strings em PT;
   - `iconmaster5326/YGOJSON`: sets, datas e raridades.
2. **`build_cards.py`:** gera o pool GOAT com a era de cada carta (1-clássico, 2-reino-duelistas, 3-memória, 4-goat), o set de estreia e a raridade.
3. **`build_campaign.py`:** monta os decks e drops a partir das listas declaradas no próprio script. Para adicionar um duelista, é aqui.
4. **`build_engine.py`:** gera os dados do motor e aplica `engine-patches/`.
5. **`build_bonecos.mjs`:** baixa camadas do Universal LPC (lista em `lpc_paths.txt`), recolore, monta os personagens do mapa e grava os créditos em `img/lpc-creditos.txt`.

## Como adicionar coisas

- **Duelista novo:**
  1. `op(...)` em `EXTRAS` no `build_campaign.py`;
  2. nome em `NOMES` e falas em `DUELISTAS` no `historia-dados.js`;
  3. colocar num nó (`op:`) ou numa missão;
  4. retrato: quadro 64×64 numa folha, com a entrada em `atlas.json`.
- **Missão:** um objeto em `MISSOES` com `id, titulo, quem, cap, disponivel, oferta, objetivo, pronta, fim, premio` e, se quiser, `duelo: {npc, op}` ou `ao(c)`.
- **Pacote:** entrada em `PACOTES`, com o nome do set igual ao do YGOJSON e a etapa `cap`.
- **Correção de carta:** colocar o `.lua` corrigido em `engine-patches/` e rodar o build.

## Hospedagem atual

- **Vercel, projeto `ygo-goat`:** região `gru1`, output `public/`, redirecionamento de `/` para `/historia.html`.
- **Funções:**
  - `api/carta.js`: lê `cartas/<id>.jpg` do Blob privado;
  - `api/sync.js`: baixa as imagens da YGOPRODeck em lotes, de forma idempotente, uma única vez.

## Efeitos que olham ou revelam cartas

- `CONFIRM_CARDS` e `CONFIRM_DECKTOP` abrem a lista de cartas (`mostrarCartas`). O worker guarda em `vistas` o que cada jogador já viu, para a escolha seguinte não aparecer virada.
- `SORT_CARD` abre `ordenar`. O ocgcore-wasm escreve um byte a mais nessa resposta; `Duel.respond` compensa.

## Página única

- A janela do navegador (ou do app instalado) nunca troca de endereço. `public/casca.html` mostra as partes (`public/partes/{historia,jogo,duelo,online}.html`) num quadro interno; `historia.html`, `jogo.html`, `duelo.html` e `online.html` são cópias da casca (`scripts/casca.sh`), para links e ícones antigos. **Edite as telas em `public/partes/`.**
- Para mudar de tela use `ir('/jogo.html?tab=deck')` (`js/parte.js`); links comuns já passam por ele. Só uma parte fica viva por vez.
- O som (`js/som-motor.js`) mora na casca, então a música não corta.
- **Efeitos:** os scripts Lua são os oficiais do ProjectIgnis. As correções ficam em `engine-patches/` (Magia Dupla travava, Formação União nunca equipava, Espanador da Harpia sem script...) e entram pelo `scripts/ajustes_motor.py`, que também traduz as frases (`textos_pt.json`) e gera `data/fichas.json` (tokens).
- **Quando o jogo pergunta por correntes** (`engine/worker.js`, `autoAnswer`): gatilhos próprios sempre; ação do oponente; e o que o script marca como próprio do momento (`spe_count`). Cartas de uso livre não respondem à própria jogada.
- **Auditoria dos efeitos:** `node tools/auditoria.mjs 0 1 20 /tmp/a.json` joga cada carta em mesas sorteadas (erros, travas, efeitos que nunca acontecem); `node tools/casos.mjs` confere 59 cartas de situação específica. Rode as duas ao atualizar scripts ou o motor.
- `js/cofre.js` lê e grava o progresso. O localStorage de alguns celulares aceita uma gravação e depois volta ao valor antigo; por isso a página única mantém a versão mais nova na memória e no IndexedDB, e ela sempre ganha da cópia velha.
- `js/save.js` guarda o carimbo do save que a tela conhece: se outra janela gravou depois, a tela não grava por cima e se atualiza. `js/conta.js` marca o aparelho no save (`disp`) para não tratar o próprio envio como conflito.

## Ler cartas (lupa) e boosters

- `js/lupa.js`: marque qualquer carta com `data-lupa="id"`. Segurar sempre abre. `data-livre` (na carta ou em volta) faz o toque abrir; a classe `comlupa` em volta mostra a lupinha no canto, para cartas em que o toque já escolhe algo. `data-grupo` define quais cartas entram nas setas.
- `js/booster.js`: rasgar, virar uma a uma (a rara por último) e resumo. As cartas são salvas antes da animação, em `comprar()`.



## Histórias, troca e renascimento

- `save.historia` é a história em andamento; `saga` vale `classico` (padrão dos saves antigos) ou `academia`. As pausadas ficam em `save.jornadas[saga]`.
- Cartas, decks, moedas, nível e maestria ficam fora da história, por isso são os mesmos nas duas.
- Renascer (`renascer()` em `js/progresso.js`): zera as vitórias da saga em `save.vitorias`, guarda o total em `save.vitAntes` (o Duelo Livre usa a soma, `vitTotal`) e soma 1 em `save.renasc[saga]` (+1000 PV por renascimento, até 3).
- `save.loja` guarda a etapa mais alta da loja.
- Academia: dados, falas, missões e passos em `js/academia.js`. O passo atual vem de `passoAc()`, calculado a partir de vitórias e marcas. Para a temporada 2, acrescente passos depois de `fim`.
- Oponentes da Academia (`ac_*`) saem de `scripts/build_campaign.py` e têm uma versão `vet` para quem chega 8 níveis acima do recomendado ou renascido.
- `TELAS[x].bloq` lista obstáculos: elipse `{x,y,rx,ry}` ou retângulo `{r:[x0,y0,x1,y1]}`.
