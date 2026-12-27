# Regras de duelo — formato GOAT

O jogo segue o formato **GOAT**: o cardpool e a banlist de abril de 2005, que é a era do *Goat Control*. Os duelos rodam no **ocgcore** (o mesmo motor do EDOPro), compilado para WebAssembly. As regras de corrente, timing, janelas de resposta, damage step, custos e alvos são as do motor oficial do EDOPro, e não foram reimplementadas aqui.

## Regras básicas

| Item | Valor |
|---|---|
| Pontos de vida | 8000 |
| Mão inicial | 5 cartas |
| Primeiro turno | Como no GOAT, quem começa também **compra** no primeiro turno. O motor roda em `OcgDuelMode.MODE_GOAT` (`engine-src/duel.mjs`), com as regras de 2005. |
| Deck principal | 40 a 60 cartas |
| Deck extra | até 15 (só Fusões, porque Sincro e XYZ não existem na época) |
| Cópias | até 3, respeitando a banlist (0 proibida, 1 limitada, 2 semi) |
| Zonas | 5 de monstro, 5 de magia/armadilha, 1 de campo, cemitério, banidas |
| Formato | duelo único (sem match nem side deck) |

- **Quem começa** é decidido por **cara ou coroa**, com animação. Quando o jogador 2 ganha, o motor inverte os lados por dentro (`troca` no `worker.js`), e a interface continua mostrando você embaixo.
- **Banlist e pool:** vêm de `ProjectIgnis/LFLists/GOAT.lflist.conf`. Uma carta com limite 0 não entra em deck. Os textos e efeitos usam as entradas *pré-errata* do GOAT (`goat-entries.cdb`) quando existem.
- **Deck:** só pode usar cartas que você tem na coleção, na quantidade que você tem. A validação está em `js/save.js` → `validar()`.

## Tipos de invocação suportados

- **Invocação-Normal ou Baixar:** 1 por turno.
- **Tributos:** nível 5–6 pede 1 tributo e nível 7+ pede 2. Monstros que **contam como 2 tributos** são aceitos, como Coston em Dobro (Double Coston) para monstros DARK e Cavalo-Marinho Kaiser (Kaiser Sea Horse) para LIGHT. A tela de tributo soma o valor de cada carta (`release_param` do motor) e mostra quais contam como 2.
- **Especial:** por efeito, Fusão (Polimerização) e Ritual. Tudo é tratado pelo motor.
- **Virar (Flip)**, mudança de posição e as posições de ataque e defesa, com a carta virada para cima ou para baixo.

## Diferenças deliberadas em relação ao GOAT "puro"

| Carta / regra | GOAT original | No jogo | Onde está |
|---|---|---|---|
| Casulo da Evolução (Cocoon of Evolution) | Equipar da mão **gastava** a Invocação-Normal do turno (ruling de 2005) | Equipar **não** gasta a Invocação-Normal (regra atual) | `scripts/build.sh` remove o custo do script `c504700067.lua`. A cópia já pronta fica em `engine-patches/` |
| c504700151.lua | Bug no script original (parâmetro `tp` faltando) | Corrigido | `engine-patches/c504700151.lua` |

Para voltar à regra de 2005 do Casulo, basta apagar `engine-patches/c504700067.lua` e a linha correspondente do `build.sh`.

## Fases e interface do duelo

- **Fases:** Compra, Apoio (Standby), Principal 1, Batalha, Principal 2 e Final. A barra de fases é clicável quando o motor permite trocar de fase.
- **Ações nas cartas:** tocar numa carta mostra o que dá para fazer com ela agora (Invocar, Baixar, Ativar, Atacar, Mudar posição...). Essas opções vêm direto da mensagem `SELECT_IDLECMD` / `SELECT_BATTLECMD` do motor.
- **Correntes:** o botão de corrente tem três modos. **⛓ Auto** só pergunta quando você tem uma resposta possível, **⛓ Sempre** abre toda janela e **⛓ Nunca** passa todas.
- **Log:** histórico das ações do duelo.

## IA

- **Níveis:** de 1 a 5. Cada oponente tem `nivel` de dificuldade de 1 a 10, que vira IA de 1 a 5 (veja `NIVEL_IA` em `build_campaign.py`).
- **Níveis 1–2:** jogadas simples e um pouco de aleatoriedade.
- **Nível 3+:**
  - avalia a posição de batalha;
  - escolhe o alvo de ataque pela pontuação de troca (`alvoAtaque`);
  - escolhe o que invocar simulando o resultado (`escolherInvocacao`);
  - usa dicas de seleção do motor para custo, benefício e dano.
- **Nível 4+:** simula a batalha inteira antes de agir.
- **Avaliação do campo:** penaliza monstro fraco exposto em ataque.
- **Onde fica:** `engine-src/ai.mjs`. A arena (`tools/arena.mjs`) mede a força entre versões da IA.
