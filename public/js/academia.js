// Academia Meridiano · Temporada 1: "O Relógio Parado". História, lugares e personagens originais deste jogo.
// O passo atual é calculado a partir das vitórias e das marcas do save (passoAc), então a história não tem como ficar presa.
const L = (q, t, e = 0) => ({ q, t, e });
export const HORAS_TORNEIO = 6;

/* ---------- visual das pessoas no mapa ---------- */
const COBRE = '#e8842e', JADE = '#2ba5a0', VIOLETA = '#7d55d2', CREME = '#e6e6ee';
export const CASAS = {
  ferrugem: { nome: 'Ferrugem', cor: '#c8693a', roupa: COBRE, lema: 'O que enferruja já foi à chuva.' },
  bruma: { nome: 'Bruma', cor: '#2f9d95', roupa: JADE, lema: 'Ver antes de andar.' },
  zenite: { nome: 'Zênite', cor: '#6a57c8', roupa: VIOLETA, lema: 'Nenhuma sombra ao meio-dia.' },
};
const v = (cabelo, corCabelo, pele, casa, o = {}) => ({ b: 2, cabelo, corCabelo, pele, olhos: '#3a3348', roupa: 2, corRoupa: casa, corDetalhe: CREME, baixo: 1, corBaixo: '#4a4f66', corSapato: '#30303c', acessorio: 0, corAcessorio: '#30303c', ...o });
export const VISUAIS = {
  teo: v(0, '#c93a35', '#d9a06a', COBRE), nara: v(5, '#dedbd4', '#fde4cd', VIOLETA, { baixo: 3, corBaixo: '#30303c', olhos: '#8a5bd8' }),
  livia: v(6, '#3b3b4d', '#925c38', JADE, { acessorio: 1, corAcessorio: '#f0cc30', baixo: 3, corBaixo: '#2d4590' }), otto: v(2, '#3a78dd', '#f6deb4', VIOLETA, { acessorio: 1 }),
  bento: v(1, '#f5bd35', '#f6deb4', JADE, { olhos: '#2c6fd8' }), bia: v(6, '#f5bd35', '#f6deb4', JADE, { baixo: 3, corBaixo: '#2d4590', olhos: '#2c6fd8' }),
  iris: v(4, '#5e3a26', '#d9a06a', '#8a2a40', { roupa: 3, corDetalhe: '#f0cc30' }), horacio: v(3, '#dedbd4', '#f6deb4', '#2d4590', { corDetalhe: '#f0cc30', corBaixo: '#2d4590' }),
  caco: v(10, '#3b3b4d', '#b97c4a', '#e6e6ee', { roupa: 8, corDetalhe: '#e8842e', corAcessorio: '#e6e6ee' }), simao: v(11, '#8790a3', '#eec08c', '#2b7050', { roupa: 5, corDetalhe: '#c4aa7c', corAcessorio: '#2b7050' }),
  elias: v(5, '#3b3b4d', '#fde4cd', '#30303c', { corDetalhe: '#f0cc30', corBaixo: '#30303c', olhos: '#d08a1d' }),
};
const ALUNOS = [v(4, '#8a5228', '#eec08c', COBRE, { baixo: 3 }), v(3, '#5e3a26', '#925c38', JADE), v(7, '#ea7d34', '#fde4cd', VIOLETA, { baixo: 3 }), v(12, '#c07e35', '#d9a06a', COBRE), v(0, '#59a83f', '#f6deb4', JADE), v(1, '#3b3b4d', '#6e432b', VIOLETA)];

export const NOMES_AC = { teo: 'Téo', nara: 'Nara', livia: 'Lívia', otto: 'Otto', bento: 'Bento', bia: 'Bia', iris: 'Profª Íris', horacio: 'Diretor Horácio', caco: 'Caco', simao: 'Seu Simão', elias: 'Elias', gato: 'Pêndulo',
  jaden: 'Jaden', alexis: 'Alexis', chazz: 'Chazz', bastion: 'Bastion', syrus: 'Syrus', ac_jaden: 'Jaden', ac_alexis: 'Alexis', ac_chazz: 'Chazz', ac_bastion: 'Bastion', ac_syrus: 'Syrus',
  eco_nara: 'Eco de Nara', eco_chazz: 'Eco de Chazz', eco_alexis: 'Eco de Alexis', eco_jaden: 'Eco de Jaden', ac_eco_nara: 'Eco de Nara', ac_eco_chazz: 'Eco de Chazz', ac_eco_alexis: 'Eco de Alexis', ac_eco_jaden: 'Eco de Jaden',
  sombra: '???', aviso: 'Quadro de avisos', ac_exame: 'Profª Íris', ac_teo: 'Téo', ac_livia: 'Lívia', ac_caco: 'Caco', ac_simao: 'Seu Simão', ac_bento: 'Bento', ac_bia: 'Bia', ac_otto: 'Otto', ac_nara: 'Nara', ac_sombra: '???', ac_elias: 'Elias', ac_iris: 'Profª Íris', ac_horacio: 'Diretor Horácio' };
export const NOMES_ALUNOS = ['Davi', 'Marina R.', 'Joana', 'Caio', 'Luísa', 'Igor', 'Tainá', 'Rui', 'Helena', 'Nico', 'Alma', 'Breno', 'Clara', 'Ivo', 'Dora', 'Otávio'];

/* ---------- em que ponto da história estamos ---------- */
export const PASSOS = ['exame', 'casa', 'aula', 'primeiros', 'esquecido', 'pistas', 'simao', 'horas', 'inscricao', 'bento', 'bia', 'otto', 'nara', 'sombra', 'diretor', 'final', 'cerimonia', 'fim'];
const PISTAS = ['pistaCozinha', 'pistaLivro', 'pistaEngrenagem'];
export const nPistas = (H) => PISTAS.filter((k) => H.flags[k]).length;
const OFICIAIS = { ac_exame: 1, ac_teo: 1, ac_livia: 1, ac_simao: 1, ac_bento: 1, ac_bia: 1, ac_otto: 1, ac_nara: 1, ac_sombra: 1, ac_jaden: 1, ac_alexis: 1, ac_chazz: 1, ac_bastion: 1, ac_syrus: 1 };
export const VISITANTES = ['jaden', 'syrus', 'alexis', 'bastion', 'chazz'];
/** Quem aparece no mapa e quem está junto (Syrus e Bastion não têm sprite de andar, então conversam ao lado dos amigos). */
export const DUPLA = { jaden: 'syrus', alexis: 'bastion' };
/** Horas no Mostrador: vitórias da história + vitórias contra alunos. Trava em 11 até o relógio voltar a andar. */
export function horas(save, H) {
  const w = save?.vitorias || {}; if (w.ac_elias) return 12;
  return Math.min(11, Object.keys(OFICIAIS).filter((k) => w[k]).length + (H.horasAlunos || 0));
}
export function passoAc(save, H) {
  const w = save?.vitorias || {}, f = H.flags;
  if (!w.ac_exame) return 'exame'; if (!f.casa) return 'casa'; if (!f.aula) return 'aula'; if (!w.ac_teo || !w.ac_livia) return 'primeiros';
  if (!f.esquecido) return 'esquecido'; if (nPistas(H) < 3) return 'pistas'; if (!w.ac_simao) return 'simao';
  if (!f.torneio) return horas(save, H) < HORAS_TORNEIO ? 'horas' : 'inscricao';
  for (const k of ['bento', 'bia', 'otto', 'nara', 'sombra']) if (!w['ac_' + k]) return k;
  if (!f.torreAberta) return 'diretor'; if (!w.ac_elias) return 'final'; if (!f.fimT1) return 'cerimonia'; return 'fim';
}
export const chegouEm = (c, passo) => PASSOS.indexOf(passoAc(c.save, c.H)) >= PASSOS.indexOf(passo);
export const CAPITULOS = [['exame', 1, 'O Exame'], ['aula', 2, 'Primeira Semana'], ['esquecido', 3, 'Os Minutos Roubados'], ['horas', 4, 'O Torneio das Casas'], ['sombra', 5, 'Meia-Noite'], ['diretor', 6, 'O Relógio Parado'], ['fim', 6, 'Temporada concluída']];
export function capituloAc(save, H) { const i = PASSOS.indexOf(passoAc(save, H)); let r = CAPITULOS[0]; for (const c of CAPITULOS) if (PASSOS.indexOf(c[0]) <= i) r = c; return r; }
export function objetivoAc(save, H) {
  const p = passoAc(save, H), h = horas(save, H), w = save?.vitorias || {};
  return {
    exame: 'Fale com a Profª Íris no portão para fazer o exame de admissão.',
    casa: 'Vá ao Quarto 7 da casa Ferrugem, a oeste do pátio, e conheça seu colega.',
    aula: 'Vá à primeira aula: porta verde do pátio, com a Profª Íris.',
    primeiros: `Primeiros duelos oficiais: ${[!w.ac_teo && 'Téo, na casa Ferrugem', !w.ac_livia && 'Lívia, na biblioteca (ao lado da sala de aula)'].filter(Boolean).join(' e ')}.`,
    esquecido: 'Volte ao Quarto 7. O Téo está estranho.',
    pistas: `Investigue os minutos roubados (${nPistas(H)}/3): ${[!H.flags.pistaCozinha && 'o refeitório', !H.flags.pistaLivro && 'a biblioteca', !H.flags.pistaEngrenagem && 'o jardim'].filter(Boolean).join(', ')}.`,
    simao: 'As três pistas apontam para o zelador. Encontre o Seu Simão no pátio.',
    horas: `Junte ${HORAS_TORNEIO} horas no Mostrador (${h}/${HORAS_TORNEIO}) para entrar no torneio: vença alunos no pátio, no jardim ou na arena.`,
    inscricao: 'Você tem horas suficientes! Inscreva-se com a Profª Íris na arena.',
    bento: 'Torneio das Casas, primeira fase: vença o Bento na arena.', bia: 'Torneio das Casas, primeira fase: vença a Bia na arena.',
    otto: 'Semifinal: vença o Otto, da casa Zênite, na arena.', nara: 'Final do Torneio das Casas: vença a Nara na arena.',
    sombra: 'O relógio bateu sozinho e todos congelaram. Siga o som até o jardim.',
    diretor: 'Mostre a chave de bronze ao Diretor Horácio, no pátio.',
    final: 'A torre está aberta. Suba e enfrente o Relojoeiro.',
    cerimonia: 'O relógio voltou a andar! Vá à arena para a cerimônia.',
    fim: 'Temporada 1 concluída! Faça as missões extras, visite a casa Bruma ou renasça em Mais › Histórias.',
  }[p];
}
/* ---------- A Penumbra: duelos das sombras, dentro dos treze minutos roubados ---------- */
export const ECOS = [['nara', 'ac_biblioteca', 'na biblioteca'], ['chazz', 'ac_jardim', 'no jardim'], ['alexis', 'ac_arena', 'na arena'], ['jaden', 'ac_torre', 'no alto da torre']];
export const ecoAtual = (save, H) => (H.missoes?.ac_penumbra === 'ativa' ? ECOS.find(([k]) => !save?.vitorias?.['ac_eco_' + k]) || null : null);
export const PERDA_PENUMBRA = 100;
export const noPenumbra = (op) => /^ac_(eco_|sombra|elias)/.test(op);
export const noiteAc = (save, H) => !!ecoAtual(save, H) || ['sombra', 'diretor', 'final'].includes(passoAc(save, H)); // da meia-noite até o relógio voltar

