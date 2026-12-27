# Mecânicas de jogo e progressão

As fórmulas estão em `app/public/js/progresso.js`, as regras de loja e história em `app/public/historia.html` e os dados em `app/public/js/historia-dados.js` e `app/scripts/build_campaign.py`. As tabelas completas (arquétipos, oponentes, pacotes e missões) ficam em `REFERENCIA-DADOS.md`.

## 1. Começo do jogo

O jogador escolhe 1 de 3 decks iniciais de 40 cartas. Cada um vem com 10 cartas bônus e define o arquétipo inicial:

| Chave | Deck | Estilo |
|---|---|---|
| `coracao` | Coração das Cartas | Guerreiros e magos, equilibrado |
| `dragao` | Fúria do Dragão | Dragões e ATK alto, agressivo |
| `natureza` | Força da Natureza | Feras, insetos e plantas, com Floresta |

## 2. Nível de duelista e XP

- Os níveis vão de **1 a 40** (`NIVEL_MAX`).
- Para passar do nível *n* para o *n+1* são precisos **100 + 50·n XP**.
- **XP por duelo** contra um oponente de dificuldade *d*, que vai de 1 a 10:
  - **vitória:** `30 + 20·d`, em dobro na **primeira vitória** contra aquele duelista;
  - **derrota:** `8 + 4·d`.
- **Moedas por duelo:**
  - **vitória:** `40 + 30·d`;
  - **derrota:** `10 + 3·d`.
- **Cartas por duelo:**
  - **vitória:** 3 cartas sorteadas da tabela de drop do oponente;
  - **derrota:** 1 carta, sempre do deck dele.
- **A cada nível novo:**
  - `40 + 10·n` moedas;
  - as **próximas 2 cartas da trilha do arquétipo ativo**;
  - nos **níveis 5 e 10**, os outros decks iniciais viram arquétipos liberados e entram 12 cartas do deck de cada um na coleção.
- **Saves antigos:** a função `migrar()` calcula o XP a partir das vitórias que já existiam no save.

> **Versão 2 (dez/2026).** As seções 12 a 18, no fim, descrevem o que mudou e valem sobre o texto antigo.

## 3. Arquétipos (16)

- **Cada arquétipo tem:**
  - um **kit**, entregue uma vez ao desbloquear;
  - uma **trilha** de 16 cartas presas a níveis, dos níveis 1–2 até 22–24.
- O jogador escolhe **um arquétipo ativo** no painel do duelista, e as recompensas de nível saem da trilha dele. Trocar de arquétipo não perde o progresso da trilha de cada um (`save.trilha[chave]`).
- **Como cada arquétipo libera:**
  - **3 iniciais:** Guerreiros e Magos, Dragões e Feras e Plantas.
  - **Missões da cidade, capítulo 1:** Magos de Yugi, Coragem de Joey, Mortos-Vivos e Máquinas.
  - **Missões da ilha, capítulo 2:** Honra do Mar, Insetos de Weevil, Fúria Jurássica e Harpias de Mai.
  - **Pós-jogo da ilha:** Orgulho de Kaiba e Mundo dos Toons.
  - **Battle City, capítulo 3:** Agentes Celestiais, Guardiões do Túmulo e Ocultismo de Bakura.

## 4. Dificuldade dos oponentes

Cada oponente tem estes campos (veja `op()` em `build_campaign.py`):

| Campo | O que significa |
|---|---|
| `nivel` | Dificuldade de 1 a 10. Aparece como ★ (`ceil(nivel/2)` de 5) e define deck, IA e recompensas. |
| `ia` | Nível da IA, de 1 a 5 (`NIVEL_IA`). |
| `rec` | Nível de duelista recomendado. |
| `min` | Nível mínimo para aceitar o duelo. São os **portões** da história, que obrigam a farmar. |
| `teto` | ATK máximo dos monstros que o gerador usa para completar o deck. |
| `cap` | Era das cartas permitidas nos drops. |

