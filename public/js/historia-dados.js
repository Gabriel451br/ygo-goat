// Roteiro do modo história: telas da cidade, personagens, falas, missões secundárias,
// objetos para explorar e a ilha do Reino dos Duelistas.
// Coordenadas no espaço lógico de cada cenário (240 x 160).

export const ESPACO_PADRAO = [6, 28, 234, 154];

// legado (saves muito antigos); os bonecos atuais vêm do build
export const BONECOS = {};

export const NOMES = {
  vovo: 'Vovô Muto', yugi: 'Yugi', joey: 'Joey', tristan: 'Tristan', kaiba: 'Seto Kaiba', weevil: 'Weevil', rex: 'Rex Raptor',
  lia: 'Lia', kenji: 'Kenji', bruto: 'Bruto', coveiro: 'Sr. Gotô', guarda: 'Segurança', mensageiro: 'Mensageiro', mako: 'Mako Tsunami',
  bonz: 'Bonz', mai: 'Mai Valentine', keith: 'Bandit Keith', panik: 'PaniK', pegasus: 'Pegasus', mae: 'Mãe', tea: 'Téa',
  ladrao: 'Ladrão de cartas', npc_a: 'Duelista', npc_b: 'Duelista', npc_c: 'Duelista', joey_treino: 'Joey', weevil_ilha: 'Weevil', rex_ilha: 'Rex Raptor',
  cacador: 'Caçador Raro', esparoba: 'Espa Roba', arkana: 'Arkana', strings: 'Strings', lumis: 'Lumis e Umbra', mai_bc: 'Mai Valentine', ghoul: 'Ghoul',
  bakura: 'Bakura', odion: 'Odion', ishizu: 'Ishizu', kaiba_bc: 'Seto Kaiba', marik: 'Marik', yami: 'Marik', mokuba: 'Mokuba', serenity: 'Serenity', dona: 'Dona Hana', gato: 'Gato da praça',
};

const RUA = ['lia', 'kenji', 'bruto', 'coveiro'];
export const vitoriasRua = (save) => RUA.filter((k) => save?.vitorias?.[k]).length;

// portões de nível da história
export const PORTOES = { ingresso: 5, rex: 6, weevil: 8, castelo: 16, kaiba: 17, pegasus: 19, dirigivel: 24 };

const ativa = (c, id) => c.H.missoes?.[id] === 'ativa';
const feita = (c, id) => c.H.missoes?.[id] === 'feita';

// telas do capítulo 1 (Cidade). saidas: borda (n/s/l/o) ou porta com x,y.
// obj: coisas para examinar. item = recompensa única (moedas ou carta); se = só aparece com a condição
export const TELAS = {
  quarto: { nome: 'Seu quarto', espaco: [78, 72, 204, 138], saidas: [{ x: 140, y: 146, para: 'casa', rot: 'Sair de casa', chega: [104, 112] }],
    obj: [{ id: 'gaveta', x: 124, y: 76, t: 'Na gaveta, umas moedas esquecidas da mesada.', item: { moedas: 80 } },
      { id: 'poster', x: 176, y: 46, t: 'Um pôster do Dragão Branco de Olhos Azuis. Dizem que só existem quatro no mundo.' }] },
  casa: { nome: 'Sua casa', espaco: [6, 62, 234, 154], saidas: [{ x: 104, y: 52, para: 'quarto', rot: 'Entrar', chega: [140, 132] }, { b: 'l', para: 'rua' }, { b: 's', para: 'praca_o' }],
    obj: [{ id: 'correio', x: 132, y: 48, t: 'Na caixa de correio, um panfleto: "Torneio Regional na Kaiba Corp. Vencedores podem chamar a atenção de Pegasus!"' }] },
  rua: { nome: 'Rua do bairro', saidas: [{ b: 'o', para: 'casa' }, { b: 'l', para: 'beco' }, { b: 's', para: 'fonte' }],
    obj: [{ id: 'bebidas', x: 200, y: 70, t: 'Uma máquina de refrigerante. Alguém deixou o troco na bandeja.', item: { moedas: 40 } },
      { id: 'vela2', x: 40, y: 130, t: 'Uma vela de oferenda caída na calçada. Deve ser do cemitério.', se: (c) => ativa(c, 'cemiterio'), flag: 'vela2' }] },
  beco: { nome: 'Beco', saidas: [{ b: 'n', para: 'cemiterio' }, { b: 'o', para: 'rua' }, { b: 's', para: 'praca_l' }],
    obj: [{ id: 'lixeira', x: 206, y: 128, t: 'Atrás da lixeira, uma carta jogada fora! Ainda está boa.', item: { carta: 'Kuriboh' } },
      { id: 'vela1', x: 122, y: 46, t: 'Uma vela de oferenda, ainda com cheiro de incenso.', se: (c) => ativa(c, 'cemiterio'), flag: 'vela1' }] },
  cemiterio: { nome: 'Cemitério', saidas: [{ b: 's', para: 'beco' }],
    obj: [{ id: 'tumulo', x: 60, y: 90, t: 'Um túmulo antigo com um olho gravado na pedra. Parece igual ao do Enigma do Milênio do Yugi…' },
      { id: 'flores', x: 190, y: 100, t: 'Entre as flores secas, uma carta embrulhada em papel de arroz.', item: { carta: 'Gravedigger Ghoul' } }] },
  praca_o: { nome: 'Praça (oeste)', saidas: [{ b: 'n', para: 'casa' }, { b: 'l', para: 'fonte' }, { b: 's', para: 'praca_so' }],
    obj: [{ id: 'banco', x: 60, y: 110, t: 'Um banco de praça. Dois garotos comparam cartas aqui todo dia depois da aula.' }] },
  fonte: { nome: 'Praça da Fonte', saidas: [{ b: 'n', para: 'rua' }, { b: 'o', para: 'praca_o' }, { b: 'l', para: 'praca_l' }, { b: 's', para: 'cafe' }],
    obj: [{ id: 'fonte', x: 120, y: 80, t: 'Você olha a fonte. No fundo, brilha uma carta plastificada! Alguém deve ter feito um pedido…', item: { carta: "Fairy's Gift" } }] },
  praca_l: { nome: 'Praça (leste)', saidas: [{ b: 'n', para: 'beco' }, { b: 'o', para: 'fonte' }, { b: 's', para: 'praca_se' }],
    obj: [{ id: 'vitrine', x: 170, y: 70, t: 'Vitrine de uma loja de eletrônicos: "Duel Disk da Kaiba Corp. Em breve!"' },
      { id: 'vela3', x: 200, y: 140, t: 'A última vela de oferenda, perto do bueiro.', se: (c) => ativa(c, 'cemiterio'), flag: 'vela3' }] },
  praca_so: { nome: 'Praça (sul)', saidas: [{ b: 'n', para: 'praca_o' }, { b: 'l', para: 'cafe' }, { b: 'o', para: 'kame' }],
    obj: [{ id: 'placa', x: 40, y: 34, t: 'Placa: "Kame Game ◀ oeste · Café ▶ leste".' }] },
  cafe: { nome: 'Café da praça', saidas: [{ b: 'n', para: 'fonte' }, { b: 'o', para: 'praca_so' }, { b: 'l', para: 'praca_se' }],
    obj: [{ id: 'mesa', x: 70, y: 110, t: 'Debaixo da mesa, um porta-cartas esquecido. Tem uma carta dentro!', item: { carta: 'Hinotama' } },
      { id: 'cardapio', x: 118, y: 62, t: 'Cardápio do dia: "Combo Duelista: café + bolo. Desconto para quem vencer o Bruto!"' }] },
  praca_se: { nome: 'Avenida', saidas: [{ b: 'n', para: 'praca_l' }, { b: 'o', para: 'cafe' }, { b: 's', para: 'kc_ext' }],
    obj: [{ id: 'outdoor', x: 100, y: 50, t: 'Um outdoor gigante: "KAIBA CORP — o futuro dos duelos". O rosto de Seto Kaiba encara a cidade.' }] },
  kame: { nome: 'Kame Game (fachada)', espaco: [6, 72, 234, 140], saidas: [{ x: 150, y: 70, para: 'loja', rot: 'Entrar na loja', chega: [120, 150] }, { b: 'l', para: 'praca_so' }],
    obj: [{ id: 'vitrinekame', x: 186, y: 76, t: 'Na vitrine da Kame Game, pacotes novinhos e um tabuleiro de Dungeon Dice Monsters.' }] },
  loja: { nome: 'Kame Game', espaco: [12, 132, 228, 156], saidas: [{ x: 120, y: 157, para: 'kame', rot: 'Sair', chega: [150, 82] }],
    obj: [{ id: 'estante', x: 212, y: 70, t: 'Estante de jogos antigos. Bem no alto, uma caixa dourada… o Vovô diz que não está à venda.' }] },
  kc_ext: { nome: 'Kaiba Corp', saidas: [{ x: 214, y: 58, para: 'kc_int', rot: 'Entrar', chega: [120, 140], trava: 'kcPorta' }, { b: 'n', para: 'praca_se' }],
    obj: [{ id: 'estatua', x: 60, y: 80, t: 'Uma estátua do Dragão Branco de Olhos Azuis. Na placa: "Poder. Orgulho. Kaiba."' }] },
  kc_int: { nome: 'Torneio Regional', espaco: [34, 66, 206, 148], saidas: [{ x: 120, y: 152, para: 'kc_ext', rot: 'Sair', chega: [200, 72] }],
    obj: [{ id: 'telao', x: 120, y: 70, t: 'No telão, a chave do torneio. Seu nome aparece entre os semifinalistas!' }] },
};

