# Créditos, fontes e licenças

Projeto pessoal, **sem fins comerciais**, feito por fã.

## Propriedade intelectual

**Yu-Gi-Oh!** e todos os nomes, cartas, artes e personagens são de **Konami** e **Kazuki Takahashi / Shueisha**. Este projeto não é afiliado a eles nem tem o apoio deles. Antes de abrir o jogo ao público, leia `RPG-ONLINE.md` §6.

## Motor e dados das cartas

| O quê | De onde | Licença |
|---|---|---|
| Motor de duelo `ocgcore` (WebAssembly) | pacote npm `ocgcore-wasm` (n1xx1), que compila o core do EDOPro (edo9300/ygopro-core) | o empacotamento wasm é MIT; o core do EDOPro é AGPL-3.0 |
| Scripts Lua das cartas | github.com/ProjectIgnis/CardScripts | AGPL-3.0 (aviso GPL v3+ no repositório) |
| Bancos de cartas (.cdb) | github.com/ProjectIgnis/BabelCDB | conforme o repositório |
| Banlist GOAT | github.com/ProjectIgnis/LFLists | conforme o repositório |
| Textos do sistema em PT | github.com/ProjectIgnis/Distribution | conforme o repositório |
| Sets, datas e raridades | github.com/iconmaster5326/YGOJSON | conforme o repositório |
| Imagens das cartas | YGOPRODeck (images.ygoprodeck.com), baixadas uma vez e guardadas num Blob privado | arte © Konami. **Não estão incluídas nesta pasta** |

**AGPL:** se o servidor online usar o ocgcore e for aberto a outras pessoas pela rede, a AGPL exige publicar o código-fonte do servidor e das modificações. Se for o caso, vale deixar o repositório público.

## Gráficos

| O quê | Origem |
|---|---|
| Personagens andando no mapa (`img/bonecos.*`, `img/jogador.*`) | Universal LPC Spritesheet Character Generator, camadas com CC-BY-SA 3.0 / GPL 3.0 / OGA-BY 3.0. A lista de autores de cada camada está em `app/public/img/lpc-creditos.txt` |
| Retratos dos duelistas (`img/retratos*.webp`) | Recortes de *Yu-Gi-Oh! Reshef of Destruction* (Konami), enviados pelo Gabriel. Uso pessoal |
| Cenários (`img/cen/*`) | Imagens de jogos de GBA/DS (*Duel Monsters*, *Dungeon Dice Monsters*), enviadas pelo Gabriel. Uso pessoal |
| Artes dos pacotes e do avô (`img/extras.webp`) | Folha de sprites enviada pelo Gabriel |

## Código do projeto

O código próprio (HTML, JS, Python, IA, história, missões e dados de campanha) foi escrito para este projeto. Para compartilhar abertamente, uma licença compatível com o ocgcore seria a **AGPL-3.0**.

## Atualização (dez/2026)

- Os bonecos LPC saíram do projeto. Os personagens do mapa vêm da folha de sprites de 7 Trials to Glory enviada pelo Gabriel.
- Tabuleiro, interface, mapas da ilha e da cidade, efeitos, música e sons são originais deste projeto.
- O personagem do jogador é montado com peças da mesma folha de sprites enviada (figurantes), com cores trocadas.
- O verso das cartas (`img/verso.webp`) é a imagem oficial enviada pelo Gabriel; arte e marcas da Konami.


## Academia Meridiano (original)

História, personagens, casas, retratos (`img/retratos3.webp`) e cenários (`img/cen/ac_*.webp`) foram criados para este jogo. Os cenários são cenas 3D próprias renderizadas em 240x160 e os retratos são desenhos vetoriais próprios reduzidos para 64 px. Os geradores estão em `tools/academia/`.


## Visitantes do intercâmbio

Jaden, Alexis, Chazz, Bastion e Syrus são personagens de Yu-Gi-Oh! GX (Kazuki Takahashi / Konami) e **não** são originais deste jogo. As artes (`img/bustos.webp`, `img/retratos4.webp`, `img/visitantes.webp`) são recortes de folhas de Tag Force enviadas pelo dono do projeto, com sprites de mapa extraídos por metaldodomon (The Spriters Resource). `tools/academia/monta.py` só recorta e encaixa as peças. Falas e missões foram escritas para este jogo.

Os cenários da ilha (`img/cen/gx_*.webp`) são recortes de Yu-Gi-Oh! GX Spirit Caller (Konami), enviados pelo dono do projeto. O mapa (`img/cen/gx_mapa_*.webp`) e o PDA do menu (`img/pda.webp`, `img/pda_icones.webp`) são recortes de imagens de Yu-Gi-Oh! GX Duel Academy (Konami), extraídas por Grave The Undead e enviadas pelo dono do projeto.


## Elenco original em alta

Téo, Nara, Lívia, Otto e Bento (`img/bustos2.webp`, `img/retratos5.webp`) são personagens originais deste jogo, com arte gerada por IA no Canva a partir de descrições próprias, sem imagens de referência.
