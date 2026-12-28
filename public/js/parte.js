// Roda no começo de cada parte do jogo (mapa, deck, duelo, online). As partes abrem dentro da página única (casca.html):
// a janela do app nunca troca de endereço, e só uma parte fica viva por vez.
(function () {
  var casca = null; try { if (parent !== self && parent.YGO) casca = parent.YGO; } catch (e) {}
  var raiz = document.documentElement;
  function margens() { var m = casca && casca.margens(); if (m) for (var k in m) raiz.style.setProperty('--sa-' + k, m[k]); }
  margens(); if (casca) addEventListener('resize', margens);
  var PARTES = /^\/(historia|jogo|duelo|online)(\.html)?$/, indo = false;
  /** Vai para outra parte sem sair da página. Aceita os endereços públicos (/jogo.html?tab=deck). */
  window.ir = function (url) {
    if (indo) return; indo = true; if (casca) casca.dentro = true; setTimeout(function () { indo = false; }, 4000);
    var u = new URL(url, location.origin); if (u.pathname === '/') u.pathname = '/historia.html';
    var p = u.pathname.match(PARTES); if (p) u.pathname = '/partes/' + p[1] + '.html';
    if (casca) { casca.lembrar(u.pathname + u.search); location.replace(u.href); } else location.href = u.href;
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || e.defaultPrevented || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href); if (u.origin !== location.origin || u.hash && u.pathname === location.pathname) return;
    e.preventDefault(); window.ir(u.href);
  });
})();