// personagens no mapa. se = só aparece com a condição; gen = duelista genérico (faixa de dificuldade)
export const NPCS = {
  casa: [{ id: 'tristan', x: 170, y: 120 }],
  loja: [{ id: 'vovo', x: 120, y: 136 }, { id: 'yugi', x: 60, y: 146 }, { id: 'joey', x: 184, y: 146, se: (c) => !ativa(c, 'joey') }],
  fonte: [{ id: 'lia', x: 70, y: 120 }, { id: 'gato', x: 186, y: 112 }],
  rua: [{ id: 'kenji', x: 150, y: 100 }],
  cafe: [{ id: 'bruto', x: 168, y: 128 }, { id: 'dona', x: 62, y: 62 }],
  cemiterio: [{ id: 'coveiro', x: 120, y: 120 }],
  beco: [{ id: 'joey', x: 120, y: 110, se: (c) => ativa(c, 'joey') }, { id: 'npc_c', x: 150, y: 132, gen: [2, 6], semente: 3 }],
  praca_o: [{ id: 'npc_a', x: 110, y: 122, gen: [1, 4], semente: 1 }],
  praca_l: [{ id: 'npc_b', x: 90, y: 110, gen: [1, 5], semente: 2 }],
  praca_se: [{ id: 'kaiba', x: 170, y: 90, se: (c) => !c.save?.vitorias?.weevil }, { id: 'ladrao', x: 60, y: 120, se: (c) => ativa(c, 'amuleto') && !c.save?.vitorias?.ladrao }],
  kc_ext: [{ id: 'guarda', x: 196, y: 82 }, { id: 'npc_a', x: 80, y: 120, gen: [3, 7], semente: 5, se: (c) => !!c.H.flags.ingresso }],
  kc_int: [{ id: 'rex', x: 90, y: 96, se: (c) => !c.save?.vitorias?.rex || !c.save?.vitorias?.weevil }, { id: 'weevil', x: 150, y: 96 }],
};
export const NOMES_GEN = ['Takeshi', 'Yumi', 'Hiro', 'Aiko', 'Ren', 'Saki', 'Daichi', 'Mei', 'Kaito', 'Nana', 'Sora', 'Ryo', 'Emi', 'Jun', 'Kenta', 'Rin'];

const L = (q, t, e = 0) => ({ q, t, e });

export const FALAS = {
  tristan: (c) => [L('tristan', c.H.flags.starter ? 'Tem duelista bom na praça, no café e até no cemitério. E uns caras novos que aparecem pra treinar na praça!' : 'Ei! O Yugi tá na loja do avô dele, a Kame Game. Fica descendo a praça, lá no canto oeste.')],
  yugi: (c) => c.H.flags.starter
    ? [L('yugi', 'No menu ☰ você vê seu nível, troca de arquétipo e acompanha as missões.'), L('yugi', 'Cada nível novo dá cartas do arquétipo que estiver ativo. Vale a pena treinar!', 1)]
    : [L('yugi', 'Oi! Meu avô estava te esperando. Fala com ele!')],
  joey: (c) => c.save?.vitorias?.weevil
    ? [L('joey', 'Você também vai pra ilha? Então a gente se vê lá. E não pensa que eu vou pegar leve!', 1)]
    : [L('joey', 'Um dia eu ainda ganho do Yugi. E de você também, pode apostar!')],
  kaiba: () => [L('kaiba', 'Um torneio regional? Perda de tempo. Volte quando for um duelista de verdade.', 1)],
  guarda: (c) => c.H.flags.ingresso
    ? [L('guarda', 'Ingresso conferido. Boa sorte no torneio regional.')]
    : [L('guarda', 'Só entra quem tem ingresso do torneio regional. Ganhe uns duelos na cidade e talvez consiga um.')],
};