/* ---------- lugares ---------- */
export const TELAS_AC = {
  ac_portao: { nome: 'Portão da Serra', espaco: [6, 74, 234, 154], saidas: [{ b: 'n', para: 'ac_patio', trava: 'acPortao' }, { x: 212, y: 148, para: 'ac_portao', viagem: true, rot: '⛴ Ilha', trava: 'acIlha' }], bloq: [{ x: 48, y: 74, rx: 46, ry: 6 }, { x: 192, y: 74, rx: 46, ry: 6 }],
    obj: [{ id: 'acRelP', x: 140, y: 84, se: (c) => c.H.missoes?.ac_inter_conta === 'ativa' && !c.H.flags.relPortao, flag: 'relPortao', t: 'O relógio do portão. Você compara com o do ônibus dos visitantes: treze minutos de atraso.' }, { id: 'acAviso', x: 196, y: 108, t: 'Quadro da Academia: "Aluno novo entra pela Ferrugem. Doze horas no Mostrador abrem a próxima casa. Faltas contam. Desculpas, não."' }, { id: 'acBanco1', x: 52, y: 120, t: 'Um banco com o nome de várias turmas riscado na madeira. Embaixo dele, algo brilha.', item: { moedas: 60 } }] },
  ac_patio: { nome: 'Pátio do Relógio', espaco: [6, 72, 234, 154], bloq: [{ x: 120, y: 119, rx: 27, ry: 18 }, { x: 22, y: 126, rx: 15, ry: 9 }, { x: 218, y: 126, rx: 15, ry: 9 }],
    saidas: [{ b: 's', para: 'ac_portao', chega: [120, 80] }, { b: 'o', para: 'ac_ferrugem', chega: [228, 118] }, { b: 'l', para: 'ac_jardim', chega: [12, 120] }, { x: 55, y: 70, para: 'ac_sala', rot: 'Aula', chega: [120, 132] }, { x: 185, y: 70, para: 'ac_arena', rot: 'Arena', chega: [120, 142] }, { x: 120, y: 72, para: 'ac_torre', rot: 'Torre', chega: [120, 134], trava: 'acTorre' }],
    obj: [{ id: 'acOjA', x: 212, y: 146, se: (c) => c.H.missoes?.ac_inter_ojama === 'ativa' && !c.H.flags.ojA, flag: 'ojA', t: 'Embaixo da árvore há uma carta amarela. Você jura que ela piscou.' }, { id: 'acEstatua', x: 120, y: 142, t: '"Aos que aprenderam que perder também conta as horas." A placa está gasta, e um dos nomes foi lixado.' }, { id: 'acRelogio', x: 96, y: 78, se: (c) => !chegouEm(c, 'cerimonia'), t: 'O relógio da torre marca 11:47. Dizem que está assim há trinta anos.' }, { id: 'acTempero', x: 176, y: 146, se: (c) => c.H.missoes?.ac_cozinha === 'ativa' && !c.H.flags.ingTempero, flag: 'ingTempero', t: 'Num vaso perto do banco cresce o manjericão que o Caco pediu.' }] },
  ac_ferrugem: { nome: 'Casa Ferrugem', espaco: [6, 72, 234, 154], bloq: [{ x: 30, y: 97, rx: 18, ry: 8 }, { x: 154, y: 86, rx: 10, ry: 7 }, { x: 18, y: 146, rx: 16, ry: 8 }],
    saidas: [{ b: 'l', para: 'ac_patio', chega: [12, 112] }, { x: 116, y: 74, para: 'ac_quarto', rot: 'Quarto 7', chega: [120, 130] }, { x: 198, y: 74, para: 'ac_refeitorio', rot: 'Refeitório', chega: [120, 132] }],
    obj: [{ id: 'acOjV', x: 224, y: 148, se: (c) => c.H.missoes?.ac_inter_ojama === 'ativa' && !c.H.flags.ojV, flag: 'ojV', t: 'Uma carta verde, presa no varal com um pregador. Parece confortável.' }, { id: 'acLenha', x: 34, y: 106, t: 'Lenha empilhada para o inverno. Alguém guardou uma carta entre as toras.', item: { carta: 'Giant Rat' } }, { id: 'acVaral', x: 190, y: 146, t: 'O varal da Ferrugem. Uma das meias tem um relógio bordado marcando 11:47.' }, { id: 'acOvo', x: 66, y: 146, se: (c) => c.H.missoes?.ac_cozinha === 'ativa' && !c.H.flags.ingOvo, flag: 'ingOvo', t: 'Atrás do arbusto, um ninho com os ovos caipiras do Caco.' }] },
  ac_quarto: { nome: 'Quarto 7', espaco: [46, 62, 198, 134], saidas: [{ x: 120, y: 137, para: 'ac_ferrugem', rot: 'Sair', chega: [116, 86] }], bloq: [{ x: 56, y: 74, rx: 18, ry: 18 }, { x: 140, y: 58, rx: 28, ry: 8 }, { x: 115, y: 122, rx: 10, ry: 6 }],
    obj: [{ id: 'acRelQ', x: 112, y: 64, se: (c) => c.H.missoes?.ac_inter_conta === 'ativa' && !c.H.flags.relQuarto, flag: 'relQuarto', t: 'O reloginho da parede do Quarto 7. O Téo acertou ontem. Já está treze minutos atrasado.' }, { id: 'acMesa', x: 140, y: 66, t: 'A escrivaninha. No topo da pilha de cadernos do Téo está escrito: "Plano: não ter plano".' }, { id: 'acCaixa', x: 112, y: 126, t: 'A caixa da última turma do quarto. Dentro sobraram algumas moedas.', item: { moedas: 80 } }, { id: 'acCama', x: 74, y: 86, se: (c) => chegouEm(c, 'esquecido'), t: 'O calendário do Téo ao lado da cama. O dia de ontem está em branco, sem nada escrito.' }] },
  ac_refeitorio: { nome: 'Refeitório', espaco: [20, 72, 220, 134], saidas: [{ x: 120, y: 137, para: 'ac_ferrugem', rot: 'Sair', chega: [198, 88] }], bloq: [{ x: 68, y: 106, rx: 38, ry: 13 }, { x: 172, y: 106, rx: 38, ry: 13 }],
    obj: [{ id: 'acQuadro', x: 48, y: 76, t: 'Cardápio: segunda, ensopado. Terça, ensopado de ontem. Quarta, surpresa (ensopado).' }, { id: 'acForno', x: 128, y: 74, se: (c) => chegouEm(c, 'pistas'), flag: 'pistaCozinha', t: 'O timer do forno parou às 11:47 da noite, com o pão ainda cru. O Caco jura que piscou os olhos e já era manhã.' }] },
  ac_sala: { nome: 'Sala de Aula', espaco: [20, 72, 220, 134], saidas: [{ x: 120, y: 137, para: 'ac_patio', rot: 'Sair', chega: [55, 84] }, { b: 'o', para: 'ac_biblioteca', chega: [212, 116] }], bloq: [{ x: 60, y: 96, rx: 34, ry: 6 }, { x: 180, y: 96, rx: 34, ry: 6 }, { x: 60, y: 122, rx: 34, ry: 6 }, { x: 180, y: 122, rx: 34, ry: 6 }],
    obj: [{ id: 'acRelS', x: 196, y: 76, se: (c) => c.H.missoes?.ac_inter_conta === 'ativa' && !c.H.flags.relSala, flag: 'relSala', t: 'O relógio da sala de aula. Treze minutos atrás do que deveria.' }, { id: 'acLousa', x: 120, y: 74, t: 'Na lousa: "Prioridade, corrente, fim da etapa. Quem sabe a hora de esperar já ganhou metade do duelo."' }, { id: 'acCarteira', x: 44, y: 126, t: 'Gravado na carteira: "E. N. esteve aqui. H. B. também." Tem uma carta presa embaixo do tampo.', item: { carta: 'Apprentice Magician' } }] },
  ac_arena: { nome: 'Arena Meridiana', espaco: [12, 62, 228, 146], saidas: [{ x: 120, y: 149, para: 'ac_patio', rot: 'Sair', chega: [185, 84] }], bloq: [{ x: 32, y: 96, rx: 12, ry: 8 }, { x: 208, y: 96, rx: 12, ry: 8 }],
    obj: [{ id: 'acMostrador', x: 120, y: 74, t: 'O chão da arena é um mostrador de doze horas. Cada vitória oficial acende uma delas com o nome do aluno.' }] },
  ac_biblioteca: { nome: 'Biblioteca', espaco: [22, 62, 218, 134], saidas: [{ b: 'l', para: 'ac_sala', chega: [28, 108] }, { x: 120, y: 137, para: 'ac_patio', rot: 'Pátio', chega: [55, 84] }], bloq: [{ x: 121, y: 92, rx: 32, ry: 15 }, { x: 192, y: 110, rx: 23, ry: 8 }],
    obj: [{ id: 'acOjP', x: 60, y: 126, se: (c) => c.H.missoes?.ac_inter_ojama === 'ativa' && !c.H.flags.ojP, flag: 'ojP', t: 'Uma carta preta servindo de marcador num romance. Ela estava no capítulo final.' }, { id: 'acEstante', x: 60, y: 64, t: '"História da Academia, volume 3". A página da turma de trinta anos atrás foi arrancada com cuidado.' }, { id: 'acPonto', x: 192, y: 122, se: (c) => chegouEm(c, 'pistas'), flag: 'pistaLivro', t: 'O livro de ponto noturno. Toda noite, às 11:47, a mesma assinatura: "S., zeladoria". A tinta dessa linha é sempre mais velha que a das outras.' }, { id: 'acLivros', x: 176, y: 64, t: 'Entre dois livros de regras, um marcador de página bem usado.', item: { carta: 'Book of Secret Arts' } }] },
  ac_jardim: { nome: 'Jardim', espaco: [6, 36, 234, 146], saidas: [{ b: 'o', para: 'ac_patio', chega: [228, 112] }, { b: 'n', para: 'ac_bruma', chega: [120, 148], trava: 'acBruma' }], bloq: [{ r: [-20, 0, 101, 99] }, { r: [139, 0, 260, 99] }],
    obj: [{ id: 'acLago', x: 74, y: 104, t: 'Pela cerca dá para ver o lago. As carpas nadam em círculos, sempre no sentido do relógio.' }, { id: 'acGrao', x: 176, y: 104, se: (c) => chegouEm(c, 'pistas'), flag: 'pistaEngrenagem', t: 'Embaixo da ampulheta há uma engrenagem de bronze, ainda morna, e pegadas de bota que vão até o pátio.' }, { id: 'acCogumelo', x: 72, y: 142, se: (c) => c.H.missoes?.ac_cozinha === 'ativa' && !c.H.flags.ingCogu, flag: 'ingCogu', t: 'Ao pé do banco crescem os cogumelos da receita. O Caco desenhou: "os de chapéu marrom, pelo amor de tudo".' }, { id: 'acBancoJ', x: 168, y: 140, t: 'Alguém esqueceu um saquinho de moedas no banco.', item: { moedas: 90 } }] },
  ac_torre: { nome: 'Torre do Relógio', espaco: [26, 66, 214, 134], saidas: [{ x: 120, y: 137, para: 'ac_patio', rot: 'Descer', chega: [120, 84] }], bloq: [{ x: 58, y: 113, rx: 34, ry: 23 }, { x: 191, y: 118, rx: 22, ry: 16 }],
    obj: [{ id: 'acGravado', x: 176, y: 74, t: 'Na viga, gravado a canivete: "Elias e Horácio, os últimos a descer. Prometido."' }] },
  ac_bruma: { nome: 'Casa Bruma', espaco: [6, 78, 234, 154], saidas: [{ b: 's', para: 'ac_jardim', chega: [120, 44] }], bloq: [{ r: [160, 118, 260, 190] }, { x: 24, y: 108, rx: 14, ry: 8 }],
    obj: [{ id: 'acPortaBruma', x: 120, y: 80, t: 'A porta da casa Bruma já tem o seu nome. Um bilhete avisa: "Quartos em arrumação. Mudança na próxima temporada."' }, { id: 'acLagoB', x: 156, y: 126, t: 'A água reflete a torre. Pela primeira vez, os ponteiros do reflexo se mexem.', item: { carta: 'Star Boy' } }] },
};
export const TRAVAS_AC = {
  acPortao: { aberta: (c) => chegouEm(c, 'casa'), falas: [L('iris', 'Calma aí! Ninguém passa do portão sem fazer o exame. Fale comigo primeiro.')] },
  acTorre: { aberta: (c) => chegouEm(c, 'final'), falas: [{ t: 'A porta da torre está trancada por fora, com três cadeados. Todos marcam 11:47.' }] },
  acIlha: { aberta: (c) => c.H.missoes?.ac_inter === 'feita' && !noiteAc(c.save, c.H), falas: [{ t: 'O ônibus para a balsa só leva convidados. Quem sabe os visitantes te chamem, se vocês trocarem uns duelos. (À noite, durante a história, ele não sai.)' }] },
  acBruma: { aberta: (c) => chegouEm(c, 'fim'), falas: [{ t: 'O caminho leva à casa Bruma. Só entra quem completa doze horas no Mostrador.' }] },
};
const em = (...ps) => (c) => ps.includes(passoAc(c.save, c.H)), desde = (p) => (c) => chegouEm(c, p), torneio = ['inscricao', 'bento', 'bia', 'otto', 'nara'], cong = ['sombra'];
const vivo = (f = () => true) => (c) => f(c) && !em(...cong)(c) && !ecoAtual(c.save, c.H), eco = (k) => (c) => ecoAtual(c.save, c.H)?.[0] === k; // enquanto todos estão congelados, ninguém circula
export const NPCS_AC = {
  ac_portao: [{ id: 'iris', x: 120, y: 98, se: em('exame') }, { id: 'visitante', x: 170, y: 132, se: vivo(desde('primeiros')), gen: [2, 8], semente: 7 }, { id: 'al0', v: ALUNOS[0], x: 70, y: 138, se: vivo(desde('primeiros')), gen: [1, 6], semente: 1 }],
  ac_patio: [{ id: 'simao', x: 70, y: 112, se: vivo(desde('aula')) }, { id: 'horacio', x: 146, y: 88, se: em('diretor', 'final') }, { id: 'nara', x: 184, y: 104, se: (c) => em('casa', 'aula', 'primeiros', 'esquecido')(c) }, { id: 'al1', v: ALUNOS[1], x: 90, y: 146, se: vivo(desde('primeiros')), gen: [1, 7], semente: 2 }, { id: 'al2', v: ALUNOS[2], x: 160, y: 140, se: vivo(desde('simao')), gen: [2, 9], semente: 3 }],
  ac_ferrugem: [{ id: 'teo', x: 96, y: 108, se: vivo(em('aula', 'primeiros', 'horas')) }, { id: 'al3', v: ALUNOS[3], x: 178, y: 118, se: vivo(desde('primeiros')), gen: [1, 6], semente: 4 }],
  ac_quarto: [{ id: 'teo', x: 146, y: 98, se: vivo((c) => !em('exame', 'aula', 'primeiros', 'horas', ...torneio, 'cerimonia')(c)) }],
  ac_refeitorio: [{ id: 'jaden', x: 74, y: 86, se: vivo(desde('primeiros')) }, { id: 'caco', x: 176, y: 76, se: vivo() }],
  ac_sala: [{ id: 'alexis', x: 186, y: 84, se: vivo((c) => desde('primeiros')(c) && !em(...torneio)(c)) }, { id: 'iris', x: 120, y: 80, se: vivo((c) => !em('exame', ...torneio, 'cerimonia')(c)) }],
  ac_biblioteca: [{ id: 'eco_nara', eco: 'nara', x: 152, y: 120, se: eco('nara') }, { id: 'livia', x: 152, y: 80, se: vivo((c) => !em('cerimonia', 'fim')(c)) }],
  ac_arena: [{ id: 'eco_alexis', eco: 'alexis', x: 120, y: 104, se: eco('alexis') }, { id: 'alexis', x: 212, y: 142, se: em(...torneio) }, { id: 'chazz', x: 28, y: 142, se: em(...torneio) }, { id: 'iris', x: 120, y: 80, se: em(...torneio, 'cerimonia') }, { id: 'horacio', x: 146, y: 82, se: vivo(em('cerimonia', 'fim')) }, { id: 'teo', x: 62, y: 74, se: em(...torneio, 'cerimonia') }, { id: 'livia', x: 178, y: 74, se: em('cerimonia') }, { id: 'bento', x: 48, y: 120, se: vivo(desde('horas')) }, { id: 'bia', x: 86, y: 140, se: vivo(desde('horas')) }, { id: 'otto', x: 192, y: 120, se: vivo(desde('horas')) }, { id: 'nara', x: 154, y: 140, se: vivo(desde('pistas')) }, { id: 'al4', v: ALUNOS[4], x: 204, y: 76, se: vivo(desde('simao')), gen: [2, 10], semente: 5 }],
  ac_jardim: [{ id: 'eco_chazz', eco: 'chazz', x: 120, y: 84, se: eco('chazz') }, { id: 'chazz', x: 152, y: 114, se: vivo((c) => desde('primeiros')(c) && !em(...torneio)(c)) }, { id: 'elias', x: 120, y: 74, se: em('sombra') }, { id: 'al5', v: ALUNOS[5], x: 196, y: 126, se: vivo(desde('esquecido')), gen: [2, 8], semente: 6 }, { id: 'gato', x: 46, y: 130, se: vivo((c) => c.H.missoes?.ac_gato === 'ativa' || c.H.missoes?.ac_gato === 'feita') }],
  ac_torre: [{ id: 'eco_jaden', eco: 'jaden', x: 120, y: 88, se: eco('jaden') }, { id: 'elias', x: 120, y: 84, se: em('final') }],
  ac_bruma: [{ id: 'livia', x: 96, y: 112, se: vivo(desde('fim')) }],
};

