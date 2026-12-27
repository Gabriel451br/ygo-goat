# Modo história

A história acompanha as **eras** do anime clássico, e o jogador é um duelista novato de Domino City. Todo o texto, as falas, as missões e os mapas estão em `app/public/js/historia-dados.js`. A lógica das telas, das cenas e do pós-duelo fica em `app/public/historia.html`.

## Estrutura

| Era | Capítulo | Onde | Tipo de mapa | Meta |
|---|---|---|---|---|
| 1 · Reino dos Duelistas | 1 | Domino City | Andável: cenários 240×160 em pixel art, com o personagem LPC andando, NPCs e objetos | Ganhar o torneio regional e o convite de Pegasus |
| 1 · Reino dos Duelistas | 2 | Ilha de Pegasus | Mapa de nós (9 locais) | Juntar 10 estrelas, entrar no castelo e vencer Kaiba e Pegasus |
| 2 · Battle City | 3 | Domino City, durante o torneio | Mapa de nós (11 locais) | Juntar 6 localizadoras e vencer as finais no dirigível |
| 3 · Memórias do Faraó | — | (próxima era) | — | Ainda não começou. O final do capítulo 3 já prepara esta parte |

## Capítulo 1 — Domino City

- **Abertura:**
  - você cria o personagem (corpo, cabelo, cores e roupa) e acorda no **quarto**;
  - a mãe conversa com você;
  - no **Kame Game**, o Vovô Muto entrega o deck inicial.
- **Cenários (15):**
  - quarto, casa, rua do bairro e beco;
  - cemitério;
  - praças: oeste, da Fonte, leste e sul;
  - café e avenida;
  - Kame Game por fora e por dentro;
  - Kaiba Corp por fora e por dentro (Torneio Regional).
- **Duelos da história:** Lia → Kenji → Bruto → Sr. Gotô, o coveiro → Rex Raptor → Weevil, com portões de nível. O Vovô só entrega o ingresso do torneio a partir do nível 4.
- **Duelistas de rua:** aparecem para farmar na praça oeste, na praça leste, no beco e na frente da Kaiba Corp.
- **Missões:**
  - a encomenda do Vovô;
  - as lições do Yugi;
  - o treino com o Joey;
  - a noite no cemitério (três velas);
  - o recorde do fliperama;
  - o amuleto roubado (o ladrão de cartas);
  - o colecionador.
- **Final:** você ganha o **convite do Reino dos Duelistas** e uma luva com 2 estrelas, seguido da cena do navio.

## Capítulo 2 — Ilha de Pegasus

- **Nós e quem fica neles:**

  | Nó | Duelista | Faixa de farm |
  |---|---|---|
  | Porto | Joey; mercador (loja) | 4–7 |
  | Praia | Mako | 4–8 |
  | Bosque | Weevil (revanche) | 5–8 |
  | Cemitério | Bonz | 5–8 |
  | Campo | Mai | 6–9 |
  | Rochedo | Rex (revanche) | 5–9 |
  | Arena | Bandit Keith | 6–10 |
  | Caverna | PaniK | 7–10 |
  | Castelo | Kaiba e Pegasus | — |

- **Regras das estrelas:** veja `MECANICAS.md` §7.
- **Missões:** Honra do mar (Mako), Insetos (Weevil), Fúria jurássica (Rex), O desafio de Mai.
- **Final:** você vence Pegasus e a alma do Vovô é libertada.
- **Pós-jogo:**
  - missões *O orgulho de Kaiba* e *O mundo de Pegasus*;
  - Kaiba e os Toons;
  - o pacote "Força do Mago".

## Capítulo 3 — Battle City

- **Como entrar:** pelo **Porto** da ilha, na opção "Voltar para Domino". O Porto de Domino leva de volta à ilha a qualquer hora.
- **Cena de abertura:** Kaiba anuncia o torneio. Ishizu já tinha avisado Yugi sobre Marik e os Deuses Egípcios.
- **Nós:**

  | Nó | Quem | Papel |
  |---|---|---|
  | Kame Game | Yugi, Téa, Joey | Loja e missões |
  | Praça Leste | Caçador Raro | Preliminar (deck de Exódia) |
  | Beco | Espa Roba | Preliminar (Jinzo e máquinas) |
  | Praça da Fonte | Arkana | Preliminar (três Magos Negros) |
  | Centro | Strings | Preliminar (Revival Jam) |
  | Torre Kaiba | Lumis e Umbra; Mokuba | Preliminar (máscaras) |
  | Café | Mai | Preliminar (Harpias e Amazonas) |
  | Museu | Ishizu | Missão |
  | Hospital | Serenity | Só aparece durante a missão dela |
  | Porto | — | Viagem para a ilha |
  | Dirigível | Bakura → Odion → Ishizu → Kaiba → Marik | Finais. Pede 6 localizadoras e nível 18 |

- **Missões:**
  - *As cartas do Vovô*: peças da Exódia;
  - *A guardiã do museu*: arquétipo Agentes Celestiais;
  - *A irmã do Joey*: duelo contra o Ghoul;
  - *O guardião de Marik*: Guardiões do Túmulo;
  - *O lado sombrio de Bakura*: Ocultismo e a cabeça da Exódia.
  - Juntas, essas missões entregam **as 5 peças da Exódia**.
- **Final:** você vence o Marik sombrio e ele volta a ser ele mesmo. Yugi anuncia a busca pelas memórias do Faraó e 4 pacotes novos aparecem na loja.

## Personagens com retrato

- **Era 1, em `img/retratos.webp`:** Yugi, Joey, Tristan, Kaiba, Weevil, Rex, Mako, Bonz, Mai, Keith, PaniK, Pegasus, Bruto, Lia, Kenji, o coveiro, o mensageiro e o guarda.
- **Era 2, em `img/retratos2.webp`:** Caçador Raro, Espa Roba, Arkana, Strings, Lumis, Bakura, Odion, Ishizu, Marik, Marik sombrio, Mokuba, Serenity, Téa e Ghoul.
- **Quadros:** 64×64, com as coordenadas em `img/atlas.json`. A chave tem a forma `<id>_<expressão>`, e as entradas com `[x, y, 2]` estão na segunda folha.

## Próxima era sugerida: Memórias do Faraó / Waking the Dragons

- **Memórias do Faraó:** mundo de nós no Egito antigo, com os cenários `dds_*` já disponíveis. Os duelos seriam contra sacerdotes (Seto, Karim, Shada, Isis) e Bakura Ladrão. O formato ajuda, porque o GOAT já tem as cartas de Ancient Sanctuary e Soul of the Duelist.
- **Waking the Dragons:** os três Cavaleiros de Doma (Rafael, Valon e Alister), Dartz e os Orichalcos. Fica fora do pool GOAT, então seria preciso usar cartas aproximadas.
- **Como adicionar:** criar `CIDADE_<ERA>` ou uma lista de nós como `CIDADE_BC`, duelistas em `EXTRAS` no `build_campaign.py`, falas em `DUELISTAS`, missões com `cap: 4` e um novo valor de `H.cap`.
