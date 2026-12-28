// Som do jogo. O motor (som-motor.js) vive na página única, então a música não corta ao trocar de tela.
const m = await (async () => { try { if (parent !== self && parent.YGO?.som) return parent.YGO.som; } catch {} return import('/js/som-motor.js'); })();
export const som = () => m.som(), ajustarSom = (k, v) => m.ajustarSom(k, v), tocar = (n) => m.tocar(n), efeito = (n) => m.efeito(n);
m.escutar(document);