// conversas do capítulo 3 (Battle City)
export const FALAS_BC = {
  yugi: (c) => c.H.flags.fimBC
    ? [L('yugi', 'O Faraó disse que o nome dele está escondido nas memórias do Egito… Mas isso fica para outra aventura.', 1)]
    : [L('yugi', 'Cada duelista começa com uma carta localizadora. Quem perde entrega a sua para o vencedor.'), L('yugi', 'Junte seis e elas mostram onde são as finais!', 1)],
  joey: () => [L('joey', 'Ganhei a Serenity de volta pra minha vida, parceiro. Agora ninguém me segura nesse torneio!', 1)],
  tea: () => [L('tea', 'Não deixa a Marik te pegar sozinho. Os Caçadores Raros estão por toda a cidade.'), L('tea', 'E se precisar, a gente está aqui. Amizade é a carta mais forte do deck!', 1)],
  mokuba: (c) => [L('mokuba', c.H.flags.locOk ? 'Seis localizadoras? Então você vai para o dirigível! Meu irmão vai adorar te esmagar lá em cima.' : 'Meu irmão montou esse torneio todo para achar os Deuses Egípcios. Junte as seis localizadoras!', 1)],
  ishizu: (c) => c.save?.vitorias?.ishizu
    ? [L('ishizu', 'O futuro que eu via mudou. Pela primeira vez, não sei o que vem depois. Obrigada.')]
    : [L('ishizu', 'Meu irmão Marik foi tomado por um ódio antigo. Os Caçadores Raros obedecem a ele.'), L('ishizu', 'O Colar do Milênio me mostra o futuro. Nele, você chega às finais…')],
  serenity: () => [L('serenity', 'Depois da cirurgia eu enxergo tudo! E a primeira coisa que eu quero ver é o meu irmão ganhar!', 1)],
};