/* ---------- a ilha dos visitantes (cenários enviados pelo dono do jogo; textos próprios) ---------- */
export const periodo = (h = new Date().getHours()) => (h >= 6 && h < 17 ? 'd' : h >= 17 && h < 19 ? 't' : 'n');
export const NOME_PERIODO = { d: 'Dia', t: 'Entardecer', n: 'Noite' };
/** x e y: posição do marcador no mapa panorâmico, em %. */
export const ILHA_GX = [
  { id: 'porto', nome: 'Porto', x: 11, y: 76, porto: true, chegada: [{ t: 'A balsa encosta. Do cais dá para ver a ilha inteira: mata fechada, um domo enorme e um vulcão fingindo que dorme.' }] },
  { id: 'farol', nome: 'Farol', x: 4, y: 90, farm: [3, 7], acha: { t: 'No degrau mais alto, uma garrafa com um bilhete: "Para quem subiu até aqui". Dentro, moedas.', moedas: 120 }, chegada: [{ t: 'O farol gira devagar. É o único relógio da ilha que ninguém nunca precisou acertar.' }] },
  { id: 'alojamento', nome: 'Alojamento', x: 31, y: 72, npcs: ['jaden', 'syrus'], chegada: [L('jaden', 'Bem-vindo ao nosso palácio! Cuidado com o terceiro degrau. E com o quarto.', 1), L('syrus', 'E com o corrimão.', 3)] },
  { id: 'refeitorio', nome: 'Cantina', x: 36, y: 92, farm: [3, 7], chegada: [{ t: 'Cheiro de peixe frito e barulho de baralho. Metade das mesas virou mesa de duelo.' }] },
  { id: 'arena', nome: 'Arena do Domo', x: 47, y: 62, farm: [6, 10], chegada: [{ t: 'O teto se abre como um olho. A arquibancada vazia ecoa até o barulho das suas cartas.' }] },
  { id: 'biblioteca', nome: 'Biblioteca', x: 53, y: 80, npcs: ['bastion'], chegada: [L('bastion', 'Sente em qualquer lugar. Exceto naquele. Aquele tem a minha equação embaixo.', 1)] },
  { id: 'loja', nome: 'Loja da ilha', x: 43, y: 40, loja: true, chegada: [{ t: 'Prateleiras cheias de pacotes. Uma plaquinha avisa: "Não aceitamos devolução de monstro fraco".' }] },
  { id: 'mansao', nome: 'Mansão Azul', x: 63, y: 86, npcs: ['chazz'], farm: [5, 9], chegada: [L('chazz', 'Finalmente um lugar com cadeiras à minha altura. Limpe os pés.', 1)] },
  { id: 'praia', nome: 'Praia', x: 24, y: 94, npcs: ['alexis'], chegada: [L('alexis', 'Venho aqui para pensar. O mar também repete a mesma jogada, mas nunca do mesmo jeito.')] },
  { id: 'lago', nome: 'Lago', x: 41, y: 78, farm: [4, 8], acha: { t: 'Uma carta seca ao sol, presa por uma pedra. Alguém pescou e não quis.', carta: 'The Legendary Fisherman' }, chegada: [{ t: 'A água está tão parada que você vê a sua mão de cartas de cabeça para baixo.' }] },
  { id: 'poco', nome: 'Poço velho', x: 57, y: 60, acha: { t: 'Você joga uma moeda. Lá de baixo alguém, ou alguma coisa, devolve várias.', moedas: 150 }, chegada: [{ t: 'Um poço seco no meio da mata. Se você se inclina, ouve um eco que não repete exatamente o que você disse.' }] },
  { id: 'coliseu', nome: 'Coliseu', x: 72, y: 70, farm: [7, 10], chegada: [{ t: 'Pedra antiga, areia fofa e marcas de mil duelos. Aqui todo mundo joga mais sério.' }] },
  { id: 'circulo', nome: 'Círculo de pedra', x: 67, y: 46, farm: [7, 10], chegada: [{ t: 'Um tabuleiro gigante, gravado no chão muito antes de existirem cartas.' }] },
  { id: 'caverna', nome: 'Caverna', x: 80, y: 60, farm: [8, 10], acha: { t: 'Atrás de uma rocha azulada, uma carta embrulhada em pano.', carta: 'Guardian Sphinx' }, chegada: [{ t: 'O ar é frio e cheira a chuva antiga. Seus passos chegam antes de você.' }] },
  { id: 'cratera', nome: 'Vulcão', x: 88, y: 42, farm: [9, 10], chegada: [{ t: 'O chão está morno. Dizem que quem vence um duelo aqui em cima volta com a voz mais firme.' }] },
];
export const visitados = (H) => ILHA_GX.filter((n) => H.flags['gx_' + n.id]).length;

