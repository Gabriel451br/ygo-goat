# Proposta: RPG online de Yu-Gi-Oh! GOAT

O objetivo é levar o jogo atual (single-player, com o save no aparelho) para um **RPG online**. A ideia inclui:

- contas e progresso na nuvem;
- duelos contra outros jogadores;
- um mundo compartilhado nas cidades e eras da história;
- troca de cartas;
- torneios no estilo Battle City.

Este documento é um ponto de partida para discutir, e não uma decisão fechada.

## 1. O que já existe e dá para reaproveitar

| Peça | Situação | Uso no online |
|---|---|---|
| Motor de duelo (`ocgcore-wasm` + `engine-src/duel.mjs`) | Já roda no **Node** (veja `tools/arena.mjs`) | Vira o **servidor autoritativo** de duelos |
| `engine/worker.js` | Já separa a visão por jogador (esconde as cartas do oponente) e trata o modo "2 humanos" | É a mesma lógica, só muda de lugar: sai do Worker e vai para a sala do servidor |
| IA (`ai.mjs`) | Roda no Node | Bots no servidor: PvE, oponentes da história, "fantasmas" no lugar de quem caiu |
| Interface do duelo (`duelo.html`) | Fala com o worker por mensagens (`prompt`, `events`, `state`, `end`) | Basta trocar `postMessage` por um **WebSocket** com o mesmo protocolo |
| História, missões e dados | Arquivos JS e JSON | Cliente e servidor leem a mesma fonte, e o servidor valida |
| Save JSON | Formato estável (veja `ARQUITETURA.md`) | Vira tabelas no banco. O `migrar()` já ajuda a importar os saves locais |

**O ponto principal:** o protocolo entre a tela e o motor já é baseado em mensagens. Para fazer o PvP, o "worker" passa a rodar num servidor e os dois clientes recebem as mensagens filtradas para cada um.

## 2. Arquitetura sugerida

```
 Cliente web/PWA (o atual)          Servidor de jogo (Node)                Banco + Auth
 ─────────────────────────          ───────────────────────────            ─────────────
 historia.html / jogo.html  ──REST──► API (contas, coleção, decks,  ◄────► Postgres (Supabase)
 duelo.html ──────────WebSocket────► Salas de duelo (ocgcore-wasm)         Auth (e-mail/Google)
 mapa compartilhado ─WebSocket─────► Salas de mundo (posição, chat)        Storage (imagens)
```

- **Banco e contas:** Supabase, que já é conectado ao Claude do Gabriel. Inclui Postgres, Auth e Storage, e as regras de acesso por linha (RLS) protegem a coleção de cada um.
- **Servidor de tempo real:** Node 22 com WebSocket, usando Colyseus (salas prontas, estado sincronizado e reconexão) ou `ws` puro.
  - A Vercel não serve para manter WebSockets longos, então o servidor de salas precisa ir para Fly.io, Railway ou Render.
  - O site estático pode continuar na Vercel.
- **Duelo autoritativo:**
  - o servidor tem o `Duel`;
  - o cliente só manda respostas (`{type: R.SELECT_CARD, indicies: [...]}`);
  - o servidor valida, avança o motor e manda a cada jogador o `snapshot` dele;
  - a seed do RNG fica no servidor;
  - as respostas ficam num **log**, o que permite replay e auditoria.
- **Mundo compartilhado:** salas por cenário (`praca_l`, `ilha/porto`...) com a posição dos avatares LPC, emotes e chat. Um jogador desafia outro tocando no avatar dele.

## 3. Modelo de dados (rascunho)

```sql
jogadores(id uuid pk, nome, visual jsonb, nivel, xp, moedas, criado_em)
colecao(jogador_id, carta_id int, qtd int, pk(jogador_id, carta_id))
decks(id, jogador_id, nome, main int[], extra int[], ativo bool)
progresso(jogador_id pk, historia jsonb, arquetipos text[], arquetipo, trilha jsonb, vitorias jsonb)
duelos(id, tipo 'pve'|'pvp'|'torneio', p1, p2, seed, vencedor, motivo, log jsonb, criado_em)
pacotes_abertos(id, jogador_id, set, cartas int[], criado_em)   -- auditoria
trocas(id, de, para, oferta jsonb, pedido jsonb, estado, criado_em)
torneios(id, nome, formato, inicio, fim, regras jsonb)
inscricoes(torneio_id, jogador_id, localizadoras int, eliminado bool)
ranking(jogador_id, temporada, elo int, vitorias, derrotas)
```

