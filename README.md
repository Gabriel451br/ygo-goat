# Yu-Gi-Oh! GOAT — jogo de navegador com modo história

Jogo de Yu-Gi-Oh! no formato **GOAT** (banlist de abril de 2005), feito para jogar no celular pelo navegador. Tem duelos com regras completas, modo história em capítulos, estilo Forbidden Memories e Tag Force, além de coleção, decks, loja de pacotes, níveis e missões.

- **Versão no ar:** https://ygo-goat.vercel.app (hospedada na Vercel).
- **Uso:** pessoal e sem fins comerciais. Leia `docs/CREDITOS-E-LICENCAS.md` antes de pensar em abrir para o público.
- **Próximo passo planejado:** transformar o jogo em um RPG online. A proposta está em `docs/RPG-ONLINE.md`.

## O que tem nesta pasta

```
ygo-goat/
├── README.md                  ← este arquivo
├── docs/
│   ├── REGRAS.md              regras de duelo (GOAT) e como o motor as aplica
│   ├── MECANICAS.md           níveis, XP, moedas, decks especiais, loja, trocas, treino, contas e online
│   ├── HISTORIA.md            capítulos, mapas, personagens e fluxo da história
│   ├── ARQUITETURA.md         como o código funciona, arquivos, build, formato do save
│   ├── REFERENCIA-DADOS.md    tabelas geradas dos dados (arquétipos, oponentes, pacotes, missões)
│   ├── RPG-ONLINE.md          proposta técnica para a versão online
│   └── CREDITOS-E-LICENCAS.md de onde vêm cartas, motor, sprites, e cuidados legais
└── app/                       o projeto completo, pronto para rodar e publicar
    ├── public/                site estático (HTML, JS, imagens, dados já gerados)
    ├── engine-src/            motor de duelo (wrapper do ocgcore) e IA
    ├── engine-patches/        correções de scripts de cartas
    ├── scripts/               build: banco de cartas, campanha, motor, bonecos
    ├── api/                   funções serverless (imagens das cartas)
    ├── tools/arena.mjs        simulador IA × IA no Node (testar decks e IA)
    ├── tests/                 testes de interface com Playwright (Python)
    ├── package.json, vercel.json
```

## Rodar localmente em 1 minuto

Os dados já vêm gerados em `app/public/data` e `app/public/engine/data`, então não é preciso fazer build para jogar:

```bash
cd app/public
python3 -m http.server 8765
# abra http://localhost:8765/historia.html (modo história)
#   ou http://localhost:8765/jogo.html (coleção, deck e Duelo Livre)
```

As **imagens das cartas não vêm na pasta**. Em produção elas ficam num Blob privado da Vercel e saem pela rota `/api/carta?id=...`, alimentada uma vez por `/api/sync` a partir da YGOPRODeck. Localmente o jogo funciona normalmente, mas as cartas aparecem sem arte. Para ter as artes no local, basta baixar os JPGs para uma pasta e trocar a função `imgCarta`/`cardHTML` para ler dessa pasta.

## Gerar os dados do zero (build)

Precisa de Node 20+, Python 3.11+ e git, com acesso à internet (GitHub):

```bash
cd app
npm install
bash scripts/build.sh
```

O `build.sh` baixa as fontes abertas do ProjectIgnis (banco de cartas, scripts Lua das cartas, banlist GOAT e textos em português) e o YGOJSON (sets e raridades). Em seguida ele gera:

| Saída | Script |
|---|---|
| `public/data/cartas_goat.json`: 1.698 cartas legais no GOAT, com era, set de estreia, raridade e texto em PT | `build_cards.py` |
| `public/data/campanha.json`: decks iniciais, 16 arquétipos, oponentes, drops | `build_campaign.py` |
| `public/engine/data/*`: dados e scripts das cartas para o motor | `build_engine.py` |

## Banco de dados

As tabelas e funções de contas, saves e salas estão em `app/supabase/ygo.sql`. O endereço e a chave pública ficam no topo de `public/js/conta.js`.

## Publicar

O projeto já está configurado para a Vercel: `vercel.json`, framework "Other", build command `bash scripts/build.sh`, output `public`. Com a Vercel CLI:

```bash
cd app && vercel --prod
```

Para usar `/api/sync`, crie a variável `SYNC_CHAVE` no projeto da Vercel. Para que `/api/carta` funcione, é preciso ligar um Blob store no projeto (variável `BLOB_READ_WRITE_TOKEN`) e rodar `/api/sync?from=0&n=150&chave=SUA_CHAVE` algumas vezes, aumentando o `from`, para baixar as imagens.

## Ferramentas para desenvolvimento

- **Arena IA × IA:**
  ```bash
  cd app && npm install && node tools/arena.mjs ../engine-src/ai.mjs ../engine-src/ai.mjs 20 kaiba_bc marik 4
  ```
  Roda 20 duelos alternando quem começa e mostra vitórias e turnos médios. Os decks podem ser qualquer id de `decks.json` ou de `campanha.json`.
- **Testes de interface:** `app/tests/` (Playwright + Chrome). Suba o servidor local na porta 8765 e rode, por exemplo, `python3 tests/t14.py`. O arquivo `lib.py` tem helpers que criam um save, avançam diálogos e escolhem opções.
- **Cenário de teste de duelo:** `duelo.html?cenario={"0":{"hand":[46986414],"mz":[[44436472,1]]}}` coloca cartas direto na mão e no campo.

## Estado atual (dez/2026)

- **Era 1, Reino dos Duelistas:**
  - capítulo 1 na cidade de Domino, com mapa andável, 15 cenários, NPCs, objetos para examinar e missões;
  - capítulo 2 na ilha de Pegasus, com mapa de nós, estrelas e castelo.
- **Era 2, Battle City (capítulo 3):** preliminares com cartas localizadoras e finais no dirigível contra Bakura, Odion, Ishizu, Kaiba e Marik.
- **Duelo Livre** estilo Forbidden Memories, com retratos.
- **Sistemas de progressão:** XP e nível de duelista (1–40), 16 arquétipos com trilhas de recompensa, loja com 15 pacotes, estatísticas dos pacotes, até 8 decks salvos, cara ou coroa, contas com save na nuvem e duelo online.
- **IA:** 7 níveis, com simulação de jogadas, escolha de alvos e invocações.
