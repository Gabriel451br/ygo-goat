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
  sombra: '???', aviso: 'Quadro de avisos', ac_exame: 'Profª Íris', ac_teo: 'Téo', ac_livia: 'Lívia', ac_caco: 'Caco', ac_simao: 'Seu Simão', ac_bento: 'Bento', ac_bia: 'Bia', ac_otto: 'Otto', ac_nara: 'Nara', ac_sombra: '???', ac_elias: 'Elias', ac_iris: 'Profª Íris', ac_horacio: 'Diretor Horácio' };
export const NOMES_ALUNOS = ['Davi', 'Marina R.', 'Joana', 'Caio', 'Luísa', 'Igor', 'Tainá', 'Rui', 'Helena', 'Nico', 'Alma', 'Breno', 'Clara', 'Ivo', 'Dora', 'Otávio'];

/* ---------- em que ponto da história estamos ---------- */
export const PASSOS = ['exame', 'casa', 'aula', 'primeiros', 'esquecido', 'pistas', 'simao', 'horas', 'inscricao', 'bento', 'bia', 'otto', 'nara', 'sombra', 'diretor', 'final', 'cerimonia', 'fim'];
const PISTAS = ['pistaCozinha', 'pistaLivro', 'pistaEngrenagem'];
export const nPistas = (H) => PISTAS.filter((k) => H.flags[k]).length;
const OFICIAIS = { ac_exame: 1, ac_teo: 1, ac_livia: 1, ac_simao: 1, ac_bento: 1, ac_bia: 1, ac_otto: 1, ac_nara: 1, ac_sombra: 1 };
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
export const noiteAc = (save, H) => ['sombra', 'diretor', 'final'].includes(passoAc(save, H)); // da meia-noite até o relógio voltar