// duelistas: falas antes e depois
export const DUELISTAS = {
  lia: { antes: ['Você é novo por aqui? Minhas fadas vão te mostrar como se duela!'], vence: ['Nossa, você é bom… Vou treinar mais aqui na praça.'], perde: ['Hihi! Volta quando quiser revanche.'], revanche: 'Revanche? Minhas fadas estão prontas!' },
  kenji: { antes: ['Ei, tu aí! Duelo valendo moeda? Minhas máquinas não perdoam.'], vence: ['Curto-circuito total… Toma, você mereceu.'], perde: ['Game over pra você! Tenta de novo.'], revanche: 'Mais uma partida? Bora!' },
  bruto: { antes: ['Saí da frente, nanico. Ou vai encarar meus monstros?'], vence: ['Hmpf. Força não é tudo, pelo visto…'], perde: ['HAHA! Força bruta sempre ganha!'], revanche: 'Voltou pra apanhar de novo?' },
  coveiro: { antes: ['Hehehe… pouca gente visita o cemitério à noite. Que tal um duelo com os mortos?'], vence: ['Os mortos descansam… por enquanto. Leve estas cartas, elas não me servem mais.'], perde: ['Mais uma alma para o meu cemitério, hehehe.'], revanche: 'Os mortos sempre voltam. Quer duelar de novo?' },
  rex: { antes: ['Semifinal do regional! Meus dinossauros vão te esmagar!'], vence: ['Impossível! Perdi pra um novato…'], perde: ['Isso! Rumo à final!'], revanche: 'Quer apanhar de novo dos meus dinos?' },
  weevil: { antes: ['Hihihi… Então você chegou à final. Mas minhas armadilhas de insetos já estão te esperando.'], vence: ['Não pode ser! Meus insetos… derrotados!'], perde: ['Hihihi! Caiu direitinho na minha teia.'], revanche: 'Hihihi… veio perder outra vez?' },
  yugi: { antes: ['Um duelo de treino? Claro! Vou jogar sério, combinado?'], vence: ['Você confia nas suas cartas. É isso que importa!'], perde: ['Boa partida! Tenta prestar atenção nas armadilhas baixadas.'], revanche: 'Mais um treino? Estou pronto!' },
  joey_treino: { antes: ['Aqui no beco ninguém atrapalha. Mostra o que tem, parceiro!'], vence: ['Caramba… tá bom, tá bom, você é melhor. Por enquanto!'], perde: ['Isso aí! Sorte e coração, parceiro!'], revanche: 'Bora mais uma!' },
  ladrao: { antes: ['Essa carta? Achei no chão, hehe. Se quer ela de volta, ganha de mim!'], vence: ['Tá bom, tá bom! Pega essa porcaria de amuleto.'], perde: ['Hehe, agora fico com as suas também!'], revanche: 'Ainda aqui?' },
  mako: { antes: ['O mar me ensinou a respeitar cada adversário. Duele com honra!'], vence: ['Uma vitória digna de um verdadeiro duelista. Leve minhas estrelas!'], perde: ['O oceano é profundo demais para você, por enquanto.'], revanche: 'O mar está calmo. Quer outro duelo?' },
  bonz: { antes: ['Suas estrelas vão ficar comigo… e suas cartas também!'], vence: ['Nããão! Meus zumbis!'], perde: ['Hehe, mais uma vítima!'], revanche: 'Voltou? Meus zumbis estão com fome.' },
  mai: { antes: ['Querida, você não tem chance contra minhas Harpias. Mas fique à vontade.'], vence: ['Hm. Talvez eu tenha te subestimado.'], perde: ['Como eu disse. Sem chance.'], revanche: 'Outra rodada? Vou adorar.' },
  keith: { antes: ['Bem-vindo à América, garoto! Aqui quem manda são as máquinas.'], vence: ['Você deu sorte! Isso não vai ficar assim!'], perde: ['Na terra do Tio Sam é assim que se ganha!'], revanche: 'Quer perder mais estrelas?' },
  panik: { antes: ['Na escuridão, ninguém vê seus monstros chegando. Prepare-se!'], vence: ['A escuridão… se dissipou?!'], perde: ['As trevas engolem mais um!'], revanche: 'A escuridão te chama de novo.' },
  joey: { antes: ['Chegou a hora, parceiro! Duelo de amigos, mas eu vou com tudo!'], vence: ['Cara, você é fera! Vai lá e acaba com o Pegasus!'], perde: ['Hahá! Eu disse que ia ganhar!'], revanche: 'Mais uma? Tô dentro!' },
  weevil_ilha: { antes: ['Hihihi… lembra de mim? Joguei fora a minha derrota no mar. Agora é sua vez de afundar!'], vence: ['De novo?! Meus insetos… esta ilha é amaldiçoada!'], perde: ['Hihihi! A teia sempre vence.'], revanche: 'Mais uma vez na minha teia?' },
  rex_ilha: { antes: ['Esperei a revanche desde o regional! Meus dinossauros cresceram!'], vence: ['Argh! Mas eu volto mais forte!'], perde: ['RAWR! Extinção pra você!'], revanche: 'Mais uma rodada jurássica?' },
  kaiba: { antes: ['Você? Chegou até aqui? Vou mostrar o poder do Dragão Branco de Olhos Azuis.'], vence: ['…Isso não acabou. Não esqueça disso.'], perde: ['Patético. Volte quando estiver à altura.'], revanche: 'Mais uma derrota para sua coleção?' },
  pegasus: { antes: ['Bem-vindo ao meu castelo! O Olho do Milênio já leu cada carta do seu deck… Vamos começar?'], vence: ['Incrível… Você é o verdadeiro Rei dos Duelistas!'], perde: ['Que pena. Previsível, como eu esperava.'], revanche: 'Mais uma partida? Será um prazer.' },
  gen: { antes: ['Ei, você! Vamos duelar? Tô treinando pro torneio.'], vence: ['Boa! Você é forte mesmo.'], perde: ['Hehe, hoje não foi seu dia!'], revanche: 'Bora mais um?' },
  cacador: { antes: ['Hehehe… o Mestre Marik quer as suas cartas raras. Sua localizadora vai junto!'], vence: ['Impossível… Exódia não completou…', 'Pegue a localizadora. O Mestre Marik vai saber disso.'], perde: ['Hehe! Mais uma carta rara para o Mestre Marik.'], revanche: 'Voltou para perder mais cartas?' },
  esparoba: { antes: ['Eu leio a sua mente! Já sei cada carta da sua mão. Desista enquanto pode.'], vence: ['Tá bom, eu confesso… Eram meus irmãos com binóculos. Leve a localizadora.'], perde: ['Eu disse! Poderes psíquicos!'], revanche: 'Minha mente está pronta para outra.' },
  arkana: { antes: ['Bem-vindo ao meu espetáculo! Meus três Magos Negros vão fazer você desaparecer.'], vence: ['Minha mágica… falhou? A localizadora é sua.'], perde: ['E para o grand finale: você some do torneio!'], revanche: 'O show precisa continuar. Outra apresentação?' },
  strings: { antes: ['…', '(Uma voz sai da boca dele: "Este corpo é minha marionete. Duele, se tiver coragem.")'], vence: ['(O Cetro brilha e a voz some. Strings derruba a localizadora no chão.)'], perde: ['(Strings sorri de um jeito estranho. A voz de Marik ri ao fundo.)'], revanche: '(Strings só aponta para o disco de duelo.)' },
  lumis: { antes: ['Nós somos Lumis…', '…e Umbra! Quem perde para os Mascarados usa a máscara para sempre!'], vence: ['As máscaras… se partiram! Leve a localizadora.'], perde: ['Mais um rosto para a nossa coleção de máscaras!'], revanche: 'As máscaras querem revanche.' },
  mai_bc: { antes: ['Você de novo? Ótimo. Estou cansada de perder para amadores. Hoje não!'], vence: ['Hmpf. Pode levar a localizadora. Mas eu ainda chego às finais.'], perde: ['Minhas Harpias nunca estiveram tão afiadas.'], revanche: 'Quer apanhar de novo? À vontade.' },
  ghoul: { antes: ['Essa menina é irmã do Joey Wheeler… Ótima isca. E você atrapalhou.'], vence: ['Argh! O Mestre Marik não vai gostar…'], perde: ['Agora vocês dois vêm comigo!'], revanche: 'Ainda aqui?' },
  bakura: { antes: ['O garoto Bakura dorme. Quem fala agora é o espírito do Anel.', 'Vamos ver se a sua alma cabe num dos meus bonecos…'], vence: ['Hah… você venceu esta. Mas o Anel do Milênio tem paciência.'], perde: ['Mais uma alma para a minha coleção.'], revanche: 'Minhas almas estão com saudade. Outro duelo?' },
  odion: { antes: ['Eu sou Odion. Juro proteger meu irmão Marik, nem que me custe tudo.'], vence: ['Lutei com honra… Marik, me perdoe.'], perde: ['Minha muralha de armadilhas não se rompe.'], revanche: 'Se quer passar, enfrente as armadilhas outra vez.' },
  ishizu: { antes: ['Eu já vi o fim deste duelo no Colar do Milênio. Nele, você perde.', 'Prove que o futuro pode mudar.'], vence: ['O futuro… mudou. Você conseguiu o que ninguém conseguiu.'], perde: ['Exatamente como o Colar previu.'], revanche: 'O futuro está aberto de novo. Duelamos?' },
  kaiba_bc: { antes: ['Este torneio é meu. As finais são minhas. E o título também.', 'Saia do caminho do meu Dragão Branco!'], vence: ['…De novo. Você tem sorte, mas sorte acaba.'], perde: ['Hah! É assim que um verdadeiro duelista vence.'], revanche: 'Outra vez? Vou te esmagar com prazer.' },
  marik: { antes: ['Finalmente. O Marik fraco dorme, e EU estou no controle.', 'Quando você perder, sua mente vai para o Reino das Sombras!'], vence: ['NÃO! As trevas… estão me engolindo…', '(A luz volta aos olhos de Marik. O verdadeiro Marik acorda, confuso e livre.)'], perde: ['HAHAHA! As Sombras levam mais um!'], revanche: 'Voltou das Sombras? Que divertido.' },
  genBC: { antes: ['Um duelo no Battle City! Sem localizadora em jogo, só treino. Bora?'], vence: ['Boa! Você tem chance nas finais.'], perde: ['Hehe, volta quando estiver pronto.'], revanche: 'Mais um?' },
  genIlha: { antes: ['Um duelo valendo uma estrela! Aceita?'], vence: ['Leve a estrela… mereceu.'], perde: ['Sua estrela agora é minha!'], revanche: 'Mais uma estrela em jogo?' },
};

