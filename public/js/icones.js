// Ícones de traço usados no menu do rodapé e nos botões.
const P = {
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', duelista: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  deck: '<rect x="4" y="6" width="11" height="15" rx="2"/><path d="M8 3h9a2 2 0 012 2v12"/>', loja: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0"/>',
  missoes: '<path d="M6 3h12v18l-6-4-6 4z"/><path d="M9.5 9l2 2 3.5-4"/>', duelo: '<path d="M4 4l11 11M20 4L9 15M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>',
  online: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', mais: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  colecao: '<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="8" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>', ordem: '<path d="M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4"/>', desfaz: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',
  grafico: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>', olho: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  treino: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>', nuvem: '<path d="M7 18a4 4 0 01-.5-8A6 6 0 0118 9.5a4.2 4.2 0 01-.5 8.5z"/>',
};
export const icone = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