/* ---------- lugares ---------- */
export const TELAS_AC = {
  ac_portao: { nome: 'Portão da Serra', espaco: [6, 74, 234, 154], saidas: [{ b: 'n', para: 'ac_patio', trava: 'acPortao' }], bloq: [{ x: 48, y: 74, rx: 46, ry: 6 }, { x: 192, y: 74, rx: 46, ry: 6 }],
    obj: [{ id: 'acAviso', x: 196, y: 108, t: 'Quadro da Academia: "Aluno novo entra pela Ferrugem. Doze horas no Mostrador abrem a próxima casa. Faltas contam. Desculpas, não."' }, { id: 'acBanco1', x: 52, y: 120, t: 'Um banco com o nome de várias turmas riscado na madeira. Embaixo dele, algo brilha.', item: { moedas: 60 } }] },
  ac_patio: { nome: 'Pátio do Relógio', espaco: [6, 72, 234, 154], bloq: [{ x: 120, y: 119, rx: 27, ry: 18 }, { x: 22, y: 126, rx: 15, ry: 9 }, { x: 218, y: 126, rx: 15, ry: 9 }],
    saidas: [{ b: 's', para: 'ac_portao', chega: [120, 80] }, { b: 'o', para: 'ac_ferrugem', chega: [228, 118] }, { b: 'l', para: 'ac_jardim', chega: [12, 120] }, { x: 55, y: 70, para: 'ac_sala', rot: 'Aula', chega: [120, 132] }, { x: 185, y: 70, para: 'ac_arena', rot: 'Arena', chega: [120, 142] }, { x: 120, y: 72, para: 'ac_torre', rot: 'Torre', chega: [120, 134], trava: 'acTorre' }],
    obj: [{ id: 'acEstatua', x: 120, y: 142, t: '"Aos que aprenderam que perder também conta as horas." A placa está gasta, e um dos nomes foi lixado.' }, { id: 'acRelogio', x: 96, y: 78, se: (c) => !chegouEm(c, 'cerimonia'), t: 'O relógio da torre marca 11:47. Dizem que está assim há trinta anos.' }, { id: 'acTempero', x: 176, y: 146, se: (c) => c.H.missoes?.ac_cozinha === 'ativa' && !c.H.flags.ingTempero, flag: 'ingTempero', t: 'Num vaso perto do banco cresce o manjericão que o Caco pediu.' }] },
  ac_ferrugem: { nome: 'Casa Ferrugem', espaco: [6, 72, 234, 154], bloq: [{ x: 30, y: 97, rx: 18, ry: 8 }, { x: 154, y: 86, rx: 10, ry: 7 }, { x: 18, y: 146, rx: 16, ry: 8 }],
    saidas: [{ b: 'l', para: 'ac_patio', chega: [12, 112] }, { x: 116, y: 74, para: 'ac_quarto', rot: 'Quarto 7', chega: [120, 130] }, { x: 198, y: 74, para: 'ac_refeitorio', rot: 'Refeitório', chega: [120, 132] }],
    obj: [{ id: 'acLenha', x: 34, y: 106, t: 'Lenha empilhada para o inverno. Alguém guardou uma carta entre as toras.', item: { carta: 'Giant Rat' } }, { id: 'acVaral', x: 190, y: 146, t: 'O varal da Ferrugem. Uma das meias tem um relógio bordado marcando 11:47.' }, { id: 'acOvo', x: 66, y: 146, se: (c) => c.H.missoes?.ac_cozinha === 'ativa' && !c.H.flags.ingOvo, flag: 'ingOvo', t: 'Atrás do arbusto, um ninho com os ovos caipiras do Caco.' }] },
  ac_quarto: { nome: 'Quarto 7', espaco: [46, 62, 198, 134], saidas: [{ x: 120, y: 137, para: 'ac_ferrugem', rot: 'Sair', chega: [116, 86] }], bloq: [{ x: 56, y: 74, rx: 18, ry: 18 }, { x: 140, y: 58, rx: 28, ry: 8 }, { x: 115, y: 122, rx: 10, ry: 6 }],
    obj: [{ id: 'acMesa', x: 140, y: 66, t: 'A escrivaninha. No topo da pilha de cadernos do Téo está escrito: "Plano: não ter plano".' }, { id: 'acCaixa', x: 112, y: 126, t: 'A caixa da última turma do quarto. Dentro sobraram algumas moedas.', item: { moedas: 80 } }, { id: 'acCama', x: 74, y: 86, se: (c) => chegouEm(c, 'esquecido'), t: 'O calendário do Téo ao lado da cama. O dia de ontem está em branco, sem nada escrito.' }] },
  ac_refeitorio: { nome: 'Refeitório', espaco: [20, 72, 220, 134], saidas: [{ x: 120, y: 137, para: 'ac_ferrugem', rot: 'Sair', chega: [198, 88] }], bloq: [{ x: 68, y: 106, rx: 38, ry: 13 }, { x: 172, y: 106, rx: 38, ry: 13 }],
    obj: [{ id: 'acQuadro', x: 48, y: 76, t: 'Cardápio: segunda, ensopado. Terça, ensopado de ontem. Quarta, surpresa (ensopado).' }, { id: 'acForno', x: 128, y: 74, se: (c) => chegouEm(c, 'pistas'), flag: 'pistaCozinha', t: 'O timer do forno parou às 11:47 da noite, com o pão ainda cru. O Caco jura que piscou os olhos e já era manhã.' }] },
  ac_sala: { nome: 'Sala de Aula', espaco: [20, 72, 220, 134], saidas: [{ x: 120, y: 137, para: 'ac_patio', rot: 'Sair', chega: [55, 84] }, { b: 'o', para: 'ac_biblioteca', chega: [212, 116] }], bloq: [{ x: 60, y: 96, rx: 34, ry: 6 }, { x: 180, y: 96, rx: 34, ry: 6 }, { x: 60, y: 122, rx: 34, ry: 6 }, { x: 180, y: 122, rx: 34, ry: 6 }],
    obj: [{ id: 'acLousa', x: 120, y: 74, t: 'Na lousa: "Prioridade, corrente, fim da etapa. Quem sabe a hora de esperar já ganhou metade do duelo."' }, { id: 'acCarteira', x: 44, y: 126, t: 'Gravado na carteira: "E. N. esteve aqui. H. B. também." Tem uma carta presa embaixo do tampo.', item: { carta: 'Apprentice Magician' } }] },
  ac_arena: { nome: 'Arena Meridiana', espaco: [12, 62, 228, 146], saidas: [{ x: 120, y: 149, para: 'ac_patio', rot: 'Sair', chega: [185, 84] }], bloq: [{ x: 32, y: 96, rx: 12, ry: 8 }, { x: 208, y: 96, rx: 12, ry: 8 }],
    obj: [{ id: 'acMostrador', x: 120, y: 74, t: 'O chão da arena é um mostrador de doze horas. Cada vitória oficial acende uma delas com o nome do aluno.' }] },
  ac_biblioteca: { nome: 'Biblioteca', espaco: [22, 62, 218, 134], saidas: [{ b: 'l', para: 'ac_sala', chega: [28, 108] }, { x: 120, y: 137, para: 'ac_patio', rot: 'Pátio', chega: [55, 84] }], bloq: [{ x: 121, y: 92, rx: 32, ry: 15 }, { x: 192, y: 110, rx: 23, ry: 8 }],
    obj: [{ id: 'acEstante', x: 60, y: 64, t: '"História da Academia, volume 3". A página da turma de trinta anos atrás foi arrancada com cuidado.' }, { id: 'acPonto', x: 192, y: 122, se: (c) => chegouEm(c, 'pistas'), flag: 'pistaLivro', t: 'O livro de ponto noturno. Toda noite, às 11:47, a mesma assinatura: "S., zeladoria". A tinta dessa linha é sempre mais velha que a das outras.' }, { id: 'acLivros', x: 176, y: 64, t: 'Entre dois livros de regras, um marcador de página bem usado.', item: { carta: 'Book of Secret Arts' } }] },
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
  acBruma: { aberta: (c) => chegouEm(c, 'fim'), falas: [{ t: 'O caminho leva à casa Bruma. Só entra quem completa doze horas no Mostrador.' }] },
};
const em = (...ps) => (c) => ps.includes(passoAc(c.save, c.H)), desde = (p) => (c) => chegouEm(c, p), torneio = ['inscricao', 'bento', 'bia', 'otto', 'nara'], cong = ['sombra'];
const vivo = (f = () => true) => (c) => f(c) && !em(...cong)(c); // enquanto todos estão congelados, ninguém circula
export const NPCS_AC = {
  ac_portao: [{ id: 'iris', x: 120, y: 98, se: em('exame') }, { id: 'al0', v: ALUNOS[0], x: 70, y: 138, se: vivo(desde('primeiros')), gen: [1, 6], semente: 1 }],
  ac_patio: [{ id: 'simao', x: 70, y: 112, se: vivo(desde('aula')) }, { id: 'horacio', x: 146, y: 88, se: em('diretor', 'final') }, { id: 'nara', x: 184, y: 104, se: (c) => em('casa', 'aula', 'primeiros', 'esquecido')(c) }, { id: 'al1', v: ALUNOS[1], x: 90, y: 146, se: vivo(desde('primeiros')), gen: [1, 7], semente: 2 }, { id: 'al2', v: ALUNOS[2], x: 160, y: 140, se: vivo(desde('simao')), gen: [2, 9], semente: 3 }],
  ac_ferrugem: [{ id: 'teo', x: 96, y: 108, se: vivo(em('aula', 'primeiros', 'horas')) }, { id: 'al3', v: ALUNOS[3], x: 178, y: 118, se: vivo(desde('primeiros')), gen: [1, 6], semente: 4 }],
  ac_quarto: [{ id: 'teo', x: 146, y: 98, se: vivo((c) => !em('exame', 'aula', 'primeiros', 'horas', ...torneio, 'cerimonia')(c)) }],
  ac_refeitorio: [{ id: 'caco', x: 176, y: 76, se: vivo() }],
  ac_sala: [{ id: 'iris', x: 120, y: 80, se: vivo((c) => !em('exame', ...torneio, 'cerimonia')(c)) }],
  ac_biblioteca: [{ id: 'livia', x: 152, y: 80, se: vivo((c) => !em('cerimonia', 'fim')(c)) }],
  ac_arena: [{ id: 'iris', x: 120, y: 80, se: em(...torneio, 'cerimonia') }, { id: 'horacio', x: 146, y: 82, se: em('cerimonia', 'fim') }, { id: 'teo', x: 62, y: 74, se: em(...torneio, 'cerimonia') }, { id: 'livia', x: 178, y: 74, se: em('cerimonia') }, { id: 'bento', x: 48, y: 120, se: vivo(desde('horas')) }, { id: 'bia', x: 86, y: 140, se: vivo(desde('horas')) }, { id: 'otto', x: 192, y: 120, se: vivo(desde('horas')) }, { id: 'nara', x: 154, y: 140, se: vivo(desde('pistas')) }, { id: 'al4', v: ALUNOS[4], x: 204, y: 76, se: vivo(desde('simao')), gen: [2, 10], semente: 5 }],
  ac_jardim: [{ id: 'elias', x: 120, y: 74, se: em('sombra') }, { id: 'al5', v: ALUNOS[5], x: 196, y: 126, se: vivo(desde('esquecido')), gen: [2, 8], semente: 6 }, { id: 'gato', x: 46, y: 130, se: vivo((c) => c.H.missoes?.ac_gato === 'ativa' || c.H.missoes?.ac_gato === 'feita') }],
  ac_torre: [{ id: 'elias', x: 120, y: 84, se: em('final') }],
  ac_bruma: [{ id: 'livia', x: 96, y: 112, se: desde('fim') }],
};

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
