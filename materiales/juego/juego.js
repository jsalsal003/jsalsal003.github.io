/* ===========================================================================
   MATERIAL DETECTIVES · programa del juego
   Pantallas: oficina · casos (deducir con ensayos) · inventos (probar materiales) · planta (clasificar) · álbum
   Guarda solo en este navegador (localStorage, clave labmat_juego_v1). No envía nada a ningún sitio.
   #todo abre todos los casos y turnos (para el profe o el proyector) y no guarda nada.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
(function () {
  'use strict';
  const D = window.LABMAT, J = window.JUEGO, INV = window.INVENTOS, B = window.BANCOS, { SFX, FX, DIB } = B;
  const MAT = D.materiales, ENS = D.ensayos, KEY = 'labmat_juego_v1', TODO = location.hash === '#todo';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const corto = s => String(s).replace(/\s*\(.*\)\s*$/, '');
  const minus = s => /^[A-Z]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  const t2 = (es, en) => `<span class="t2"><b>${esc(es)}</b><small lang="en">${esc(en)}</small></span>`;
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const azar = a => a[Math.floor(Math.random() * a.length)];
  const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------- estado */
  const nuevo = () => ({ v: 1, casos: {}, inventos: {}, planta: {}, record: {}, cromos: {}, vistos: {} });
  const objPlano = x => x && typeof x === 'object' && !Array.isArray(x);
  function cargar() {
    if (TODO) return nuevo();
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const n = nuevo(); Object.keys(n).forEach(k => { if (k !== 'v' && objPlano(s[k])) n[k] = s[k]; }); return n; } } catch (e) { /* sin almacenamiento */ }
    return nuevo();
  }
  let S = cargar(), P = { id: 'inicio' }, viva = 0;   // viva: cambia al salir de una pantalla y para lo que quede a medias
  function guardar() { if (TODO) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* nada */ } }
  window.addEventListener('storage', ev => { if (!TODO && (ev.key === KEY || ev.key === null)) { S = cargar(); if (P.id === 'inicio' || P.id === 'album') pintar(); } });
  window.addEventListener('pageshow', ev => { if (ev.persisted && !TODO) { S = cargar(); pintar(); } });

  const suma = o => Object.values(o).reduce((a, b) => a + (+b || 0), 0);
  const estrellas = () => suma(S.casos) + suma(S.inventos) + suma(S.planta);
  const MAXE = (J.casos.length + INV.length + J.planta.turnos.length) * 3;
  const rango = () => J.rangos.filter(r => estrellas() >= r[0]).pop();
  const est = (n, max = 3) => `<span class="est" role="img" aria-label="${n} de ${max} estrellas">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'si' : ''}">★</i>`).join('')}</span>`;
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 2800); }
  B.alAvisar(aviso);

  // premio común de los tres juegos: estrellas (se queda la mejor marca) y cromos nuevos
  function premiar(tipo, id, n, mats) {
    const antes = rango()[1]; S[tipo][id] = Math.max(+S[tipo][id] || 0, n);
    const nuevos = [...new Set(mats)].filter(k => !S.cromos[k]); nuevos.forEach(k => { S.cromos[k] = 1; });
    guardar(); cabecera();
    return { nuevos, sube: rango()[1] !== antes ? rango() : null };
  }
  const htmlPremio = r => (r.sube ? `<p class="sube">Subes a <b>${esc(r.sube[1])}</b> <small lang="en">New rank: ${esc(r.sube[2])}</small></p>` : '') +
    (r.nuevos.length ? `<div class="nuevos"><span>${r.nuevos.length === 1 ? 'Cromo nuevo' : 'Cromos nuevos'} <small lang="en">New card${r.nuevos.length > 1 ? 's' : ''}</small></span>${r.nuevos.map(k => `<button class="mini" data-a="cromo" data-m="${k}"><i style="${B.swatchStyle(MAT[k])}"></i>${esc(corto(MAT[k].es))}</button>`).join('')}</div>` : '');

  /* ------------------------------------------------------------- voz en inglés */
  function di(txt) {
    if (!('speechSynthesis' in window)) { aviso('Este navegador no puede leer en voz alta'); return; }
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt), v = speechSynthesis.getVoices();
    u.lang = 'en-GB'; u.rate = .9; u.voice = v.find(x => /en-GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; speechSynthesis.speak(u);
  }
  const voz = txt => 'speechSynthesis' in window ? `<button class="bt voz" data-a="di" data-t="${esc(txt)}">▶ Escuchar en inglés</button>` : '';

  /* ------------------------------------------------------------- dibujos */
  // caras de los sospechosos: salen del nombre, así que cada personaje es siempre igual
  function cara(nombre) {
    let h = 7; for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const de = (a, n) => a[(h >>> n) % a.length];
    const piel = de(['#f2c9a5', '#dba57c', '#b97a50', '#8a5636', '#f5d6bb'], 1), pelo = de(['#2b1d16', '#5a3420', '#a8622a', '#14201a', '#d9a441', '#7a2b22'], 4), ropa = de(['#0e7c86', '#d7262c', '#1f5bd0', '#ff6a1f', '#1f8a4c', '#7b5ea7'], 7), corte = (h >>> 10) % 5, gafas = (h >>> 13) % 4 === 0;
    const P_ = ['M18 34q-2-26 22-26t22 26q-6-12-22-12t-22 12z', 'M16 50q-8-42 24-42t24 42l-8 2q4-26-16-30-20 4-16 30z', 'M17 36q0-10 5-14-2-8 6-8 4-8 12-4 8-4 12 4 8 0 6 8 5 4 5 14-8-10-23-10t-23 10z', 'M18 32q2-22 26-22 20 0 18 22-10-2-14-10-10 10-30 10z', 'M18 36q-2-28 22-28t22 28q-4-14-12-14-20 2-32 14zM12 40q-8 14 0 24l8-4-4-20zM68 40q8 14 0 24l-8-4 4-20z'][corte];
    return `<svg class="cara" viewBox="0 0 80 80" aria-hidden="true"><path d="M10 80q4-20 30-20t30 20z" fill="${ropa}" stroke="#14201a" stroke-width="2.4"/><path d="M33 52h14v12q-7 6-14 0z" fill="${piel}" stroke="#14201a" stroke-width="2"/><ellipse cx="40" cy="37" rx="20" ry="22" fill="${piel}" stroke="#14201a" stroke-width="2.4"/><path d="${P_}" fill="${pelo}" stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"/><circle cx="32" cy="39" r="2.4" fill="#14201a"/><circle cx="48" cy="39" r="2.4" fill="#14201a"/>${gafas ? '<path d="M25 39a7 7 0 1 0 14 0 7 7 0 1 0-14 0M41 39a7 7 0 1 0 14 0 7 7 0 1 0-14 0" fill="none" stroke="#14201a" stroke-width="2"/>' : ''}<path d="M34 49q6 ${(h >>> 16) % 2 ? 5 : 0} 12 0" fill="none" stroke="#14201a" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }
  const T = 'stroke="#14201a" stroke-width="5" stroke-linejoin="round"';
  const EXTRA = {
    caja: `<path d="M40 90L120 60 200 90V180L120 214 40 180z" fill="#c49a6c" ${T}/><path d="M40 90L120 122 200 90M120 122V214" fill="none" ${T}/><path d="M80 75l80 32v26" fill="none" stroke="#e8d3ae" stroke-width="13"/>`,
    paquete: `<path d="M40 100L120 130 200 100V184L120 216 40 184z" fill="#c49a6c" ${T}/><path d="M120 130V216" ${T}/><path d="M52 98L62 56 120 40 184 58 190 98 120 126z" fill="#fbfbf6" ${T}/><g fill="#cfd5d0"><circle cx="90" cy="76" r="6"/><circle cx="118" cy="62" r="6"/><circle cx="150" cy="76" r="6"/><circle cx="120" cy="94" r="6"/></g><path d="M40 100L14 72 52 60M200 100l26-28-36-12" fill="#d9b685" ${T}/>`,
    bandeja: `<path d="M24 104H216L190 178H50z" fill="#fbfbf6" ${T}/><path d="M46 118H194L178 164H62z" fill="#e6ebe6" stroke="#14201a" stroke-width="3"/><g fill="#cfd5d0"><circle cx="90" cy="138" r="5"/><circle cx="118" cy="150" r="5"/><circle cx="148" cy="136" r="5"/></g>`,
    periodico: `<path d="M44 44H182V206H44z" fill="#f3efe4" ${T}/><path d="M182 74h18v118q0 14-18 14z" fill="#d6cfba" ${T}/><path d="M60 62H166V86H60z" fill="#14201a"/><path d="M60 100H108V140H60z" fill="#8d959e"/><path d="M120 104h46M120 118h46M120 132h46M60 156h106M60 170h106M60 184h70" stroke="#55605a" stroke-width="5"/>`,
    vino: `<path d="M102 24h36v50q26 16 26 46v96H76v-96q0-30 26-46z" fill="#2f7a4a" ${T}/><path d="M76 134h88v52H76z" fill="#f3efe4" ${T}/><path d="M98 24h44v18H98z" fill="#d7262c" ${T}/><path d="M92 112q2-16 12-24" stroke="#a6f0c4" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92 152h56M92 168h36" stroke="#55605a" stroke-width="5"/>`,
    bombilla: `<path d="M120 26q56 0 56 54 0 32-28 58v24H92v-24Q64 112 64 80q0-54 56-54z" fill="#fff3b8" ${T}/><path d="M104 136l-10-44 14 10 12-14 12 14 14-10-10 44" fill="none" stroke="#ff6a1f" stroke-width="5" stroke-linejoin="round"/><path d="M92 162h56v36H92z" fill="#8d959e" ${T}/><path d="M92 176h56M104 198h32v14h-32z" ${T} fill="#14201a"/>`
  };
  function dibCosa(id) {
    const c = J.planta.cosas[id], base = c.dib || id; let s = EXTRA[id] || DIB[base] || '';
    if (id === 'taza') s = s.replace(/<path d="M90 48c[^>]*>/, '<path d="M128 76l-9 26 13 16-11 28 8 20" fill="none" stroke="#14201a" stroke-width="4" stroke-linejoin="round"/>');
    if (c.sin) s = s.replace(`data-p="${c.sin}"`, `data-p="${c.sin}" style="display:none"`);
    return `<svg viewBox="${id === 'tapa' ? '0 -150 240 240' : '0 0 240 240'}" aria-hidden="true">${s}</svg>`;
  }

  /* ============================================================= OFICINA */
  function cabecera() {
    const r = rango(), e = estrellas();
    $('#rango').innerHTML = `<b>${esc(r[1])}</b><span>★ ${e}/${MAXE}</span>`;
    $('#bInicio').hidden = P.id === 'inicio'; $('#bTaller').hidden = P.id !== 'inicio';
    const on = !SFX.isMuted(); $('#bSonido').textContent = on ? 'Sonido: sí' : 'Sonido: no'; $('#bSonido').setAttribute('aria-pressed', on);
    document.body.dataset.p = P.id;
  }
  const abiertoCaso = k => TODO || k === 0 || S.casos[J.casos[k - 1].id] > 0;
  const abiertoTurno = k => TODO || k === 0 || S.planta[J.planta.turnos[k - 1].id] > 0;
  function labEnCurso() {   // trabajo a medias en el Laboratorio (la Material ID card, que es lo que se entrega)
    try { const s = JSON.parse(localStorage.getItem('labmat_v1')); const o = s && D.objetos.find(x => x.id === s.obj); return o ? { es: corto(o.es), paso: s.paso } : null; } catch (e) { return null; }
  }
  function inicio() {
    const l = labEnCurso(), nc = Object.keys(S.cromos).length, kC = J.casos.findIndex((c, k) => abiertoCaso(k) && !S.casos[c.id]);
    const sigC = kC >= 0 ? J.casos[kC] : null;
    return `<div class="oficina">
      <section class="puerta p-casos">
        <div class="escenita"><svg viewBox="0 -210 420 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M46 -186H374V22H46z" fill="#b98652" stroke="#14201a" stroke-width="7"/><g fill="#14201a" opacity=".16"><circle cx="80" cy="-150" r="3"/><circle cx="206" cy="-10" r="3"/><circle cx="338" cy="-60" r="3"/><circle cx="150" cy="-166" r="3"/><circle cx="300" cy="-164" r="3"/></g>${[['Lola', 66, -150, -5], ['Omar', 168, -128, 3], ['Inés', 270, -152, -2]].map(([n, x, y, g]) => `<g transform="translate(${x},${y}) rotate(${g} 42 50)"><path d="M0 0H84V104H0z" fill="#fbf8ef" stroke="#14201a" stroke-width="3"/>${cara(n).replace('<svg ', '<svg x="7" y="8" width="70" height="70" ')}<path d="M14 90h56" stroke="#55605a" stroke-width="4"/></g>`).join('')}<path d="M106 -150L212 -128 310 -152" fill="none" stroke="#d7262c" stroke-width="3"/><g fill="#d7262c" stroke="#14201a" stroke-width="2.5"><circle cx="106" cy="-150" r="7"/><circle cx="212" cy="-128" r="7"/><circle cx="310" cy="-152" r="7"/></g><path d="M0 178H420V210H0z" fill="#7a4a30"/><path d="M0 178H420" stroke="#14201a" stroke-width="3"/><polygon points="96,40 330,178 30,178" fill="#ffd23f" opacity=".28"/><path d="M60 178V60l30-24" fill="none" stroke="#14201a" stroke-width="7" stroke-linecap="round"/><path d="M80 24l36 26-30 20z" fill="#1f8a4c" stroke="#14201a" stroke-width="3" stroke-linejoin="round"/><g class="lupa"><circle cx="196" cy="118" r="42" fill="#d6efee" fill-opacity=".6" stroke="#14201a" stroke-width="9"/><path d="M226 150l40 40" stroke="#14201a" stroke-width="15" stroke-linecap="round"/></g><path d="M176 128l16-24 24 10-6 24-24 2z" fill="#8d959e" stroke="#14201a" stroke-width="3" stroke-linejoin="round"/><path d="M292 98H392V178H292z" fill="#fbf8ef" stroke="#14201a" stroke-width="3"/><path d="M306 116h72M306 132h72M306 148h46" stroke="#55605a" stroke-width="4"/><path d="M340 154l40-8 2 14-40 8z" fill="none" stroke="#d7262c" stroke-width="3"/></svg></div>
        <div class="cont"><h2>Casos</h2><p>${t2('Una muestra secreta, varios sospechosos y pocas pilas. ¿De quién es?', 'One secret sample, several suspects, few batteries.')}</p>
        <div class="pie">${est(Math.min(24, suma(S.casos)), 1).replace(/<i.*<\/i>/, `<i class="si">★</i> ${suma(S.casos)}/24`)}<button class="gordo" data-a="casos">${sigC ? 'Abrir caso' : 'Repetir casos'}</button></div></div></section>
      <section class="puerta p-inv">
        <div class="escenita"><svg viewBox="0 -210 420 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="352" cy="-150" r="30" fill="#ffd23f"/><path d="M36 -60q14-22 36-10 14-22 38-4 24-2 24 18H32q-10-2 4-4zM300 -24q12-18 30-8 12-18 30-4 20-2 20 14h-84q-6-2 4-2z" fill="#fff"/><g class="dronc" stroke="#14201a" stroke-width="3.5" stroke-linejoin="round"><ellipse cx="146" cy="-150" rx="38" ry="5" fill="#fff"/><ellipse cx="274" cy="-150" rx="38" ry="5" fill="#fff"/><path d="M146 -150v18M274 -150v18" /><path d="M130 -132H290V-116H130z" fill="#b4bcc4"/><path d="M182 -140q28-20 56 0v8h-56z" fill="#14201a"/><path d="M180 -114H240V-70H180z" fill="#c49a6c"/><path d="M210 -114V-70" stroke="#7a4a30" stroke-width="6"/></g><path d="M0 150H110V210H0zM310 150H420V210H310z" fill="#8f6b47" stroke="#14201a" stroke-width="3"/><path d="M0 186H420V210H0z" fill="#3d8fce" opacity=".7"/><path d="M96 142Q210 196 324 142V154Q210 210 96 154z" fill="#c49a6c" stroke="#14201a" stroke-width="3"/><g class="tiembla"><path d="M154 104H226V146H154z" fill="#1f5bd0" stroke="#14201a" stroke-width="3"/><path d="M226 118H248L260 132V146H226z" fill="#d7262c" stroke="#14201a" stroke-width="3"/><circle cx="174" cy="150" r="10" fill="#14201a"/><circle cx="240" cy="150" r="10" fill="#14201a"/></g><path d="M282 70l18-16M210 60V36M136 74l-18-16" stroke="#d7262c" stroke-width="6" stroke-linecap="round"/></svg></div>
        <div class="cont"><h2>Inventos</h2><p>${t2('Elige el material, dale al botón y mira qué pasa. Aquí las cosas se rompen.', 'Pick a material, press the button and see what happens.')}</p>
        <div class="pie"><span class="est"><i class="si">★</i> ${suma(S.inventos)}/24</span><button class="gordo" data-a="inventos">Probar inventos</button></div></div></section>
      <section class="puerta p-planta">
        <div class="escenita"><svg viewBox="0 -210 420 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 -188H420V-166H0z" fill="#5b6460" stroke="#14201a" stroke-width="4"/><path d="M0 -177H420" stroke="#14201a" stroke-width="2.5" stroke-dasharray="4 18"/><g class="garra" stroke="#14201a" stroke-width="4" stroke-linejoin="round"><path d="M176 -196H244V-158H176z" fill="#ff6a1f"/><path d="M210 -158V-108" stroke-width="9"/><path d="M188 -108H232V-90H188z" fill="#8d959e"/><path d="M190 -90q-26 22-16 52M230 -90q26 22 16 52" fill="none" stroke-width="9" stroke-linecap="round"/><g transform="translate(162,-92) scale(.4)">${DIB.lata}</g></g><g class="pasa"><g transform="translate(20,20) scale(.42)">${DIB.botella}</g><g transform="translate(130,20) scale(.42)">${EXTRA.caja}</g><g transform="translate(240,20) scale(.42)">${EXTRA.vino}</g></g><path d="M0 122H420V146H0z" fill="#14201a"/><path class="rayas" d="M-40 134H460" stroke="#ffd23f" stroke-width="6" stroke-dasharray="22 18"/>${[['#ffd23f', 40], ['#1f5bd0', 120], ['#1f8a4c', 200], ['#ff6a1f', 280], ['#5b6460', 360]].map(([c, x]) => `<path d="M${x - 26} 164h60l-6 60h-48z" fill="${c}" stroke="#14201a" stroke-width="3"/>`).join('')}</svg></div>
        <div class="cont"><h2>Planta</h2><p>${t2('La cinta no para. Lanza cada cosa a su contenedor antes de que caiga al vertedero.', 'The belt never stops. Send each thing to the right bin.')}</p>
        <div class="pie"><span class="est"><i class="si">★</i> ${suma(S.planta)}/9</span><button class="gordo" data-a="planta">Empezar turno</button></div></div></section>
      <button class="cajon album-c" data-a="album"><span class="tiras">${Object.keys(MAT).map(k => `<i class="${S.cromos[k] ? '' : 'no'}" style="${S.cromos[k] ? B.swatchStyle(MAT[k]) : ''}"></i>`).join('')}</span>${t2(`Álbum de materiales: ${nc} de ${Object.keys(MAT).length}`, 'Material cards')}</button>
      <a class="cajon lab-c" href="../index.html"><span class="carpeta">ID</span>${t2(l ? `Laboratorio: sigue con «${l.es}» (paso ${l.paso})` : 'Laboratorio: haz tu Material ID card', 'Lab: this is the card you hand in')}</a>
    </div>`;
  }

  /* ============================================================= CASOS */
  const valor = (m, e) => e === 'agua' ? (m.densidad < 1 ? 'flota' : 'hunde') : m[e];
  // ensayos que necesita, en el peor de los casos, quien elige siempre el mejor sin saber quién es (da igual el culpable)
  function minimo(mats) {
    const memo = {};
    const f = q => {
      if (q.length < 2) return 0; const c = q.join(); if (memo[c] != null) return memo[c]; let m = 9;
      ENS.forEach(e => { const g = {}; q.forEach(k => { (g[valor(MAT[k], e.id)] = g[valor(MAT[k], e.id)] || []).push(k); }); const v = Object.values(g); if (v.length > 1) m = Math.min(m, 1 + Math.max(...v.map(f))); });
      return (memo[c] = m);
    };
    return f(mats.slice().sort());
  }
  function listaCasos() {
    return `<div class="marco"><div class="cab"><h2>Casos abiertos <small lang="en">Open cases</small></h2><p>El culpable cambia cada vez que juegas. <span lang="en">The culprit changes every time you play.</span></p></div>
      <div class="carpetas">${J.casos.map((c, k) => { const ab = abiertoCaso(k); return `<button class="carp" data-a="caso" data-k="${k}" ${ab ? '' : 'disabled'} style="--k:${k}"><span class="num">${k + 1}</span>${t2(c.es, c.en)}<span class="quien">${c.sos.slice(0, 5).map(s => cara(s[0])).join('')}${c.sos.length > 5 ? `<em>+${c.sos.length - 5}</em>` : ''}</span>${ab ? est(+S.casos[c.id] || 0) : '<span class="cerrado">Resuelve el anterior</span>'}</button>`; }).join('')}</div></div>`;
  }
  function abrirCaso(k) {
    const c = J.casos[k], ant = P.id === 'caso' && P.k === k ? P.culp : null, culp = azar(c.culp.filter(x => x !== ant));
    const min = minimo(c.sos.map(s => s[3]));
    ir({ id: 'caso', k, c, culp, sos: mezcla(c.sos.map((s, i) => ({ i, n: s[0], o: s[1], oen: s[2], mat: s[3] }))), hechos: {}, fuera: {}, marcas: {}, fallos: 0, min, pilas: Math.min(7, min + 1), ens: null, fase: 'elige', msg: null, ayuda: 0 });
  }
  const nombreMat = (k, en) => minus(corto(en ? MAT[k].en : MAT[k].es));
  const quedan = () => P.sos.filter(s => !P.fuera[s.i]);
  const compatible = (mat, e) => valor(MAT[mat], e) === P.hechos[e];
  const tachables = () => quedan().filter(s => !Object.keys(P.hechos).every(e => compatible(s.mat, e)));
  function pantallaCaso() {
    const { c } = P, gastadas = Object.keys(P.hechos).length, q = quedan(), solo = q.length === 1, tachar = P.fase === 'tachar';
    const f = P.hechos[P.ens] ? J.frase[P.ens][P.hechos[P.ens]] : null;
    const guia = P.fase === 'elige' ? (solo ? ['Solo queda alguien en la lista. ¡Acusa!', 'Only one suspect left. Accuse!'] : P.pilas - gastadas > 0 ? ['Elige el ensayo que más sospechosos vaya a descartar', 'Choose the test that will rule out the most suspects'] : ['Te has quedado sin pilas: mira las pistas y acusa', 'No batteries left: look at the clues and accuse'])
      : P.fase === 'ensayo' ? J.consignas[P.ens] : ['Toca a quien ya no puede ser y pulsa «Tachar»', 'Tap everyone who can’t be guilty, then cross them out'];
    return `<div class="caso fase-${P.fase}">
      <section class="hoja mesa">
        <div class="cab-caso"><h2>${esc(c.es)} <small lang="en">${esc(c.en)}</small></h2>
          <span class="pilas" title="Pilas: cada ensayo gasta una"><b>Pilas</b>${Array.from({ length: P.pilas }, (_, i) => `<i class="${i < P.pilas - gastadas ? 'si' : ''}"></i>`).join('')}</span>
          <span class="lupas" title="Fallos permitidos"><b>Fallos</b>${[0, 1, 2].map(i => `<i class="${i < P.fallos ? 'no' : ''}">✕</i>`).join('')}</span></div>
        <div class="aparatos">${ENS.map(e => { const r = P.hechos[e.id]; return `<button class="ap${P.ens === e.id ? ' sel' : ''}${r ? ' hecho' : ''}" data-a="ensayo" data-e="${e.id}" ${r || P.fase === 'tachar' || solo || P.pilas - gastadas <= 0 ? 'disabled' : ''}><span class="ico">${e.icono}</span>${t2(e.es, e.en)}${r ? `<em>${esc(D.ensayos.find(x => x.id === e.id).resultados.find(x => x.id === r)[e.id === 'conductor' || e.id === 'doblar' ? 'det' : 'es'].es || resu(e.id, r))}</em>` : ''}</button>`; }).join('')}</div>
        <div class="escena${P.ens ? '' : ' vacia'}" id="escena">${P.ens ? `<div class="stage-box">${B.escenaSVG(P.ens, muestra(), true)}</div>` : `<div class="cuento"><div class="sobre"><svg viewBox="0 0 160 130" aria-hidden="true"><path d="M20 20H140V122H20z" fill="#fbf8ef" stroke="#14201a" stroke-width="3"/><path d="M20 20H140V40H20z" fill="#d7262c" stroke="#14201a" stroke-width="3"/><path d="M56 102l10-34 30-10 18 26-16 22z" fill="#9aa4b0" stroke="#14201a" stroke-width="3" stroke-linejoin="round"/><text x="86" y="92" text-anchor="middle" font-family="Big Shoulders Stencil,sans-serif" font-weight="900" font-size="30" fill="#14201a">?</text></svg></div><div><p>${esc(c.txt.es)}</p><p lang="en">${esc(c.txt.en)}</p></div></div>`}</div>
        <div class="consigna ${P.fase}"><span>${esc(guia[0])}<small lang="en">${esc(guia[1])}</small></span>${P.fase === 'ensayo' ? '<button class="bt" data-a="auto">Hacerlo automático</button>' : ''}</div>
        ${f ? `<p class="hallazgo">El material de la muestra <b>${esc(f[0])}</b>. <span lang="en">${esc(mayus(f[1]))}.</span></p>` : ''}
      </section>
      <section class="sospechosos">
        <div class="cab-sos"><h3>Sospechosos <small lang="en">Suspects</small></h3><span>${q.length} de ${P.sos.length}</span></div>
        <div class="fichas n${P.sos.length}">${P.sos.map((s, k) => { const x = P.fuera[s.i]; return `<div class="ficha${x ? ' fuera' : ''}${P.marcas[s.i] ? ' marca' : ''}" style="--g:${(k % 3 - 1) * .9}deg">
          <button class="cuerpo" data-a="ficha" data-i="${s.i}" ${x || !tachar ? 'disabled' : ''} aria-pressed="${!!P.marcas[s.i]}">${cara(s.n)}<span class="dat"><b>${esc(s.n)}</b><span>${esc(s.o)} <i lang="en">${esc(s.oen)}</i></span><span class="mat"><i class="mu" style="${B.swatchStyle(MAT[s.mat])}"></i>${esc(corto(MAT[s.mat].es))} <i lang="en">${esc(corto(MAT[s.mat].en))}</i></span></span>${x ? `<em class="motivo">${esc(x === 'coartada' ? 'Coartada' : ENS.find(e => e.id === x).es)}</em>` : ''}</button>
          ${x ? '' : `<button class="info" data-a="pista" data-m="${s.mat}" aria-label="Pista sobre ${esc(corto(MAT[s.mat].es))}">i</button>${tachar ? '' : `<button class="acusar" data-a="acusar" data-i="${s.i}" ${gastadas ? '' : 'disabled'}>Acusar</button>`}`}</div>`; }).join('')}</div>
        ${P.msg ? `<div class="bocadillo ${P.msg.t}">${P.msg.h}</div>` : ''}
        ${tachar ? `<div class="barra"><button class="gordo" data-a="tachar">${Object.keys(P.marcas).length ? `Tachar (${Object.keys(P.marcas).length})` : 'No se puede tachar a nadie'}</button></div>` : ''}
      </section></div>`;
  }
  const resu = (e, r) => ENS.find(x => x.id === e).resultados.find(x => x.id === r).es;
  const muestra = () => ({ id: 'x', matId: 'x', oculto: true, m: MAT[P.culp], v: Object.assign({}, MAT[P.culp], { agua: valor(MAT[P.culp], 'agua') }) });
  function montar() {   // el aparato, listo para usarlo con el ratón o el dedo
    const e = $('#escena'), yo = viva, ens = P.ens; if (!e || P.fase !== 'ensayo') return;
    const auto = document.createElement('button'); auto.dataset.a = 'autoRig'; auto.id = 'rigAuto'; auto.hidden = true; e.appendChild(auto);
    B.attachLabRig(e, ens, muestra(), res => { if (yo !== viva) return; P.hechos[ens] = res; P.fase = 'tachar'; P.marcas = {}; P.ayuda = 0; P.msg = null; congela(); });
  }
  function congela() {   // repinta sin tocar el aparato, que se queda como ha acabado
    const vieja = $('#escena'); pintar(true); const nueva = $('#escena'); if (vieja && nueva) nueva.replaceWith(vieja);
  }
  function tacha() {
    const m = P.sos.filter(s => P.marcas[s.i]), tocan = tachables(), mal = m.filter(s => !tocan.includes(s)), bien = m.filter(s => tocan.includes(s));
    bien.forEach(s => { P.fuera[s.i] = Object.keys(P.hechos).find(e => !compatible(s.mat, e)); });
    P.marcas = {}; const faltan = tachables().length;
    if (mal.length) {
      const s = mal[0], f = J.frase[P.ens][P.hechos[P.ens]]; P.fallos++; SFX.buzzWrong();
      P.msg = { t: 'mal', h: `<b>${esc(s.n)} sigue en la lista.</b> ${esc(mayus(corto(MAT[s.mat].es)))}: también ${esc(f[0].replace(/:.*/, ''))}, igual que la muestra.<span lang="en">${esc(corto(MAT[s.mat].en))}: ${esc(f[1].replace(/:.*/, ''))} too, just like the sample.</span>` };
      if (P.fallos >= 3) { congela(); return finCaso(false); }
    } else if (faltan) {
      P.ayuda++; SFX.click();
      const uno = tachables()[0];
      P.msg = { t: 'pista', h: P.ayuda > 1 ? `<b>Fíjate en ${esc(uno.n)}.</b> ${esc(MAT[uno.mat].pista.es)}<span lang="en">${esc(MAT[uno.mat].pista.en)}</span>` : `<b>${bien.length ? 'Bien, pero aún puedes' : 'Mira otra vez: puedes'} tachar a ${faltan} más con esta prueba.</b><span lang="en">You can still cross out ${faltan} more.</span>` };
    } else {
      SFX.stampOk(); P.fase = 'elige'; const q = quedan().length;
      P.msg = m.length ? { t: 'bien', h: `<b>${m.length === 1 ? 'Una persona menos.' : m.length + ' menos.'}</b> ${q === 1 ? 'Ya lo tienes.' : `Quedan ${q}.`}<span lang="en">${q === 1 ? 'You’ve got it.' : q + ' left.'}</span>` } : { t: 'pista', h: '<b>Exacto: esta prueba no descarta a nadie.</b> ¿Cuál los separa mejor?<span lang="en">Right: this test rules nobody out. Which one separates them better?</span>' };
    }
    congela();
  }
  async function acusa(i) {
    const s = P.sos.find(x => x.i === i);
    if (s.mat === P.culp) return finCaso(true, s);
    P.fallos++; SFX.buzzWrong(); FX.shake($('.caso'));
    const e = Object.keys(P.hechos).find(x => !compatible(s.mat, x));
    P.msg = { t: 'mal', h: e ? `<b>${esc(s.n)} no puede ser.</b> El material de la muestra ${esc(J.frase[e][P.hechos[e]][0])}. Con el de ${esc(s.n)} no sale eso.<span lang="en">It can’t be ${esc(s.n)}. The sample: ${esc(J.frase[e][P.hechos[e]][1])}.</span>` : `<b>${esc(s.n)} tiene coartada.</b> Encajaba, pero no era la única persona: haz otra prueba antes de acusar.<span lang="en">${esc(s.n)} has an alibi. Test more before you accuse.</span>` };
    if (!e) P.fuera[s.i] = 'coartada';
    if (P.fallos >= 3) { congela(); return finCaso(false); }
    congela();
  }
  function finCaso(ok, s) {
    s = s || P.sos.find(x => x.mat === P.culp); const m = MAT[P.culp], hechos = Object.keys(P.hechos), n = hechos.length;
    const suerte = ok && P.sos.filter(x => Object.keys(P.hechos).every(e => compatible(x.mat, e)) && P.fuera[x.i] !== 'coartada').length > 1;
    const nE = !ok ? 0 : P.fallos === 0 && n <= P.min && !suerte ? 3 : P.fallos <= 1 ? 2 : 1;
    const r = ok ? premiar('casos', P.c.id, nE, [P.culp]) : null;
    const fr = hechos.slice(0, 3).map(e => J.frase[e][P.hechos[e]]);
    const en = `It was ${s.n}’s ${s.oen}! The sample is ${nombreMat(P.culp, 1)} because ${fr.map(f => f[1]).join(' and ')}.`;
    if (ok) { SFX.levelUp(); FX.confetti(); } else SFX.buzzWrong();
    ventana(`<div class="fin ${ok ? 'ok' : 'ko'}">
      <span class="sello">${ok ? 'Resuelto' : 'Caso frío'}</span>${ok ? est(nE) : ''}
      <div class="culpable">${cara(s.n)}<span class="trozo" style="${B.swatchStyle(m)}"></span></div>
      <h2>${ok ? `Era de ${esc(s.n)} (${esc(s.o)})` : `Se te ha escapado: era de ${esc(s.n)}`}</h2>
      <p>La muestra es <b>${esc(nombreMat(P.culp))}</b>${fr.length ? ' porque ' + esc(fr.map(f => f[0].replace(/:.*/, '')).join(' y ')) : ''}.</p>
      <p class="en" lang="en">${esc(en)}</p>
      ${ok && nE < 3 ? `<p class="nota">${suerte ? 'Has acertado, pero aún podía ser alguien más. Para 3 estrellas, descarta a todos los demás antes de acusar.' : `Para 3 estrellas: ningún fallo y ${P.min} ensayos como mucho (has hecho ${n}).`}</p>` : ''}
      ${r ? htmlPremio(r) : ''}
      <div class="acc">${voz(en)}<button class="gordo claro" data-a="caso" data-k="${P.k}">Otra vez, con otro culpable</button>${ok && P.k + 1 < J.casos.length ? `<button class="gordo" data-a="caso" data-k="${P.k + 1}">Siguiente caso →</button>` : '<button class="gordo" data-a="casos">Ver los casos</button>'}</div></div>`);
  }

  /* ============================================================= INVENTOS */
  function listaInventos() {
    return `<div class="marco"><div class="cab"><h2>Banco de inventos <small lang="en">Test bench</small></h2><p>Equivocarse también enseña: prueba lo que crees que se va a romper. <span lang="en">Break things. It’s how you learn.</span></p></div>
      <div class="planos">${INV.map((v, k) => `<button class="plano" data-a="invento" data-k="${k}" style="--k:${k}"><span class="mini-esc"><svg viewBox="0 0 560 300" aria-hidden="true">${v.dibujo(MAT.porcelana, 'fill="#fbf8ef"')}</svg></span><span class="pp">${t2(v.es, v.en)}${est(+S.inventos[v.id] || 0)}</span></button>`).join('')}</div></div>`;
  }
  const lienzo = (v, mat) => { const m = MAT[mat]; return `<svg viewBox="0 0 560 300" role="img" aria-label="${esc(v.es)}"><defs>${m ? B.buildSpecimenDefs(m, 'inv') : ''}</defs>${v.dibujo(m || MAT.porcelana, m ? 'fill="url(#inv)"' : 'fill="#ffffff" fill-opacity=".35" stroke-dasharray="7 6"')}</svg><canvas class="fx-layer" width="560" height="300" aria-hidden="true"></canvas>`; };
  function pantallaInvento() {
    const v = P.v;
    return `<div class="invento"><section class="hoja obra"><div class="cab-caso"><h2>${esc(v.es)} <small lang="en">${esc(v.en)}</small></h2><span class="intentos">Pruebas: <b>${P.n}</b></span></div>
        <div class="escena" id="escena"><div class="stage-box">${lienzo(v, P.mat)}</div></div>
        <div class="parte">${P.res ? `<div class="veredicto ${P.res.ok ? 'ok' : 'ko'}"><b>${P.res.ok ? '¡Funciona!' : 'No aguanta'}</b><span>${esc(P.res.es)}<small lang="en">${esc(P.res.en)}</small></span></div>` : `<div class="encargo"><p>${esc(v.txt.es)}</p><p lang="en">${esc(v.txt.en)}</p></div>`}</div></section>
      <section class="estante">${P.fase === 'porque' ? `<h3>¿Por qué ha funcionado? <small lang="en">Why did it work?</small></h3><p class="frase-g">${esc(mayus(corto(MAT[P.mat].es)))} sirve porque…<small lang="en">${esc(mayus(corto(MAT[P.mat].en)))} works because…</small></p>
          <div class="motivos">${P.cl.map((c, k) => `<button class="motivo-b${P.mal[k] ? ' mal' : ''}" data-a="porque" data-k="${k}" ${P.mal[k] ? 'disabled' : ''}>${t2(c.es, c.en)}</button>`).join('')}</div>`
        : `<h3>Estantería <small lang="en">Shelf</small></h3><div class="mats">${P.opc.map(k => { const r = P.vistos[k]; return `<button class="matb${P.mat === k ? ' sel' : ''}${r === false ? ' no' : ''}" data-a="mat" data-m="${k}" ${P.fase === 'anima' ? 'disabled' : ''}><i style="${B.swatchStyle(MAT[k])}"></i>${t2(corto(MAT[k].es), corto(MAT[k].en))}</button>`; }).join('')}</div>
          <button class="gordo grande" data-a="probar" ${!P.mat || P.fase === 'anima' || P.res ? 'disabled' : ''}>${P.fase === 'anima' ? 'Probando…' : P.res ? 'Prueba con otro material' : P.mat ? '¡Probar!' : 'Elige un material'}</button>`}</section></div>`;
  }
  function abrirInvento(k) { const v = INV[k]; ir({ id: 'invento', k, v, opc: mezcla(v.opc), cl: mezcla(v.claves), mal: {}, mat: null, n: 0, res: null, vistos: {}, fase: 'elige' }); }
  async function probar() {
    const yo = viva, e = $('#escena'), svg = $('svg', e), m = MAT[P.mat]; P.fase = 'anima'; P.n++;
    $$('.estante button').forEach(b => { b.disabled = true; }); $('[data-a="probar"]').textContent = 'Probando…';
    const rapido = quieto() ? .02 : 1;
    const ctx = {
      SFX, $: q => svg.querySelector(q), shake: () => { if (!quieto()) FX.shake(e); }, fx: (t, x, y, n, c) => { if (!quieto()) FX.spawnStage(e, t, x, y, n, c); }, espera: ms => espera(ms * rapido),
      anim(q, marcos, ms, o = {}) {
        const el = svg.querySelector(q); if (!el) return Promise.resolve();
        el.style.transformBox = 'view-box'; if (o.origen) el.style.transformOrigin = o.origen; else el.style.transformOrigin = 'center';
        if (!o.origen && /rotate|scale|skew/.test(JSON.stringify(marcos))) { const b = el.getBBox(); el.style.transformOrigin = `${b.x + b.width / 2}px ${b.y + b.height / 2}px`; }
        const a = el.animate(marcos, { duration: ms * rapido, fill: 'forwards', easing: o.curva || 'ease-in-out' }); return Promise.race([a.finished, espera(ms * rapido + 400)]);
      },
      tween: (ms, f) => new Promise(ok => { const t0 = performance.now(), d = ms * rapido, paso = t => { if (yo !== viva) return ok(); const u = Math.min(1, Math.max(0, (t - t0) / d)); f(u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); u < 1 ? requestAnimationFrame(paso) : ok(); }; requestAnimationFrame(paso); })
    };
    const r = await P.v.prueba(ctx, m); if (yo !== viva) return;
    r.ok = P.v.vale(m); P.res = r; P.vistos[P.mat] = r.ok; if (r.ok) SFX.stampOk();
    P.fase = r.ok ? 'porque' : 'elige'; congela();
  }
  function porque(k) {
    if (!P.cl[k].ok) { P.mal[k] = 1; SFX.buzzWrong(); aviso('Ese no es el motivo: piensa en lo que ha pasado en la prueba'); return congela(); }
    const fallos = Object.keys(P.mal).length, nE = Math.max(1, 4 - P.n - (fallos ? 1 : 0)), buenos = P.v.opc.filter(x => P.v.vale(MAT[x])), r = premiar('inventos', P.v.id, Math.min(3, nE), [P.mat]);
    const en = `${mayus(corto(MAT[P.mat].en))} works because ${P.cl[k].en}.`, otros = buenos.filter(x => x !== P.mat);
    SFX.levelUp(); FX.confetti();
    ventana(`<div class="fin ok"><span class="sello">Funciona</span>${est(Math.min(3, nE))}<h2>${esc(P.v.es)}</h2>
      <p><b>${esc(mayus(corto(MAT[P.mat].es)))}</b> sirve porque ${esc(P.cl[k].es)}.</p><p class="en" lang="en">${esc(en)}</p>
      ${otros.length ? `<p class="nota">También habría valido: ${esc(otros.map(x => nombreMat(x)).join(', '))}.</p>` : '<p class="nota">Era el único de la estantería que servía.</p>'}
      ${htmlPremio(r)}<div class="acc">${voz(en)}<button class="gordo claro" data-a="inventos">Ver inventos</button>${P.k + 1 < INV.length ? `<button class="gordo" data-a="invento" data-k="${P.k + 1}">Siguiente invento →</button>` : ''}</div></div>`);
  }

  /* ============================================================= PLANTA */
  const BINS = ['amarillo', 'azul', 'verde', 'punto', 'resto'];
  function listaTurnos() {
    return `<div class="marco"><div class="cab"><h2>Planta de reciclaje <small lang="en">Recycling plant</small></h2><p>Arrastra cada objeto a su contenedor, o tócalo y elige con las teclas 1 a 5. <span lang="en">Drag each item to its bin, or use keys 1 to 5.</span></p></div>
      <div class="turnos">${J.planta.turnos.map((t, k) => { const ab = abiertoTurno(k); return `<button class="turno t${k}" data-a="turno" data-k="${k}" ${ab ? '' : 'disabled'}><svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="${['#cfeaf2', '#f6b26b', '#14283a'][k]}"/><circle cx="${[46, 100, 154][k]}" cy="${[36, 62, 32][k]}" r="16" fill="${['#ffd23f', '#d7262c', '#fbf8ef'][k]}"/><path d="M0 110V70h34V46l26 16V46l26 16V46l26 16v-32h14v40h74v40z" fill="#14201a"/><g fill="#ffd23f"><rect x="16" y="80" width="12" height="10"/><rect x="52" y="80" width="12" height="10"/><rect x="88" y="80" width="12" height="10"/><rect x="146" y="82" width="12" height="10"/></g></svg>${t2(t.es, t.en)}<span class="subt">${esc(t.sub.es)}<small lang="en">${esc(t.sub.en)}</small></span>${ab ? est(+S.planta[t.id] || 0) : '<span class="cerrado">Termina el turno anterior</span>'}${S.record[t.id] ? `<span class="rec">Récord: ${+S.record[t.id]} puntos</span>` : ''}</button>`; }).join('')}</div></div>`;
  }
  function pantallaTurno() {
    return `<div class="planta"><div class="marcador"><span>${esc(P.t.es)}</span><span>Puntos <b id="mPts">0</b></span><span>Racha <b id="mRacha">0</b></span><span>Quedan <b id="mQuedan">${P.t.n}</b></span><span class="esp"></span><span class="vidas" id="mVidas"></span></div>
      <div class="cinta" id="cinta"><svg class="nave" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><g fill="#f6d9a8" stroke="#14201a" stroke-width="4">${[60, 230, 820, 990].map(x => `<path d="M${x} 50h130v92h-130z"/><path d="M${x + 65} 50v92M${x} 96h130" fill="none"/>`).join('')}</g><path d="M0 20H1200" stroke="#14201a" stroke-width="18"/><path d="M0 20H1200" stroke="#5b6460" stroke-width="10"/><path d="M455 24V60M745 24V60" stroke="#14201a" stroke-width="5"/><path d="M410 60H790V128H410z" fill="#fbf8ef" stroke="#14201a" stroke-width="5"/><text x="600" y="108" text-anchor="middle" font-family="Big Shoulders Stencil,sans-serif" font-weight="900" font-size="40" fill="#14201a">SEPARA Y ACERTARÁS</text></svg><div class="goma"></div><div class="boca"><span>Vertedero<small lang="en">Landfill</small></span></div><div class="dicho" id="dicho"></div></div>
      <div class="bins">${BINS.map((id, k) => { const c = D.contenedores.find(x => x.id === id); return `<button class="binb" data-a="bin" data-b="${id}"><span class="tecla">${k + 1}</span>${B.binSVG(c)}${t2(c.es.replace('Contenedor de resto', 'Resto').replace('Contenedor ', '').replace(/^./, x => x.toUpperCase()), c.en.replace(' container', ''))}</button>`; }).join('')}</div>
      <div class="cuenta" id="cuenta"></div></div>`;
  }
  function abrirTurno(k) {
    const t = J.planta.turnos[k], bolsa = J.planta.bolsas[t.abre ? 'todo' : 'facil'], cola = [];
    while (cola.length < t.n) { for (const x of mezcla(bolsa)) if (cola.length < t.n && x !== cola[cola.length - 1]) cola.push(x); }
    ir({ id: 'turno', k, t, cola, cosas: [], pts: 0, racha: 0, mejor: 0, bien: 0, total: 0, vidas: 5, errores: [], bienMat: [], fin: false, uid: 0 });
    correTurno();
  }
  const marcador = () => { $('#mPts').textContent = P.pts; $('#mRacha').textContent = P.racha; $('#mQuedan').textContent = P.cola.length + P.cosas.length; $('#mVidas').innerHTML = `Avisos ${[0, 1, 2, 3, 4].map(i => `<i class="${i < P.vidas ? 'si' : ''}">♻</i>`).join('')}`; };
  async function correTurno() {
    const yo = viva, cu = $('#cuenta'); marcador();
    for (const n of ['3', '2', '1', '¡Ya!']) { cu.textContent = n; cu.classList.remove('late'); void cu.offsetWidth; cu.classList.add('late'); SFX.click(); await espera(quieto() ? 120 : 620); if (yo !== viva) return; }
    cu.remove(); let ant = performance.now(), falta = 0;
    const paso = ahora => {
      if (yo !== viva || P.fin) return;
      const dt = Math.min(.05, (ahora - ant) / 1000); ant = ahora;
      const ci = $('#cinta'), W = ci.clientWidth, lado = Math.min(ci.clientHeight * .62, W * .3, 240), esc_ = Math.max(.55, W / 1300), vel = P.t.vel * esc_, ultimo = P.cosas.length ? Math.min(...P.cosas.map(c => c.x)) : 1e9;
      ci.style.setProperty('--lado', lado + 'px');
      falta -= dt;
      if (P.cola.length && (falta <= 0 || (!P.cosas.length && falta < P.t.cada - .5)) && ultimo > lado * .55) { meter(P.cola.shift(), -lado * .8); falta = P.t.cada; }
      P.cosas.forEach(c => { if (!c.mano) { c.x += vel * dt; pon(c); } });
      P.cosas.filter(c => !c.mano && c.x > W - lado * .9).forEach(c => { sale(c, 'cae'); fallo(c, null); });
      $('.goma').style.backgroundPositionX = ((parseFloat($('.goma').style.backgroundPositionX) || 0) + vel * dt) + 'px';
      const prim = primera(); P.cosas.forEach(c => c.el.classList.toggle('prim', c === (P.sel && P.cosas.includes(P.sel) ? P.sel : prim)));
      if (P.vidas <= 0 || (!P.cola.length && !P.cosas.length)) return finTurno();
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  const primera = () => P.cosas.filter(c => !c.mano).sort((a, b) => b.x - a.x)[0];
  const pon = c => { c.el.style.transform = `translate(${c.x}px,${c.y || 0}px)`; };
  function meter(id, x) {
    const el = document.createElement('button'), c = J.planta.cosas[id], o = { id, x, el, u: P.uid++ };
    el.className = 'cosa' + (c.abre ? ' junta' : ''); el.setAttribute('aria-label', c.es); el.innerHTML = dibCosa(id) + `<span class="et">${esc(c.es)}<small lang="en">${esc(c.en)}</small></span>${c.abre ? '<span class="ab">Ábrelo</span>' : ''}`;
    $('#cinta').appendChild(el); P.cosas.push(o); pon(o); if (!c.abre) P.total++;
    let p0 = null;
    el.addEventListener('pointerdown', ev => { if (P.fin || ev.button > 0) return; ev.preventDefault(); p0 = { x: ev.clientX, y: ev.clientY, ox: o.x }; o.mano = true; P.sel = o; try { el.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ } el.classList.add('cogida'); });
    el.addEventListener('pointermove', ev => { if (!p0) return; o.x = p0.ox + ev.clientX - p0.x; o.y = ev.clientY - p0.y; pon(o); const b = binEn(ev); $$('.binb').forEach(q => q.classList.toggle('abierto', q === b)); });
    const suelta = ev => {
      if (!p0) return; const mov = Math.hypot(ev.clientX - p0.x, ev.clientY - p0.y), b = ev.type === 'pointerup' ? binEn(ev) : null, ox = p0.ox; p0 = null; o.mano = false; el.classList.remove('cogida'); $$('.binb').forEach(q => q.classList.remove('abierto'));
      if (!P.cosas.includes(o) || P.fin) return;
      if (mov < 12) { o.y = 0; pon(o); if (c.abre) abre(o); return; }
      if (b) return tira(o, b.dataset.b);
      o.x = Math.min(ox, o.x); o.y = 0; pon(o);
    };
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
    return o;
  }
  const binEn = ev => $$('.binb').find(b => { const r = b.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top - 26 && ev.clientY <= r.bottom + 30; });
  function sale(c, cls, b) {
    P.cosas = P.cosas.filter(x => x !== c); if (P.sel === c) P.sel = null; c.el.style.pointerEvents = 'none';
    if (cls === 'cae' || !b) { c.el.classList.add('cae'); c.el.style.transform = `translate(${c.x + 90}px,70px) rotate(50deg) scale(.6)`; }
    else { const r = b.getBoundingClientRect(), q = $('#cinta').getBoundingClientRect(), w = c.el.offsetWidth; c.el.classList.add('vuela'); c.el.style.transform = `translate(${r.left - q.left + r.width / 2 - w / 2}px,${r.top - q.top - c.el.offsetTop}px) scale(.35)`; b.classList.add('abierto'); setTimeout(() => b.classList.remove('abierto'), 380); }
    setTimeout(() => c.el.remove(), 420);
  }
  function dicho(html, cls) { const d = $('#dicho'); if (!d) return; d.className = 'dicho ver ' + cls; d.innerHTML = html; clearTimeout(dicho.t); dicho.t = setTimeout(() => d.classList.remove('ver'), cls === 'mal' ? 4200 : 1100); }
  const nomBin = id => { const c = D.contenedores.find(x => x.id === id); return { es: minus(c.es), en: minus(c.en) }; };
  function fallo(c, bin) {
    const q = J.planta.cosas[c.id]; P.racha = 0; P.vidas--; SFX.buzzWrong(); if (q.abre) P.total++;
    const donde = q.a.length ? q.a.map(nomBin) : null;
    const ex = q.abre ? { es: `Primero hay que separarlo: ${q.abre.map(x => J.planta.cosas[x].es + ' → ' + nomBin(J.planta.cosas[x].a[0]).es).join(' y ')}.`, en: `Take it apart first: ${q.abre.map(x => J.planta.cosas[x].en + ' → ' + nomBin(J.planta.cosas[x].a[0]).en).join(' and ')}.` }
      : { es: `Va al ${donde.map(d => d.es.replace('contenedor de ', '').replace('contenedor ', '')).join(' o al ')}.${q.trampa ? ' ' + q.trampa.es : ''}`, en: `It goes to the ${donde.map(d => d.en).join(' or the ')}.${q.trampa ? ' ' + q.trampa.en : ''}` };
    P.errores.push({ id: c.id, bin, ex }); dicho(`<b>${esc(mayus(q.es))}.</b> ${esc(ex.es)}<small lang="en">${esc(ex.en)}</small>`, 'mal'); marcador();
  }
  function abre(c) {
    const q = J.planta.cosas[c.id]; P.cosas = P.cosas.filter(x => x !== c); c.el.remove(); SFX.binLid(); P.pts += 20;
    const w = c.el.offsetWidth || 120; q.abre.forEach((id, k) => { meter(id, c.x - k * Math.max(w, 110) * .95); }); P.sel = null; marcador(); dicho('<b>¡Separado!</b> +20', 'ok');
  }
  function tira(c, bin) {
    const q = J.planta.cosas[c.id], b = $(`.binb[data-b="${bin}"]`), ok = q.a.includes(bin); c.y = c.y || 0; sale(c, 'vuela', b);
    if (!ok) { FX.shake(b); return fallo(c, bin); }
    P.bien++; P.racha++; P.mejor = Math.max(P.mejor, P.racha); const g = 50 + Math.min(10, P.racha) * 10; P.pts += g; P.bienMat.push(q.mat); SFX.stampOk(); dicho(`+${g}`, 'ok'); marcador();
  }
  function alBin(bin) { if (P.id !== 'turno' || P.fin) return; const c = P.sel && P.cosas.includes(P.sel) ? P.sel : primera(); if (c && !$('#cuenta')) tira(c, bin); }
  function finTurno() {
    P.fin = true; const ok = P.vidas > 0, pc = P.total ? P.bien / P.total : 0, nE = !ok ? 0 : pc >= .95 ? 3 : pc >= .82 ? 2 : 1;
    const r = ok ? premiar('planta', P.t.id, nE, P.bienMat) : null, rec = P.pts > (+S.record[P.t.id] || 0); if (rec) { S.record[P.t.id] = P.pts; guardar(); }
    if (ok) { SFX.levelUp(); FX.confetti(); }
    const unicos = [...new Map(P.errores.map(e => [e.id, e])).values()];
    ventana(`<div class="fin ${ok ? 'ok' : 'ko'}"><span class="sello">${ok ? 'Turno hecho' : 'Cinta parada'}</span>${ok ? est(nE) : ''}
      <h2>${P.pts} puntos${rec ? ' · récord' : ''}</h2><p>${P.bien} de ${P.total} objetos en su sitio. Mejor racha: ${P.mejor}.</p>
      ${unicos.length ? `<div class="repaso"><h3>Para la próxima <small lang="en">Next time</small></h3>${unicos.map(e => `<div><span class="di">${dibCosa(e.id)}</span><p><b>${esc(mayus(J.planta.cosas[e.id].es))}.</b> ${esc(e.ex.es)}<small lang="en">${esc(mayus(J.planta.cosas[e.id].en))}. ${esc(e.ex.en)}</small></p></div>`).join('')}</div>` : '<p class="nota">Ni un fallo.</p>'}
      ${r ? htmlPremio(r) : ''}<div class="acc"><button class="gordo claro" data-a="turno" data-k="${P.k}">Repetir turno</button>${ok && P.k + 1 < J.planta.turnos.length ? `<button class="gordo" data-a="turno" data-k="${P.k + 1}">Siguiente turno →</button>` : '<button class="gordo" data-a="planta">Volver a la planta</button>'}</div></div>`);
  }

  /* ============================================================= ÁLBUM */
  function album() {
    const n = Object.keys(S.cromos).length;
    return `<div class="marco"><div class="cab"><h2>Álbum de materiales <small lang="en">Material cards</small></h2><p>${n} de ${Object.keys(MAT).length}. Los que faltan son adivinanzas: gánalos jugando. <span lang="en">The missing ones are riddles.</span></p></div>
      <div class="cromos">${Object.keys(MAT).map(k => { const m = MAT[k], si = S.cromos[k]; return si ? `<button class="cromo" data-a="cromo" data-m="${k}" style="--c:${D.grupos[m.grupo].color}"><i style="${B.swatchStyle(m)}"></i>${t2(corto(m.es), corto(m.en))}</button>` : `<div class="cromo no"><i>?</i><p>${esc(m.pista.es)}<small lang="en">${esc(m.pista.en)}</small></p></div>`; }).join('')}</div></div>`;
  }
  function verCromo(k) {
    const m = MAT[k], g = D.grupos[m.grupo], obj = D.objetos.filter(o => o.piezas.some(p => p.mat === k)), en = `${mayus(corto(m.en))} is ${g.uno.en}. It is made from ${m.mp.en}.`;
    ventana(`<div class="fcromo" style="--c:${g.color}"><i class="gran" style="${B.swatchStyle(m)}"></i><div><h2>${esc(corto(m.es))} <small lang="en">${esc(corto(m.en))}</small></h2><p>${esc(mayus(g.uno.es))}, hecho de ${esc(m.mp.es)}.</p><p class="en" lang="en">${esc(en)}</p></div>
      <table>${ENS.map(e => { const f = J.frase[e.id][valor(m, e.id)]; return `<tr><th>${e.icono} ${esc(e.es)}</th><td>${esc(mayus(f[0]))}<small lang="en">${esc(mayus(f[1]))}</small></td></tr>`; }).join('')}<tr><th>Densidad</th><td>${String(m.densidad).replace('.', ',')} g/cm³</td></tr></table>
      ${obj.length ? `<p class="nota">Está en: ${esc(obj.map(o => minus(corto(o.es))).join(', '))}.</p>` : ''}
      <div class="acc">${voz(en)}<button class="gordo" data-a="cerrar">Cerrar</button></div></div>`, true);
  }

  /* ============================================================= ventanas, rutas y eventos */
  let pilaV = [];
  function ventana(html, encima) { const v = $('#velo'); if (encima && !v.hidden) pilaV.push(v.innerHTML); else pilaV = []; v.innerHTML = `<div class="dlg" role="dialog" aria-modal="true">${html}</div>`; v.hidden = false; v.dataset.suelta = encima ? 1 : ''; const b = $('.acc .gordo:last-child', v); if (b) b.focus({ preventScroll: true }); }
  function cerrarV() { const v = $('#velo'); if (pilaV.length) { v.innerHTML = pilaV.pop(); v.dataset.suelta = ''; return; } v.hidden = true; v.innerHTML = ''; }
  function ir(p) { viva++; P = p; pilaV = []; $('#velo').hidden = true; pintar(); scrollTo(0, 0); }
  function pintar(suave) {
    cabecera();
    $('#vista').className = suave ? 'suave' : '';
    $('#vista').innerHTML = { inicio, casos: listaCasos, caso: pantallaCaso, inventos: listaInventos, invento: pantallaInvento, planta: listaTurnos, turno: pantallaTurno, album }[P.id]();
    if (P.id === 'caso' && !suave) montar();
  }
  const A = {
    inicio: () => { const enJuego = (P.id === 'caso' && Object.keys(P.hechos).length) || P.id === 'turno'; ir({ id: enJuego ? { caso: 'casos', turno: 'planta' }[P.id] : { caso: 'casos', invento: 'inventos', turno: 'planta' }[P.id] || 'inicio' }); },
    casos: () => ir({ id: 'casos' }), inventos: () => ir({ id: 'inventos' }), planta: () => ir({ id: 'planta' }), album: () => ir({ id: 'album' }),
    caso: d => abrirCaso(+d.k), invento: d => abrirInvento(+d.k), turno: d => abrirTurno(+d.k),
    ensayo: d => { if (P.fase === 'tachar') return; P.ens = d.e; P.fase = 'ensayo'; P.msg = null; viva++; pintar(true); montar(); if (innerWidth < 900) $('#escena').scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    auto: () => { const b = $('#rigAuto'); if (b) b.click(); },
    ficha: d => { if (P.marcas[d.i]) delete P.marcas[d.i]; else P.marcas[d.i] = 1; P.msg = null; congela(); }, tachar: tacha, acusar: d => { if (P.fase === 'ensayo') { viva++; P.fase = 'elige'; P.ens = null; pintar(true); } acusa(+d.i); },
    pista: d => { P.msg = { t: 'pista', h: `<b>${esc(mayus(corto(MAT[d.m].es)))}.</b> ${esc(MAT[d.m].pista.es)}<span lang="en">${esc(MAT[d.m].pista.en)}</span>` }; congela(); },
    mat: d => { if (P.fase === 'anima') return; P.mat = d.m; P.res = null; pintar(true); }, probar, porque: d => porque(+d.k),
    bin: d => alBin(d.b), cromo: d => verCromo(d.m), cerrar: cerrarV, di: d => di(d.t),
    sonido: () => { SFX.toggle(); cabecera(); }, pantalla: () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
  };
  document.addEventListener('click', ev => {
    if (ev.target.id === 'velo' && ev.target.dataset.suelta) return cerrarV();
    const el = ev.target.closest('[data-a]'); if (!el || el.disabled || !A[el.dataset.a]) return;
    if (!['bin', 'tachar', 'porque', 'probar'].includes(el.dataset.a)) SFX.click();
    A[el.dataset.a](el.dataset);
  });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && $('#velo').dataset.suelta && !$('#velo').hidden) return cerrarV();
    if (P.id === 'turno' && /^[1-5]$/.test(ev.key)) alBin(BINS[+ev.key - 1]);
    if (P.id === 'turno' && ev.key === ' ') { const c = primera(); if (c && J.planta.cosas[c.id].abre) { ev.preventDefault(); abre(c); } }
  });
  window.juego = { P: () => P, S: () => S, minimo, valor, cosas: J.planta.cosas, tachables: () => tachables().map(s => s.i) };   // para las pruebas
  pintar();
})();