// ---------------------------------------------------------------------------------------------
// Missões secundárias. quem = quem oferece e recebe; disponivel = quando aparece; ao = falas ao
// encontrar alguém durante a missão; duelo = quem desafia durante a missão; pronta = objetivo cumprido.
// premio: moedas, cartas (nomes em inglês) e/ou arquétipo liberado.
export const MISSOES = [
  { id: 'entrega', titulo: 'Encomenda do Vovô', quem: 'vovo', cap: 1,
    disponivel: (c) => c.H.flags.starter,
    oferta: [L('vovo', 'Ah, antes que eu me esqueça! A Lia, lá da Praça da Fonte, encomendou uns pacotes.'), L('vovo', 'Pode levar para ela? Eu te recompenso.')],
    objetivo: () => 'Leve a encomenda para a Lia, na Praça da Fonte.',
    ao: { lia: (c) => { c.H.flags.entregaLia = true; return [L('lia', 'Minha encomenda! Obrigada! Diz pro Vovô que eu passo lá amanhã.')]; } },
    pronta: (c) => !!c.H.flags.entregaLia,
    fim: [L('vovo', 'Entregou? Muito bem! Tome, uma carta da minha coleção e um trocado.')],
    premio: { moedas: 150, cartas: ['Mystical Elf'] } },
  { id: 'yugi', titulo: 'Lições do Yugi', quem: 'yugi', cap: 1,
    disponivel: (c) => vitoriasRua(c.save) >= 1,
    oferta: [L('yugi', 'Vi você duelando na praça! Quer treinar comigo? Eu uso guerreiros e magos, como o Mago Negro.'), L('yugi', 'Se me vencer duas vezes, te ensino a jogar com magos.', 1)],
    objetivo: (c) => `Vença o Yugi 2 vezes em duelos de treino, na Kame Game (${Math.min(2, c.save?.vitorias?.yugi || 0)}/2).`,
    duelo: { npc: 'yugi', op: 'yugi' },
    pronta: (c) => (c.save?.vitorias?.yugi || 0) >= 2,
    fim: [L('yugi', 'Você aprendeu rápido! O Mago Negro é a carta favorita do meu avô. Cuide bem dele.', 1)],
    premio: { moedas: 200, arquetipo: 'magos' } },
  { id: 'joey', titulo: 'Treino com o Joey', quem: 'joey', cap: 1,
    disponivel: (c) => vitoriasRua(c.save) >= 2,
    oferta: [L('joey', 'Ô, parceiro! Tô montando um deck novo de guerreiros, com dados e tudo.'), L('joey', 'Me encontra no beco. Se me vencer duas vezes, tem prêmio!', 1)],
    objetivo: (c) => `Vença o Joey 2 vezes no Beco (${Math.min(2, c.save?.vitorias?.joey_treino || 0)}/2).`,
    duelo: { npc: 'joey', op: 'joey_treino' },
    pronta: (c) => (c.save?.vitorias?.joey_treino || 0) >= 2,
    fim: [L('joey', 'Valeu pelo treino! Toma, umas cartas que ganhei do meu velho. Inclusive o Dragão Negro de Olhos Vermelhos!', 1)],
    premio: { moedas: 200, arquetipo: 'joey' } },
  { id: 'cemiterio', titulo: 'Noite no cemitério', quem: 'coveiro', cap: 1,
    disponivel: (c) => !!c.save?.vitorias?.coveiro,
    oferta: [L('coveiro', 'Hehehe… duelista, você que tem pernas boas. O vento espalhou três velas de oferenda pela cidade.'), L('coveiro', 'Procure no beco, na rua do bairro e na praça leste. Os mortos agradecem… e eu também.')],
    objetivo: (c) => `Encontre as velas de oferenda (${['vela1', 'vela2', 'vela3'].filter((v) => c.H.flags[v]).length}/3): beco, rua do bairro e praça leste.`,
    pronta: (c) => c.H.flags.vela1 && c.H.flags.vela2 && c.H.flags.vela3,
    fim: [L('coveiro', 'As três velas! Os espíritos estão em paz.'), L('coveiro', 'Leve meus mortos-vivos. Com você eles vão dar mais trabalho, hehehe.')],
    premio: { moedas: 200, arquetipo: 'zumbis' } },
  { id: 'fliperama', titulo: 'Recorde do fliperama', quem: 'kenji', cap: 1,
    disponivel: (c) => !!c.save?.vitorias?.kenji,
    oferta: [L('kenji', 'Ninguém nunca me venceu cinco vezes. É o recorde do fliperama!'), L('kenji', 'Se você conseguir, te dou meu deck reserva de máquinas.')],
    objetivo: (c) => `Vença o Kenji 5 vezes (${Math.min(5, c.save?.vitorias?.kenji || 0)}/5).`,
    duelo: { npc: 'kenji', op: 'kenji' },
    pronta: (c) => (c.save?.vitorias?.kenji || 0) >= 5,
    fim: [L('kenji', 'Cinco vezes… você quebrou o recorde! Promessa é promessa, as máquinas são suas.')],
    premio: { moedas: 150, arquetipo: 'maquinas' } },
  { id: 'amuleto', titulo: 'O amuleto do Bruto', quem: 'bruto', cap: 1,
    disponivel: (c) => !!c.save?.vitorias?.bruto,
    oferta: [L('bruto', 'Ei… você. Um moleque roubou minha carta da sorte e fugiu pra avenida.'), L('bruto', 'Eu não consigo correr atrás dele, ele é rápido demais. Recupera pra mim?')],
    objetivo: () => 'Encontre o ladrão de cartas na Avenida e vença o duelo.',
    duelo: { npc: 'ladrao', op: 'ladrao' },
    pronta: (c) => !!c.save?.vitorias?.ladrao,
    fim: [L('bruto', 'Minha carta! Valeu, de verdade. Toma, você merece mais que eu.')],
    premio: { moedas: 250, cartas: ['Gemini Elf', 'Sakuretsu Armor'] } },
  { id: 'colecao', titulo: 'Colecionador', quem: 'tristan', cap: 1,
    disponivel: (c) => !!c.H.flags.starter,
    oferta: [L('tristan', 'Sabe o que separa um duelista de um colecionador? Variedade!'), L('tristan', 'Junta 80 cartas diferentes que eu te dou uma das boas.')],
    objetivo: (c) => `Tenha 80 cartas diferentes na coleção (${Object.keys(c.save?.colecao || {}).length}/80).`,
    pronta: (c) => Object.keys(c.save?.colecao || {}).length >= 80,
    fim: [L('tristan', 'Oitenta cartas diferentes! Tá aqui, uma Espadas da Luz Reveladora. Rara, hein!')],
    premio: { moedas: 300, cartas: ['Swords of Revealing Light'] } },
  // capítulo 2: ilha
  { id: 'mar', titulo: 'Honra do mar', quem: 'mako', cap: 2,
    disponivel: (c) => !!c.save?.vitorias?.mako,
    oferta: [L('mako', 'Você lutou com honra. Mas o mar só respeita quem volta para a terceira onda.'), L('mako', 'Vença-me três vezes ao todo e te ensino os segredos do oceano.')],
    objetivo: (c) => `Vença o Mako 3 vezes (${Math.min(3, c.save?.vitorias?.mako || 0)}/3), na Praia.`,
    duelo: { npc: 'mako', op: 'mako' },
    pronta: (c) => (c.save?.vitorias?.mako || 0) >= 3,
    fim: [L('mako', 'Três ondas, três vitórias. As criaturas do mar agora lutam por você.')],
    premio: { moedas: 300, arquetipo: 'mar' } },
  { id: 'insetos', titulo: 'Revanche na ilha', quem: 'weevil_ilha', cap: 2,
    disponivel: () => true,
    oferta: [L('weevil', 'Hihihi… o campeão do regional? Desafio você aqui no bosque!'), L('weevil', 'Se ganhar, fico com nada. Se perder, suas estrelas são minhas!')],
    objetivo: (c) => `Vença o Weevil no Bosque (${Math.min(2, c.save?.vitorias?.weevil_ilha || 0)}/2).`,
    duelo: { npc: 'weevil_ilha', op: 'weevil_ilha' },
    pronta: (c) => (c.save?.vitorias?.weevil_ilha || 0) >= 2,
    fim: [L('weevil', 'Grr… leve esses insetos, eles não servem pra perdedor. Hihi… quer dizer, pra mim!')],
    premio: { moedas: 300, arquetipo: 'insetos' } },
  { id: 'dinos', titulo: 'Fúria jurássica', quem: 'rex_ilha', cap: 2,
    disponivel: () => true,
    oferta: [L('rex', 'Achei você! Revanche do regional, aqui nas rochas. Agora meus dinos estão maiores!')],
    objetivo: (c) => `Vença o Rex Raptor no Rochedo (${Math.min(2, c.save?.vitorias?.rex_ilha || 0)}/2).`,
    duelo: { npc: 'rex_ilha', op: 'rex_ilha' },
    pronta: (c) => (c.save?.vitorias?.rex_ilha || 0) >= 2,
    fim: [L('rex', 'Tá… tá bom, você é forte. Fica com uns dinossauros meus. Mas eu vou atrás de cartas melhores!')],
    premio: { moedas: 300, arquetipo: 'dinossauros' } },
  { id: 'harpias', titulo: 'O desafio de Mai', quem: 'mai', cap: 2,
    disponivel: (c) => (c.H.estrelas || 0) >= 6,
    oferta: [L('mai', 'Seis estrelas já? Interessante… Que tal uma aposta: se me vencer, minhas Harpias podem voar com você.')],
    objetivo: (c) => `Vença a Mai Valentine no Campo (com 6 estrelas ou mais) (${Math.min(2, c.save?.vitorias?.mai || 0)}/2).`,
    duelo: { npc: 'mai', op: 'mai' },
    pronta: (c) => (c.save?.vitorias?.mai || 0) >= 2,
    fim: [L('mai', 'Hm. Uma aposta é uma aposta. Cuide bem delas, querida.', 1)],
    premio: { moedas: 300, arquetipo: 'harpias' } },
  // capítulo 3 · Battle City
  { id: 'exodia', titulo: 'As cartas do Vovô', quem: 'yugi', cap: 3,
    disponivel: () => true,
    oferta: [L('yugi', 'Um Caçador Raro anda pela Praça Leste roubando cartas. Disseram que ele usa a Exódia!'), L('yugi', 'Se você derrotar ele, as peças que ele roubou voltam para a loja do meu avô. Ele quer que fiquem com você.', 1)],
    objetivo: () => 'Vença o Caçador Raro na Praça Leste.',
    pronta: (c) => !!c.save?.vitorias?.cacador,
    fim: [L('yugi', 'Você conseguiu! O Vovô mandou isso. São duas peças da Exódia… dizem que juntar as cinco é lendário.', 1)],
    premio: { moedas: 400, cartas: ['Right Arm of the Forbidden One', 'Left Arm of the Forbidden One'] } },
  { id: 'museu', titulo: 'A guardiã do museu', quem: 'ishizu', cap: 3,
    disponivel: () => true,
    oferta: [L('ishizu', 'Strings e os Mascarados são marionetes do meu irmão. Marik os controla com o Cetro do Milênio.'), L('ishizu', 'Derrote os dois e liberte essas pessoas. Em troca, entrego as cartas que protegem este museu.')],
    objetivo: (c) => `Vença Strings (Centro) e Lumis e Umbra (Torre Kaiba) (${['strings', 'lumis'].filter((k) => c.save?.vitorias?.[k]).length}/2).`,
    pronta: (c) => !!(c.save?.vitorias?.strings && c.save?.vitorias?.lumis),
    fim: [L('ishizu', 'Eles estão livres. Leve os Agentes Celestiais: as fadas guardam o museu há gerações.')],
    premio: { moedas: 500, arquetipo: 'agentes', cartas: ['Right Leg of the Forbidden One'] } },
  { id: 'serenity', titulo: 'A irmã do Joey', quem: 'joey', cap: 3,
    disponivel: (c) => !!c.H.flags.locOk || ['cacador', 'esparoba', 'arkana'].some((k) => c.save?.vitorias?.[k]),
    oferta: [L('joey', 'Parceiro, a Serenity saiu do hospital pra me ver duelar… e ninguém sabe dela!'), L('joey', 'Os Caçadores Raros estão por aí. Vai até o hospital, eu procuro no porto!', 1)],
    objetivo: () => 'Encontre a Serenity perto do Hospital e proteja ela.',
    duelo: { npc: 'serenity', op: 'ghoul' },
    pronta: (c) => !!c.save?.vitorias?.ghoul,
    fim: [L('joey', 'Você salvou a minha irmã! Eu te devo essa pra sempre, cara.', 1), L('serenity', 'Obrigada! O Joey fala de você o tempo todo.', 1)],
    premio: { moedas: 500, cartas: ['Left Leg of the Forbidden One', 'Red-Eyes Black Dragon'] } },
  { id: 'odion2', titulo: 'O guardião de Marik', quem: 'odion', cap: 3,
    disponivel: (c) => !!c.H.flags.fimBC,
    oferta: [L('odion', 'Marik está livre graças a você. Mas um guardião precisa testar quem herda os segredos do túmulo.'), L('odion', 'Me vença mais uma vez, e os Guardiões do Túmulo serão seus.')],
    objetivo: (c) => `Vença Odion 2 vezes no dirigível (${Math.min(2, c.save?.vitorias?.odion || 0)}/2).`,
    duelo: { npc: 'odion', op: 'odion' },
    pronta: (c) => (c.save?.vitorias?.odion || 0) >= 2,
    fim: [L('odion', 'O vale dos túmulos agora protege você.')],
    premio: { moedas: 600, arquetipo: 'coveiros' } },
  { id: 'bakura2', titulo: 'O lado sombrio de Bakura', quem: 'bakura', cap: 3,
    disponivel: (c) => !!c.H.flags.fimBC,
    oferta: [L('bakura', 'Hehehe… O Faraó venceu desta vez. Mas eu tenho uma proposta.'), L('bakura', 'Me derrote de novo e ensino os segredos do ocultismo. Perca, e sua alma vira um boneco.')],
    objetivo: (c) => `Vença Bakura 2 vezes no dirigível (${Math.min(2, c.save?.vitorias?.bakura || 0)}/2).`,
    duelo: { npc: 'bakura', op: 'bakura' },
    pronta: (c) => (c.save?.vitorias?.bakura || 0) >= 2,
    fim: [L('bakura', 'Tsc. Leve. E guarde isto: a última peça da Exódia estava comigo o tempo todo.')],
    premio: { moedas: 600, arquetipo: 'ocultismo', cartas: ['Exodia the Forbidden One'] } },
  // pós-jogo
  { id: 'kaiba3', titulo: 'O orgulho de Kaiba', quem: 'kaiba', cap: 2,
    disponivel: (c) => !!c.H.flags.fim,
    oferta: [L('kaiba', 'Você venceu Pegasus. Mas para mim você ainda não provou nada.', 1), L('kaiba', 'Me vença três vezes. Aí conversamos sobre dragões.')],
    objetivo: (c) => `Vença Kaiba 3 vezes no castelo (${Math.min(3, c.save?.vitorias?.kaiba || 0)}/3).`,
    duelo: { npc: 'kaiba', op: 'kaiba' },
    pronta: (c) => (c.save?.vitorias?.kaiba || 0) >= 3,
    fim: [L('kaiba', 'Hmpf. Leve isto. Um Dragão Branco nas mãos de alguém que finalmente merece.', 1)],
    premio: { moedas: 500, arquetipo: 'olhosazuis' } },
  { id: 'toons', titulo: 'O mundo de Pegasus', quem: 'pegasus', cap: 2,
    disponivel: (c) => !!c.H.flags.fim,
    oferta: [L('pegasus', 'Que tal mais uma partida, Rei dos Duelistas? Se vencer de novo, abro as portas do Mundo dos Toons para você.')],
    objetivo: (c) => `Vença Pegasus 2 vezes (${Math.min(2, c.save?.vitorias?.pegasus || 0)}/2).`,
    duelo: { npc: 'pegasus', op: 'pegasus' },
    pronta: (c) => (c.save?.vitorias?.pegasus || 0) >= 2,
    fim: [L('pegasus', 'Bravo! Meus queridos Toons agora são seus. Trate-os com carinho.', 1)],
    premio: { moedas: 500, arquetipo: 'toons' } },
];