- **Deck montado à mão** (30 cartas ou mais): fica como está.
- **Deck menor:** é completado com monstros do tema (raças em `tipos`) e com *staples* por faixa de dificuldade (MST e Sakuretsu no nível 3+, Pot e Heavy no 5+, e assim por diante).
- **Drops:** as cartas do deck do oponente com peso por raridade, mais as cartas da mesma raça da era permitida.
- **Duelistas genéricos (30):** decks por tema (Guerreiros, Feras, Trevas, Máquinas, Oceano, Magia, Répteis, Natureza, Fogo) e dificuldade de 1 a 10. O jogo escolhe um perto de `0,6 × nível do jogador`, dentro da faixa `farm` do local. É assim que se farma XP e cartas.

## 5. Loja de pacotes

- **Conteúdo do pacote:** 9 cartas do set, que são 8 comuns e 1 "foil" com estas chances:
  - **Secreta:** 3%;
  - **Ultra:** 9%;
  - **Super:** 16%;
  - **Rara:** 72%.
  - Se o set não tem a raridade sorteada, vem uma Rara. Veja `abrirPacote()`.
- **15 pacotes**, liberados por etapa da história (campo `cap`):
  - **1–2:** começo do jogo e ilha;
  - **3:** fim do Reino dos Duelistas;
  - **4:** início do Battle City;
  - **5:** fim do Battle City.
- **Ficha de cada pacote**, antes de comprar:
  - quanto da coleção daquele set você já tem;
  - a chance de vir **pelo menos 1 carta nova**, que é `1 − (1−p_comum)^8 · (1−p_foil)`, e o número esperado de cartas novas;
  - um veredito: vale a pena, ainda rende ou pouco retorno;
  - uma tabela por raridade, contagem por tipo e raça;
  - quantas das cartas que faltam combinam com o seu deck;
  - a grade de cartas com as abas "faltam" e "todas".

## 6. Coleção e decks

- **Coleção:** `save.colecao` guarda `{ idDaCarta: quantidade }`.
- **Decks salvos:** até **8** (`MAX_DECKS`). O deck "em uso" é o que vai para os duelos. Dá para trocar na aba Deck, no Duelo Livre (seletor) e no painel do duelista da história.
- **Validação:** de 40 a 60 cartas no principal, até 15 no extra, respeitando a banlist e as quantidades da coleção.

## 7. História: estrelas, localizadoras e portões

- **Capítulo 1, cidade:** a ordem dos duelos é guiada por missões e diálogos. Os duelistas de rua aparecem em alguns cenários para farmar.
- **Capítulo 2, ilha:**
  - **estrelas:** você começa com 2. A primeira vitória contra um duelista com nome vale +2, um duelista comum vale +1 e qualquer derrota custa −1;
  - **castelo:** pede **10 estrelas e nível 13**;
  - **portões finais:** Kaiba exige nível 14 e Pegasus, nível 15.
- **Capítulo 3, Battle City:**
  - **localizadoras:** cada um dos **6 duelistas das preliminares** entrega 1 carta localizadora na primeira vitória;
  - **dirigível:** pede **6 localizadoras e nível 18**;
  - **finais em sequência:** Bakura → Odion → Ishizu → Kaiba → Marik, com níveis mínimos de 18 a 22.

## 8. Missões

- **Ciclo:** oferta → ativa → pronta (marcador **?** verde) → entregue (prêmio). Os NPCs com algo novo mostram **!**.
- **Prêmios:** moedas, cartas específicas e arquétipos.
- **Tipos de objetivo:**
  - vencer alguém;
  - acender objetos pelo cenário (velas do cemitério, por exemplo);
  - entregar itens;
  - um duelo especial disparado ao falar com um NPC (`duelo: { npc, op }`).
- **Total:** 18 missões, listadas em `REFERENCIA-DADOS.md`.

## 9. Exploração

- **Objetos:** cada cenário da cidade tem objetos que brilham e podem ser examinados. Eles dão itens únicos, moedas, cartas ou pistas de missão (`TELAS[...].obj`).
- **Chegada:** os nós da ilha e do Battle City têm uma cena na primeira visita.

