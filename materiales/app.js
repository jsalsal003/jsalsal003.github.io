/* ===========================================================================
   LABORATORIO DE MATERIALES · programa
   Pasos: 1 objeto · 2 ¿de qué está hecho? · 3 ensayos · 4 ciclo de vida · Material ID card
   Guarda solo en este navegador (localStorage, clave labmat_v1). No envía nada a ningún sitio.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
(function () {
  'use strict';
  const D = window.LABMAT, DIB = window.LABMAT_DIBUJOS, KEY = 'labmat_v1';
  const MAT = D.materiales, ENS = D.ensayos, PROP = D.propiedades, CONT = D.contenedores;
  const DEMO = location.hash === '#proyector';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t2 = (es, en) => `<span class="t2"><b>${esc(es)}</b><small>${esc(en)}</small></span>`;
  const tx = o => t2(o.es, o.en);
  const ensayo = id => ENS.find(e => e.id === id);
  const resul = (eid, rid) => (ensayo(eid).resultados.find(r => r.id === rid) || { en: '?', es: '?', det: { en: '', es: '' } });
  const prop = id => PROP.find(p => p.id === id);
  const cont = id => CONT.find(c => c.id === id);
  const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const corto = s => String(s).replace(/\s*\(.*\)\s*$/, '');
  const minus = s => /^[A-Z]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
  const lista = (arr, y) => arr.length < 2 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' ' + y + ' ' + arr[arr.length - 1];
  const VALORES = ['luz', 'conductor', 'dureza', 'doblar', 'aplastar', 'iman', 'densidad', 'poco', 'noSeDobla'];
  const CORTO_DET = { conductor: true, doblar: true };   // en la tabla se ve «conductor», «elástico»…

  /* ------------------------------------------------------------- estado */
  const nuevo = () => ({
    v: 1, paso: 1, alumno: '', obj: null,
    mio: { nombre: '', emoji: D.emojis[0], piezas: [{ nombre: '', mat: '' }, { nombre: '', mat: '' }] },
    p2: {}, lab: {}, props: {}, fin: {}, alt: { pieza: 0, mat: '', props: [] }, vida: '',
    pieza: 0, ensayo: 'luz'
  });
  function cargar() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(nuevo(), s); } catch (e) { /* sin almacenamiento */ }
    return null;
  }
  let S = DEMO ? estadoDemo() : (cargar() || nuevo());
  let ocupado = false, pistaProp = null, pistaAlt = null, tGuardado = 0;

  function guardar() {
    if (DEMO) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
      const h = new Date();
      $('#guardado').textContent = '✓ Guardado · saved ' + String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0');
    } catch (e) { $('#guardado').textContent = '⚠ No se puede guardar en este navegador'; }
  }
  function aviso(t) {
    const a = $('#aviso'); a.textContent = t; a.classList.add('ver');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 2600);
  }

  /* ------------------------------------------------------------- objeto y piezas */
  function objeto() {
    if (!S.obj) return null;
    if (S.obj === 'mio') {
      const n = S.mio.nombre.trim();
      return { id: 'mio', en: n || 'My object', es: n || 'Mi objeto', emoji: S.mio.emoji,
        piezas: S.mio.piezas.filter(p => p.nombre.trim() && MAT[p.mat]).map((p, i) => ({ id: 'p' + i, en: p.nombre.trim(), es: p.nombre.trim(), mat: p.mat })) };
    }
    return D.objetos.find(o => o.id === S.obj) || null;
  }
  function valsMat(m, sobre) {
    const v = {};
    VALORES.forEach(k => { v[k] = sobre && sobre[k] !== undefined ? sobre[k] : m[k]; });
    v.agua = v.densidad < 1 ? 'flota' : 'hunde';
    return v;
  }
  function piezas() {
    const o = objeto(); if (!o) return [];
    return o.piezas.map(p => { const m = MAT[p.mat]; return { id: p.id, en: p.en, es: p.es, matId: p.mat, m, v: valsMat(m, p), fin: p.fin || m.fin }; });
  }
  const cumple = (pid, v) => prop(pid).si.some(alt => Object.keys(alt).every(k =>
    k === 'densidadMax' ? v.densidad < alt[k] : k === 'densidadMin' ? v.densidad > alt[k] : alt[k].includes(v[k])));

  /* ------------------------------------------------------------- paso 2: preguntas */
  function preguntas(p) {
    const q = S.obj === 'mio' ? [] : ['mat'];
    q.push('mp', 'origen', 'nat');
    if (!p.m.natural) q.push('transf');
    q.push('grupo');
    return q;
  }
  function correcta(p, q, val) {
    const m = p.m;
    switch (q) {
      case 'mat': return val === p.matId;
      case 'mp': return val === m.mp.es;
      case 'origen': return m.origen.includes(val);
      case 'nat': return val === (m.natural ? 'natural' : 'artificial');
      case 'transf': return val === m.transf;
      case 'grupo': return val === m.grupo;
    }
    return false;
  }
  const resp2 = i => (S.p2[i] = S.p2[i] || {});
  const hecho2 = i => { const p = piezas()[i]; return !!p && preguntas(p).every(q => correcta(p, q, resp2(i)[q])); };

  /* ------------------------------------------------------------- paso 3: ensayos */
  const lab = (i, e) => ((S.lab[i] = S.lab[i] || {})[e] = S.lab[i][e] || {});
  const ensayoHecho = (i, e) => { const r = (S.lab[i] || {})[e]; return !!(r && r.res && (r.ok || DEMO || palabras(r.porque) >= 3)); };
  const ensayosHechos = i => ENS.every(e => ensayoHecho(i, e.id));
  const pr = i => (S.props[i] = S.props[i] || { sel: [], uso: '', frase: '' });
  const propsHechas = i => { const p = pr(i); return p.sel.length === 3 && p.sel.includes(p.uso) && palabras(p.frase) >= 2; };
  const hecho3 = i => ensayosHechos(i) && propsHechas(i);

  /* ------------------------------------------------------------- paso 4 */
  const finOk = i => { const p = piezas()[i]; return !!p && p.fin.includes(S.fin[i]); };
  function altOk() {
    const a = S.alt, p = piezas()[a.pieza];
    return !!(p && MAT[a.mat] && a.mat !== p.matId && a.props.length === 2 && a.props.every(id => cumple(id, valsMat(MAT[a.mat]))));
  }
  const hecho4 = () => piezas().every((p, i) => finOk(i)) && altOk() && palabras(S.vida) >= 3;

  /* ------------------------------------------------------------- pasos */
  function hecho(n) {
    const ps = piezas();
    if (n === 1) return ps.length >= (S.obj === 'mio' ? 2 : 1) && (S.obj !== 'mio' || S.mio.nombre.trim().length > 0);
    if (n === 2) return ps.length > 0 && ps.every((p, i) => hecho2(i));
    if (n === 3) return ps.length > 0 && ps.every((p, i) => hecho3(i));
    if (n === 4) return hecho4();
    return false;
  }
  const abierto = n => DEMO ? n <= 3 : (n === 1 || (abierto(n - 1) && hecho(n - 1)));

  /* ------------------------------------------------------------- dibujo del objeto */
  function dibujo(o, sel, nombre) {
    if (!o) return '';
    if (o.id === 'mio') return `<span class="emo">${esc(o.emoji)}</span>`;
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="#14201a" stroke-width="2.5" stroke-linejoin="round">${DIB[o.id] || ''}</g></svg>`
      .replace(sel ? `data-p="${sel}"` : '\u0000', `data-p="${sel}" class="sel"`) + (nombre ? `<span class="nom">${esc(nombre)}</span>` : '');
  }
  function bloqueDibujo(con) {
    const o = objeto(), p = piezas()[S.pieza];
    return `<div class="dibujo${con && p && o.id !== 'mio' ? ' foco' : ''}">${dibujo(o, con && p ? p.id : null, o.es)}</div>`;
  }
  function pestanasPiezas(estado) {
    return `<div class="piezas"><h3>Piezas · Parts</h3>${piezas().map((p, i) =>
      `<button class="pz${i === S.pieza ? ' sel' : ''}" data-a="pieza" data-i="${i}"><span class="sw" style="background:${p.m.color}"></span>${t2(p.es, p.en)}<span class="st">${estado(i) ? '✓' : ''}</span></button>`).join('')}</div>`;
  }

  /* ------------------------------------------------------------- barra de progreso */
  const PASOS = [
    { n: 1, es: 'Elige tu objeto', en: 'Choose your object' },
    { n: 2, es: '¿De qué está hecho?', en: 'What is it made of?' },
    { n: 3, es: 'Laboratorio', en: 'Lab tests' },
    { n: 4, es: 'Ciclo de vida', en: 'Life cycle and alternative' },
    { n: 5, es: 'Material ID card', en: 'Tarjeta del material', ico: '★' }
  ];
  function pintarProgreso() {
    $('#progreso').innerHTML = PASOS.map(p => {
      const ab = abierto(p.n), cls = [p.n === S.paso ? 'actual' : '', p.n < 5 && hecho(p.n) ? 'hecho' : ''].join(' ');
      return `<button class="${cls}" data-a="ir" data-n="${p.n}" ${ab ? '' : 'disabled title="Termina el paso anterior · Finish the previous step"'}>
        <span class="n">${p.n < 5 && hecho(p.n) && p.n !== S.paso ? '✓' : (p.ico || p.n)}</span>${t2(p.es, p.en)}</button>`;
    }).join('');
  }
  // lo que falta para poder seguir (se ve junto al botón apagado; en tablet no hay «hover» para leer un title)
  const nPal = (s, min) => `${Math.min(palabras(s), min)}/${min} palabras`;
  function falta(que) {
    const ps = piezas(), f = [];
    const pz = (i, txt) => ps.length > 1 ? `${ps[i].es}: ${txt}` : txt;
    if (que === 1) {
      if (!S.obj) f.push('elige un objeto');
      else if (S.obj === 'mio') {
        if (!S.mio.nombre.trim()) f.push('el nombre del objeto');
        if (ps.length < 2) f.push('al menos 2 piezas con nombre y material');
      }
    } else if (que === 2) {
      const no = ps.filter((p, i) => !hecho2(i)).map(p => p.es);
      if (no.length) f.push('identificar ' + lista(no, 'y'));
    } else if (que === 3) {
      ps.forEach((p, i) => { if (!hecho3(i)) f.push(pz(i, falta('props' + i) || '')); });
    } else if (typeof que === 'string' && que.startsWith('props')) {
      const i = +que.slice(5), P = pr(i), hechos = ENS.filter(e => ensayoHecho(i, e.id)).length;
      if (hechos < ENS.length) {
        const sinPorque = ENS.some(e => { const r = (S.lab[i] || {})[e.id]; return r && r.res && !ensayoHecho(i, e.id); });
        f.push(`${hechos}/${ENS.length} ensayos` + (sinPorque ? ' (explica por qué te salió distinto)' : ''));
      } else {
        if (P.sel.length < 3) f.push(`${P.sel.length}/3 propiedades`);
        else if (!P.sel.includes(P.uso)) f.push('elegir para qué sirve');
        if (P.sel.length === 3 && palabras(P.frase) < 2) f.push('terminar la frase (' + nPal(P.frase, 2) + ')');
      }
      return f.join(', ');
    } else if (que === 4) {
      const no = ps.filter((p, i) => !finOk(i)).map(p => p.es);
      if (no.length) f.push('contenedor de ' + lista(no, 'y'));
      if (!altOk()) f.push('material más sostenible y 2 propiedades');
      if (palabras(S.vida) < 3) f.push('segunda vida (' + nPal(S.vida, 3) + ')');
    } else if (que === 'ensayo') {
      const r = (S.lab[S.pieza] || {})[S.ensayo];
      if (r && r.res && !ensayoHecho(S.pieza, S.ensayo)) f.push('escribe por qué (' + nPal(r.porque, 3) + ')');
    }
    return f.filter(Boolean).join(' · ');
  }
  const faltaHTML = que => { const t = falta(que); return `<span class="falta" data-falta="${que}"${t ? '' : ' hidden'}>Te falta: ${esc(t)}</span>`; };
  function pie(n) {
    const atras = n > 1 ? `<button class="gordo claro" data-a="ir" data-n="${n - 1}">← ${esc(PASOS[n - 2].es)}</button>` : '<span></span>';
    if (n >= 5) return `<div class="pie-paso">${atras}</div>`;
    const sig = PASOS[n];
    return `<div class="pie-paso">${atras}<span class="sig">${faltaHTML(n)}<button class="gordo" data-a="ir" data-n="${n + 1}" data-cuando="paso${n}" ${hecho(n) ? '' : 'disabled'}>
      ${t2(sig.es, sig.en)} →</button></span></div>`;
  }
  function titulo(n, que) {
    const p = PASOS[n - 1];
    return `<div class="titulo"><h2>${n < 5 ? n + ' · ' : ''}<span>${esc(p.es)}</span></h2><span class="en">${esc(p.en)}</span>${que ? `<span class="que">${esc(que)}</span>` : ''}</div>`;
  }

  /* ============================================================= PASO 1 */
  function paso1() {
    const cards = D.objetos.map((o, k) => `<button class="obj${S.obj === o.id ? ' sel' : ''}" data-a="objeto" data-id="${o.id}" style="animation-delay:${k * 0.035}s">
      <span class="dib">${dibujo(o)}</span>${t2(corto(o.es), corto(o.en))}<span class="np">${o.piezas.length} ${o.piezas.length === 1 ? 'pieza · part' : 'piezas · parts'}</span>${o.piezas.length > 2 ? '<span class="larga">⏱ opción larga · long option</span>' : ''}</button>`).join('');
    const mio = `<button class="obj mio${S.obj === 'mio' ? ' sel' : ''}" data-a="objeto" data-id="mio" style="animation-delay:${D.objetos.length * 0.035}s">
      <span class="dib">✏️</span>${t2('Mi objeto', 'My object')}<span class="np">2-4 piezas · parts</span></button>`;
    let ed = '';
    if (S.obj === 'mio') {
      const opts = sel => `<option value="">— material —</option>` + Object.keys(MAT).sort((a, b) => MAT[a].es.localeCompare(MAT[b].es, 'es'))
        .map(k => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(MAT[k].es)} · ${esc(MAT[k].en)}</option>`).join('');
      ed = `<section class="panel mio-ed">
        <div>
          <label class="t2" for="mioNombre"><b>Nombre en inglés (se usa también en la frase en español)</b><small>Object name in English</small></label>
          <input class="entrada" id="mioNombre" data-k="mio.nombre" value="${esc(S.mio.nombre)}" maxlength="40" placeholder="e.g. lunchbox">
          <div class="emojis">${D.emojis.map(e => `<button class="${e === S.mio.emoji ? 'sel' : ''}" data-a="emoji" data-e="${e}" title="Dibujo">${e}</button>`).join('')}</div>
        </div>
        <div>
          <span class="t2" style="font-size:.85rem;font-weight:700;margin-bottom:.3rem"><b>Piezas y material de cada una</b><small>Parts and their material (2 to 4)</small></span>
          ${S.mio.piezas.map((p, i) => `<div class="fpieza"><b>${i + 1}</b>
            <input class="entrada" data-k="mio.piezas.${i}.nombre" value="${esc(p.nombre)}" maxlength="24" placeholder="${['e.g. lid', 'e.g. box', 'e.g. strap', 'e.g. clip'][i]}">
            <select class="entrada" data-k="mio.piezas.${i}.mat">${opts(p.mat)}</select>
            ${S.mio.piezas.length > 2 ? `<button class="chip peligro" data-a="quitarPieza" data-i="${i}" title="Quitar">✕</button>` : '<span></span>'}</div>`).join('')}
          ${S.mio.piezas.length < 4 ? `<button class="chip" data-a="ponerPieza">＋ Añadir pieza · Add part</button>` : ''}
        </div>
      </section>`;
    }
    return titulo(1, 'Elige uno o crea el tuyo') + `<p class="aviso-sesion">⏱ <b>Recomendado para una sesión: objetos de 1 o 2 piezas</b><span class="en">Recommended for one lesson: objects with 1 or 2 parts</span></p><div class="objs">${cards}${mio}</div>${ed}${pie(1)}`;
  }

  /* ============================================================= PASO 2 */
  function opcionesMP(i, p) {
    const todas = [...new Set(Object.values(MAT).map(m => m.mp.es))].filter(x => x !== p.m.mp.es);
    let semilla = (i + 3) * 97 + p.matId.length * 13;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    const mez = todas.map(x => [azar(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
    mez.splice(Math.floor(azar() * 4), 0, p.m.mp.es);
    return mez.map(es => ({ val: es, es, en: Object.values(MAT).find(m => m.mp.es === es).mp.en }));
  }
  function pregunta(i, p, q, k) {
    const r = resp2(i), val = r[q], ok = val !== undefined && val !== '' && correcta(p, q, val), mal = val !== undefined && val !== '' && !ok;
    const T = {
      mat: ['¿De qué material es?', 'What material is it?'],
      mp: ['¿Cuál es su materia prima?', 'What is its raw material?'],
      origen: ['¿De dónde viene la materia prima?', 'Where does the raw material come from?'],
      nat: ['¿Es la materia prima tal cual o la ha transformado el ser humano?', 'Is it the raw material as it is, or have people transformed it?'],
      transf: ['¿La transformación es física o química?', 'Is the transformation physical or chemical?'],
      grupo: ['¿A qué grupo pertenece?', 'Which group does it belong to?']
    }[q];
    let ops = '', pista = '';
    const boton = (v, html) => `<button class="op${val === v ? (ok ? ' ok' : ' mal') : ''}" data-a="resp" data-q="${q}" data-v="${esc(v)}" ${ok ? 'disabled' : ''}>${html}</button>`;
    if (q === 'mat') {
      ops = `<select class="entrada${mal ? ' mal' : ''}" data-a2="respSel" data-q="mat" ${ok ? 'disabled' : ''}><option value="">— elige · choose —</option>` +
        Object.keys(MAT).sort((a, b) => MAT[a].es.localeCompare(MAT[b].es, 'es')).map(id => `<option value="${id}"${val === id ? ' selected' : ''}>${esc(MAT[id].es)} · ${esc(MAT[id].en)}</option>`).join('') + '</select>';
      if (ok) ops += ' <span class="bien">✓</span>';
      if (mal) pista = p.m.pista;
    } else if (q === 'mp') {
      ops = opcionesMP(i, p).map(o => boton(o.val, t2(o.es, o.en))).join('');
      if (mal) pista = D.origenes[p.m.origen[0]].pista;
    } else if (q === 'origen') {
      ops = Object.keys(D.origenes).map(id => { const o = D.origenes[id]; return boton(id, `<span class="ico">${o.icono}</span>${tx(o)}`); }).join('');
      if (mal) pista = D.origenes[p.m.origen[0]].pista;
    } else if (q === 'nat') {
      ops = boton('natural', `<span class="ico">🌿</span>${t2('Materia prima tal cual → natural', 'Raw material as it is → natural')}`) +
            boton('artificial', `<span class="ico">🏭</span>${t2('Transformada por el ser humano → artificial', 'Transformed by people → artificial')}`);
      if (mal) pista = D.pistas.natural;
    } else if (q === 'transf') {
      ops = boton('fisica', `<span class="ico">🪚</span>${t2('Física', 'Physical')}`) + boton('quimica', `<span class="ico">🔥</span>${t2('Química', 'Chemical')}`);
      if (mal) pista = D.pistas.transf;
    } else if (q === 'grupo') {
      ops = Object.keys(D.grupos).map(id => boton(id, tx(D.grupos[id]))).join('');
      if (mal) pista = D.grupos[p.m.grupo].pista;
    }
    let nota = '';
    if (ok && p.m.nota && p.m.nota.ensayo === q) nota = `<p class="nota-mat">ℹ️ ${esc(p.m.nota.es)} <span class="en">${esc(p.m.nota.en)}</span></p>`;
    return `<div class="q${ok ? ' ok' : ''}" style="animation-delay:${k ? 0 : 0}s"><h3><span class="num">${k + 1}</span>${t2(T[0], T[1])}</h3>
      <div class="ops">${ops}</div>${mal ? '<p class="fb mal">✗ No es correcto. Lee la pista y prueba otra vez. <span class="en">That’s not right. Read the hint and try again.</span></p>' : ''}${pista ? `<div class="pista">${esc(pista.es)}<span class="en">${esc(pista.en)}</span></div>` : ''}${nota}</div>`;
  }
  function paso2() {
    const ps = piezas(), i = Math.min(S.pieza, ps.length - 1), p = ps[i];
    let html = '';
    if (S.obj === 'mio') html += `<div class="q ok"><h3><span class="num">✓</span>${t2('Material: ' + p.m.es, 'Material: ' + p.m.en)}</h3></div>`;
    for (const [k, q] of preguntas(p).entries()) {
      html += pregunta(i, p, q, k);
      if (!correcta(p, q, resp2(i)[q])) break;
    }
    if (hecho2(i)) {
      const sigI = ps.findIndex((x, j) => !hecho2(j));
      html += `<div><p class="bien">✓ ¡Pieza identificada! · Part identified!</p>
        ${sigI >= 0 ? `<button class="gordo" data-a="pieza" data-i="${sigI}">Siguiente pieza: ${esc(ps[sigI].es)} →</button>` : ''}</div>`;
    }
    return titulo(2, 'Contesta las preguntas de cada pieza') + `<div class="rej2">
      <aside class="panel">${bloqueDibujo(true)}${pestanasPiezas(hecho2)}</aside>
      <section class="panel p2 preguntas"><div class="ph" style="margin:-.7rem -.9rem 0"><h2>Pieza ${i + 1} de ${ps.length}: ${esc(p.es)} · ${esc(p.en)}</h2></div>${html}</section>
    </div>${pie(2)}`;
  }

  /* ============================================================= PASO 3: escenas */
  function escena(eid, p) {
    const m = p.m, v = p.v, f = m.color, fo = v.luz === 'transparente' ? 0.55 : v.luz === 'translucido' ? 0.85 : 1;
    const R = (x, y, w, h, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" fill-opacity="${fo}" stroke="#14201a" stroke-width="2.5" ${extra}/>`;
    const mesa = `<path d="M0 212H400" stroke="#14201a" stroke-width="2"/><path d="M0 212H400V230H0z" fill="#d9cdb0"/>`;
    const tinta = 'stroke="#14201a" stroke-width="2.5"';
    let s = '';
    switch (eid) {
      case 'luz': s = `${mesa}
        <path d="M55 130V212M48 212h14" stroke="#14201a" stroke-width="3"/>
        <g class="linterna"><rect x="10" y="80" width="112" height="72" fill="transparent" stroke="none"/><rect x="20" y="102" width="70" height="28" rx="6" fill="#1f5bd0" ${tinta}/><rect x="40" y="96" width="14" height="7" fill="#d7262c" ${tinta}/>
        <path d="M90 98L112 88V144L90 134Z" fill="#c9ced6" ${tinta}/></g>
        <polygon class="haz h1" points="112,92 196,78 196,154 112,140" fill="#ffd23f"/>
        ${R(196, 56, 16, 120)}<path d="M204 176V212" stroke="#14201a" stroke-width="3"/>
        <polygon class="haz h2" points="212,80 356,56 356,176 212,152" fill="#ffd23f"/>
        <rect x="356" y="36" width="14" height="160" fill="#fbf8ef" ${tinta}/><path d="M363 196V212" stroke="#14201a" stroke-width="3"/>
        <ellipse class="mancha" cx="356" cy="116" rx="7" ry="44" fill="#ffd23f"/>`; break;
      case 'conductor': s = `${mesa}
        <path d="M120 176H165V150M255 150V82H210M190 82H60V156" fill="none" stroke="#14201a" stroke-width="4"/>
        <path class="corriente" d="M120 176H165V150M255 150V82H210M190 82H60V156" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-dasharray="4 10"/>
        <rect x="40" y="156" width="80" height="40" rx="4" fill="#14201a"/><rect x="40" y="156" width="26" height="40" rx="4" fill="#ff6a1f"/>
        <text x="96" y="182" text-anchor="middle" font-family="Martian Mono, monospace" font-size="11" font-weight="800" fill="#fff">4,5 V</text>
        <circle class="brillo" cx="200" cy="50" r="44" fill="#ffd23f"/>
        <circle class="bulbo" cx="200" cy="50" r="20" fill="#fbf8ef" ${tinta}/><path d="M193 60l3-12 4 9 4-9 3 12" fill="none" stroke="#14201a" stroke-width="1.6"/>
        <rect x="190" y="68" width="20" height="16" fill="#c9ced6" ${tinta}/>
        <text class="apagada" x="232" y="40" font-family="Martian Mono, monospace" font-size="12" font-weight="800" fill="#d7262c">OFF</text>
        <g class="mc">${R(150, 148, 120, 16)}</g>
        <path d="M158 140h14l-3 12h-8zM248 140h14l-3 12h-8z" fill="#c9ced6" ${tinta}/>`; break;
      case 'dureza': s = `${mesa}
        <path d="M60 168h270l30-22H90z" fill="${f}" fill-opacity="${fo}" ${tinta}/>${R(60, 168, 270, 44)}
        <path class="rayado" pathLength="200" d="M110 157H300" stroke="#14201a" stroke-linecap="round" fill="none"/>
        <g class="punzon"><path d="M110 157L98 100" stroke="#8d959e" stroke-width="5" stroke-linecap="round"/><path d="M99 104L86 44" stroke="#14201a" stroke-width="15" stroke-linecap="round"/><path d="M99 104L86 44" stroke="#d7262c" stroke-width="9" stroke-linecap="round"/></g>
        <g font-family="sans-serif" font-size="22" fill="#ff6a1f"><text class="chispa c1" x="150" y="150">✦</text><text class="chispa c2" x="210" y="146">✦</text><text class="chispa c3" x="268" y="150">✦</text></g>`; break;
      case 'doblar': s = `${mesa}
        <g class="bi"><rect x="92" y="66" width="108" height="100" fill="transparent"/>${R(100, 110, 100, 22)}<text x="96" y="104" font-size="30">🤏</text></g>
        <g class="bd"><rect x="200" y="66" width="108" height="100" fill="transparent"/>${R(200, 110, 100, 22)}<text x="272" y="104" font-size="30">🤏</text></g>
        <path class="grieta" d="M200 104l-6 8 7 6-6 8 5 8" stroke="#d7262c" stroke-width="3.5" fill="none"/>`; break;
      case 'aplastar': s = `${mesa}
        <g class="prensa"><rect x="195" y="-60" width="10" height="100" fill="#8d959e" ${tinta}/><rect x="140" y="40" width="120" height="16" rx="2" fill="#14201a"/></g>
        <rect x="110" y="16" width="180" height="16" fill="#55605a" ${tinta}/><rect x="116" y="32" width="10" height="164" fill="#55605a" ${tinta}/><rect x="274" y="32" width="10" height="164" fill="#55605a" ${tinta}/>
        <path class="palanca" d="M168 10h64" stroke="#d7262c" stroke-width="7" stroke-linecap="round"/>
        <rect class="zona-prensa" x="104" y="0" width="192" height="62" fill="transparent"/>
        <g class="ma">${R(150, 146, 100, 50)}</g>
        <g class="trozos" fill="${f}" ${tinta} stroke-linejoin="round"><path d="M150 196l22-26 16 26z"/><path d="M186 196l16-34 22 34z"/><path d="M222 196l14-18 14 18z"/><path d="M168 196l6-8 6 8z"/></g>
        <rect x="104" y="196" width="192" height="16" fill="#55605a" ${tinta}/>`; break;
      case 'iman': s = `${mesa}
        <g class="mi">${R(110, 172, 60, 40)}</g>
        <path class="campo-m" d="M236 178c-22 4-22 26 0 30M228 170c-34 6-34 42 0 46" fill="none" stroke="#1f5bd0" stroke-width="2" stroke-dasharray="4 5"/>
        <g class="ig"><rect x="234" y="156" width="112" height="62" fill="transparent" stroke="none"/><path d="M240 172H320A20 20 0 0 1 320 212H240V200H320A8 8 0 0 0 320 184H240Z" fill="#d7262c" ${tinta} stroke-linejoin="round"/>
          <rect x="240" y="172" width="16" height="12" fill="#c9ced6" ${tinta}/><rect x="240" y="200" width="16" height="12" fill="#c9ced6" ${tinta}/>
          <text x="300" y="166" font-family="Martian Mono, monospace" font-size="11" font-weight="800" fill="#14201a">N S</text></g>`; break;
      case 'agua': s = `${mesa}
        <g class="mw" style="--flot:${v.densidad < 0.3 ? 72 : 82}px">${R(180, 6, 40, 24)}</g>
        <rect x="113" y="100" width="174" height="108" fill="#5aa9e6" opacity=".45"/>
        <path d="M113 100H287" stroke="#1f5bd0" stroke-width="2"/>
        <ellipse class="onda" cx="200" cy="100" rx="38" ry="5" fill="none" stroke="#1f5bd0" stroke-width="2"/>
        <path d="M110 66V210H290V66" fill="none" stroke="#14201a" stroke-width="3.5"/>
        <text x="296" y="104" font-family="Martian Mono, monospace" font-size="10" fill="#1f5bd0">agua · water</text>
        <text x="296" y="118" font-family="Martian Mono, monospace" font-size="10" font-weight="800" fill="#1f5bd0">1 g/cm³</text>`; break;
    }
    return `<svg viewBox="0 0 400 230" role="img" aria-label="${esc(ensayo(eid).es)}">${s}</svg>`;
  }
  const resCorto = (eid, rid) => { const r = resul(eid, rid); return CORTO_DET[eid] ? r.det : r; };

  function tablaResultados(ps, iAct, eAct) {
    return `<table class="res"><thead><tr><th>Ensayo · Test</th>${ps.map(p => `<th>${esc(p.es)}<br>${esc(p.en)}</th>`).join('')}</tr></thead><tbody>
      ${ENS.map(e => `<tr><th>${e.icono} ${esc(e.es)}</th>${ps.map((p, i) => {
        const r = (S.lab[i] || {})[e.id], act = i === iAct && e.id === eAct ? ' class="act"' : '';
        if (!r || !r.res) return `<td${act}>${r && r.hip ? `<small>Creo · I think: ${esc(resCorto(e.id, r.hip).es)}</small>` : '<span class="vacio">—</span>'}</td>`;
        return `<td${act}><b>${esc(resCorto(e.id, r.res).es)}<span class="v ${r.ok ? 'ok' : 'mal'}">${r.ok ? '✓' : '✗'}</span></b>
          <small>${esc(resCorto(e.id, r.res).en)}</small>${r.hip ? `<small>H: ${esc(resCorto(e.id, r.hip).es)}</small>` : ''}</td>`;
      }).join('')}</tr>`).join('')}
      <tr><th>🏷️ Propiedades</th>${ps.map((p, i) => `<td>${pr(i).sel.map(id => `<small>${esc(prop(id).es)} · ${esc(prop(id).en)}</small>`).join('') || '<span class="vacio">—</span>'}</td>`).join('')}</tr>
    </tbody></table>`;
  }

  function centroEnsayo(i, p, eid) {
    const e = ensayo(eid), r = lab(i, eid), hecho = !!r.res;
    const clases = ['escena', hecho ? 'fin r-' + r.res : '', p.v.poco ? 'poco' : ''].join(' ');
    let h = `<div class="ph"><h2>${e.icono} ${esc(e.es)} · ${esc(e.en)}</h2>${chipPieza(i, p)}</div>
      <div class="montaje">${esc(e.montaje.es)} <span class="en">${esc(e.montaje.en)}</span></div>
      <div class="${clases}" id="escena">${escena(eid, p)}
        ${eid === 'doblar' && p.v.noSeDobla ? `<span class="aviso-forma">No se dobla; si forzamos, se rompe · It doesn’t bend: if we force it, it breaks</span>` : ''}
        ${eid === 'agua' ? `<span class="trozo">Usamos un trozo de la pieza · We test a small piece of it</span>` : ''}</div>`;
    if (!hecho) {
      h += `<div class="hipotesis"><h3>Creo que… <small>I think…</small></h3>
        <div class="ops">${e.resultados.map(o => `<button class="op${r.hip === o.id ? ' sel' : ''}" data-a="hip" data-v="${o.id}">${t2(o.es + (CORTO_DET[eid] ? ' (' + o.det.es + ')' : ''), o.en + (CORTO_DET[eid] ? ' (' + o.det.en + ')' : ''))}</button>`).join('')}</div>
        <div class="accion"><button class="chip" id="bEnsayar" data-a="ensayar" ${r.hip || DEMO ? '' : 'disabled'} title="Para hacerlo sin ratón ni dedo · Without mouse or finger">▶ Hacer el ensayo automático · Run it automatically</button>
        ${r.hip || DEMO ? '' : '<span class="nota mano" style="color:var(--ink-2)">Primero marca tu hipótesis · First choose your hypothesis</span>'}</div></div>`;
    } else {
      const o = resul(eid, r.res);
      let extra = '';
      if (eid === 'agua') {
        const d = p.v.densidad, max = Math.max(d, 1) * 1.15;
        extra += `<div class="densidad"><div class="barra"><span>${esc(p.es)}</span><i style="width:${Math.max(0.6, d / max * 100)}%"></i><b>${String(d).replace('.', ',')} g/cm³</b></div>
          <div class="barra agua"><span>agua · water</span><i style="width:${1 / max * 100}%"></i><b>1 g/cm³</b></div>
          <span>${String(d).replace('.', ',')} ${d < 1 ? '&lt;' : '&gt;'} 1 → <b>${d < 1 ? 'menos denso que el agua: flota' : 'más denso que el agua: se hunde'}</b> <span class="en">${d < 1 ? 'less dense than water: it floats' : 'denser than water: it sinks'}</span></span></div>`;
      }
      if (p.m.nota && p.m.nota.ensayo === eid) extra += `<p class="nota-mat">ℹ️ ${esc(p.m.nota.es)} <span class="en">${esc(p.m.nota.en)}</span></p>`;
      if (r.hip && !r.ok) extra += `<div class="porque"><label for="porque">¿Por qué crees que ha salido distinto?<small>Why do you think it was different? (one sentence)</small></label>
        <input class="entrada" id="porque" data-k="lab.${i}.${eid}.porque" value="${esc(r.porque || '')}" maxlength="140" placeholder="I thought… because… / Creía que… porque…"></div>`;
      const sig = siguienteEnsayo(i, eid);
      extra += `<div class="accion"><button class="gordo" data-a="sigEnsayo" data-cuando="ensayo" ${ensayoHecho(i, eid) ? '' : 'disabled'}>${sig ? `Siguiente: ${ensayo(sig).icono} ${esc(ensayo(sig).es)} →` : 'Propiedades →'}</button>
        <button class="chip" data-a="repetir">↻ Ver otra vez · Replay</button>${faltaHTML('ensayo')}</div>`;
      h += `<div class="resultado ${r.hip ? (r.ok ? 'ok' : 'mal') : 'ok'}"><span class="sello">${r.hip ? (r.ok ? '✓' : '✗') : '•'}</span>
        <div class="res">${esc(o.es)}${CORTO_DET[eid] ? ' → ' + esc(o.det.es) : ''} <span class="en">${esc(o.en)}${CORTO_DET[eid] ? ' → ' + esc(o.det.en) : ''}</span></div>
        <div class="hip">${r.hip ? `Tu hipótesis · Your hypothesis: <b>${esc(resul(eid, r.hip).es)}</b> ${r.ok ? '— ¡acertaste! · well done!' : ''}` : 'Sin hipótesis (modo proyector)'}</div>
        <div class="extra">${extra}</div></div>`;
    }
    return h;
  }
  const chipPieza = (i, p) => `<span class="chip on">Pieza ${i + 1} de ${piezas().length} · part ${i + 1}/${piezas().length}: ${esc(p.es)}</span>`;
  function siguienteEnsayo(i, eid) {
    const k = ENS.findIndex(e => e.id === eid);
    for (let j = 1; j <= ENS.length; j++) { const e = ENS[(k + j) % ENS.length]; if (!(S.lab[i] || {})[e.id] || !S.lab[i][e.id].res) return e.id; }
    return null;
  }

  // ejemplo gris del final de la frase, según la propiedad elegida
  const EJ_FRASE = {
    conductor: 'e.g. the electricity can go through it', aislante: 'e.g. it doesn’t give you an electric shock',
    transparente: 'e.g. you can see what is inside', translucido: 'e.g. some light goes through it', opaco: 'e.g. the light doesn’t go through it',
    duro: 'e.g. it doesn’t get scratched easily', blando: 'e.g. it is easy to cut and shape', elastico: 'e.g. it goes back to its shape when you squeeze it',
    plastico: 'e.g. you can bend it into the shape you want', fragil: 'e.g. you must be careful: it breaks easily', tenaz: 'e.g. it doesn’t break when it falls',
    magnetico: 'e.g. a magnet can hold it', ligero: 'e.g. it is easy to carry', denso: 'e.g. it is heavy and stable'
  };
  function centroProps(i, p) {
    const P = pr(i);
    const chips = PROP.map(x => `<button class="op peq${P.sel.includes(x.id) ? ' ok' : ''}${pistaProp && pistaProp.id === x.id ? ' mal' : ''}" data-a="prop" data-id="${x.id}" title="${x.ayuda ? esc(x.ayuda.es + ' · ' + x.ayuda.en) : ''}">${t2(x.es, x.en)}</button>`).join('');
    let pista = '';
    if (pistaProp) {
      const x = prop(pistaProp.id), alt = x.si[0], k = Object.keys(alt)[0];
      const ev = k.startsWith('densidad') ? { es: `densidad ${String(p.v.densidad).replace('.', ',')} g/cm³`, en: `density ${p.v.densidad} g/cm³` }
        : { es: `${ensayo(k).icono} ${ensayo(k).es}: ${resCorto(k, p.v[k]).es}`, en: `${ensayo(k).en}: ${resCorto(k, p.v[k]).en}` };
      pista = `<div class="pista">Tus ensayos no dicen que sea «${esc(x.es)}». Mira: ${esc(ev.es)}.<span class="en">Your tests don’t show that it is ${esc((x.frase || x).en)}. Look: ${esc(ev.en)}.</span></div>`;
    }
    const m = p.m, uso = prop(P.uso);
    const frase = P.sel.length === 3 ? `<div><h3 style="margin:.2rem 0 .4rem;font-size:1rem">${t2('¿Para qué le sirve al objeto? Elige una y completa la frase', 'What is it useful for? Choose one and finish the sentence')}</h3>
      <div class="ops">${P.sel.map(id => `<button class="op peq${P.uso === id ? ' sel' : ''}" data-a="uso" data-id="${id}">${t2(prop(id).es, prop(id).en)}</button>`).join('')}</div></div>
      ${uso ? `<div class="frase">The <b>${esc(p.en)}</b> is made of <b>${esc(minus(corto(m.en)))}</b> because it is <b>${esc((uso.frase || uso).en)}</b>, so
        <input data-k="props.${i}.frase" value="${esc(P.frase)}" maxlength="100" placeholder="${esc(EJ_FRASE[P.uso] || '…')}">.
        <span class="es">La pieza «${esc(p.es)}» es de ${esc(minus(corto(m.es)))} porque es ${esc((uso.frase || uso).es)}, así que… (escribe el final en inglés)</span></div>` : ''}` : '';
    return `<div class="ph"><h2>🏷️ Propiedades · Properties</h2>${chipPieza(i, p)}</div>
      <div class="props-ed"><p style="margin:0;font-size:.95rem">${t2('Elige 3 propiedades que describen esta pieza (según tus ensayos).', 'Choose 3 properties that describe this part (look at your tests).')} <b style="font-family:var(--mono);font-size:.8rem">${P.sel.length}/3</b></p>
      <div class="ops">${chips}</div>${pista}${frase}${faltaHTML('props' + i)}
      ${propsHechas(i) ? `<p class="bien">✓ ¡Pieza terminada! · Part finished!</p>${siguientePiezaLab(i)}` : ''}${recordatorioArchivo()}</div>`;
  }
  function siguientePiezaLab(i) {
    const ps = piezas(), j = ps.findIndex((x, k) => !hecho3(k));
    return j >= 0 && j !== i ? `<button class="gordo" data-a="pieza" data-i="${j}">Siguiente pieza: ${esc(ps[j].es)} →</button>` : '';
  }

  const recordatorioArchivo = () => `<div class="recordatorio" id="recArchivo" role="note"${hecho(3) ? '' : ' hidden'}><span class="ico">💾</span>
      <p><b>¡Laboratorio terminado! Te faltan 2 pasos: Ciclo de vida y Material ID card.</b> Si no acabas hoy, guarda el archivo para seguir otro día.<span class="en">Lab finished! 2 steps to go. If you don’t finish today, save the file to continue another day.</span></p>
      <button class="gordo" data-a="guardarArchivo">💾 Guardar archivo · Save file</button></div>`;
  function paso3() {
    const ps = piezas(), i = Math.min(S.pieza, ps.length - 1), p = ps[i];
    if (S.ensayo !== 'props' && !ensayo(S.ensayo)) S.ensayo = 'luz';
    if (S.ensayo === 'props' && !ensayosHechos(i) && !DEMO) S.ensayo = siguienteEnsayo(i, 'agua') || 'luz';
    const lista = ENS.map(e => { const r = (S.lab[i] || {})[e.id]; const st = r && r.res ? (r.hip ? (r.ok ? '<span class="st ok">✓</span>' : '<span class="st mal">✗</span>') : '<span class="st ok">•</span>') : '';
      return `<button class="ens${S.ensayo === e.id ? ' sel' : ''}" data-a="ens" data-id="${e.id}"><span class="ico">${e.icono}</span>${t2(e.es, e.en)}${st}</button>`; }).join('') +
      (DEMO ? '' : `<button class="ens props${S.ensayo === 'props' ? ' sel' : ''}" data-a="ens" data-id="props" ${ensayosHechos(i) ? '' : 'disabled title="Haz antes los 7 ensayos · Do the 7 tests first"'}><span class="ico">🏷️</span>${t2('Propiedades', 'Properties')}<span class="st ok">${propsHechas(i) ? '✓' : ''}</span></button>`);
    const demo = DEMO ? `<div class="demo-barra"><b>Modo proyector</b> · ${esc(objeto().es)} <button class="chip go" data-a="demoTodo">▶ Hacer todos los ensayos · Run all tests</button><button class="chip" data-a="demoBorrar">⟲ Borrar resultados</button><a class="chip" href="./">Salir · Exit</a></div>` : '';
    return titulo(3, 'Primero tu hipótesis, después el ensayo') + `<div class="lab">
      <aside class="panel lab-izq">${bloqueDibujo(true)}${pestanasPiezas(DEMO ? ensayosHechos : hecho3)}<div class="lista-ens"><h3>Ensayos · Tests</h3>${lista}</div></aside>
      <section class="panel p2 centro">${demo}${S.ensayo === 'props' ? centroProps(i, p) : centroEnsayo(i, p, S.ensayo)}</section>
      <section class="panel p3 lab-der"><div class="ph"><h2>Resultados · Results</h2></div><div class="tabla-res">${tablaResultados(ps, i, S.ensayo)}</div></section>
    </div>${DEMO ? '' : pie(3)}`;
  }

  function registrarEnsayo(i, eid) {
    const p = piezas()[i], r = lab(i, eid), res = p.v[eid];
    r.res = res; r.ok = r.hip ? (r.hip === res || (eid === 'doblar' && p.v.noSeDobla && r.hip === 'rigido')) : true;
  }
  function cerrarEnsayo(i, eid, despues) {
    registrarEnsayo(i, eid); ocupado = false; guardar(); pintar();
    const porque = $('#porque'); if (porque) porque.focus({ preventScroll: true });
    if (despues) despues();
  }
  const bloquearHipotesis = () => document.querySelectorAll('[data-a="hip"],#bEnsayar').forEach(b => { b.disabled = true; });
  // gesto: el alumno ya ha hecho la parte del minijuego; la escena sigue sola desde ahí
  function hacerEnsayo(despues, gesto, espera) {
    const ps = piezas(), i = S.pieza, p = ps[i], eid = S.ensayo, r = lab(i, eid);
    if (ocupado || (!r.hip && !DEMO)) return;
    ocupado = true;
    const res = p.v[eid], esc_ = $('#escena');
    bloquearHipotesis();
    esc_.classList.remove('fin'); void esc_.offsetWidth;
    esc_.classList.add('run', 'r-' + res);
    if (gesto) esc_.classList.add('g');
    else esc_.querySelectorAll('.asa, .rayado, .ma, .bi, .bd, .trozos, .campo-m').forEach(e => { e.style.transform = ''; e.style.opacity = ''; e.style.strokeDashoffset = ''; e.style.strokeWidth = ''; });
    setTimeout(() => cerrarEnsayo(i, eid, despues), prefiereQuieto() ? 200 : (espera || 2500));
  }

  /* ------------------------------------------------------------- minijuegos de los ensayos
     Cada ensayo se hace con el ratón, el panel táctil o el dedo: arrastrar, subir, mantener pulsado…
     La escena responde según el material (lo que pasaría de verdad) y, al terminar, se guarda el resultado. */
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const ms = n => prefiereQuieto() ? 1 : n;
  function puntoSVG(svg, ev) { const q = svg.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; return q.matrixTransform(svg.getScreenCTM().inverse()); }
  // mueve un elemento con una animación corta y lo deja en su sitio
  function llevar(el, marcos, dur, luego) {
    const fin = marcos[marcos.length - 1].transform;
    const a = el.animate(marcos, { duration: ms(dur), easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => { el.style.transform = fin; if (luego) luego(); };
  }
  const desde = el => el.style.transform || getComputedStyle(el).transform;
  const JUEGOS = {
    luz: { asa: '.linterna', es: 'Gira la linterna hacia arriba hasta que apunte a la pieza', en: 'Turn the torch up until it points at the piece',
      ini: 'rotate(28deg)',
      baja(g, pt) { g.a0 = g.a == null ? 28 : g.a; g.ang0 = Math.atan2(pt.y - 128, Math.max(pt.x, 70) - 55); },
      mueve(g, pt) {
        g.a = lim(g.a0 + (Math.atan2(pt.y - 128, Math.max(pt.x, 70) - 55) - g.ang0) * 180 / Math.PI, -12, 30);
        g.el.style.transform = `rotate(${g.a}deg)`;
        if (g.a < 5) JUEGOS.luz.enciende(g);
      },
      enciende(g) { g.el.style.transform = 'rotate(0deg)'; g.acaba('animar', 1700); },
      suelta(g) { if (g.a < 9) JUEGOS.luz.enciende(g); else aviso('Sigue girando hasta que apunte a la pieza · Keep turning it'); } },
    conductor: { asa: '.mc', es: 'Sube la pieza hasta las pinzas para cerrar el circuito', en: 'Push the piece up to the clips to close the circuit',
      ini: 'translateY(46px)',
      baja(g) { g.y0 = g.y == null ? 46 : g.y; },
      mueve(g, pt) {
        g.y = lim(g.y0 + (pt.y - g.p0.y), 0, 46); g.el.style.transform = `translateY(${g.y}px)`;
        if (g.y < 10) JUEGOS.conductor.cierra(g);
      },
      cierra(g) { g.el.style.transform = 'none'; g.acaba('animar', 1400); },
      suelta(g) { if (g.y < 18) { JUEGOS.conductor.cierra(g); return; } llevar(g.el, [{ transform: desde(g.el) }, { transform: 'translateY(46px)' }], 300); g.y = 46; aviso('Súbela hasta tocar las pinzas · Push it up to the clips'); } },
    dureza: { asa: '.punzon', es: 'Arrastra el punzón por la pieza para rayarla', en: 'Drag the steel point along the piece to scratch it',
      baja(g) {
        g.x0 = g.x || 0; g.max = g.max || 0;
        const ray = g.$('.rayado'); ray.style.strokeWidth = g.res === 'facil' ? 5 : 1.8; ray.style.opacity = g.res === 'no' ? 0 : g.res === 'esfuerzo' ? .6 : 1;
      },
      mueve(g, pt) {
        const f = g.res === 'esfuerzo' ? .6 : 1;   // si cuesta rayarla, el punzón va más lento que la mano (hay que pasar más de una vez)
        g.x = lim(g.x0 + (pt.x - g.p0.x) * f, 0, 190); g.max = Math.max(g.max, g.x);
        const tiembla = g.res === 'esfuerzo' ? (Math.random() * 3 - 1.5) : 0;
        g.el.style.transform = `translate(${g.x}px, ${tiembla}px)`;
        g.$('.rayado').style.strokeDashoffset = 200 - g.max / 190 * 200;
        if (g.res === 'no') g.$$('.chispa').forEach((c, k) => { const cx = [40, 100, 158][k]; if (!c.dataset.v && g.x > cx) { c.dataset.v = 1; c.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 500 }); } });
        if (g.max >= 178) g.acaba('directo', 500);
      },
      suelta(g) { if (g.max > 8) aviso('Sigue rayando hasta el final de la pieza · Keep scratching to the end'); } },   // el punzón se queda donde lo sueltan
    doblar: { asa: '.bi, .bd', es: 'Tira de la pieza hacia abajo y suéltala', en: 'Pull the piece down and let go',
      giro(g, a) { g.$('.bi').style.transform = `rotate(${-a}deg)`; g.$('.bd').style.transform = `rotate(${a}deg)`; },
      mueve(g, pt) {
        const dy = lim(pt.y - g.p0.y, 0, 90), tope = { elastico: 24, plastico: 24, fragil: 7, rigido: 1.5 }[g.res];
        g.dy = dy; g.a = Math.min(dy / 90 * 24, tope); JUEGOS.doblar.giro(g, g.a);
        if (g.res === 'fragil' && dy / 90 * 24 >= 7) { g.$('.bi').style.transform = g.$('.bd').style.transform = ''; g.acaba('animar', 2000); }
        else if (g.res === 'rigido' && dy >= 60) {
          g.acaba('directo', 700);
          ['.bi', '.bd'].forEach((q, k) => llevar(g.$(q), [{ transform: desde(g.$(q)) }, { transform: `rotate(${k ? -1 : 1}deg)` }, { transform: 'rotate(0deg)' }], 400));
        }
      },
      suelta(g) {
        const a = g.a || 0, dobla = a >= 18;
        if (dobla && g.res === 'elastico') {
          g.acaba('directo', 800);
          ['.bi', '.bd'].forEach((q, k) => { const s = k ? 1 : -1; llevar(g.$(q), [{ transform: `rotate(${s * a}deg)` }, { transform: `rotate(${s * -4}deg)`, offset: .6 }, { transform: 'rotate(0deg)' }], 700); });
        } else if (dobla && g.res === 'plastico') {
          g.acaba('directo', 600);
          ['.bi', '.bd'].forEach((q, k) => { const s = k ? 1 : -1; llevar(g.$(q), [{ transform: `rotate(${s * a}deg)` }, { transform: `rotate(${s * 19}deg)` }], 400); });
        } else {
          if (a > 1) aviso('Tira más fuerte hacia abajo · Pull harder');
          ['.bi', '.bd'].forEach((q, k) => llevar(g.$(q), [{ transform: desde(g.$(q)) }, { transform: 'rotate(0deg)' }], 300));
          g.a = 0;
        }
      } },
    aplastar: { asa: '.prensa, .palanca, .zona-prensa', es: 'Mantén pulsada la prensa para aplastar la pieza', en: 'Press and hold the press to crush the piece',
      pon(g, t) {
        const extra = { resiste: 0, deforma: 22, rompe: 18 }[g.res], k = t < .6 ? 0 : (t - .6) / .4;
        const y = t < .6 ? t / .6 * 90 : 90 + k * extra + (g.res === 'resiste' ? Math.random() * 1.5 : 0);
        g.$('.prensa').style.transform = `translateY(${y}px)`;
        const ma = g.$('.ma');
        if (g.res === 'resiste') ma.style.transform = t > .6 ? 'scale(1.02,.97)' : '';
        if (g.res === 'deforma') ma.style.transform = `scale(${1 + .25 * k},${1 - .44 * k})`;
        if (g.res === 'rompe' && t >= .85) { ma.style.opacity = 0; g.$('.trozos').style.opacity = 1; }
      },
      baja(g) {
        const t0 = performance.now();
        const paso = ahora => {
          if (!g.activo || g.fin || !document.contains(g.el)) return;
          const t = lim((ahora - t0) / ms(1500), 0, 1); JUEGOS.aplastar.pon(g, t);
          if (t >= 1) {
            g.acaba('directo', 650);
            llevar(g.$('.prensa'), [{ transform: desde(g.$('.prensa')) }, { transform: 'none' }], 550);
          } else requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
      },
      mueve() { /* basta con mantener pulsado */ },
      suelta(g) {
        llevar(g.$('.prensa'), [{ transform: desde(g.$('.prensa')) }, { transform: 'none' }], 300);
        if (g.res !== 'rompe' || g.$('.ma').style.opacity !== '0') g.$('.ma').style.transform = '';
        aviso('Mantén pulsado hasta el final · Keep holding it down');
      } },
    iman: { asa: '.ig', es: 'Acerca el imán a la pieza', en: 'Move the magnet towards the piece',
      ini: 'translateX(70px)',
      baja(g) { g.o0 = g.o == null ? 70 : g.o; },
      mueve(g, pt) {
        g.o = lim(g.o0 + (pt.x - g.p0.x), 0, 70); g.el.style.transform = `translateX(${g.o}px)`;
        g.$('.campo-m').style.opacity = g.o < 45 ? .8 : 0;
        if (g.res === 'si' && g.o <= 30) {
          const o = g.o; g.acaba('directo', 700);
          // la pieza salta al imán y los dos acaban juntos
          llevar(g.$('.mi'), [{ transform: 'none' }, { transform: `translateX(${70 + o}px)` }], 160, () => {
            llevar(g.el, [{ transform: `translateX(${o}px)` }, { transform: 'none' }], 250);
            llevar(g.$('.mi'), [{ transform: `translateX(${70 + o}px)` }, { transform: 'translateX(70px)' }], 250);
          });
        } else if (g.res === 'no' && g.o <= 6) {
          g.acaba('directo', 1300);
          setTimeout(() => llevar(g.el, [{ transform: 'none' }, { transform: 'translateX(70px)' }], 400), ms(700));
        }
      },
      suelta(g) { if ((g.o == null ? 70 : g.o) < 66) aviso('Acércalo más, hasta tocar la pieza · Move it closer'); } },   // el imán se queda donde lo sueltan
    agua: { asa: '.mw', es: 'Lleva la pieza hasta el agua y suéltala', en: 'Take the piece down to the water and let it go',
      baja(g) { g.y0 = g.y || 0; },
      mueve(g, pt) {
        g.y = lim(g.y0 + (pt.y - g.p0.y), 0, 64); g.el.style.transform = `translateY(${g.y}px)`;
        if (g.y >= 58) JUEGOS.agua.suelta(g);
      },
      suelta(g) {
        if (g.fin) return;
        if ((g.y || 0) < 20) { llevar(g.el, [{ transform: desde(g.el) }, { transform: 'none' }], 250); if ((g.y || 0) > 3) aviso('Bájala más, hasta el agua · Take it down to the water'); g.y = 0; return; }
        const y = g.y, flot = g.p.v.densidad < 0.3 ? 72 : 82, T = v => ({ transform: `translateY(${v}px)` });
        const marcos = g.res === 'flota' ? [T(y), Object.assign(T(104), { offset: .4 }), Object.assign(T(76), { offset: .6 }), Object.assign(T(86), { offset: .78 }), T(flot)]
          : [T(y), Object.assign(T(100), { offset: .35 }), T(178)];
        g.acaba('directo', 1700);
        llevar(g.el, marcos, 1500);
        g.$('.onda').animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'scale(1.7)' }], { duration: ms(1100), delay: ms(450) });
      } }
  };
  function prepararJuego() {
    const esc_ = $('#escena');
    if (S.paso !== 3 || S.ensayo === 'props' || !esc_ || esc_.classList.contains('fin') || ocupado) return;
    const i = S.pieza, eid = S.ensayo, J = JUEGOS[eid], p = piezas()[i]; if (!J || !p) return;
    const r = lab(i, eid), listo = !!(r.hip || DEMO), svg = esc_.querySelector('svg');
    esc_.classList.add('juego');
    if (J.ini) svg.querySelector(J.asa).style.transform = J.ini;
    esc_.insertAdjacentHTML('beforeend', listo
      ? `<span class="consigna">👆 ${esc(J.es)}<span class="en">${esc(J.en)}</span></span>`
      : '<span class="consigna espera">☝ Primero marca tu hipótesis<span class="en">First choose your hypothesis</span></span>');
    if (!listo) { esc_.classList.add('espera'); return; }
    const g = { p, eid, res: p.v[eid], esc: esc_, svg, activo: false, fin: false, el: svg.querySelector(J.asa.split(',')[0].trim()),
      $: q => svg.querySelector(q), $$: q => svg.querySelectorAll(q) };
    g.acaba = (modo, espera) => {
      if (g.fin) return;
      g.fin = true; g.activo = false; esc_.classList.remove('agarra'); esc_.classList.add('jugado'); document.documentElement.classList.remove('arrastrando');
      if (modo === 'animar') { hacerEnsayo(null, true, espera); return; }
      ocupado = true; bloquearHipotesis();
      setTimeout(() => cerrarEnsayo(i, eid), prefiereQuieto() ? 150 : espera);
    };
    svg.querySelectorAll(J.asa).forEach(asa => {
      asa.classList.add('asa');
      asa.addEventListener('pointerdown', ev => {
        if (ocupado || g.fin || ev.button > 0) return;
        ev.preventDefault();
        try { asa.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura: sigue funcionando */ }
        g.activo = true; g.p0 = puntoSVG(svg, ev); esc_.classList.add('agarra'); document.documentElement.classList.add('arrastrando');
        if (J.baja) J.baja(g, g.p0);   // la hipótesis se bloquea solo cuando el ensayo termina (g.acaba)
      });
      asa.addEventListener('pointermove', ev => { if (g.activo && !g.fin) J.mueve(g, puntoSVG(svg, ev)); });
      const suelta = () => {
        document.documentElement.classList.remove('arrastrando');
        if (!g.activo || g.fin) return; g.activo = false; esc_.classList.remove('agarra'); J.suelta(g);
      };
      asa.addEventListener('pointerup', suelta); asa.addEventListener('pointercancel', suelta); asa.addEventListener('lostpointercapture', suelta);
    });
  }
  const prefiereQuieto = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // taller.css quita todas las animaciones con «reducir movimiento»; aquí las escenas las necesitan
  // para mostrar el resultado final (index.html las deja en 1 ms), así que se quita solo esa regla general.
  try {
    for (const h of document.styleSheets) {
      if (!/comun\/taller\.css/.test(h.href || '')) continue;
      for (let k = h.cssRules.length - 1; k >= 0; k--) { const r = h.cssRules[k]; if (r.media && /reduced-motion/.test(r.media.mediaText)) h.deleteRule(k); }
    }
  } catch (e) { /* hoja no accesible: no pasa nada */ }

  /* ============================================================= PASO 4 */
  function paso4() {
    const ps = piezas();
    const f1 = ps.map(p => `<div class="cadena"><b>${esc(p.m.mp.es)}</b> (${esc(p.m.origen.map(k => D.origenes[k].es.toLowerCase()).join(' y '))}) → <b>${esc(corto(p.m.es))}</b> → ${esc(p.es)}<br><span class="en">${esc(p.m.mp.en)} → ${esc(corto(p.m.en))} → ${esc(p.en)}</span></div>`).join('');
    const f3 = ps.map((p, i) => `<li><b>${esc(p.es)}</b>: ${pr(i).sel.map(id => esc(prop(id).es)).join(', ')} <span class="en">${pr(i).sel.map(id => esc(prop(id).en)).join(', ')}</span></li>`).join('');
    const f4 = ps.map((p, i) => {
      const v = S.fin[i], ok = finOk(i), c = cont(v);
      return `<div class="fin-pieza"><b>${esc(p.es)}</b> <span class="en">${esc(p.en)} · ${esc(corto(p.m.en))}</span>
        <div class="conts">${CONT.map(k => `<button class="cont${v === k.id ? (ok ? ' ok' : ' mal') : ''}" data-a="fin" data-i="${i}" data-v="${k.id}" ${ok ? 'disabled' : ''}>
          <span class="cubo" style="background:${k.color};color:${k.tinta}">${k.id === 'reutilizar' ? '🔁' : k.id === 'punto' ? '🏭' : ''}</span>${esc(k.es.replace(/^Contenedor (de )?/, ''))}<small>${esc(k.en.replace(' container', ''))}</small></button>`).join('')}</div>
        ${v ? (ok ? `<p class="fb ok">✓ ¡Correcto! ${esc(c.es)}: ${esc(c.que.es)}. <span class="en">${esc(c.que.en)}</span></p>`
          : `<p class="fb mal">✗ ${esc(c.es)} es para ${esc(c.que.es)}. Prueba otra vez. <span class="en">The ${esc(minus(c.en))} is for ${esc(c.que.en)}. Try again.</span></p>`) : ''}</div>`;
    }).join('');
    // alternativa
    const a = S.alt, pa = ps[a.pieza] || ps[0], ma = MAT[a.mat];
    const opts = `<option value="">— material —</option>` + Object.keys(MAT).filter(k => k !== pa.matId).sort((x, y) => MAT[x].es.localeCompare(MAT[y].es, 'es'))
      .map(k => `<option value="${k}"${k === a.mat ? ' selected' : ''}>${esc(MAT[k].es)} · ${esc(MAT[k].en)}</option>`).join('');
    let altFrase = '', altPista = '';
    if (ma) {
      const n = a.props.map(id => prop(id));
      altFrase = `<div class="vista-frase">I would use ${esc(minus(corto(ma.en)))} for the ${esc(pa.en)} because it is ${n[0] ? esc((n[0].frase || n[0]).en) : '…'} and ${n[1] ? esc((n[1].frase || n[1]).en) : '…'}.
        <small>Usaría ${esc(minus(corto(ma.es)))} para la pieza «${esc(pa.es)}» porque es ${n[0] ? esc((n[0].frase || n[0]).es) : '…'} y ${n[1] ? esc((n[1].frase || n[1]).es) : '…'}.</small></div>`;
      if (pistaAlt) altPista = `<div class="pista">Ese material (${esc(minus(corto(ma.es)))}) no es «${esc(prop(pistaAlt).es)}». Elige otra propiedad.<span class="en">That material (${esc(minus(corto(ma.en)))}) is not ${esc(prop(pistaAlt).en)}. Choose another property.</span></div>`;
    }
    const nomObj = minus(corto(objeto().en));
    return titulo(4, 'Del principio al final de su vida') + `
      <div class="ciclo">
        <section class="panel fase"><span class="n">1</span><div class="ico">⛏️🏭</div><h3>Obtención y fabricación<small>Raw material and manufacturing</small></h3>${f1}</section>
        <section class="panel p2 fase"><span class="n">2</span><div class="ico">🚢🚚</div><h3>Transporte<small>Transport</small></h3>
          <p>Las materias primas y los productos viajan en barco, tren y camión. Cuanto más lejos, más CO₂.</p><p><span class="en">Raw materials and products travel by ship, train and lorry. The further they go, the more CO₂.</span></p></section>
        <section class="panel p3 fase"><span class="n">3</span><div class="ico">🏠</div><h3>Uso<small>Use</small></h3><ul>${f3}</ul></section>
        <section class="panel fase"><span class="n">4</span><div class="ico">♻️</div><h3>Fin de vida<small>End of life: where does each part go?</small></h3>${f4}</section>
      </div>
      <div class="dos">
        <section class="panel tarjeta-p"><h3>🌱 Alternativa más sostenible<small>A more sustainable alternative</small></h3>
          <div class="fila"><span class="lbl">Pieza · part</span>${ps.map((p, i) => `<button class="op peq${i === a.pieza ? ' sel' : ''}" data-a="altPieza" data-i="${i}">${t2(p.es, p.en)}</button>`).join('')}</div>
          <div class="fila"><span class="lbl">Usaría · I would use</span><select class="entrada" style="max-width:22rem" data-a2="altMat">${opts}</select></div>
          ${ma ? `<div class="fila"><span class="lbl">porque es… · because it is… (2)</span><div class="ops">${PROP.map(x => `<button class="op peq${a.props.includes(x.id) ? ' ok' : ''}${pistaAlt === x.id ? ' mal' : ''}" data-a="altProp" data-id="${x.id}">${t2(x.es, x.en)}</button>`).join('')}</div></div>` : ''}
          ${altPista}${altFrase}${altOk() ? '<p class="bien">✓</p>' : ''}</section>
        <section class="panel p2 tarjeta-p"><h3>🔁 Segunda vida<small>Second life</small></h3>
          <p style="margin:0;font-size:.9rem">${t2('¿Cómo podrías reutilizar el objeto? Escribe una frase en inglés.', 'How could you reuse the object? Write one sentence.')}</p>
          <input class="entrada" data-k="vida" value="${esc(S.vida)}" maxlength="140" placeholder="e.g. I can use the ${esc(nomObj)} as…">
          <p class="nota">Ejemplos · Examples: ${D.pistas.vida.map(x => `<i>${esc(x.en)}</i>`).join(' · ')}</p></section>
      </div>${pie(4)}`;
  }

  /* ============================================================= FINAL */
  function frasePresentacion() {
    const ps = piezas(), o = objeto(), p0 = ps[0], i0 = 0;
    if (!p0) return { en: '', es: '' };
    const mats = [...new Set(ps.map(p => p.matId))].map(k => MAT[k]);
    const g = D.grupos[p0.m.grupo], props = pr(i0).sel.map(prop), c = cont(S.fin[i0]);
    const a = S.alt, pa = ps[a.pieza], ma = MAT[a.mat], ap = a.props.map(prop);
    const en = [
      `My ${minus(corto(o.en))} is made of ${lista(mats.map(m => minus(corto(m.en))), 'and')}.`,
      `The ${p0.en} is ${g.uno.en}.`,
      props.length ? `It is ${lista(props.map(x => (x.frase || x).en), 'and')}.` : '',
      c ? (c.id === 'reutilizar' ? `We can reuse the ${p0.en}.` : `The ${p0.en} goes to ${c.a.en}.`) : '',
      ma && pa && ap.length === 2 ? `A better option for the ${pa.en} is ${minus(corto(ma.en))} because it is ${(ap[0].frase || ap[0]).en} and ${(ap[1].frase || ap[1]).en}.` : ''
    ].filter(Boolean).join(' ');
    const es = [
      `Mi ${minus(corto(o.es))} es de ${lista(mats.map(m => minus(corto(m.es))), 'y')}.`,
      `La pieza «${p0.es}» es ${g.uno.es}.`,
      props.length ? `Su material es ${lista(props.map(x => (x.frase || x).es), 'y')}.` : '',
      c ? (c.id === 'reutilizar' ? `La pieza «${p0.es}» se puede reutilizar.` : `La pieza «${p0.es}» va ${c.a.es}.`) : '',
      ma && pa && ap.length === 2 ? `Una opción mejor para la pieza «${pa.es}» es ${minus(corto(ma.es))}, porque es ${(ap[0].frase || ap[0]).es} y ${(ap[1].frase || ap[1]).es}.` : ''
    ].filter(Boolean).join(' ');
    return { en, es };
  }
  function pasoFinal() {
    const f = frasePresentacion();
    setTimeout(generarPrevia, 30);
    return titulo(5, '¡Descárgala y súbela a Classroom!') + `<div class="final">
      <section class="panel">
        <label class="t2" for="alumno" style="font-weight:700"><b>Tu nombre (solo para la tarjeta)</b><small>Your name (only used on the card)</small></label>
        <input class="entrada" id="alumno" data-k="alumno" value="${esc(S.alumno)}" maxlength="40" placeholder="Nombre y apellidos · Name and surname" autocomplete="off">
        <div class="fila"><button class="gordo" data-a="descargar">⬇ Descargar Material ID card (PNG)</button><button class="gordo claro" data-a="imprimir">🖨 Imprimir A4</button></div>
        <div class="presenta"><h4>Tu presentación de 1 minuto · Your 1-minute presentation</h4>${esc(f.en)}<span class="es">${esc(f.es)}</span></div>
        <div class="recordatorio entrega" role="note"><span class="ico">📤</span><p><b>Entrega en Classroom: solo esta tarjeta PNG.</b> Se guarda en Descargas; súbela a la tarea de Classroom.<span class="en">Hand in only this PNG card: it goes to Downloads, then upload it to the Classroom assignment.</span></p></div>
      </section>
      <section class="previa"><img id="previa" alt="Material ID card"></section>
    </div>${pie(5)}`;
  }

  /* ------------------------------------------------------------- tarjeta en PNG (Canvas, sin librerías) */
  const C = { paper: '#fbf8ef', paper2: '#f3efe4', ink: '#14201a', ink2: '#55605a', line: '#cfc6ae', lab: '#0e7c86', ok: '#1f8a4c', mal: '#d7262c', yellow: '#ffd23f' };
  const F = { disp: '"Big Shoulders Stencil", "Arial Narrow", sans-serif', body: '"Atkinson Hyperlegible Next", "Atkinson Hyperlegible", Arial, sans-serif', mono: '"Martian Mono", ui-monospace, monospace', hand: 'Caveat, cursive' };
  function lineas(ctx, txt, w) {
    const out = []; let l = '';
    for (const p of String(txt).split(/\s+/).filter(Boolean)) { const t = l ? l + ' ' + p : p; if (ctx.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; }
    if (l) out.push(l); return out.length ? out : [''];
  }
  function escribe(ctx, txt, x, y, w, lh, font, color) {
    ctx.font = font; ctx.fillStyle = color || C.ink;
    const ls = lineas(ctx, txt, w); ls.forEach((l, k) => ctx.fillText(l, x, y + k * lh)); return ls.length * lh;
  }
  const alto = (ctx, txt, w, lh, font) => { ctx.font = font; return lineas(ctx, txt, w).length * lh; };
  function imagenSVG(o) {
    return new Promise(ok => {
      if (!o || o.id === 'mio') return ok(null);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600"><g stroke="#14201a" stroke-width="2.5" stroke-linejoin="round">${DIB[o.id]}</g></svg>`;
      const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  function caja(ctx, x, y, w, h, titulo, sub) {
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
    if (titulo) {
      ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, 40);
      ctx.font = `900 30px ${F.disp}`; ctx.fillStyle = C.paper; ctx.fillText(titulo.toUpperCase(), x + 14, y + 6);
      if (sub) { const tw = ctx.measureText(titulo.toUpperCase()).width; ctx.font = `600 15px ${F.mono}`; ctx.fillStyle = '#9ee3e8'; ctx.fillText(sub, x + 26 + tw, y + 14); }
    }
  }
  async function tarjeta() {
    try { await Promise.all([`900 40px ${F.disp}`, `700 20px ${F.body}`, `400 20px ${F.body}`, `600 16px ${F.mono}`, `800 16px ${F.mono}`, `700 30px ${F.hand}`].map(f => document.fonts.load(f))); } catch (e) { /* sin fuentes: se usan las del sistema */ }
    const W = 1240, A4 = 1754, cv = document.createElement('canvas'); cv.width = W; cv.height = 3000;
    const ctx = cv.getContext('2d'); ctx.textBaseline = 'top';
    const ps = piezas(), o = objeto(), M = 56, IW = W - 2 * M;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, 3000);
    // cabecera
    let y = M;
    let tam = 84; const anchoTit = W - M - 400 - 20 - M;
    do { ctx.font = `900 ${tam}px ${F.disp}`; } while (ctx.measureText('MATERIAL ID CARD').width > anchoTit && --tam > 30);
    ctx.fillStyle = C.ink; ctx.fillText('MATERIAL ID CARD', M, y - 6 + (84 - tam) / 2);
    ctx.fillStyle = C.lab; ctx.fillRect(M, y + 84, 520, 8);
    ctx.font = `600 18px ${F.mono}`; ctx.fillStyle = C.ink2; ctx.fillText('Ficha de identidad del material · Material detectives', M, y + 100);
    // datos del alumno
    const bx = W - M - 400; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(bx, y, 400, 120);
    const hoy = new Date(), fecha = `${String(hoy.getDate()).padStart(2, '0')}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${hoy.getFullYear()}`;
    [['NAME · NOMBRE', S.alumno.trim() || '—'], ['DATE · FECHA', fecha], ['TyD 2.º ESO', 'Ud. 3 · Materials']].forEach(([a, b], k) => {
      ctx.font = `800 12px ${F.mono}`; ctx.fillStyle = C.ink2; ctx.fillText(a, bx + 12, y + 8 + k * 38);
      ctx.font = `700 ${k ? 18 : 22}px ${F.body}`; ctx.fillStyle = C.ink; ctx.fillText(lineas(ctx, b, 370)[0], bx + 12, y + 21 + k * 38);
      if (k < 2) { ctx.fillStyle = C.line; ctx.fillRect(bx, y + 38 * (k + 1) + 2, 400, 1.5); }
    });
    y += 150;
    // dibujo
    const dw = 330, dh = 300;
    ctx.fillStyle = C.paper; ctx.fillRect(M, y, dw, dh);
    ctx.strokeStyle = 'rgba(14,124,134,.12)'; ctx.lineWidth = 1;
    for (let gx = M; gx <= M + dw; gx += 15) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + dh); ctx.stroke(); }
    for (let gy = y; gy <= y + dh; gy += 15) { ctx.beginPath(); ctx.moveTo(M, gy); ctx.lineTo(M + dw, gy); ctx.stroke(); }
    const im = await imagenSVG(o);
    if (im) ctx.drawImage(im, M + 25, y + 5, 280, 230);
    else { ctx.font = `170px ${F.body}`; ctx.textAlign = 'center'; ctx.fillText(o.emoji, M + dw / 2, y + 30); ctx.textAlign = 'left'; }
    ctx.fillStyle = C.ink; ctx.fillRect(M, y + dh - 60, dw, 60);
    ctx.font = `900 34px ${F.disp}`; ctx.fillStyle = C.yellow; ctx.fillText(lineas(ctx, corto(o.en).toUpperCase(), dw - 20)[0], M + 12, y + dh - 58);
    ctx.font = `600 15px ${F.mono}`; ctx.fillStyle = C.paper; ctx.fillText(corto(o.es), M + 12, y + dh - 22);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(M, y, dw, dh);
    // tabla de piezas
    const tx0 = M + dw + 24, tw = W - M - tx0;
    const cols = [{ t: 'PART · PIEZA', w: 0.19 }, { t: 'MATERIAL', w: 0.29 }, { t: 'RAW MATERIAL · ORIGIN', w: 0.3 }, { t: 'GROUP · GRUPO', w: 0.22 }];
    let ty = y; caja(ctx, tx0, ty, tw, 0); ctx.fillStyle = C.ink; ctx.fillRect(tx0, ty, tw, 34);
    let cx = tx0; cols.forEach(c => { ctx.font = `800 13px ${F.mono}`; ctx.fillStyle = C.paper; ctx.fillText(c.t, cx + 8, ty + 10); cx += c.w * tw; });
    ty += 34;
    ps.forEach((p, i) => {
      const g = D.grupos[p.m.grupo], cel = [
        [p.en, p.es], [corto(p.m.en), corto(p.m.es) + ' · ' + (p.m.transf === 'fisica' ? 'artificial (physical)' : 'artificial (chemical)')],
        [p.m.mp.en + ' (' + p.m.origen.map(k => D.origenes[k].en.toLowerCase()).join(' + ') + ')', p.m.mp.es + ' (' + p.m.origen.map(k => D.origenes[k].es.toLowerCase()).join(' y ') + ')'],
        [g.en, g.es]];
      const h = Math.max(...cel.map((c, k) => alto(ctx, c[0], cols[k].w * tw - 16, 22, `700 19px ${F.body}`) + alto(ctx, c[1], cols[k].w * tw - 16, 17, `400 14px ${F.body}`))) + 16;
      ctx.fillStyle = i % 2 ? C.paper2 : '#fff'; ctx.fillRect(tx0, ty, tw, h);
      let x = tx0;
      cel.forEach((c, k) => { const pad = k ? 8 : 16; const hh = escribe(ctx, c[0], x + pad, ty + 8, cols[k].w * tw - 16, 22, `700 19px ${F.body}`, C.ink); escribe(ctx, c[1], x + pad, ty + 8 + hh, cols[k].w * tw - 16, 17, `400 14px ${F.body}`, C.ink2); x += cols[k].w * tw; });
      ctx.fillStyle = p.m.color; ctx.fillRect(tx0 + 1.5, ty, 7, h);
      ty += h; ctx.fillStyle = C.line; ctx.fillRect(tx0, ty - 1, tw, 1.5);
    });
    // propiedades de cada pieza
    ty += 12;
    ctx.font = `800 13px ${F.mono}`; ctx.fillStyle = C.lab; ctx.fillText('PROPERTIES · PROPIEDADES', tx0 + 12, ty); ty += 22;
    ps.forEach((p, i) => {
      ctx.font = `700 18px ${F.body}`; ctx.fillStyle = C.ink; ctx.fillText(p.en + ':', tx0 + 12, ty + 4);
      let x = tx0 + 24 + ctx.measureText(p.en + ':').width;
      pr(i).sel.forEach(id => {
        const t = prop(id).en + ' · ' + prop(id).es; ctx.font = `600 14px ${F.mono}`; const w = ctx.measureText(t).width + 18;
        if (x + w > W - M - 10) { x = tx0 + 32; ty += 34; }
        ctx.fillStyle = C.yellow; ctx.fillRect(x, ty, w, 28); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x, ty, w, 28);
        ctx.fillStyle = C.ink; ctx.fillText(t, x + 9, ty + 6); x += w + 8;
      });
      ty += 36;
    });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(tx0, y, tw, ty - y - 4);
    y = Math.max(y + dh, ty) + 26;
    // tabla de ensayos
    const ew = 220, pw = (IW - ew) / ps.length, rh = 58;
    caja(ctx, M, y, IW, 40 + 34 + ENS.length * rh, 'Lab tests', 'Ensayos · result and what I thought (hypothesis)');
    y += 40; ctx.fillStyle = C.paper2; ctx.fillRect(M + 1.5, y, IW - 3, 34);
    ctx.font = `800 13px ${F.mono}`; ctx.fillStyle = C.ink; ctx.fillText('TEST · ENSAYO', M + 12, y + 10);
    ps.forEach((p, i) => { ctx.fillText(lineas(ctx, (p.en + ' · ' + p.es).toUpperCase(), pw - 20)[0], M + ew + i * pw + 10, y + 10); });
    y += 34;
    ENS.forEach((e, k) => {
      ctx.fillStyle = C.line; ctx.fillRect(M, y, IW, 1.5);
      ctx.font = `700 19px ${F.body}`; ctx.fillStyle = C.ink; ctx.fillText(e.icono + ' ' + e.en, M + 12, y + 8);
      ctx.font = `400 14px ${F.body}`; ctx.fillStyle = C.ink2; ctx.fillText(e.es, M + 44, y + 32);
      ps.forEach((p, i) => {
        const r = (S.lab[i] || {})[e.id] || {}, x = M + ew + i * pw;
        ctx.fillStyle = C.line; ctx.fillRect(x, y, 1.5, rh);
        if (!r.res) return;
        const rc = resCorto(e.id, r.res);
        ctx.font = `700 18px ${F.body}`; ctx.fillStyle = C.ink; const t = lineas(ctx, rc.en, pw - 60)[0]; ctx.fillText(t, x + 10, y + 8);
        if (r.hip) { ctx.font = `900 26px ${F.body}`; ctx.fillStyle = r.ok ? C.ok : C.mal; ctx.fillText(r.ok ? '✓' : '✗', x + pw - 36, y + 12); }
        ctx.font = `400 15px ${F.body}`; ctx.fillStyle = C.ink2; ctx.fillText(lineas(ctx, 'I thought: ' + (r.hip ? resCorto(e.id, r.hip).en : '—'), pw - 20)[0], x + 10, y + 33);
      });
      y += rh;
    });
    y += 26;
    // ciclo de vida
    const fw = (IW - 3 * 14) / 4, fases = [
      { i: '⛏', t: 'Raw material', s: 'Obtención y fabricación', txt: ps.map(p => `${p.m.mp.en} → ${minus(corto(p.m.en))}`).join('; ') },
      { i: '🚚', t: 'Transport', s: 'Transporte', txt: 'Ship, train and lorry: the further it travels, the more CO₂.' },
      { i: '🏠', t: 'Use', s: 'Uso', txt: ps.map((p, i) => pr(i).frase ? `The ${p.en} is made of ${minus(corto(p.m.en))} because it is ${(prop(pr(i).uso).frase || prop(pr(i).uso)).en}, so ${pr(i).frase.trim().replace(/\.$/, '')}.` : '').filter(Boolean).join(' ') },
      { i: '♻', t: 'End of life', s: 'Fin de vida', txt: ps.map((p, i) => `${p.en} → ${cont(S.fin[i]) ? cont(S.fin[i]).en : '—'}`).join('; ') }
    ];
    const fh = Math.max(...fases.map(f => alto(ctx, f.txt, fw - 24, 21, `400 16px ${F.body}`))) + 86;
    fases.forEach((f, k) => {
      const x = M + k * (fw + 14);
      caja(ctx, x, y, fw, fh);
      ctx.fillStyle = C.lab; ctx.fillRect(x, y, fw, 8);
      ctx.font = `900 26px ${F.disp}`; ctx.fillStyle = C.ink; ctx.fillText(`${k + 1} · ${f.t.toUpperCase()}`, x + 12, y + 16);
      ctx.font = `600 12px ${F.mono}`; ctx.fillStyle = C.lab; ctx.fillText(f.s, x + 12, y + 46);
      escribe(ctx, f.txt, x + 12, y + 70, fw - 24, 21, `400 16px ${F.body}`, C.ink);
    });
    y += fh + 22;
    // alternativa, segunda vida y frase
    const fr = frasePresentacion(), a = S.alt, pa = ps[a.pieza], ma = MAT[a.mat], ap = a.props.map(prop);
    const altTxt = ma && pa && ap.length === 2 ? `I would use ${minus(corto(ma.en))} for the ${pa.en} because it is ${(ap[0].frase || ap[0]).en} and ${(ap[1].frase || ap[1]).en}.` : '—';
    const hw = (IW - 14) / 2;
    const ah = Math.max(alto(ctx, altTxt, hw - 28, 32, `700 28px ${F.hand}`), alto(ctx, S.vida || '—', hw - 28, 32, `700 28px ${F.hand}`)) + 70;
    [['Better option', 'Alternativa más sostenible', altTxt], ['Second life', 'Segunda vida', S.vida.trim() || '—']].forEach(([t, s, txt], k) => {
      const x = M + k * (hw + 14); caja(ctx, x, y, hw, ah, t, s);
      escribe(ctx, txt, x + 14, y + 52, hw - 28, 32, `700 28px ${F.hand}`, C.ink);
    });
    y += ah + 22;
    const sh = alto(ctx, fr.en, IW - 40, 30, `700 23px ${F.body}`) + alto(ctx, fr.es, IW - 40, 20, `400 16px ${F.body}`) + 70;
    ctx.fillStyle = C.yellow; ctx.fillRect(M, y, IW, sh); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(M, y, IW, sh);
    ctx.font = `800 13px ${F.mono}`; ctx.fillStyle = C.ink; ctx.fillText('MY MATERIAL IN ENGLISH · MI MATERIAL EN INGLÉS', M + 20, y + 14);
    const hh = escribe(ctx, fr.en, M + 20, y + 40, IW - 40, 30, `700 23px ${F.body}`, C.ink);
    escribe(ctx, fr.es, M + 20, y + 48 + hh, IW - 40, 20, `400 16px ${F.body}`, C.ink2);
    y += sh + 22;
    ctx.font = `600 13px ${F.mono}`; ctx.fillStyle = C.ink2;
    ctx.fillText('Taller Virtual · Laboratorio de materiales · jsalsal003.github.io/materiales', M, y);
    ctx.fillText('© 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0', M, y + 20);
    y += 60;
    // siempre un A4 (1240 × 1754): si el contenido es más alto, se reduce entero para que quepa
    const H = A4, out = document.createElement('canvas'); out.width = W; out.height = H;
    const c2 = out.getContext('2d'); c2.fillStyle = C.paper; c2.fillRect(0, 0, W, H);
    const k = Math.min(1, (H - 10) / y);
    c2.drawImage(cv, 0, 0, W, y, (W - W * k) / 2, 0, W * k, y * k);
    c2.strokeStyle = C.ink; c2.lineWidth = 4; c2.strokeRect(24, 24, W - 48, H - 48);
    return out;
  }
  let tPrevia = 0;
  async function generarPrevia() {
    const img = $('#previa'); if (!img) return;
    const cv = await tarjeta(); img.src = cv.toDataURL('image/png');
  }
  const nombreArchivo = s => (String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase());
  async function descargar() {
    if (!S.alumno.trim()) {
      aviso('Escribe tu nombre antes de descargar · Write your name first');
      const n = $('#alumno'); if (n) { n.classList.add('falta-dato'); n.focus(); }
      return;
    }
    const cv = await tarjeta();
    cv.toBlob(bl => {
      const a = document.createElement('a'), o = objeto();
      a.href = URL.createObjectURL(bl);
      a.download = ['material-id-card', nombreArchivo(corto(o.en)), nombreArchivo(S.alumno)].filter(Boolean).join('-') + '.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      aviso('Material ID card guardada en Descargas · saved to Downloads');
    }, 'image/png');
  }
  async function imprimir() {
    const cv = await tarjeta(), img = $('#imgImpresion');
    img.onload = () => { img.onload = null; window.print(); };
    img.src = cv.toDataURL('image/png');
  }

  /* ============================================================= pintar */
  function pintar() {
    if (!abierto(S.paso)) { S.paso = 1; while (S.paso < 5 && abierto(S.paso + 1)) S.paso++; }
    if (S.pieza >= piezas().length) S.pieza = 0;
    pintarProgreso();
    $('#vista').innerHTML = [null, paso1, paso2, paso3, paso4, pasoFinal][S.paso]();
    prepararJuego();
  }
  // estados que cambian al escribir, sin volver a pintar (para no perder el foco)
  function vivos() {
    const rec = $('#recArchivo'); if (rec) rec.hidden = !hecho(3);
    document.querySelectorAll('[data-falta]').forEach(el => {
      const q = el.dataset.falta, t = falta(/^\d+$/.test(q) ? +q : q);
      el.hidden = !t; el.textContent = 'Te falta: ' + t;
    });
    const al = $('#alumno'); if (al && S.alumno.trim()) al.classList.remove('falta-dato');
    document.querySelectorAll('[data-cuando]').forEach(b => {
      const c = b.dataset.cuando;
      if (c.startsWith('paso')) b.disabled = !hecho(+c.slice(4));
      else if (c === 'ensayo') b.disabled = !ensayoHecho(S.pieza, S.ensayo);
    });
    const ps = piezas(), i = S.pieza;
    if (S.paso === 3 && S.ensayo === 'props') {
      const ok = propsHechas(i), marca = $('.props-ed .bien');
      if (ok && !marca) { const rec = $('#recArchivo'), html = `<p class="bien">✓ ¡Pieza terminada! · Part finished!</p>${siguientePiezaLab(i)}`; if (rec) rec.insertAdjacentHTML('beforebegin', html); else $('.props-ed').insertAdjacentHTML('beforeend', html); pintarProgreso(); }
      else if (!ok && marca) { pintar(); }
    }
    if (S.paso === 4 || S.paso === 1) pintarProgreso();
    if (S.paso === 5) { clearTimeout(tPrevia); tPrevia = setTimeout(generarPrevia, 350); }
    void ps;
  }
  function poner(ruta, val) {
    const k = ruta.split('.'); let o = S;
    for (let j = 0; j < k.length - 1; j++) { if (o[k[j]] == null) o[k[j]] = /^\d+$/.test(k[j + 1]) ? [] : {}; o = o[k[j]]; }
    o[k[k.length - 1]] = val;
  }

  // ¿Hay respuestas o ensayos hechos? (pintar crea entradas vacías, que no cuentan)
  function hayTrabajo() {
    return Object.values(S.p2).some(r => Object.keys(r).length) ||
      Object.values(S.lab).some(x => Object.values(x).some(r => r.hip || r.res)) || Object.keys(S.fin).length > 0;
  }
  // Las respuestas, los ensayos, las propiedades, los contenedores y la alternativa van por posición de pieza:
  // si cambian las piezas de «Mi objeto», se borran todos para que no queden pegados a otra pieza u otro material.
  function borrarTrabajo() {
    S.p2 = {}; S.lab = {}; S.props = {}; S.fin = {}; S.alt = { pieza: 0, mat: '', props: [] }; S.pieza = 0; S.ensayo = 'luz';
  }
  function cambiarPiezaMio(el, aplicar, deshacer) {
    if (!hayTrabajo()) { aplicar(); return; }
    deshacer();
    confirmar('¿Cambiar las piezas?', 'Si cambias el nombre o el material de una pieza, se borrarán tus respuestas y tus ensayos. · If you change a part, your answers and tests will be deleted.',
      () => { aplicar(); borrarTrabajo(); guardar(); pintar(); });
  }
  function elegirObjeto(id) {
    const cambiar = () => {
      S.obj = id; S.pieza = 0; S.ensayo = 'luz'; S.p2 = {}; S.lab = {}; S.props = {}; S.fin = {}; S.alt = { pieza: 0, mat: '', props: [] };
      guardar(); pintar();
      if (id === 'mio') setTimeout(() => { const n = $('#mioNombre'); if (n) n.focus(); }, 50);
    };
    if (id === S.obj) return;
    if (hayTrabajo()) confirmar('¿Cambiar de objeto?', 'Se borrarán tus respuestas y tus ensayos. · Your answers and tests will be deleted.', cambiar);
    else cambiar();
  }

  /* ------------------------------------------------------------- acciones */
  const A = {
    ir: d => {
      const n = +d.n; if (!abierto(n)) return false;
      if (n !== S.paso && (n === 2 || n === 3)) {   // al entrar en un paso, se empieza por la primera pieza sin terminar
        const ps = piezas(), listo = n === 2 ? hecho2 : hecho3, j = ps.findIndex((x, k) => !listo(k));
        S.pieza = j >= 0 ? j : 0; pistaProp = null;
        if (n === 3) S.ensayo = siguienteEnsayo(S.pieza, 'agua') || (DEMO ? 'luz' : 'props');
      }
      S.paso = n; window.scrollTo(0, 0);
    },
    objeto: d => { elegirObjeto(d.id); return false; },
    emoji: d => { S.mio.emoji = d.e; },
    ponerPieza: () => { if (S.mio.piezas.length < 4) S.mio.piezas.push({ nombre: '', mat: '' }); },
    quitarPieza: d => {
      const quitar = () => { S.mio.piezas.splice(+d.i, 1); borrarTrabajo(); guardar(); pintar(); };
      if (hayTrabajo()) confirmar('¿Quitar la pieza?', 'Se borrarán tus respuestas y tus ensayos. · Your answers and tests will be deleted.', quitar);
      else quitar();
      return false;
    },
    pieza: d => { S.pieza = +d.i; pistaProp = null; if (S.paso === 3) S.ensayo = siguienteEnsayo(S.pieza, 'agua') || (DEMO ? 'luz' : 'props'); },
    resp: d => { resp2(S.pieza)[d.q] = d.v; },
    ens: d => { if (ocupado) return false; S.ensayo = d.id; pistaProp = null; },
    hip: d => { if (ocupado) return false; lab(S.pieza, S.ensayo).hip = d.v; },
    ensayar: () => { hacerEnsayo(); return false; },
    repetir: () => {
      const e = $('#escena'), r = lab(S.pieza, S.ensayo); if (!e || ocupado) return false;
      e.classList.remove('fin', 'run'); void e.offsetWidth; e.classList.add('run'); e.classList.add('r-' + r.res);
      return false;
    },
    sigEnsayo: () => { if (!ensayoHecho(S.pieza, S.ensayo)) return false; S.ensayo = siguienteEnsayo(S.pieza, S.ensayo) || (DEMO ? 'luz' : 'props'); },
    prop: d => {
      const P = pr(S.pieza), p = piezas()[S.pieza];
      if (P.sel.includes(d.id)) { P.sel = P.sel.filter(x => x !== d.id); if (P.uso === d.id) P.uso = ''; pistaProp = null; return; }
      if (!cumple(d.id, p.v)) { pistaProp = { id: d.id }; return; }
      if (P.sel.length >= 3) { aviso('Solo 3 propiedades · Only 3 properties'); return false; }
      pistaProp = null; P.sel.push(d.id);
    },
    uso: d => { pr(S.pieza).uso = d.id; },
    fin: d => { S.fin[+d.i] = d.v; },
    altPieza: d => { S.alt.pieza = +d.i; if (piezas()[S.alt.pieza].matId === S.alt.mat) { S.alt.mat = ''; S.alt.props = []; } pistaAlt = null; },
    altProp: d => {
      const a = S.alt; if (a.props.includes(d.id)) { a.props = a.props.filter(x => x !== d.id); pistaAlt = null; return; }
      if (!cumple(d.id, valsMat(MAT[a.mat]))) { pistaAlt = d.id; return; }
      if (a.props.length >= 2) { aviso('Elige solo 2 · Choose only 2'); return false; }
      pistaAlt = null; a.props.push(d.id);
    },
    descargar: () => { descargar(); return false; },
    guardarArchivo: () => { pedirGuardarArchivo(); return false; },
    imprimir: () => { imprimir(); return false; },
    demoTodo: () => { demoTodo(); return false; },
    demoBorrar: () => { S.lab = {}; S.ensayo = 'luz'; }
  };
  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
    const f = A[el.dataset.a]; if (!f) return;
    ev.preventDefault();
    if (f(el.dataset, el) !== false) { guardar(); pintar(); }
  });
  document.addEventListener('change', ev => {
    const el = ev.target;
    if (el.dataset.a2 === 'respSel') { resp2(S.pieza).mat = el.value; guardar(); pintar(); }
    else if (el.dataset.a2 === 'altMat') { S.alt.mat = el.value; S.alt.props = []; pistaAlt = null; guardar(); pintar(); }
    else if (el.dataset.k && el.tagName === 'SELECT') escribirCampo(el);
  });
  document.addEventListener('input', ev => {
    const el = ev.target; if (!el.dataset.k || el.tagName === 'SELECT') return;
    escribirCampo(el);
  });
  function escribirCampo(el) {
    const k = el.dataset.k, nuevoValor = el.value;
    if (/^mio\.piezas\.\d+\.(nombre|mat)$/.test(k)) {
      const [, , i, campo] = k.split('.'), antes = S.mio.piezas[+i][campo];
      cambiarPiezaMio(el, () => { poner(k, nuevoValor); el.value = nuevoValor; guardar(); vivos(); }, () => { el.value = antes; });
      return;
    }
    poner(k, nuevoValor); guardar(); vivos();
  }

  /* ------------------------------------------------------------- modo proyector */
  function estadoDemo() {
    const s = nuevo(); s.obj = D.demo; s.paso = 3;
    const o = D.objetos.find(x => x.id === D.demo);
    o.piezas.forEach((p, i) => { const m = MAT[p.mat]; s.p2[i] = { mat: p.mat, mp: m.mp.es, origen: m.origen[0], nat: m.natural ? 'natural' : 'artificial', transf: m.transf, grupo: m.grupo }; });
    return s;
  }
  function demoTodo() {
    if (ocupado) return;
    const pendientes = ENS.filter(e => !((S.lab[S.pieza] || {})[e.id] || {}).res).map(e => e.id);
    const uno = () => {
      const e = pendientes.shift(); if (!e) { aviso('¡Hechos todos los ensayos! · All tests done!'); return; }
      S.ensayo = e; pintar(); setTimeout(() => hacerEnsayo(() => setTimeout(uno, 900)), 450);
    };
    uno();
  }

  /* ------------------------------------------------------------- ventanas y cabecera */
  function confirmar(titulo, texto, si, boton) {
    const m = $('#mConfirmar'); $('#confTitulo').textContent = titulo; $('#confTexto').textContent = texto; m.hidden = false;
    $('#confSi').textContent = boton || 'Sí, borrar · Yes';
    $('#confSi').onclick = () => { m.hidden = true; si(); };
  }
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', ev => { if (ev.target === m || ev.target.closest('[data-cerrar]')) m.hidden = true; }));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') document.querySelectorAll('.modal').forEach(m => { m.hidden = true; }); });
  $('#bAyuda').onclick = () => { $('#mAyuda').hidden = false; };
  $('#bPantalla').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
  $('#bReiniciar').onclick = () => DEMO ? confirmar('¿Reiniciar la demo?', 'Se borrarán los ensayos hechos en la demostración. · The demo tests will be cleared.', () => { S = estadoDemo(); pintar(); aviso('Demo reiniciada · Demo restarted'); }) : confirmar('¿Empezar de nuevo?', 'Se borrará todo tu trabajo: objeto, respuestas, ensayos y tarjeta. No se puede deshacer. · Everything will be deleted.', () => {
    try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
    S = nuevo(); pintar(); $('#guardado').textContent = ''; aviso('Empezamos de nuevo · Starting again');
  });
  /* ------------------------------------------------------------- archivo .json (para cambiar de portátil) */
  const VERSION_ARCHIVO = 1;
  const hoyISO = () => { const h = new Date(); return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'); };
  function pedirGuardarArchivo() {
    if (DEMO) return;
    if (S.alumno.trim()) { guardarArchivo(); return; }
    const m = $('#mNombres'), inp = $('#nombresPareja');
    inp.value = ''; $('#nombresFalta').hidden = true; m.hidden = false; setTimeout(() => inp.focus(), 50);
  }
  function aceptarNombres() {
    const v = $('#nombresPareja').value.trim();
    if (!v) { $('#nombresFalta').hidden = false; $('#nombresPareja').focus(); return; }
    $('#mNombres').hidden = true; S.alumno = v; guardar(); pintar(); guardarArchivo();
  }
  $('#nombresSi').onclick = aceptarNombres;
  $('#nombresPareja').addEventListener('input', () => { if ($('#nombresPareja').value.trim()) $('#nombresFalta').hidden = true; });
  $('#nombresPareja').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); aceptarNombres(); } });
  function guardarArchivo() {
    const o = objeto(), datos = { app: 'labmat', version: VERSION_ARCHIVO, fecha: new Date().toISOString(), estado: S };
    const nombre = ['labmat', nombreArchivo(S.alumno) || 'sin-nombre', nombreArchivo(o ? corto(o.es) : '') || 'sin-objeto', hoyISO()].join('-') + '.json';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 1)], { type: 'application/json' }));
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    aviso('Guardado en Descargas. Para seguir otro día, guárdalo en tu Drive · saved to Downloads');
  }
  // devuelve un estado limpio a partir del archivo, o un error { es, en }
  function leerArchivo(texto) {
    const malo = (es, en) => ({ error: { es, en } });
    let d; try { d = JSON.parse(texto); } catch (e) { return malo('No es un archivo .json del Laboratorio (no se puede leer).', 'It is not a Lab .json file (it can’t be read).'); }
    if (!d || typeof d !== 'object' || d.app !== 'labmat') return malo('Este archivo no es del Laboratorio de materiales.', 'This file is not from the Materials Lab.');
    if (!Number.isInteger(d.version) || d.version < 1 || d.version > VERSION_ARCHIVO) return malo('Este archivo es de otra versión del Laboratorio y no se puede abrir aquí.', 'This file is from a different version of the Lab.');
    const e = d.estado;
    const hojasBien = (x, prof) => prof < 6 && (x === null || ['string', 'number', 'boolean'].includes(typeof x) ? (typeof x !== 'string' || x.length <= 400) :
      typeof x === 'object' && Object.keys(x).length <= 60 && Object.values(x).every(v => hojasBien(v, prof + 1)));
    const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    const ok = obj(e) && e.v === 1 && hojasBien(e, 0) &&
      Number.isInteger(e.paso) && e.paso >= 1 && e.paso <= 5 && typeof e.alumno === 'string' &&
      (e.obj === null || e.obj === 'mio' || D.objetos.some(x => x.id === e.obj)) &&
      obj(e.mio) && typeof e.mio.nombre === 'string' && Array.isArray(e.mio.piezas) && e.mio.piezas.length <= 4 &&
      e.mio.piezas.every(p => obj(p) && typeof p.nombre === 'string' && (p.mat === '' || !!MAT[p.mat])) &&
      ['p2', 'lab', 'props', 'fin'].every(k => obj(e[k])) && obj(e.alt) && Array.isArray(e.alt.props) && typeof e.vida === 'string' &&
      Number.isInteger(e.pieza) && typeof e.ensayo === 'string';
    if (!ok) return malo('El archivo está incompleto o estropeado.', 'The file is incomplete or damaged.');
    const n = nuevo();
    return { estado: Object.assign(n, e, { mio: Object.assign(n.mio, e.mio), alt: Object.assign(n.alt, e.alt) }), fecha: d.fecha };
  }
  function errorArchivo(err) { $('#errorTexto').textContent = err.es; $('#errorEn').textContent = err.en; $('#mError').hidden = false; }
  $('#bGuardarArch').onclick = pedirGuardarArchivo;
  $('#bAbrirArch').onclick = () => { const f = $('#fArchivo'); f.value = ''; f.click(); };
  $('#fArchivo').addEventListener('change', ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    if (f.size > 1024 * 1024) { errorArchivo({ es: 'El archivo es demasiado grande para ser del Laboratorio.', en: 'The file is too big to be a Lab file.' }); return; }
    const lector = new FileReader();
    lector.onerror = () => errorArchivo({ es: 'No se ha podido leer el archivo.', en: 'The file could not be read.' });
    lector.onload = () => {
      const r = leerArchivo(String(lector.result));
      if (r.error) { errorArchivo(r.error); return; }
      confirmar('¿Abrir el archivo?', 'Se sustituirá el trabajo que hay en este portátil. ¿Seguir? · The work on this laptop will be replaced. Continue?', () => {
        S = r.estado; pistaProp = null; pistaAlt = null; guardar(); pintar();
        aviso('Archivo abierto: paso ' + S.paso + ' · File opened: step ' + S.paso);
      }, '📂 Sí, abrir · Yes, open');
    };
    lector.readAsText(f);
  });

  // si otra pestaña guarda o empieza de nuevo, esta lee lo último (para no volver a escribir el trabajo antiguo)
  function releer() {
    if (DEMO) return;
    document.querySelectorAll('.modal').forEach(m => { m.hidden = true; });
    S = cargar() || nuevo(); pistaProp = null; pistaAlt = null; pintar();
  }
  window.addEventListener('storage', ev => { if (ev.key === KEY || ev.key === null) releer(); });
  window.addEventListener('pageshow', ev => { if (ev.persisted) releer(); });
  window.addEventListener('hashchange', () => location.reload());
  if (DEMO) {
    $('#bGuardarArch').hidden = true; $('#bAbrirArch').hidden = true;
    $('#bReiniciar .lbl').textContent = 'Reiniciar demo'; $('#bReiniciar').title = 'Volver al principio de la demostración';
    $('#marcaDemo').hidden = false; $('#enlaceDemo').textContent = 'Salir del modo proyector'; $('#enlaceDemo').href = './'; }

  pintar();
  window.labmat = { estado: () => S, piezas, tarjeta, hecho };   // para las pruebas automáticas
})();