// Provação: duelo final, mais difícil, que libera o deck especial de cada missão. [oponente, dificuldade]
export const PROVAS = { yugi: ['yugi', 1], joey: ['joey_treino', 1], cemiterio: ['coveiro', 1], fliperama: ['kenji', 1], mar: ['mako', 1], insetos: ['weevil_ilha', 1], dinos: ['rex_ilha', 1], harpias: ['mai', 1],
  museu: ['lumis', 1], odion2: ['odion', 2], bakura2: ['bakura', 2], kaiba3: ['kaiba', 2], toons: ['pegasus', 2] };

// ---------------------------------------------------------------------------------------------
// ilha do Reino dos Duelistas (capítulo 2). op = duelista principal; extra = quem mais está lá;
// farm = duelistas da ilha (faixa de dificuldade). chegada = cena da primeira visita.
export const ILHA = [
  { id: 'porto', nome: 'Porto', x: 22, y: 80, fundo: 'dds_deck', op: 'joey', loja: true, farm: [4, 7],
    chegada: [L('joey', 'Ufa, terra firme! Esse navio balançava mais que o meu deck.'), L('yugi', 'Cada vitória aqui vale estrelas. Vamos juntos até o castelo!', 1)] },
  { id: 'praia', nome: 'Praia', x: 13, y: 50, fundo: 'dds_ankh', op: 'mako', farm: [4, 8],
    chegada: [{ t: 'Ondas batem forte nas pedras. Um pescador de chapéu observa o horizonte.' }, L('mako', 'Bem-vindo ao meu território. O mar decide quem é digno!')] },
  { id: 'bosque', nome: 'Bosque', x: 32, y: 64, fundo: 'dds_tabua', op: 'weevil_ilha', farm: [5, 8],
    chegada: [{ t: 'Um zumbido estranho vem das árvores. Teias brilham entre os galhos.' }] },
  { id: 'cemit', nome: 'Cemitério', x: 40, y: 32, fundo: 'cemiterio', op: 'bonz', farm: [5, 8],
    chegada: [{ t: 'Névoa. Lápides tortas. Alguém ri dentro de uma caverna.' }, L('bonz', 'Hehehe… estrelas frescas!')] },
  { id: 'campo', nome: 'Campo', x: 62, y: 56, fundo: 'dds_tabua', op: 'mai', farm: [6, 9],
    chegada: [L('mai', 'Mais um duelista atrás das minhas estrelas? Que fofo.', 1)] },
  { id: 'rochedo', nome: 'Rochedo', x: 70, y: 34, fundo: 'dds_piramide', op: 'rex_ilha', farm: [5, 9],
    chegada: [{ t: 'Pegadas enormes na areia. Alguém andou treinando com dinossauros por aqui.' }] },
  { id: 'arena', nome: 'Arena', x: 82, y: 78, fundo: 'dds_deck', op: 'keith', farm: [6, 10],
    chegada: [L('keith', 'Ei, garoto! A arena é minha. Quer jogar, paga com estrelas!')] },
  { id: 'caverna', nome: 'Caverna', x: 88, y: 50, fundo: 'dds_olho', op: 'panik', farm: [7, 10],
    chegada: [{ t: 'Escuridão total. Um par de olhos brilha lá dentro.' }, L('panik', 'Os executores de Pegasus não perdem. Nunca.')] },
  { id: 'castelo', nome: 'Castelo', x: 56, y: 13, fundo: 'dds_corredor', castelo: true,
    chegada: [{ t: 'O castelo de Pegasus se ergue sobre a ilha. Guardas de preto vigiam a ponte.' }] },
];
export const ESTRELAS_CASTELO = 10;