/* ---------- falas de duelo ---------- */
export const DUELISTAS_AC = {
  ac_exame: { antes: ['Regras do exame: sem consulta, sem pressa, sem desculpa. Mostre como você pensa.'], vence: ['Muito bem. Você errou duas vezes, e percebeu as duas. É isso que eu procuro.'], perde: ['Quase. O exame pode ser refeito quantas vezes for preciso; a teimosia também conta ponto.'], revanche: 'Quer rever o exame de admissão?' },
  ac_teo: { antes: ['Se eu ganhar, você arruma o quarto por uma semana. Se perder… a gente finge que não apostou.'], vence: ['Tá, eu arrumo o quarto. Mas eu escolho o que é "arrumado"!'], perde: ['A sorte ama quem dorme tarde! A vassoura fica atrás da porta.'], revanche: 'Mais uma? Hoje eu tô com um pressentimento bom!' },
  ac_livia: { antes: ['Você faz barulho até embaralhando. Sente. Se vencer, pode ficar na biblioteca.'], vence: ['Interessante. Você jogou a carta certa pelo motivo errado… e funcionou.'], perde: ['Página 212: "não ataque cartas viradas sem pensar". Leia de novo.'], revanche: 'Quero testar uma linha nova. Tem um tempo?' },
  ac_caco: { antes: ['Avental fora, deck na mesa! Se você ganhar, tem sobremesa.'], vence: ['Passou do ponto! Digo, meu deck, não o pudim. Pega, você mereceu.'], perde: ['Cozinhei você em fogo baixo, hein? Senta e come alguma coisa.'], revanche: 'Bora mais uma enquanto a água ferve?' },
  ac_simao: { antes: ['Você não devia ter juntado essas coisas. Eu prometi que ninguém subiria naquela torre.'], vence: ['…Trinta anos guardando isso sozinho. Talvez eu precisasse mesmo perder.'], perde: ['Volte para a cama. Amanhã você nem vai lembrar desta conversa.'], revanche: 'As caldeiras aguentam uns minutos sem mim. Vamos.' },
  ac_bento: { antes: ['Eu entro primeiro! A Bia vai dizer que é imprudência, mas é estratégia.'], vence: ['A Bia avisou. Ela vai dizer que avisou. Lá vem ela…'], perde: ['Ataque em bando não perdoa! Tenta de novo.'], revanche: 'Meus guerreiros querem revanche. Eu também!' },
  ac_bia: { antes: ['Meu irmão perdeu 8000 pontos em sete turnos. Eu fiz as contas. Comigo vai ser diferente.'], vence: ['Errei a conta por um ataque. Um! Parabéns.'], perde: ['Exatamente como eu calculei. Revanche quando quiser.'], revanche: 'Recalculei tudo. Vamos conferir na prática?' },
  ac_otto: { antes: ['Aluno da Ferrugem numa semifinal. O regulamento permite. Infelizmente.'], vence: ['Não há nenhuma regra contra o que você fez. Eu… verifiquei.'], perde: ['Artigo 1º: paciência vence pressa. Próximo.'], revanche: 'Um duelo de revisão. Dentro das regras.' },
  ac_nara: { antes: ['Todo mundo aqui duela para não perder. Você parece que duela para ver o que acontece.', 'Me mostra o que acontece.'], vence: ['Então é assim que é perder. Não doeu tanto quanto eu pensava… Vamos fazer isso de novo.'], perde: ['Você olhou para o placar. Eu olhei para a mesa. Volte quando parar de contar.'], revanche: 'Estava esperando você. De novo, e sem pegar leve.' },
  ac_sombra: { antes: ['Você não congelou. Que raro.', 'Vá dormir, aluno. Entre 11:47 e a meia-noite, esta escola é minha.'], vence: ['Você tirou de mim um minuto inteiro. Fazia trinta anos que ninguém conseguia.'], perde: ['Acorde amanhã sem lembrar de nada. É mais gentil assim.'], revanche: 'Outro minuto fora do tempo?' },
  ac_elias: { antes: ['Bem-vindo ao último dia de aula. Ele nunca acaba.', 'Se você vencer, o relógio anda e tudo isto vira passado. Se eu vencer, ninguém nunca mais precisa ir embora.'], vence: ['Doze. Eu tinha esquecido o som…'], perde: ['Mais uma volta do ponteiro, e você ainda está aqui. Viu? Não é tão ruim.'], revanche: 'Agora eu duelo com o relógio andando. É mais difícil. É melhor.' },
  ac_iris: { antes: ['Deck de prova é uma coisa. Este aqui é o meu. Boa sorte.'], vence: ['Nota dez. E olha que eu não dou dez.'], perde: ['Anote o que deu errado. Na próxima, traga a lista resolvida.'], revanche: 'Aula prática, então. Sem caderno.' },
  ac_horacio: { antes: ['Um diretor não deveria duelar com alunos. Mas eu perdi trinta anos sendo só diretor.'], vence: ['O Elias ia gostar de você. Aliás, gosta. Ele me disse.'], perde: ['A experiência ainda serve para alguma coisa! Volte quando quiser.'], revanche: 'Meu chá pode esperar. Vamos?' },
  ac_jaden: { antes: ['Finalmente! Desde que desci do ônibus eu só queria isso.', 'Meus heróis já estão acordados. Eu, quase. Vamos nessa!'], vence: ['Que duelo! Perdi e tô sorrindo, olha só. Isso é bom sinal.'], perde: ['Essa foi demais! Você quase virou no final. De novo?'], revanche: 'Mais um? Você leu meu pensamento!' },
  ac_syrus: { antes: ['Comigo? Tem certeza? O Jaden é mais… tá. Tá bom. Eu consigo.'], vence: ['Eu sabia que ia… não, espera. Eu cheguei perto, não cheguei?'], perde: ['Eu ganhei? EU GANHEI! Alguém viu? Alguém tem que ter visto!'], revanche: 'De novo? Dessa vez eu nem estou tremendo. Quase.' },
  ac_alexis: { antes: ['Vi como você duela. Você ataca quando está nervoso. Vamos ver se percebe isso.'], vence: ['Você esperou a hora certa. Eu não esperava que você esperasse.'], perde: ['Bom duelo. Pense no turno em que você teve pressa. Foi ali.'], revanche: 'Aceito. Mostre o que mudou desde a última vez.' },
  ac_bastion: { antes: ['Pelos meus cálculos, este duelo dura nove turnos. Podemos conferir?'], vence: ['Onze turnos e uma derrota. Preciso refazer a fórmula… com você dentro dela.'], perde: ['Nove turnos. A matemática é uma ótima parceira.'], revanche: 'Tenho uma equação nova. Você se importa de ser a variável?' },
  ac_chazz: { antes: ['Você tem noção de quem está na sua frente? Não? Vai ter.', 'E se aparecer algum monstrinho amarelo na mesa, você não viu nada.'], vence: ['Foi o sol no meu olho. Está nublado? Então foi a nuvem.'], perde: ['Isso é o normal. Pode agradecer pela aula.'], revanche: 'Voltou? Coragem ou falta de memória. Aqui, os dois são possíveis.' },
  ac_eco_nara: { antes: ['Eu nunca perdi. Aqui, ninguém pode me provar o contrário.', 'Na Penumbra quem cai deixa um pedaço para trás. Cuidado com o que você trouxe.'], vence: ['Então… aconteceu mesmo. Eu perdi. E o mundo continuou.'], perde: ['Mais um minuto seu que agora é meu.'], revanche: 'O minuto ainda está aberto.' },
  ac_eco_chazz: { antes: ['Sem plateia. Sem ninguém para rir de mim. Perfeito.', 'Aqui eu sou exatamente o que eu digo que sou.'], vence: ['Que lugar vazio. Eu nem tinha para quem contar que ganhei.'], perde: ['Olhe em volta. Ninguém viu você cair. Ninguém nunca vê.'], revanche: 'Volte. O silêncio cansa.' },
  ac_eco_alexis: { antes: ['Você demorou treze minutos. Aqui, é tudo o que existe.', 'Não vou avisar sobre os seus erros. Isso quem fazia era a outra.'], vence: ['Você também sente falta dela falando, não é?'], perde: ['Eu vi o erro três turnos antes. Não disse nada.'], revanche: 'De novo. Em silêncio.' },
  ac_eco_jaden: { antes: ['Duelo. Fase de compra. Fase principal. Fim. É só isso, não é?', 'Eu lembro que era divertido. Não lembro como.'], vence: ['Espera. Essa última jogada… ha. Ha! Foi incrível!'], perde: ['Você perdeu. Eu ganhei. Não senti nada.'], revanche: 'Mais um. Talvez neste eu lembre.' },
  genAC: { antes: ['Duelo oficial? Vale hora no Mostrador!'], vence: ['Lá se foi minha hora… Bom duelo!'], perde: ['Mais uma hora para a minha casa!'], revanche: 'De novo?' },
};

