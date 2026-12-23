/* ===========================================================================
   LABORATORIO y MATERIAL DETECTIVES · ayudas de lectura (botón «Aa Lectura»)
   Tamaño de letra (tres pasos), letra fácil (más espacio, sin letra manuscrita) y ritmo tranquilo.
   Se recuerda solo en este navegador (clave labmat_lectura) y vale para las dos páginas.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
(function () {
  'use strict';
  const KEY = 'labmat_lectura', H = document.documentElement;
  let A = { letra: 1, facil: false, calma: false };
  try { const g = JSON.parse(localStorage.getItem(KEY)); if (g) A = { letra: [1, 2, 3].includes(g.letra) ? g.letra : 1, facil: !!g.facil, calma: !!g.calma }; } catch (e) { /* sin almacenamiento */ }
  const est = document.createElement('style');
  est.textContent = `
    html[data-letra="2"]{--zoom:1.15} html[data-letra="3"]{--zoom:1.32}
    html.facil{--hand:var(--body)}
    html.facil body{letter-spacing:.035em;word-spacing:.14em;line-height:1.55}
    html.facil .t2,html.facil p,html.facil small{line-height:1.45!important}
    html.facil .consigna,html.facil .falta,html.facil .vista-frase,html.facil .hipotesis h3,html.facil .titulo .que,html.facil .rango b{font-size:1.1rem;font-weight:700}
    .lect{position:relative}
    .lect-panel{position:absolute;right:0;top:calc(100% + .5rem);z-index:80;width:21rem;max-width:calc(100vw - 1.4rem);background:#fbf8ef;color:#14201a;border:2px solid #14201a;border-radius:.4rem;padding:1rem;box-shadow:0 .8rem 2rem rgba(0,0,0,.35);display:flex;flex-direction:column;gap:.9rem;white-space:normal;text-align:left}
    .lect-panel[hidden]{display:none}
    .lect-panel fieldset{border:0;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem}
    .lect-panel legend{font-weight:700;font-size:1.05rem;margin-bottom:.4rem;padding:0}
    .lect-panel button{border:2px solid #14201a;background:#fff;color:#14201a;border-radius:.3rem;cursor:pointer;padding:.4rem;font-weight:700;line-height:1.1}
    .lect-panel button[aria-pressed=true]{background:#ffd23f}
    .lect-panel fieldset button{min-height:3.4rem}
    .lect-panel .op-l{display:grid;grid-template-columns:3.1rem 1fr;gap:.2rem .8rem;align-items:center;text-align:left;padding:.55rem .7rem;font-size:1.05rem}
    .lect-panel .op-l small{grid-column:2;font-size:.95rem;font-weight:400;line-height:1.3}
    .lect-panel .op-l i{width:3rem;height:1.6rem;border:2px solid #14201a;border-radius:1rem;background:#d9d4c3;position:relative;grid-row:1/3}
    .lect-panel .op-l i::after{content:"";position:absolute;left:.12rem;top:.12rem;width:1.1rem;height:1.1rem;border-radius:50%;background:#14201a;transition:transform .25s}
    .lect-panel .op-l[aria-pressed=true] i{background:#3fbf77}
    .lect-panel .op-l[aria-pressed=true] i::after{transform:translateX(1.4rem)}
    @media (max-width:760px){.lect-panel{position:fixed;left:.7rem;right:.7rem;top:4rem;width:auto}}`;
  document.head.appendChild(est);
  function pon() {
    H.dataset.letra = A.letra; H.classList.toggle('facil', A.facil); H.classList.toggle('tranquilo', A.calma);
    document.querySelectorAll('.lect-panel [data-letra]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.letra === A.letra));
    document.querySelectorAll('.lect-panel [data-op]').forEach(b => b.setAttribute('aria-pressed', A[b.dataset.op]));
  }
  pon();
  const caja = document.getElementById('lectura'); if (!caja) return;
  caja.className = 'lect';
  caja.innerHTML = `<button class="${caja.dataset.clase || 'bt'}" id="bLectura" aria-expanded="false" title="Tamaño de letra y ayudas para leer · Reading options">Aa <span class="lect-t">Lectura</span></button>
    <div class="lect-panel" hidden><fieldset><legend>Tamaño de letra</legend><button data-letra="1" style="font-size:1rem">Aa<br>Normal</button><button data-letra="2" style="font-size:1.12rem">Aa<br>Grande</button><button data-letra="3" style="font-size:1.24rem">Aa<br>Mayor</button></fieldset>
    <button class="op-l" data-op="facil"><i></i>Letra fácil<small>Más espacio entre letras y líneas, y sin letra manuscrita</small></button>
    <button class="op-l" data-op="calma"><i></i>Ritmo tranquilo<small>Las animaciones y la cinta van más despacio</small></button></div>`;
  const bot = caja.querySelector('#bLectura'), pan = caja.querySelector('.lect-panel');
  const abre = si => { pan.hidden = !si; bot.setAttribute('aria-expanded', si); };
  bot.addEventListener('click', ev => { ev.stopPropagation(); abre(pan.hidden); });
  pan.addEventListener('click', ev => {
    ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.letra) A.letra = +b.dataset.letra; else A[b.dataset.op] = !A[b.dataset.op];
    try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) { /* nada */ }
    pon(); window.dispatchEvent(new Event('resize'));
  });
  document.addEventListener('click', () => abre(false));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !pan.hidden) { abre(false); bot.focus(); } });
  pon();
})();