// ---------------------------------------------------------------------------------------------
// Battle City (capítulo 3): mapa de Domino com os mesmos cenários da cidade.
// op = duelista das preliminares (vale 1 carta localizadora na primeira vitória); npcs = só conversa.
export const PRELIMINARES = ['cacador', 'esparoba', 'arkana', 'strings', 'lumis', 'mai_bc'];
export const LOCALIZADORAS = 6;
export const FINAIS = ['bakura', 'odion', 'ishizu', 'kaiba_bc', 'marik'];
export const CIDADE_BC = [
  { id: 'kame', nome: 'Kame Game', x: 16, y: 26, fundo: 'kame', npcs: ['yugi', 'tea', 'joey'], loja: true,
    chegada: [L('yugi', 'Que bom que você voltou! A cidade inteira virou um campo de duelo.'), L('tea', 'O Kaiba transformou Domino num torneio. E tem gente perigosa no meio.')] },
  { id: 'praca_l', nome: 'Praça Leste', x: 70, y: 32, fundo: 'praca_l', op: 'cacador', farm: [6, 9],
    chegada: [{ t: 'Um homem encapuzado embaralha um deck sem tirar os olhos de você. Um símbolo estranho brilha na testa dele.' }] },
  { id: 'beco', nome: 'Beco', x: 86, y: 16, fundo: 'beco', op: 'esparoba', farm: [6, 9],
    chegada: [{ t: 'Um rapaz de óculos escuros fecha os olhos e toca a testa com dois dedos.' }, L('esparoba', 'Eu já sabia que você vinha. Eu sei tudo!')] },
  { id: 'fonte', nome: 'Praça da Fonte', x: 44, y: 44, fundo: 'fonte', op: 'arkana', farm: [7, 9],
    chegada: [{ t: 'Uma multidão cerca um palco improvisado. Um mágico de capa roxa faz cartas sumirem no ar.' }] },
  { id: 'rua', nome: 'Centro', x: 34, y: 18, fundo: 'rua', op: 'strings', farm: [7, 10],
    chegada: [{ t: 'Um homem careca está parado no meio da rua, imóvel como um boneco. O olhar dele está vazio.' }] },
  { id: 'kc_ext', nome: 'Torre Kaiba', x: 84, y: 82, fundo: 'kc_ext', op: 'lumis', npcs: ['mokuba'], farm: [7, 10],
    chegada: [L('mokuba', 'Ei! O meu irmão disse que você ia aparecer. Cuidado: tem dois mascarados duelando lá no topo da torre.', 1)] },
  { id: 'cafe', nome: 'Café', x: 52, y: 72, fundo: 'cafe', op: 'mai_bc', farm: [6, 10],
    chegada: [L('mai', 'Olha quem chegou. Vai pedir um café ou a minha localizadora?', 1)] },
  { id: 'museu', nome: 'Museu de Domino', x: 74, y: 56, fundo: 'dds_olho', npcs: ['ishizu'],
    chegada: [{ t: 'A exposição egípcia está fechada. Uma mulher de branco espera ao lado de uma tábua de pedra antiga.' }, L('ishizu', 'Eu sabia que viria. Meu nome é Ishizu.')] },
  { id: 'hospital', nome: 'Hospital', x: 20, y: 62, fundo: 'praca_so', npcs: ['serenity'], se: (c) => c.H.missoes?.serenity === 'ativa' || c.H.missoes?.serenity === 'feita' },
  { id: 'porto', nome: 'Porto', x: 12, y: 86, fundo: 'dds_deck', porto: true },
  { id: 'dirigivel', nome: 'Dirigível', x: 58, y: 6, fundo: 'kc_int', finais: true,
    chegada: [{ t: 'As seis localizadoras se encaixam e mostram um ponto no céu. Um dirigível enorme da Kaiba Corp desce sobre a cidade.' },
      L('kaiba', 'Bem-vindo às finais do Battle City. Daqui só sai um campeão.', 1)] },
];