/* ---------- conversas soltas, conforme o momento ---------- */
export const FALAS_AC = {
  teo: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'aula') return [L('teo', 'A sala é pela porta verde do pátio. Eu já vou! Assim que eu achar o outro sapato.')];
    if (p === 'pistas') return [L('teo', `Achou ${nPistas(c.H)} de 3? Eu ficaria com medo, mas acho que já fiquei e esqueci.`)];
    if (p === 'simao') return [L('teo', 'O Seu Simão? Ele me deu uma maçã ontem! Eu acho. Ontem existiu, né?')];
    if (['bento', 'bia', 'otto', 'nara'].includes(p)) return [L('teo', 'FERRUGEM! FERRUGEM! Desculpa, eu treinei esse grito a semana toda.', 1)];
    if (p === 'diretor' || p === 'final') return [L('teo', 'Eu me lembro da noite passada! Inteira! Vai lá e devolve o resto do tempo pra gente.', 1)];
    if (p === 'fim') return [L('teo', 'Casa Bruma, hein? Guardei sua cama aqui. Não que eu esteja triste. Entrou cisco.')];
    return [L('teo', 'Vence uns alunos aí! Cada vitória oficial acende uma hora no Mostrador.')];
  },
  livia: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'casa' || p === 'aula') return [L('livia', 'A biblioteca abre para quem já teve a primeira aula. Regra da casa.')];
    if (p === 'pistas') return [L('livia', 'O livro de ponto da noite fica no balcão. Eu nunca abri. Nunca me lembro por quê… e isso me incomoda.')];
    if (p === 'fim') return [L('livia', 'Você vai para a Bruma. Já separei uma cadeira para você. A que range, claro.', 1)];
    if (p === 'cerimonia') return [L('livia', 'Endireita a gola. É a sua cerimônia.')];
    return null;
  },
  nara: (c) => (['casa', 'aula', 'primeiros', 'esquecido'].includes(passoAc(c.save, c.H)) ? [L('nara', 'Ferrugem? Então você ainda pode subir. Eu cheguei direto no topo. Daqui só dá para cair.'), L('nara', 'Junte suas horas. A gente se vê no torneio, se você chegar lá.')] : ['pistas', 'simao', 'horas'].includes(passoAc(c.save, c.H)) ? [L('nara', 'Às vezes eu acordo com a mão cansada, como se tivesse duelado a noite toda. Estranho, né?'), L('nara', 'Esquece. Falta pouco para o torneio.')] : null),
  otto: (c) => (['horas', 'inscricao', 'bento', 'bia'].includes(passoAc(c.save, c.H)) ? [L('otto', 'Você só me enfrenta na semifinal. Está no regulamento, página quatro.')] : null),
  bento: (c) => (['horas', 'inscricao'].includes(passoAc(c.save, c.H)) ? [L('bento', 'Torneio das Casas! Eu e a Bia pela Bruma. Você pela Ferrugem? Coragem, hein.')] : null),
  bia: (c) => (['horas', 'inscricao', 'bento'].includes(passoAc(c.save, c.H)) ? [L('bia', 'São 86% de chance de você enfrentar o Bento primeiro. Os outros 14% são ele se atrasar.')] : null),
  iris: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'casa') return [L('iris', 'Primeiro deixe suas coisas no Quarto 7. A casa Ferrugem fica a oeste do pátio.')];
    if (p === 'primeiros') return [L('iris', 'Teoria sem duelo é só decoração. Vá enfrentar o Téo e a Lívia.')];
    if (p === 'fim') return null;
    if (['bento', 'bia', 'otto', 'nara'].includes(p)) return [L('iris', 'Respire entre um duelo e outro. Seu adversário está na arena esperando.')];
    return [L('iris', 'O relógio? Parou antes de eu chegar aqui. O diretor não gosta do assunto.')];
  },
  horacio: (c) => (passoAc(c.save, c.H) === 'final' ? [L('horacio', 'Eu não subo desde aquela noite. Diga a ele… não. Diga só que eu estou aqui embaixo.')] : null),
  simao: (c) => {
    const p = passoAc(c.save, c.H);
    if (['aula', 'primeiros', 'esquecido', 'pistas'].includes(p)) return [L('simao', 'Hum. Aluno novo. Não corra no pátio, não suba na estátua e não pergunte da torre.')];
    if (p === 'diretor' || p === 'final') return [L('simao', 'Você está com a chave dele… Então é hoje. Leve um casaco. Faz frio lá em cima.')];
    if (p === 'fim') return null;
    return [L('simao', 'Eu assino o ponto às 11:47 para que alguém se lembre dele. É só isso. Era só isso.')];
  },
  jaden: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'esquecido' || p === 'pistas') return [L('jaden', 'Sabe o que é estranho? Meu relógio diz que eu jantei às oito. O do Syrus diz oito e treze. A gente jantou junto.', 3), L('syrus', 'Eu falei que não era o meu que estava errado!', 2)];
    if (p === 'simao') return [L('jaden', 'O zelador? Ele me deu um cobertor ontem. Vai com calma, acho que ele só está triste.')];
    if (['horas', ...torneio].includes(p)) return [L('jaden', 'Visitante não pode entrar no torneio. Injusto! Mas pode torcer. E torcer alto pode?', 1), L('syrus', 'O Téo já me ensinou o grito de vocês. Estou ensaiando.', 1)];
    if (p === 'diretor' || p === 'final') return [L('jaden', 'Então alguém parou o relógio porque a escola era boa demais… Dá até para entender. Mas duelo que não acaba não tem graça.', 3), L('jaden', 'Vai lá. E se diverte, viu? É assim que se ganha.', 1)];
    if (p === 'cerimonia') return [L('jaden', 'O relógio andou! Quer dizer que tem jantar na hora certa!', 1)];
    if (p === 'fim') return [L('jaden', 'A gente volta para casa no fim da semana. Ou na outra. O Caco disse que eu posso ficar até acabar o ensopado.', 1)];
    return [L('jaden', 'Já provou o ensopado daqui? É a melhor academia do mundo e eu ainda nem vi as salas.', 1), L('syrus', 'As salas ficam no pátio, Jaden. A gente chegou faz dois dias.')];
  },
  alexis: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'esquecido' || p === 'pistas') return [L('alexis', 'Ninguém aqui repara no relógio parado. Quando todo mundo desvia o olhar da mesma coisa, é ali que eu olho.'), L('bastion', 'Medi três noites seguidas. Faltam treze minutos em cada uma.', 3)];
    if (['horas', ...torneio].includes(p)) return [L('alexis', 'Preste atenção na Nara. Ela só levanta os olhos da mão quando já decidiu.'), L('bastion', 'Eu daria 41% para você. Ontem eram 30.', 1)];
    if (p === 'diretor' || p === 'final') return [L('alexis', 'Ele não é um vilão. É alguém que não soube se despedir. Lembre disso lá em cima.')];
    if (p === 'fim') return [L('alexis', 'Você devolveu trinta anos a um desconhecido. Isso não cabe em placar nenhum.', 1)];
    return [L('alexis', 'A professora Íris nos deixou assistir às aulas. Ela explica melhor que a maioria.'), L('bastion', 'E deixa usar a lousa. Eu já preenchi a metade dela.', 1)];
  },
  chazz: (c) => {
    const p = passoAc(c.save, c.H);
    if (p === 'esquecido' || p === 'pistas') return [L('chazz', 'Alguém roubou treze minutos do meu sono de beleza. Quando eu descobrir quem foi, vai ouvir.', 2)];
    if (torneio.includes(p) || p === 'horas') return [L('chazz', 'Um torneio sem mim é um ensaio. Mas vá, ganhe. Assim eu ganho de quem ganhou.', 1)];
    if (p === 'diretor' || p === 'final') return [L('chazz', 'Eu não estava com medo ontem à noite. Eu estava parado. Todo mundo estava parado!', 3)];
    if (p === 'fim') return [L('chazz', 'Você foi… aceitável. Não repita isso para ninguém.')];
    return [L('chazz', 'Uma academia inteira e nenhuma poltrona. Eu estou de pé num jardim. De pé!', 2)];
  },
  caco: (c) => (passoAc(c.save, c.H) === 'casa' ? [L('caco', 'Carne nova na Ferrugem! Digo, gente nova. Passa no Quarto 7 e depois volta pra comer.')] : null),
  gato: () => [L('gato', 'Mrrrau.'), { t: 'O Pêndulo balança o rabo de um lado para o outro. Tic, tac.' }],
};

