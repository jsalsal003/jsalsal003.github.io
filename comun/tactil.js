/* ===========================================================================
   TALLER VIRTUAL · móviles y tabletas
   Pone html.tactil cuando se maneja con el dedo (pointer: coarse) y arregla lo que es común a todas las
   herramientas: letra de las casillas (el iPhone amplía la página si es menor de 16 px), altura real de la
   pantalla con el teclado abierto (--alto) y archivos que el móvil no deja elegir por la extensión.
   En portátiles y Chromebooks (ratón o panel táctil) no cambia nada.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
(function () {
  'use strict';
  const H = document.documentElement, dedo = matchMedia('(pointer:coarse)');
  const est = document.createElement('style');
  est.textContent = `
    html.tactil{-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-tap-highlight-color:rgba(255,210,63,.45)}
    html.tactil{overscroll-behavior-y:none} /* solo en html: en body, si body es una caja con overflow, Chrome de Android no deja deslizar la página */
    html.tactil body{overscroll-behavior:auto}
    :where(html.tactil) :where(button,a,label,summary,[role=button]){touch-action:manipulation}
    html.tactil button,html.tactil [role=button],html.tactil .tile{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
    html.tactil input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html.tactil select,html.tactil textarea{font-size:max(16px,1em)}
    html.tactil input[type=checkbox],html.tactil input[type=radio]{min-width:1.35rem;min-height:1.35rem}
    @media (max-width:520px){html.tactil .lect-t,html.tactil #btnFull,html.tactil #bPantalla{display:none!important}}
    html:not(.tactil) .solo-dedo{display:none!important}
    html.tactil .solo-raton{display:none!important}`;
  document.head.appendChild(est);
  const meta = document.querySelector('meta[name=viewport]');
  const T = window.Tactil = { get si() { return dedo.matches; } };
  /* «haz clic», «Intro», «Esc»… dicho para quien toca la pantalla */
  T.texto = t => !dedo.matches || !t ? t : String(t).replace(/Haz clic en un/g, 'Toca un').replace(/<b>R<\/b> lo gira 90° antes de colocarlo/g, '«⟳ 90°» lo gira antes de colocarlo').replace(/[Hh]az clic en una/g, 'Toca una').replace(/Haz clic/g, 'Toca').replace(/haz clic/g, 'toca').replace(/\bclic en\b/g, 'toca').replace(/\bclic\b/g, 'toca')
    .replace(/ · Supr borra · M mueve · G gira · Esc quita la selección/, ' · Los botones de abajo borran o deshacen').replace(/Elige una herramienta a la izquierda/, 'Elige una herramienta')
    .replace(/C o toca/g, '«Cerrar» o toca').replace(/ · C cierra/g, ' · «Cerrar» la cierra').replace(/\bIntro\b/g, '«Terminar»').replace(/\(Esc para cancelar\)/g, '').replace(/ \(Mayús \+ clic\)/g, ' (activa «Varias»)').replace(/ \(Ctrl\+[^)]*\)/g, '').replace(/pulsar Ctrl\+D/g, 'pulsar Duplicar').replace(/ y pulsa Ctrl\+G/g, ' y pulsa Agrupar').replace(/\bEsc\b/g, '«Cancelar»')
    .replace(/Mueve el ratón hacia donde quieres ir y escribe la longitud/, 'Escribe la medida como @50,0 (50 a la derecha) o 50<90 (50 hacia arriba)');
  function alto() { const v = window.visualViewport; H.style.setProperty('--alto', Math.round(v ? v.height * (v.scale || 1) : innerHeight) + 'px'); }
  function pon() {
    H.classList.toggle('tactil', dedo.matches);
    if (!dedo.matches) return;
    if (meta && !/interactive-widget/.test(meta.content)) meta.content += ', interactive-widget=resizes-content';
    document.querySelectorAll('input[type=file][accept]').forEach(i => i.removeAttribute('accept'));
    // el iPhone no tiene pantalla completa: fuera el botón (dentro de Google Sites sí hace falta: abre otra pestaña)
    if (!document.fullscreenEnabled && window.top === window) document.querySelectorAll('#bPantalla,#btnFull').forEach(b => { b.hidden = true; b.style.display = 'none'; });
  }
  pon(); alto();
  dedo.addEventListener && dedo.addEventListener('change', () => { pon(); window.dispatchEvent(new Event('resize')); });
  addEventListener('resize', alto);
  if (window.visualViewport) { visualViewport.addEventListener('resize', alto); visualViewport.addEventListener('scroll', alto); }
  document.addEventListener('DOMContentLoaded', pon);
  // al soltar deprisa un arrastre en un lienzo, el navegador cree que la página sigue deslizándose
  // y se come el siguiente toque; así sabe que ese gesto no es para él
  document.addEventListener('touchmove', function (e) {
    if (e.cancelable && e.target.tagName === 'CANVAS' && getComputedStyle(e.target).touchAction === 'none') e.preventDefault();
  }, { passive: false });
})();