## 4. Regras que mudam no online

- **Tudo o que dá recurso acontece no servidor:** abrir pacote, drop de duelo, XP e moedas. O cliente só mostra o resultado. Hoje isso roda no navegador (`abrirPacote`, `sortear`, `ganharXP`), e essas funções passam a rodar no servidor sem mudar a lógica.
- **Códigos de trapaça:** ficam só no modo offline/local, ou num "modo sandbox" separado que não vale para ranking nem para trocas.
- **Validação de deck no servidor:** a mesma função `validar()`, mas comparando com a coleção do banco.
- **Trocas:** as duas partes precisam confirmar, a operação é atômica (transação) e dá para ter um bloqueio contra trocas logo depois de abrir pacotes.
- **Battle City online:**
  - cada torneio tem um período;
  - quem perde entrega a localizadora (**ante**);
  - 6 localizadoras dão vaga nas finais, que são em chave eliminatória.
- **Ranking:** ELO por temporada (mensal), com recompensas cosméticas ou um pacote no fim.
- **Desconexão:** 60 s para voltar. Depois disso, a IA assume ou o jogador perde por W.O.
- **Tempo por turno:** por exemplo, 3 min de reserva por jogador e 30 s por decisão, para o oponente não ficar travando o duelo.

## 5. Etapas sugeridas

| Fase | Entrega | Esforço estimado* |
|---|---|---|
| 0 | **Save na nuvem**: login (Supabase Auth), sincronizar o save JSON atual com uma tabela e importar o save local | 1 fim de semana |
| 1 | **PvP entre amigos**: servidor Node com salas de duelo por código ("sala 4F7K"), reaproveitando o `worker.js`, e espectador | 2–3 semanas |
| 2 | **Economia no servidor**: pacotes, drops, XP e moedas validados no backend, mais a auditoria | 1–2 semanas |
| 3 | **Ranking + matchmaking**: fila por ELO e temporadas | 1–2 semanas |
| 4 | **Mundo compartilhado**: avatares no mapa da cidade, chat, desafiar tocando no jogador | 3–4 semanas |
| 5 | **Trocas e mercado** | 2 semanas |
| 6 | **Torneios Battle City** com localizadoras e chave | 2–3 semanas |
| 7 | **Novas eras** (Memórias do Faraó...), eventos e guildas | Contínuo |

\*Para uma pessoa experiente trabalhando nas horas livres. São só estimativas.

## 6. Riscos e decisões em aberto

- **Direitos autorais (o mais importante).** Yu-Gi-Oh! é da Konami e da Shueisha. Nomes, artes das cartas, personagens e os retratos (tirados de jogos oficiais) são propriedade deles.
  - Para **uso privado**, entre família e amigos e sem cobrar, o risco é baixo.
  - Um **servidor público**, e principalmente um com monetização, costuma levar pedidos de remoção. Já aconteceu com outros projetos de fãs.
  - **Opções:**
    - manter fechado, só por convite;
    - usar **arte e nomes próprios** com o mesmo motor de regras. O ocgcore aceita cartas personalizadas via `.cdb` e Lua, e o Gabriel já tem um card game próprio (R&G Games) que poderia usar essa base;
    - procurar uma licença.
- **Custos:**
  - **Supabase:** o plano gratuito atende o começo.
  - **Servidor de salas:** cerca de US$ 5–10/mês num VPS ou no Fly.
  - **Imagens:** servir do próprio Storage, sem usar hotlink da YGOPRODeck.
- **Celular:** o cliente já foi feito para o celular. Vale virar **PWA** (instalável, offline para o modo história).
- **Trapaça:** o duelo no servidor resolve a maior parte. O cliente nunca recebe as cartas escondidas, porque `sanitize()` e `zone(..., hideFaceDown)` já fazem isso.

## 7. Primeiro passo concreto (sugestão)

1. Criar o projeto Supabase e as tabelas `jogadores`, `progresso`, `colecao` e `decks`.
2. No cliente, trocar `carregar()` e `salvar()` de `js/save.js` por versões que leem e gravam na API, mantendo o `localStorage` como cache offline.
3. Tirar a lógica do `worker.js` para um módulo `sala.mjs`, que pode rodar tanto no Worker (offline) quanto no servidor (online).
4. Fazer um `server/` com `ws` e uma rota `criarSala` / `entrarSala(codigo)`.
5. Testar o PvP com dois celulares.