/* ---------- aula: perguntas de regras no formato GOAT ---------- */
export const PERGUNTAS = [
  ['Quantos tributos pede a Invocação-Normal de um monstro de nível 7?', ['Dois', 'Um', 'Nenhum'], 'Níveis 5 e 6 pedem um tributo. Do 7 para cima, dois.'],
  ['Você baixou uma Armadilha agora. Quando já pode ativá-la?', ['A partir do próximo turno', 'Neste mesmo turno', 'Só no seu próximo turno'], 'Armadilhas esperam o turno acabar. Já no turno do oponente elas estão prontas.'],
  ['No formato GOAT há um Campo ativo e o oponente ativa outro. O que acontece?', ['O primeiro é destruído', 'Os dois ficam ativos', 'O segundo é negado'], 'Neste formato só existe um Campo por vez, somando os dois lados da mesa.'],
  ['Seu monstro de 1500 ATK ataca um em defesa com 1800 DEF. E agora?', ['Você perde 300 pontos', 'Seu monstro é destruído', 'Nada acontece'], 'Quem ataca uma defesa maior leva a diferença, mas o monstro continua em campo.'],
  ['Como usar uma Magia Rápida no turno do oponente?', ['Baixada antes, com a face para baixo', 'Direto da mão', 'Não é possível'], 'Da mão, só no seu turno. No do oponente, ela precisa estar baixada desde antes.'],
  ['Quando perde quem ficou sem cartas no deck?', ['Quando precisa comprar e não consegue', 'Assim que a última carta sai', 'No fim do turno'], 'Deck vazio não é derrota. Derrota é ter que comprar e não ter o quê.'],
];

/* ---------- missões extras (mesmo formato das do clássico) ---------- */
const vit = (c, id) => c.save?.vitorias?.[id] || 0;
export const MISSOES_AC = [
  { id: 'ac_cozinha', titulo: 'Ensopado de emergência', quem: 'caco', cap: 10, disponivel: desde('aula'),
    oferta: [L('caco', 'Emergência gastronômica! Hoje é dia de surpresa e a surpresa é que acabou tudo.'), L('caco', 'Preciso de ovos daqui do terreiro, manjericão do pátio e cogumelos do jardim. Me salva?')],
    objetivo: (c) => `Ingredientes do Caco: ${['ingOvo', 'ingTempero', 'ingCogu'].filter((k) => c.H.flags[k]).length}/3 (${[!c.H.flags.ingOvo && 'ovos na casa Ferrugem', !c.H.flags.ingTempero && 'manjericão no pátio', !c.H.flags.ingCogu && 'cogumelos no jardim'].filter(Boolean).join(', ')}).`,
    pronta: (c) => ['ingOvo', 'ingTempero', 'ingCogu'].every((k) => c.H.flags[k]),
    fim: [L('caco', 'Cheirou a casa inteira! Toma aqui a minha receita secreta. É de hambúrguer, mas serve.', 1)], premio: { moedas: 200, cartas: ['Hungry Burger', 'Hamburger Recipe', 'Sangan'] } },
  { id: 'ac_livro', titulo: 'Atraso de três anos', quem: 'livia', cap: 10, disponivel: (c) => !!vit(c, 'ac_livia'),
    oferta: [L('livia', 'Um livro está atrasado há três anos. A ficha diz "C. Lobo, só até o jantar".'), L('livia', 'Pode cobrar por mim? Ele me oferece bolo e eu esqueço o que fui fazer.')],
    objetivo: () => 'Recupere o livro atrasado com o Caco, no refeitório.', ao: { caco: (c) => { c.H.flags.livroCaco = true; return [L('caco', 'O livro! Ele tá… segurando a perna da mesa. Pega. Devagar. DEVAGAR.', 1), { t: 'A mesa bambeia. Você recuperou "Efeitos Rápidos para Gente Lenta".' }]; } },
    pronta: (c) => !!c.H.flags.livroCaco, fim: [L('livia', 'Tem marca de caldo no capítulo quatro. Mesmo assim, obrigada. Fique com estas, são duplicatas do acervo.', 1)], premio: { moedas: 150, cartas: ['Royal Magical Library', 'Magician of Faith'] } },
  { id: 'ac_gato', titulo: 'Cadê o Pêndulo?', quem: 'simao', cap: 10, disponivel: desde('horas'),
    oferta: [L('simao', 'O gato sumiu. O Pêndulo. Ele some quando o ar fica pesado, perto da meia-noite.'), L('simao', 'Deve estar no jardim. Se o encontrar, não faça alarde. Ele detesta alarde.')],
    objetivo: () => 'Encontre o gato Pêndulo no jardim.', ao: { gato: (c) => { c.H.flags.gatoVisto = true; return [L('gato', 'Mrau.'), { t: 'O Pêndulo cheira sua mão, aceita o carinho e volta a tomar sol. O Seu Simão vai gostar de saber.' }]; } },
    pronta: (c) => !!c.H.flags.gatoVisto, fim: [L('simao', 'Tomando sol? Bicho folgado… Obrigado. De verdade.')], premio: { moedas: 150, cartas: ['Rescue Cat'] } },
  { id: 'ac_monitoria', titulo: 'Monitoria da Ferrugem', quem: 'iris', cap: 10, disponivel: (c) => chegouEm(c, 'horas') && !torneio.includes(passoAc(c.save, c.H)),
    oferta: [L('iris', 'Os alunos precisam de prática, e você também. Que tal uma monitoria?'), L('iris', 'Vença cinco duelos contra alunos da Academia e eu abro o armário de cartas da sala.')],
    objetivo: (c) => `Vença alunos da Academia (${Math.min(5, c.H.alunosVenc || 0)}/5).`, pronta: (c) => (c.H.alunosVenc || 0) >= 5,
    fim: [L('iris', 'Cinco alunos, cinco relatórios que eu não vou precisar escrever. Escolhi estas para você.')], premio: { moedas: 300, cartas: ['Breaker the Magical Warrior', 'Book of Moon'] } },
  { id: 'ac_noturno', titulo: 'Turno da noite', quem: 'simao', cap: 10, disponivel: (c) => !!vit(c, 'ac_simao') && c.H.missoes?.ac_gato === 'feita',
    oferta: [L('simao', 'Você luta direito. Me vença mais duas vezes e eu te ensino a jogar com o que já se foi.')],
    objetivo: (c) => `Vença o Seu Simão de novo, no pátio (${Math.max(0, Math.min(2, vit(c, 'ac_simao') - 1))}/2).`, duelo: { npc: 'simao', op: 'ac_simao' }, pronta: (c) => vit(c, 'ac_simao') >= 3,
    fim: [L('simao', 'Os mortos-vivos têm uma virtude: eles voltam. Cuide bem deste deck.')], premio: { moedas: 250, arquetipo: 'zumbis' } },
  { id: 'ac_gemeos', titulo: 'A outra metade', quem: 'bia', cap: 10, disponivel: (c) => !!vit(c, 'ac_nara'),
    oferta: [L('bia', 'Minhas contas dizem que eu ganho de você em 6 de cada 10. Preciso de mais dados.'), L('bia', 'Me vença mais duas vezes e eu te passo a minha planilha. E um deck de fadas.')],
    objetivo: (c) => `Vença a Bia de novo, na arena (${Math.max(0, Math.min(2, vit(c, 'ac_bia') - 1))}/2).`, duelo: { npc: 'bia', op: 'ac_bia' }, pronta: (c) => vit(c, 'ac_bia') >= 3,
    fim: [L('bia', 'Corrigi a planilha. Agora são 4 em 10. Não conta pro Bento.', 1)], premio: { moedas: 300, arquetipo: 'agentes' } },
  { id: 'ac_oficina', titulo: 'Aula prática', quem: 'iris', cap: 10, disponivel: desde('fim'),
    oferta: [L('iris', 'Você passou no exame contra o meu deck de prova. Agora venha enfrentar o de verdade.'), L('iris', 'Se vencer, a oficina de máquinas é sua.', 1)],
    objetivo: () => 'Vença a Profª Íris com o deck dela, na sala de aula.', duelo: { npc: 'iris', op: 'ac_iris' }, pronta: (c) => vit(c, 'ac_iris') >= 1,
    fim: [L('iris', 'Aqui está. Lubrifique as engrenagens, respeite o Removedor de Limites e me orgulhe na Bruma.')], premio: { moedas: 400, arquetipo: 'maquinas' } },
  { id: 'ac_diretor', titulo: 'Chá com o diretor', quem: 'horacio', cap: 10, disponivel: desde('fim'),
    oferta: [L('horacio', 'Elias mandou uma carta. Está dando aula numa cidade do litoral, e perguntou se eu ainda duelo.'), L('horacio', 'Me ajude a responder que sim.')],
    objetivo: () => 'Vença o Diretor Horácio na arena.', duelo: { npc: 'horacio', op: 'ac_horacio' }, pronta: (c) => vit(c, 'ac_horacio') >= 1,
    fim: [L('horacio', 'Magnífico! Estas cartas estavam na gaveta esperando alguém que as usasse.')], premio: { moedas: 800, cartas: ['Skilled Dark Magician', 'Skilled Dark Magician', 'Gemini Elf', 'Tsukuyomi'] } },
];
MISSOES_AC.push(
  { id: 'ac_inter', titulo: 'Semana de intercâmbio', quem: 'jaden', cap: 10, disponivel: desde('primeiros'),
    oferta: [L('jaden', 'Ideia! Intercâmbio é para trocar, certo? Então vamos trocar duelos!', 1), L('syrus', 'Ele quer dizer que você duela comigo e depois com ele. Eu primeiro. Por quê eu primeiro?', 3)],
    objetivo: (c) => `Vença ${[!vit(c, 'ac_syrus') && 'o Syrus', !vit(c, 'ac_jaden') && 'o Jaden'].filter(Boolean).join(' e ') || 'os dois'}, no refeitório.`, pronta: (c) => !!vit(c, 'ac_syrus') && !!vit(c, 'ac_jaden'),
    fim: [L('jaden', 'Pega! Estas aqui funcionam melhor juntas. Que nem gente.', 1), L('syrus', 'Ele ensaiou essa frase.'), L('jaden', 'E agora é a nossa vez de receber visita! Tem um ônibus no portão que vai até a balsa. Vem conhecer a nossa ilha!', 1)], premio: { moedas: 250, cartas: ['Elemental HERO Avian', 'Elemental HERO Burstinatrix', 'Polymerization', 'Elemental HERO Flame Wingman'] } },
  { id: 'ac_inter_conta', titulo: 'Os treze minutos', quem: 'alexis', cap: 10, disponivel: desde('esquecido'),
    oferta: [L('bastion', 'Preciso de dados. Três relógios, três lugares, a mesma hora.'), L('alexis', 'O do quarto da Ferrugem, o da sala de aula e o do portão. Você circula sem chamar atenção, nós não.')],
    objetivo: (c) => `Anote a hora de três relógios (${['relQuarto', 'relSala', 'relPortao'].filter((k) => c.H.flags[k]).length}/3): ${[!c.H.flags.relQuarto && 'Quarto 7', !c.H.flags.relSala && 'sala de aula', !c.H.flags.relPortao && 'portão'].filter(Boolean).join(', ') || 'pronto'}.`,
    pronta: (c) => ['relQuarto', 'relSala', 'relPortao'].every((k) => c.H.flags[k]),
    fim: [L('bastion', 'Todos atrasados treze minutos. Um relógio erra. Três relógios testemunham.', 3), L('alexis', 'De 11:47 até a meia-noite. É esse o pedaço que falta. Fique com isto, você vai precisar.')], premio: { moedas: 250, cartas: ['Alpha The Magnet Warrior', 'Beta The Magnet Warrior', 'Gamma The Magnet Warrior', 'Valkyrion the Magna Warrior'] } },
  { id: 'ac_inter_ojama', titulo: 'Não são meus', quem: 'chazz', cap: 10, disponivel: desde('esquecido'),
    oferta: [L('chazz', 'Escuta. Três cartas voaram da minha mala. Não são minhas. Mas eu quero de volta.', 2), L('chazz', 'Uma amarela, uma verde e uma preta. Se elas falarem com você, não responda.', 3)],
    objetivo: (c) => `Ache as três cartas do Chazz (${['ojA', 'ojV', 'ojP'].filter((k) => c.H.flags[k]).length}/3): ${[!c.H.flags.ojA && 'pátio', !c.H.flags.ojV && 'casa Ferrugem', !c.H.flags.ojP && 'biblioteca'].filter(Boolean).join(', ') || 'pronto'}.`,
    pronta: (c) => ['ojA', 'ojV', 'ojP'].every((k) => c.H.flags[k]),
    fim: [L('chazz', 'Vocês três! Digo… nada. Eu não falei com ninguém.', 3), L('chazz', 'Leve estas cópias. Eu tenho sobrando. Infelizmente.')], premio: { moedas: 250, cartas: ['Ojama Yellow', 'Ojama Green', 'Ojama Black', 'Ojama Delta Hurricane!!', 'Ojama King'] } },
  { id: 'ac_inter_fim', titulo: 'Último duelo antes do ônibus', quem: 'jaden', cap: 10, disponivel: (c) => chegouEm(c, 'fim') && VISITANTES.every((k) => vit(c, 'ac_' + k)) && c.H.missoes?.ac_inter === 'feita',
    oferta: [L('jaden', 'O ônibus sai amanhã. Então hoje a gente duela como se o relógio tivesse parado.', 1), L('jaden', 'Mas sem parar o relógio. Combinado?')],
    objetivo: () => 'Vença o Jaden mais uma vez, no refeitório.', duelo: { npc: 'jaden', op: 'ac_jaden' }, pronta: (c) => vit(c, 'ac_jaden') >= 2,
    fim: [L('jaden', 'Esse eu vou lembrar para sempre. E ninguém roubou nem um minuto dele.', 1), L('alexis', 'Escreva para nós. De preferência com a data certa.', 1), L('chazz', 'E treine. Eu volto para ganhar de você no auge.')], premio: { moedas: 800, cartas: ['Elemental HERO Sparkman', 'Elemental HERO Clayman', 'Elemental HERO Thunder Giant', 'Armed Dragon LV5'] } },
  { id: 'ac_postais', titulo: 'Cartões-postais da ilha', quem: 'jaden', cap: 10, disponivel: (c) => c.H.missoes?.ac_inter === 'feita',
    oferta: [L('jaden', 'Regra de visita: tem que conhecer tudo! O Syrus fez um mapa. Ficou… criativo.', 1), L('syrus', 'São quinze lugares. Eu carimbo cada um. Trouxe o carimbo de casa.')],
    objetivo: (c) => `Visite os lugares da ilha dos visitantes (${visitados(c.H)}/${ILHA_GX.length}). O ônibus sai do Portão da Serra.`, pronta: (c) => visitados(c.H) >= ILHA_GX.length,
    fim: [L('syrus', 'Quinze carimbos! Ninguém nunca completou. Nem o Jaden, e ele mora lá.', 1)], premio: { moedas: 400, cartas: ['Elemental HERO Sparkman', 'Mage Power'] } },
  { id: 'ac_penumbra', titulo: 'Duelos na Penumbra', quem: 'alexis', cap: 10, disponivel: (c) => chegouEm(c, 'fim') && VISITANTES.every((k) => vit(c, 'ac_' + k)) && ['ac_inter', 'ac_inter_conta'].every((k) => c.H.missoes?.[k] === 'feita'),
    oferta: [L('bastion', 'O relógio voltou a andar, mas a conta não fecha. Trinta anos de minutos roubados. Para onde eles foram?', 3), L('alexis', 'Para lugar nenhum. Ainda estão aqui. Toda noite, às 11:47, uma porta se abre… e do outro lado tem alguém com o meu rosto.', 3), L('bastion', 'Chamei de Penumbra. Um lugar feito só de minutos perdidos. Quem perde um duelo lá dentro deixa algo para trás.'), L('alexis', 'Já perderam pedaços a Nara, o Chazz, eu e o Jaden. Ele não riu nenhuma vez hoje. Nenhuma.', 2)],
    objetivo: (c) => { const e = ecoAtual(c.save, c.H), n = ECOS.filter(([k]) => vit(c, 'ac_eco_' + k)).length; return e ? `Penumbra (${n}/4): enfrente o ${NOMES_AC['eco_' + e[0]]} ${e[2]}. Quem perde deixa ${PERDA_PENUMBRA} moedas para trás.` : 'Penumbra (4/4): conte à Alexis, na sala de aula.'; },
    pronta: (c) => ECOS.every(([k]) => vit(c, 'ac_eco_' + k)),
    fim: [L('jaden', 'Pessoal! Acordei com uma vontade de duelar! E de comer! Nessa ordem, ou não!', 1), L('alexis', 'Ele voltou. Todos voltamos. Eu… obrigada. Prefiro falar demais a falar de menos.', 1), L('chazz', 'Se alguém contar que eu te abracei, eu nego.', 3), L('bastion', 'Só um detalhe. A porta da Penumbra tinha marcas de giz do lado de dentro. Giz desta sala.', 2), { t: 'Alguém ensinou o Elias a parar o relógio. E essa pessoa continua dando aulas. (Continua na Temporada 2.)' }], premio: { moedas: 1200, cartas: ['Chaos Sorcerer', 'Dark Magician of Chaos', 'Elemental HERO Thunder Giant'] } },
);
export const PROVAS_AC = { ac_noturno: ['ac_simao', 1], ac_gemeos: ['ac_bia', 1] };