// pacotes da loja: conjunto real de cartas, preço, capítulo em que libera e arte
export const PACOTES = [
  { set: 'Legend of Blue Eyes White Dragon', nome: 'Lenda do Dragão Branco', preco: 150, cap: 1, arte: 0 },
  { set: 'Metal Raiders', nome: 'Invasores de Metal', preco: 150, cap: 1, arte: 1 },
  { set: 'Spell Ruler', nome: 'Soberano da Magia', preco: 200, cap: 2, arte: 2 },
  { set: "Pharaoh's Servant", nome: 'Servo do Faraó', preco: 200, cap: 2, arte: 3 },
  { set: 'Labyrinth of Nightmare', nome: 'Labirinto do Pesadelo', preco: 250, cap: 3, arte: 4 },
  { set: 'Legacy of Darkness', nome: 'Legado das Trevas', preco: 250, cap: 3, arte: 5 },
  { set: 'Pharaonic Guardian', nome: 'Guardião Faraônico', preco: 250, cap: 3, arte: 6 },
  { set: "Magician's Force", nome: 'Força do Mago', preco: 250, cap: 3, arte: 7 },
  { set: 'Dark Crisis', nome: 'Crise Sombria', preco: 300, cap: 4, arte: 5 },
  { set: 'Invasion of Chaos', nome: 'Invasão do Caos', preco: 300, cap: 4, arte: 4 },
  { set: 'Ancient Sanctuary', nome: 'Santuário Antigo', preco: 300, cap: 4, arte: 6 },
  { set: 'Soul of the Duelist', nome: 'Alma do Duelista', preco: 300, cap: 5, arte: 1 },
  { set: 'Rise of Destiny', nome: 'Ascensão do Destino', preco: 300, cap: 5, arte: 3 },
  { set: 'Flaming Eternity', nome: 'Eternidade Flamejante', preco: 300, cap: 5, arte: 0 },
  { set: 'The Lost Millennium', nome: 'O Milênio Perdido', preco: 300, cap: 5, arte: 7 },
];

// etapa da loja conforme a história, e as coleções que ela já vende
// (a etapa mais alta já alcançada fica guardada em save.loja, para trocar de história ou renascer sem perder pacotes)
const etapaAc = (H) => (H.flags.fimT1 ? 4 : H.flags.torreAberta ? 3 : H.flags.torneio ? 3 : H.flags.esquecido ? 2 : 1);
export const etapaLoja = (H, save) => Math.max(save?.loja || 0, !H ? 1 : H.saga === 'academia' ? etapaAc(H) : H.flags.fimBC ? 5 : H.flags.bc ? 4 : H.flags.fim ? 3 : Math.min(H.cap, 2));
export const setsDaLoja = (H, save) => new Set(PACOTES.filter((p) => p.cap <= etapaLoja(H, save)).map((p) => p.set));