## 10. Duelo Livre

- **Tela:** no estilo Forbidden Memories, com retrato grande, nome, dificuldade, vitórias e derrotas, e uma grade de retratos por era.
- **Liberação:** os oponentes da história principal liberam em sequência. Os extras (Battle City, ilha e missões) liberam depois de vencidos no modo história.

## 12. Contas e nuvem (`js/conta.js`)

- Usuário e senha próprios do jogo (funções `ygo_*` no Supabase), com código de recuperação em vez de e-mail.
- O save continua no `localStorage` e uma cópia sobe ~2,5 s depois de cada mudança. Cada gravação tem versão; se outro aparelho gravou antes, o jogador escolhe qual progresso vale.

## 13. Dificuldade

- **Portões de nível:** ingresso 5, Rex 6, Weevil 8, castelo 16, Kaiba 17, Pegasus 19, dirigível 24, finais de 24 a 30.
- **IA de 1 a 7.** Do 5 em diante ela joga o turno inteiro numa cópia antes de decidir; 6 e 7 também preveem o contra-ataque com os monstros do campo.
- **Chefes** (`CHEFE` em `build_campaign.py`): 8000 a 12000 PV e 6 cartas na mão.
- **Duelo Livre:** Normal, Difícil (10000 PV, ×1,7) e Pesadelo (12000 PV, 6 cartas, IA 7, ×2,8). Cada um abre ao vencer o anterior.

## 14. Farm (`js/economia.js`)

- **Mercado por nome:** preço pela raridade, banlist e força. Coleções ainda não vendidas custam o dobro.
- **Trocas:** cada duelista vencido e a Dona Hana oferecem 3 cartas a cada 6 h. O jogador paga em valor de cartas livres.
- **Lista de desejos:** 3 cartas, 6% por vitória (10% no Difícil, 14% no Pesadelo).
- **Treino passivo:** moedas, XP e cartas acumulam por 6 a 18 h. A Academia melhora teto e rendimento.
- **Tarefas do dia:** 3 por dia. **Vender:** só cópias além do que a banlist permite.

## 15. Decks especiais

- Cada missão de deck termina numa **provação** (`PROVAS` em `historia-dados.js`): duelo no Difícil ou no Pesadelo.
- Vencer entrega o **deck estrutural** (40 cartas, `estrutura` em `campanha.json`), já montado.
- **Maestria:** o deck ativo ganha 60% do XP de cada duelo; cada nível dá a próxima carta da trilha.

## 16. Duelo online (`js/online.js`, `online.html`)

- O navegador do anfitrião roda o motor. O visitante recebe só o que pode ver, por mensagens gravadas na sala.
- Recarregar a página não perde o duelo. Quem fica 65 s sem sinal perde por abandono.
- Limite: um anfitrião mal-intencionado poderia ler a memória do próprio navegador. Para ranking sério, mova o motor para um servidor (veja `RPG-ONLINE.md`).

## 17. Personagens do mapa (`js/gente.js`)

- `img/gente.webp`: 25 sprites de 24×32 recortados da folha enviada pelo Gabriel (`tools/recortar_sprites.py`).
- O personagem do jogador é um modelo recolorido (cabelo, pele, roupa, calça), sem camadas soltas.

## 18. Som (`js/som.js`)

- Três temas e os efeitos são originais, gerados com Web Audio. Não há arquivo de áudio.
- Os códigos de trapaça foram removidos.

## 19. Importar e exportar deck (`js/importar.js`)

- Aceita o código `ydke://` do YGOPRODeck e do EDOPro, o texto `.ydk` e o arquivo `.ydk`. Artes alternativas viram a carta normal.
- Cartas fora do pool GOAT e cópias acima da banlist saem, com aviso. O side deck é ignorado.
- O deck é salvo mesmo faltando cartas. A tela mostra o que falta, com compra no mercado e lista de desejos, e só libera o duelo quando estiver completo.
- Em Renomear/apagar há **Copiar código do deck** para exportar.