/* ---------- cenas ---------- */
export const CENAS = {
  chegada: (n) => [{ t: 'O ônibus da serra faz a última curva. Entre os pinheiros aparece uma torre, e nela um relógio que não anda.' }, { t: 'Academia Meridiano. Aqui se estuda uma coisa só: duelo.' }, L('eu', 'Onze e quarenta e sete? Mas ainda é de manhã…'), { t: 'Temporada 1 · O Relógio Parado' }, { t: 'Capítulo 1 · O Exame' }, L('iris', `Você deve ser ${n}. Eu sou a professora Íris. Venha cá, falta o exame.`)],
  convite: [L('iris', 'Todo aluno novo começa na casa Ferrugem. Com o tempo você sobe: Bruma, depois Zênite. Aqui ninguém compra lugar.'), L('iris', 'Mas primeiro o exame. Um duelo, contra mim. Não precisa ser bonito, precisa ser seu.')],
  starter: [L('iris', 'Não trouxe deck? Acontece mais do que você imagina.'), L('iris', 'A Academia empresta três decks de estudo. Escolha um, e ele é seu.')],
  aprovado: [L('iris', 'Aprovado. Bem-vindo à Academia Meridiano… e à casa Ferrugem.'), { t: 'Uma das doze luzes do chão da arena se acende com o seu nome.' }, L('iris', 'Este é o Mostrador. Cada vitória oficial vale uma hora. Doze horas, e você muda de casa.'), L('iris', 'O Quarto 7 é seu, a oeste do pátio. Cuidado com o colega de quarto. Ele é ótimo, mas é muito.')],
  casa: (n) => [L('teo', 'GENTE! Digo, oi. Você existe! Fazia dois meses que essa cama tava vazia.', 1), L('teo', `Téo Marins, muito prazer. ${n}, né? Eu fico em cima. Eu ronco. A gente vai se dar bem.`), L('teo', 'Bem-vindo à Ferrugem: teto que pinga, comida boa e o pior aproveitamento do colégio há onze anos.'), L('eu', 'E por que o relógio da torre está parado?'), L('teo', 'Ninguém sabe! Quer dizer, uns dizem que é maldição, outros dizem que é falta de verba.'), L('teo', 'Corre, que a primeira aula é da Íris e ela tranca a porta.', 1), { t: 'Capítulo 2 · Primeira Semana' }],
  aulaInicio: [L('iris', 'Bom dia, Ferrugem. Hoje não tem duelo: tem regra. Metade das derrotas é regra que ninguém leu.'), L('iris', 'Três perguntas. Cada acerto vale moedas da cantina.')],
  aulaFim: [L('iris', 'Dever de casa: dois duelos oficiais. O Téo, que não estuda, e a Lívia, da Bruma, que não faz outra coisa.'), L('iris', 'Ele está na frente da casa. Ela, na biblioteca, pela porta à esquerda desta sala.')],
  intercambio: [{ t: 'Uma buzina no portão. Um ônibus estacionou meio torto, e dele descem cinco alunos com malas demais.' }, L('jaden', 'Oi! Academia Meridiano, né? A gente veio para o intercâmbio! Cadê o refeitório?', 1), L('syrus', 'Jaden, a gente tem que se apresentar primeiro…', 3), L('alexis', 'Alexis Rhodes. Estes são Jaden, Syrus, Bastion e Chazz. Vamos passar uma temporada com vocês.'), L('chazz', 'Alguém leve minhas malas. Não? Ninguém? Que tipo de lugar é este?', 2), L('bastion', 'Curioso. O relógio da torre está treze minutos aquém da meia-noite. Alguém já mediu?'), L('iris', 'Visitantes! Aproveitem: cada duelo contra eles também vale hora no Mostrador, na primeira vitória.'), { t: 'Jaden e Syrus foram para o refeitório, Alexis e Bastion para a sala de aula, e o Chazz está no jardim.' }],
  penumbra: [{ t: '23:47. O ponteiro dá um passo para trás. As luzes da Academia se apagam uma por uma.' }, { t: 'O ar fica violeta e pesado. Os corredores são os mesmos, mas a sua sombra anda meio segundo atrasada.' }, L('eu', 'A Penumbra…'), { t: 'Um duelo aqui dentro cobra um preço: quem perde deixa algo para trás.' }],
  primeirosFim: [{ t: 'Três horas acesas no Mostrador. Naquela noite você dorme com um sorriso… e com o ronco do Téo.' }, { t: 'No meio da madrugada, um único tic. Depois, nada.' }, { t: 'Capítulo 3 · Os Minutos Roubados' }],
  esquecido: [L('teo', 'E aí, colega! Pronto para o nosso duelo oficial de hoje?', 1), L('eu', 'Téo… a gente duelou ontem. Você perdeu a aposta.'), L('teo', 'Ontem? Ontem eu… hum. Que engraçado. Não tem nada ali.'), L('teo', 'Não tô brincando. É como se alguém tivesse passado uma borracha. E a vassoura tá na minha mão. Por que eu tô com uma vassoura?'), L('eu', 'Alguém está roubando tempo desta escola. E eu vou descobrir quem.'), L('teo', 'O Caco falou de um pão que não assou, a Lívia anda esquisita com um livro, e o jardim fica gelado de noite. Começa por aí!')],
  tresPistas: [{ t: 'O forno parado às 11:47. A assinatura "S., zeladoria". As pegadas de bota indo para o pátio.' }, L('eu', 'Seu Simão.')],
  simaoAntes: [L('eu', 'Seu Simão. O que acontece nesta escola às 11:47 da noite?'), L('simao', '…'), L('simao', 'Devolva a engrenagem, criança. Isso não é brinquedo.'), L('eu', 'Meu amigo perdeu um dia inteiro. Eu quero uma resposta.'), L('simao', 'Então me vença. Se perder, vá dormir e deixe os mortos em paz.', 1)],
  simaoFim: [L('simao', 'Havia um aluno, trinta anos atrás. Elias. O melhor que já passou por aqui, e o que mais amava este lugar.'), L('simao', 'Na véspera da formatura, ele subiu na torre e parou o relógio. Quando a porta foi aberta, não havia ninguém.'), L('simao', 'Desde então, toda noite às 11:47, alguém pega uns minutos emprestados de quem está dormindo.'), L('simao', 'Eu assino o ponto por ele. Alguém tinha que dizer que ele ainda estuda aqui.'), L('eu', 'Então ele está vivo?'), L('simao', 'Está… parado. E ultimamente está pegando mais que minutos.'), { t: 'Capítulo 4 · O Torneio das Casas' }],
  inscricao: [L('iris', 'Seis horas no Mostrador? Então pode assinar aqui. Torneio das Casas, um representante por casa… ou dois, se forem gêmeos.'), L('iris', 'Fazia onze anos que a Ferrugem não tinha horas para inscrever ninguém.'), L('teo', 'FERRUGEM! FERRUGEM! É a gente! Bom, é você. Mas é a gente!', 1), L('bento', 'Primeira fase comigo! Vem!', 1)],
  biaFim: [L('bia', 'Dois Salles, um dia. Isso nunca aconteceu antes. Eu verifiquei a planilha.'), L('otto', 'A casa Zênite aguarda na semifinal. Tente não riscar o piso.')],
  ottoFim: [L('otto', 'O regulamento diz que o vencedor avança. Então… avance.'), L('nara', 'Finalmente. Eu estava ficando entediada.', 1)],
  naraFim: [{ t: 'A arena inteira fica em silêncio por um segundo. Depois a arquibancada laranja explode.' }, L('teo', 'GANHOU DA NARA! GANHOU DA NARA! EU VOU DESMAIAR!', 1), L('nara', 'Uma pergunta. Quando você acorda… às vezes parece que falta um pedaço da noite?'), L('eu', 'Você também?'), L('nara', 'Então hoje não vamos dormir.', 1), { t: 'Capítulo 5 · Meia-Noite' }, { t: '23:47. O relógio parado há trinta anos dá uma única badalada.' }, { t: 'O Téo congela no meio de um bocejo. A Nara, no meio de uma palavra. O vento para com as folhas no ar.' }, L('eu', 'Só eu? Por que só eu?'), { t: 'A engrenagem de bronze no seu bolso está quente. Do jardim vem um som: tic. Tic. Tic.' }],
  sombraAntes: [{ t: 'Entre as cercas, uma figura de capa escura gira os ponteiros de um relógio de bolso.' }, L('sombra', 'Você carrega um pedaço da minha torre. Por isso ainda se mexe.')],
  sombraFim: [{ t: 'O capuz cai. Embaixo dele há um rapaz da sua idade, com o uniforme de trinta anos atrás.' }, L('elias', 'Eu só queria mais um dia. Depois mais um. Você nunca quis que uma coisa boa não acabasse?', 2), L('eu', 'Elias. As pessoas estão perdendo os dias delas para você ficar com o seu.'), L('elias', 'Mais uma noite, e o relógio para de vez, para todos. Ninguém se forma. Ninguém vai embora.', 0), { t: 'Ele some entre um segundo e outro. No chão ficou uma chave de bronze.' }, { t: 'Capítulo 6 · O Relógio Parado' }],
  diretor: [L('horacio', 'Onde você encontrou essa chave?', 1), L('eu', 'Com o Elias. Ele vai parar o relógio de vez.'), L('horacio', '…Ele ainda usa o cachecol? Não. Não importa.'), L('horacio', 'Nós dois íamos nos formar juntos. Na véspera eu contei que tinha aceitado uma bolsa em outro país. Ele disse que tudo bem.'), L('horacio', 'Naquela noite o relógio parou. Eu virei diretor desta escola esperando que ele descesse, e nunca tive coragem de subir.'), L('eu', 'A torre só tem três cadeados.'), L('horacio', 'Quatro. O último era eu.'), { t: 'O diretor abre os cadeados, um por um. A porta da torre range pela primeira vez em trinta anos.' }],
  finalAntes: [{ t: 'As engrenagens estão paradas no meio do giro. No centro, de costas, Elias segura o ponteiro com a mão.' }, L('elias', 'Você ouve? Lá embaixo todo mundo tem dezesseis anos. Ninguém disse adeus ainda.'), L('eu', 'O Horácio está lá embaixo. Ele tem quarenta e sete.'), L('elias', '…Ele subiu na vida, então.', 2), L('elias', 'Chega. Doze horas ou nenhuma. Duele!', 1)],
  finalFim: [{ t: 'O ponteiro escapa da mão dele. Tic.' }, { t: 'TAC. A torre inteira estremece. Uma a uma, as engrenagens voltam a girar.' }, L('elias', 'Vai doer, não vai? Trinta anos de uma vez.', 2), L('horacio', 'Um pouco. Eu ajudo.'), { t: 'O diretor está na porta, sem fôlego por causa da escada. Elias ri, e o riso dele envelhece junto com o rosto.' }, L('elias', 'Você ficou velho, Horácio.', 2), L('horacio', 'Você está atrasado para a formatura.'), { t: 'Lá fora, pela primeira vez em trinta anos, o relógio da Academia Meridiano bate doze vezes.' }],
  cerimonia: (n) => [{ t: 'A arena está cheia. No chão, as doze horas do Mostrador brilham com o mesmo nome.' }, L('horacio', `${n}. Você chegou aqui sem nenhuma hora e devolveu trinta anos a esta escola.`), L('horacio', 'A casa Ferrugem lhe ensinou a cair. Agora a casa Bruma vai lhe ensinar a enxergar.'), { t: 'Você recebeu o broche turquesa da casa Bruma!' }, L('livia', 'Silêncio depois das dez. É a única regra. As outras noventa eu te mostro amanhã.', 1), L('teo', 'Eu vou subir também! Já tenho quatro horas! Me espera lá!', 1), L('nara', 'Bruma é meio caminho. Lá em cima tem uma cadeira vazia do lado da minha.'), L('elias', 'Só uma coisa. Quem me ensinou a parar o relógio não foi um livro. Foi alguém que ainda dá aulas aqui.', 0), { t: 'Fim da Temporada 1 · O Relógio Parado. Na próxima: a casa Bruma.' }, { t: 'O caminho para a casa Bruma está aberto, ao norte do jardim. A Profª Íris e o Diretor têm novas missões.' }, { t: 'Em Mais › Histórias você pode visitar o clássico ou renascer: a história recomeça e suas cartas, decks, moedas e nível ficam com você.' }],
};

// Conferido em tests/ac1.py: todo passo tem alguém ou algum objeto que o faz andar.
export const ALVO = { exame: 'iris', casa: 'teo', aula: 'iris', esquecido: 'teo', simao: 'simao', inscricao: 'iris', bento: 'bento', bia: 'bia', otto: 'otto', nara: 'nara', sombra: 'elias', diretor: 'horacio', final: 'elias', cerimonia: 'horacio' };
export const DUELO_DO_PASSO = { simao: 'ac_simao', bento: 'ac_bento', bia: 'ac_bia', otto: 'ac_otto', nara: 'ac_nara', sombra: 'ac_sombra', final: 'ac_elias' };
export function marcaAc(save, H, id) { // "!" em cima de quem faz a história andar
  const p = passoAc(save, H); if (p === 'primeiros') return (id === 'teo' && !save.vitorias.ac_teo) || (id === 'livia' && !save.vitorias.ac_livia) ? '!' : false;
  return ALVO[p] === id && '!';
}
