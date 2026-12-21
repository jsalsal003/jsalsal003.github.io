/* ===========================================================================
   MATERIAL DETECTIVES · aparatos, dibujos, sonidos y chispas del juego
   Salen de la propuesta que hizo Juan con Antigravity (diciembre de 2026), adaptados:
   aquí la muestra puede ser secreta (p.oculto) y ningún aparato chiva su color.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.BANCOS = (function () {
  'use strict';
  const TEX = {"aluminio":"metal-light","acero":"metal-dark","cobre":"metal-copper","laton":"metal-brass","magnesio":"metal-light","vidrio":"glass","porcelana":"ceramic","pet":"pet","pp":"plastic-translucent","ps":"pet","eps":"foam","pvc":"plastic-solid","caucho":"rubber","goma":"rubber","pino":"wood","contrachapado":"plywood","corcho":"cork","carton":"cardboard","mina":"graphite","hormigon":"concrete","brik":"brik"};
  Object.keys(TEX).forEach(k => { if (window.LABMAT.materiales[k]) window.LABMAT.materiales[k].tex = TEX[k]; });
  let aviso = () => {};
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ensayo = id => window.LABMAT.ensayos.find(e => e.id === id);
  const colorDe = p => p.oculto ? '#9aa4b0' : p.m.color;

  const SFX = (() => {
    let ctx = null, muted = false, unlocked = false;
    try { muted = localStorage.getItem('labmat_mute') === '1'; } catch (e) {}
    const unlock = () => {
      unlocked = true;
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    function ac() {
      if (muted || !unlocked) return null;
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctx = new C();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, sweep = null) {
      const a = ac(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (sweep) o.frequency.exponentialRampToValueAtTime(Math.max(20, sweep), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.02);
    }
    function noise(dur, vol = 0.05, band = 1200, delay = 0) {
      const a = ac(); if (!a) return;
      const len = Math.max(1, Math.floor(a.sampleRate * dur));
      const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(); src.buffer = buf;
      const flt = a.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = band; flt.Q.value = 1.4;
      const g = a.createGain(), t = a.currentTime + delay;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt); flt.connect(g); g.connect(a.destination);
      src.start(t); src.stop(t + dur + 0.02);
    }
    return {
      isMuted: () => muted,
      callar: () => { muted = true; },   // el Laboratorio usa los mismos aparatos, pero sin sonido
      toggle: () => { muted = !muted; try { localStorage.setItem('labmat_mute', muted ? '1' : '0'); } catch (e) {} if (!muted) tone(520, 0.08, 'triangle', 0.07); return muted; },
      click: () => tone(460, 0.045, 'triangle', 0.045, 0, 320),
      stampOk: () => { tone(523, 0.09, 'triangle', 0.08, 0); tone(659, 0.14, 'triangle', 0.08, 0.07); },
      buzzWrong: () => { tone(185, 0.16, 'sawtooth', 0.06, 0, 140); tone(155, 0.18, 'sawtooth', 0.05, 0.09, 120); },
      levelUp: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.08)); },
      torchClick: () => { tone(880, 0.035, 'square', 0.04, 0, 1200); },
      electricHum: (ok) => { if (ok) { tone(330, 0.14, 'sine', 0.06, 0, 520); tone(660, 0.18, 'triangle', 0.05, 0.06); } else { tone(140, 0.08, 'triangle', 0.04); } },
      scratchSoft: () => noise(0.07, 0.035, 1900),
      scratchSpark: () => { tone(1900, 0.06, 'sawtooth', 0.04, 0, 3200); noise(0.06, 0.04, 4200); },
      bendCreak: () => tone(210, 0.09, 'sawtooth', 0.025, 0, 260),
      brittleSnap: () => { noise(0.11, 0.12, 2600); tone(950, 0.09, 'square', 0.07, 0, 220); },
      pressHiss: () => noise(0.16, 0.04, 700),
      magnetClank: () => { tone(320, 0.09, 'triangle', 0.11, 0, 120); tone(980, 0.13, 'sine', 0.07, 0.01, 640); },
      waterSplash: (sink) => { noise(0.22, 0.07, sink ? 550 : 950); tone(sink ? 220 : 380, 0.18, 'sine', 0.06, 0.02, sink ? 110 : 540); },
      binLid: () => tone(310, 0.07, 'triangle', 0.05, 0, 460)
    };
  })();

  const DIB = {
    lapiz: `
      <defs>
        <linearGradient id="g-lapiz-yel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff099"/>
          <stop offset="22%" stop-color="#ffd23f"/>
          <stop offset="56%" stop-color="#f5b318"/>
          <stop offset="85%" stop-color="#d4920b"/>
          <stop offset="100%" stop-color="#a66c04"/>
        </linearGradient>
        <linearGradient id="g-lapiz-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fae6c4"/>
          <stop offset="48%" stop-color="#e5bc82"/>
          <stop offset="100%" stop-color="#b88446"/>
        </linearGradient>
        <linearGradient id="g-lapiz-alu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f9fc"/>
          <stop offset="26%" stop-color="#c3cbd4"/>
          <stop offset="54%" stop-color="#eef2f6"/>
          <stop offset="80%" stop-color="#96a0ac"/>
          <stop offset="100%" stop-color="#69727e"/>
        </linearGradient>
        <linearGradient id="g-lapiz-goma" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffd2df"/>
          <stop offset="35%" stop-color="#f4a2b8"/>
          <stop offset="78%" stop-color="#de7994"/>
          <stop offset="100%" stop-color="#b85671"/>
        </linearGradient>
        <linearGradient id="g-lapiz-mina" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6b727a"/>
          <stop offset="40%" stop-color="#363b42"/>
          <stop offset="100%" stop-color="#1a1e22"/>
        </linearGradient>
        <radialGradient id="g-lapiz-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="198" rx="82" ry="11" fill="url(#g-lapiz-sh)"/>
      <g transform="rotate(-33 120 120)">
        <g data-p="goma" data-ex="-24,0">
          <path d="M22 103h18v34H22a11 11 0 0 1-11-11v-12a11 11 0 0 1 11-11Z" fill="url(#g-lapiz-goma)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M16 109.5h18" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>
          <path d="M15 131h19" stroke="#9e435d" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
        </g>
        <g data-p="anilla" data-ex="-12,0">
          <rect x="38" y="101" width="23" height="38" rx="1.8" fill="url(#g-lapiz-alu)" stroke="#14201a" stroke-width="2.4"/>
          <path d="M43 102v36M47 102v36M52 102v36M56 102v36" stroke="#5e6772" stroke-width="1.3" opacity=".8"/>
          <path d="M44.5 102v36M53.5 102v36" stroke="#fff" stroke-width="1" opacity=".55"/>
          <path d="M40.5 107h18" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".78"/>
          <circle cx="49.5" cy="120" r="1.4" fill="#5e6772"/>
        </g>
        <g data-p="cuerpo" data-ex="2,0">
          <rect x="61" y="103" width="111" height="34" fill="url(#g-lapiz-yel)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="61" y="103" width="111" height="10.5" fill="#ffe885" fill-opacity=".45"/>
          <rect x="61" y="126.5" width="111" height="10.5" fill="#9c6404" fill-opacity=".22"/>
          <path d="M61 113.5h111M61 126.5h111" stroke="#b37507" stroke-width="1.5"/>
          <path d="M65 107.5h102" stroke="#fffce0" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
          <text x="114" y="123" text-anchor="middle" font-family="Martian Mono, monospace" font-size="7.5" font-weight="800" fill="#7a4c02" letter-spacing="1.4" opacity=".85">HB · Nº2</text>
          <path d="M172 103c3.5 3.5 3.5 7 0 10.5c3.5 4 3.5 9 0 13c3.5 3.5 3.5 7 0 10.5L204 120Z" fill="url(#g-lapiz-wood)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M175 113.5l22 3.2M175 126.5l22-3.2M176 119.5l18 .5" stroke="#a67035" stroke-width="1.1" opacity=".55"/>
          <path d="M175 108l22 7.5" stroke="#fff7e6" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
        </g>
        <g data-p="mina" data-ex="18,0">
          <path d="M196 113.3L224 120L196 126.7c1.8-4.3 1.8-9.1 0-13.4Z" fill="url(#g-lapiz-mina)" stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M200 116.8l17 2.4" stroke="#b4bcc6" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
        </g>
      </g>`,

    botella: `
      <defs>
        <linearGradient id="g-bot-pet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#9ad4ea" stop-opacity=".86"/>
          <stop offset="22%" stop-color="#eefaff" stop-opacity=".95"/>
          <stop offset="52%" stop-color="#cbeaf6" stop-opacity=".78"/>
          <stop offset="82%" stop-color="#b4e0f2" stop-opacity=".86"/>
          <stop offset="100%" stop-color="#76bad6" stop-opacity=".92"/>
        </linearGradient>
        <linearGradient id="g-bot-agua" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4baee0" stop-opacity=".58"/>
          <stop offset="35%" stop-color="#9be0fa" stop-opacity=".42"/>
          <stop offset="75%" stop-color="#5cb8e6" stop-opacity=".52"/>
          <stop offset="100%" stop-color="#2c84b8" stop-opacity=".64"/>
        </linearGradient>
        <linearGradient id="g-bot-lbl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#1746a6"/>
          <stop offset="32%" stop-color="#2b6ee6"/>
          <stop offset="76%" stop-color="#1f5bd0"/>
          <stop offset="100%" stop-color="#123885"/>
        </linearGradient>
        <linearGradient id="g-bot-cap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#1b7d44"/>
          <stop offset="32%" stop-color="#49c97d"/>
          <stop offset="68%" stop-color="#259956"/>
          <stop offset="100%" stop-color="#135c31"/>
        </linearGradient>
        <radialGradient id="g-bot-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="219" rx="54" ry="9.5" fill="url(#g-bot-sh)"/>
      <g data-p="botella" data-ex="0,12">
        <path d="M102 52h36v13c0 10 28 19 28 42v93c0 9-7 14-16 14h-7c-4 0-6-4-11-4s-7 4-12 4-7-4-12-4-7 4-11 4h-7c-9 0-16-5-16-14v-93c0-23 28-32 28-42Z" fill="url(#g-bot-pet)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M76 138c14 5 74 5 88 0v60c0 6-5 10-12 10H88c-7 0-12-4-12-10Z" fill="url(#g-bot-agua)"/>
        <ellipse cx="120" cy="138" rx="43" ry="5.5" fill="#e2f7ff" fill-opacity=".75" stroke="#459ec9" stroke-width="1.3"/>
        <path d="M75 104c20 5 70 5 90 0M75 113c20 5 70 5 90 0M75 170c20 4.5 70 4.5 90 0M75 180c20 4.5 70 4.5 90 0" fill="none" stroke="#5fa6c4" stroke-width="1.7" opacity=".85"/>
        <path d="M74 121c22 4 70 4 92 0v35c-22 4-70 4-92 0Z" fill="url(#g-bot-lbl)" stroke="#14201a" stroke-width="2.1" stroke-linejoin="round"/>
        <path d="M74 127c22 3.5 70 3.5 92 0" fill="none" stroke="#ffd23f" stroke-width="3"/>
        <path d="M74 152c22 3.5 70 3.5 92 0" fill="none" stroke="#85d8ff" stroke-width="1.6"/>
        <text x="120" y="146" text-anchor="middle" font-family="Big Shoulders, Arial Narrow, sans-serif" font-weight="900" font-size="18" fill="#fff" letter-spacing="1.2">AGUA · H₂O</text>
        <path d="M87 92v100" stroke="#fff" stroke-width="5.2" stroke-linecap="round" opacity=".85"/>
        <path d="M94 96v20M154 96v86" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
        <circle cx="144" cy="164" r="2.2" fill="#fff" opacity=".7"/>
        <circle cx="138" cy="186" r="1.6" fill="#fff" opacity=".65"/>
        <rect x="96" y="55" width="48" height="6" rx="2.5" fill="#bfe7f5" stroke="#14201a" stroke-width="1.9"/>
      </g>
      <g data-p="tapon" data-ex="0,-24">
        <rect x="99" y="21" width="42" height="29" rx="4" fill="url(#g-bot-cap)" stroke="#14201a" stroke-width="2.5"/>
        <path d="M105 24v22M110 24v22M115 24v22M120 24v22M125 24v22M130 24v22M135 24v22" stroke="#0f4726" stroke-width="1.4" opacity=".55"/>
        <path d="M104 25h32" stroke="#9cf0bc" stroke-width="2" stroke-linecap="round" opacity=".6"/>
        <rect x="97" y="47" width="46" height="6.5" rx="2" fill="#1f8a4c" stroke="#14201a" stroke-width="2.1"/>
      </g>`,

    lata: `
      <defs>
        <linearGradient id="g-lata-red" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#871015"/>
          <stop offset="18%" stop-color="#e32b31"/>
          <stop offset="38%" stop-color="#ff6e73"/>
          <stop offset="56%" stop-color="#d7262c"/>
          <stop offset="82%" stop-color="#b8181d"/>
          <stop offset="100%" stop-color="#6b0a0e"/>
        </linearGradient>
        <linearGradient id="g-lata-alu" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#7f8892"/>
          <stop offset="28%" stop-color="#f2f5f9"/>
          <stop offset="58%" stop-color="#c3cbd4"/>
          <stop offset="84%" stop-color="#96a0ac"/>
          <stop offset="100%" stop-color="#656d77"/>
        </linearGradient>
        <radialGradient id="g-lata-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".2"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="213" rx="62" ry="11" fill="url(#g-lata-sh)"/>
      <g data-p="lata" data-ex="0,0">
        <path d="M72 48l-8 16v126l10 14c12 8 80 8 92 0l10-14V64l-8-16Z" fill="url(#g-lata-red)" stroke="#14201a" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M64 64l8-16h96l8 16c-22 9-90 9-112 0Z" fill="url(#g-lata-alu)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M66 190l8 14c14 7 78 7 92 0l10-14c-24 9-86 9-110 0Z" fill="url(#g-lata-alu)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="120" cy="48" rx="48" ry="11.5" fill="#e1e6ec" stroke="#14201a" stroke-width="2.4"/>
        <ellipse cx="120" cy="48" rx="41" ry="8" fill="#b7c0ca" stroke="#5c646e" stroke-width="1.5"/>
        <ellipse cx="116" cy="47.5" rx="16" ry="3.8" fill="#6f7782" stroke="#14201a" stroke-width="1.3"/>
        <path d="M116 44c0-3.5 22-3.5 22 0v5.5c0 3.5-22 3.5-22 0Z" fill="#f0f4f8" stroke="#14201a" stroke-width="1.6"/>
        <ellipse cx="131" cy="46.5" rx="4.2" ry="1.8" fill="#8b949e"/>
        <circle cx="121" cy="46.5" r="2" fill="#5c646e"/>
        <path d="M64 103c32 10 80 10 112 0" fill="none" stroke="#ffd23f" stroke-width="4.5"/>
        <path d="M64 156c32 10 80 10 112 0" fill="none" stroke="#ffd23f" stroke-width="2.4" opacity=".85"/>
        <text x="120" y="143" text-anchor="middle" font-family="Big Shoulders, Arial Narrow, sans-serif" font-weight="900" font-size="38" fill="#fff" letter-spacing="2">COLA</text>
        <text x="120" y="177" text-anchor="middle" font-family="Martian Mono, monospace" font-size="7.5" font-weight="700" fill="#ffe4e5" opacity=".85">330 ml · ALU</text>
        <path d="M84 74v108" stroke="#fff" stroke-width="7.5" stroke-linecap="round" opacity=".38"/>
        <path d="M96 76v104" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".25"/>
        <circle cx="152" cy="86" r="2.4" fill="#fff" opacity=".75"/>
        <circle cx="147" cy="98" r="1.5" fill="#fff" opacity=".65"/>
        <circle cx="159" cy="152" r="2.2" fill="#fff" opacity=".7"/>
        <circle cx="151" cy="166" r="1.4" fill="#fff" opacity=".55"/>
      </g>`,

    tijeras: `
      <defs>
        <linearGradient id="g-tij-steel1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f7f9fc"/>
          <stop offset="45%" stop-color="#cfd6df"/>
          <stop offset="78%" stop-color="#9ca6b2"/>
          <stop offset="100%" stop-color="#757e8a"/>
        </linearGradient>
        <linearGradient id="g-tij-steel2" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#7f8892"/>
          <stop offset="48%" stop-color="#e3e8ee"/>
          <stop offset="100%" stop-color="#aeb7c2"/>
        </linearGradient>
        <linearGradient id="g-tij-pp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff9957"/>
          <stop offset="45%" stop-color="#ff6a1f"/>
          <stop offset="100%" stop-color="#bd3f05"/>
        </linearGradient>
        <radialGradient id="g-tij-pivot" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#fff0a6"/>
          <stop offset="55%" stop-color="#d4b048"/>
          <stop offset="100%" stop-color="#876817"/>
        </radialGradient>
        <radialGradient id="g-tij-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".14"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="206" rx="78" ry="10" fill="url(#g-tij-sh)"/>
      <g data-p="hojas" data-ex="16,0">
        <path d="M98 112L206 40c6 3 6 9 0 15L114 128Z" fill="url(#g-tij-steel2)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M120 113l80-56" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
        <path d="M98 128L206 200c6-3 6-9 0-15L114 112Z" fill="url(#g-tij-steel1)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M122 126l78 55" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
        <path d="M114 134l84 57" stroke="#5e6772" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>
        <circle cx="116" cy="120" r="7" fill="url(#g-tij-pivot)" stroke="#14201a" stroke-width="2"/>
        <path d="M111.5 117.5l9 5" stroke="#14201a" stroke-width="1.7" stroke-linecap="round"/>
      </g>
      <g data-p="mangos" data-ex="-16,0">
        <path fill-rule="evenodd" d="M104 115c-14 0-22-4-30-16-8-14-14-42 6-52 20-9 40 4 42 22 1 13-6 26-18 46Zm-21-51c-10 4-10 21-1 28 9 7 22 2 24-9 2-12-11-24-23-19Z" fill="url(#g-tij-pp)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M74 58c8-7 22-7 31 1" fill="none" stroke="#ffc7a0" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
        <path fill-rule="evenodd" d="M104 125c-14 0-22 4-30 16-10 15-16 44 5 54 20 10 43-3 44-22 1-14-6-27-19-48Zm-22 54c-11-4-11-22-1-30 9-7 23-2 25 9 2 13-11 26-24 21Z" fill="url(#g-tij-pp)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M74 185c9 6 23 6 33-2" fill="none" stroke="#ffc7a0" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
      </g>`,

    cable: `
      <defs>
        <linearGradient id="g-cab-cu" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffba85"/>
          <stop offset="45%" stop-color="#c8743a"/>
          <stop offset="100%" stop-color="#7d3b14"/>
        </linearGradient>
        <linearGradient id="g-cab-pvc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#cfd5dc"/>
          <stop offset="42%" stop-color="#faf8f2"/>
          <stop offset="100%" stop-color="#a8b0ba"/>
        </linearGradient>
        <linearGradient id="g-cab-usb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#a6aeb8"/>
          <stop offset="40%" stop-color="#eef2f6"/>
          <stop offset="100%" stop-color="#7e8792"/>
        </linearGradient>
        <radialGradient id="g-cab-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".14"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="108" cy="210" rx="68" ry="10" fill="url(#g-cab-sh)"/>
      <g data-p="funda" data-ex="-12,10">
        <path d="M54 166C68 118 96 154 126 112C150 78 164 84 182 54" fill="none" stroke="#14201a" stroke-width="23" stroke-linecap="round"/>
        <path d="M54 166C68 118 96 154 126 112C150 78 164 84 182 54" fill="none" stroke="#dce1e7" stroke-width="17" stroke-linecap="round"/>
        <path d="M54 166C68 118 96 154 126 112C150 78 164 84 182 54" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".82"/>
        <g transform="rotate(24 46 184)">
          <path d="M37 148h20v14H37Z" fill="url(#g-cab-pvc)" stroke="#14201a" stroke-width="2.2"/>
          <path d="M39 153h16M39 158h16" stroke="#8d959e" stroke-width="1.6"/>
          <rect x="30" y="162" width="34" height="36" rx="5" fill="url(#g-cab-pvc)" stroke="#14201a" stroke-width="2.5"/>
          <path d="M36 170h22M36 176h22M36 182h22" stroke="#9aa2ab" stroke-width="1.8" stroke-linecap="round"/>
          <rect x="36" y="198" width="22" height="19" rx="1.8" fill="url(#g-cab-usb)" stroke="#14201a" stroke-width="2.4"/>
          <rect x="40" y="203" width="5" height="5.5" rx=".8" fill="#434c48"/>
          <rect x="49" y="203" width="5" height="5.5" rx=".8" fill="#434c48"/>
        </g>
        <ellipse cx="182" cy="54" rx="9" ry="6.2" transform="rotate(-48 182 54)" fill="#f6f4ed" stroke="#14201a" stroke-width="2.2"/>
        <ellipse cx="182" cy="54" rx="5" ry="3.2" transform="rotate(-48 182 54)" fill="#7d3b14" opacity=".65"/>
      </g>
      <g data-p="hilos" data-ex="14,-14">
        <path d="M180 55c4-14-6-26-14-35M182 54c8-15 6-28 4-40M184 55c13-11 21-22 25-33M183 56c16-3 26-7 35-14M184 57c12 4 22 4 32 0" fill="none" stroke="#14201a" stroke-width="6" stroke-linecap="round"/>
        <path d="M180 55c4-14-6-26-14-35M182 54c8-15 6-28 4-40M184 55c13-11 21-22 25-33M183 56c16-3 26-7 35-14M184 57c12 4 22 4 32 0" fill="none" stroke="url(#g-cab-cu)" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M181 48c3-9-3-18-8-25M184 48c7-10 6-20 4-28M187 50c9-8 15-15 18-23" fill="none" stroke="#ffd4b3" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>
      </g>`,

    boli: `
      <defs>
        <linearGradient id="g-bol-ps" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
          <stop offset="35%" stop-color="#d9eef8" stop-opacity=".78"/>
          <stop offset="72%" stop-color="#b4d9ec" stop-opacity=".82"/>
          <stop offset="100%" stop-color="#87b8d4" stop-opacity=".9"/>
        </linearGradient>
        <linearGradient id="g-bol-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4d88ff"/>
          <stop offset="50%" stop-color="#1f5bd0"/>
          <stop offset="100%" stop-color="#123a8c"/>
        </linearGradient>
        <linearGradient id="g-bol-laton" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff0a6"/>
          <stop offset="45%" stop-color="#d4b048"/>
          <stop offset="100%" stop-color="#826314"/>
        </linearGradient>
        <radialGradient id="g-bol-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".16"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="199" rx="76" ry="9.5" fill="url(#g-bol-sh)"/>
      <g transform="rotate(-38 120 120)">
        <g data-p="cuerpo" data-ex="-8,0">
          <rect x="20" y="106" width="21" height="28" rx="3.5" fill="url(#g-bol-blue)" stroke="#14201a" stroke-width="2.4"/>
          <path d="M24 111h13" stroke="#99bfff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
          <path d="M40 106h128l11 7v14l-11 7H40Z" fill="url(#g-bol-ps)" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="44" y="115.5" width="124" height="9" rx="2" fill="#edf6fb" stroke="#85b2c9" stroke-width="1"/>
          <rect x="66" y="117" width="102" height="6" rx="1.5" fill="url(#g-bol-blue)"/>
          <path d="M40 113.5h128M40 126.5h128" stroke="#78a7c0" stroke-width="1" opacity=".55"/>
          <path d="M46 110.5h118" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
          <path d="M40 100h64c5 0 7 3 7 6H40Z" fill="url(#g-bol-blue)" stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M45 103h56" stroke="#99bfff" stroke-width="1.5" stroke-linecap="round" opacity=".65"/>
        </g>
        <g data-p="punta" data-ex="18,0">
          <path d="M179 112.2L211 120L179 127.8Z" fill="url(#g-bol-laton)" stroke="#14201a" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M182 115.5l22 3.2" stroke="#fff7cc" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
          <circle cx="213" cy="120" r="3.2" fill="#dfe4ea" stroke="#14201a" stroke-width="1.6"/>
        </g>
      </g>`,

    sacapuntas: `
      <defs>
        <linearGradient id="g-sac-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f2f5f9"/>
          <stop offset="55%" stop-color="#ced5de"/>
          <stop offset="100%" stop-color="#aeb7c2"/>
        </linearGradient>
        <linearGradient id="g-sac-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#cdd4dd"/>
          <stop offset="50%" stop-color="#a6b0bc"/>
          <stop offset="100%" stop-color="#7c8591"/>
        </linearGradient>
        <linearGradient id="g-sac-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9aa3ae"/>
          <stop offset="100%" stop-color="#69727d"/>
        </linearGradient>
        <linearGradient id="g-sac-blade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#bfc7d1"/>
          <stop offset="100%" stop-color="#6f7884"/>
        </linearGradient>
        <radialGradient id="g-sac-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="187" rx="80" ry="13" fill="url(#g-sac-sh)"/>
      <g data-p="cuerpo" data-ex="-6,6">
        <path d="M44 96l36-32h112l-36 32Z" fill="url(#g-sac-top)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M156 96l36-32v78l-36 32Z" fill="url(#g-sac-side)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M44 96h112v78H44Z" fill="url(#g-sac-front)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M52 108h96M52 115h96M52 122h96M52 148h96M52 155h96M52 162h96" stroke="#535c66" stroke-width="1.9" stroke-linecap="round" opacity=".6"/>
        <path d="M52 106.5h96M52 146.5h96" stroke="#fff" stroke-width="1" opacity=".45"/>
        <ellipse cx="174" cy="119" rx="14.5" ry="25" fill="#2c3238" stroke="#14201a" stroke-width="2.4"/>
        <ellipse cx="171" cy="119" rx="9" ry="16" fill="#14201a"/>
        <path d="M74 92l26-22h66l-24 22Z" fill="#5e6670" stroke="#14201a" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M48 96l33-29" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      </g>
      <g data-p="cuchilla" data-ex="8,-18">
        <path d="M84 89l22-18h50l-22 18Z" fill="url(#g-sac-blade)" stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M85 88.5h49" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="122" cy="80" r="5" fill="#dfe5ec" stroke="#14201a" stroke-width="1.8"/>
        <path d="M119 79l6 2" stroke="#14201a" stroke-width="1.6" stroke-linecap="round"/>
      </g>`,

    tarro: `
      <defs>
        <linearGradient id="g-tar-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#87c8be" stop-opacity=".82"/>
          <stop offset="26%" stop-color="#eafaf7" stop-opacity=".9"/>
          <stop offset="72%" stop-color="#b4e0d9" stop-opacity=".76"/>
          <stop offset="100%" stop-color="#70b0a6" stop-opacity=".88"/>
        </linearGradient>
        <linearGradient id="g-tar-jam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#7a1015"/>
          <stop offset="34%" stop-color="#d12a32"/>
          <stop offset="72%" stop-color="#a81a21"/>
          <stop offset="100%" stop-color="#5e0a0e"/>
        </linearGradient>
        <linearGradient id="g-tar-lid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#96151b"/>
          <stop offset="30%" stop-color="#f2444b"/>
          <stop offset="68%" stop-color="#c92027"/>
          <stop offset="100%" stop-color="#7a0e13"/>
        </linearGradient>
        <radialGradient id="g-tar-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="213" rx="64" ry="10" fill="url(#g-tar-sh)"/>
      <g data-p="tarro" data-ex="0,12">
        <path d="M74 62h92v15c12 7 18 17 18 32v78c0 12-8 19-20 19H76c-12 0-20-7-20-19v-78c0-15 6-25 18-32Z" fill="url(#g-tar-glass)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M62 104c18 6 98 6 116 0v80c0 8-5 14-14 14H76c-9 0-14-6-14-14Z" fill="url(#g-tar-jam)" opacity=".94"/>
        <ellipse cx="120" cy="104" rx="57" ry="6.5" fill="#e6535a" opacity=".8"/>
        <rect x="77" y="122" width="86" height="48" rx="3" fill="#fbf8ef" stroke="#14201a" stroke-width="2"/>
        <path d="M77 129h86M77 163h86" stroke="#b3261e" stroke-width="2.2"/>
        <text x="120" y="153" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="27" fill="#b3261e">Jam</text>
        <path d="M68 85v100" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".76"/>
        <path d="M172 90v88" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".38"/>
        <path d="M74 69h92M74 75h92" stroke="#5c9c92" stroke-width="1.8" opacity=".8"/>
      </g>
      <g data-p="tapa" data-ex="0,-24">
        <rect x="66" y="29" width="108" height="32" rx="5" fill="url(#g-tar-lid)" stroke="#14201a" stroke-width="2.5"/>
        <path d="M74 30v30M82 30v30M90 30v30M150 30v30M158 30v30M166 30v30" stroke="#5e0b0f" stroke-width="1.4" opacity=".5"/>
        <path d="M76 36h88" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".6"/>
        <rect x="64" y="55" width="112" height="7" rx="2.5" fill="#b31c22" stroke="#14201a" stroke-width="2.1"/>
      </g>`,

    taza: `
      <defs>
        <linearGradient id="g-taz-porc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ded8cc"/>
          <stop offset="26%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="#f3f0e8"/>
          <stop offset="100%" stop-color="#c9c2b4"/>
        </linearGradient>
        <linearGradient id="g-taz-handle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fbf8ef"/>
          <stop offset="100%" stop-color="#d2ccc0"/>
        </linearGradient>
        <radialGradient id="g-taz-coffee" cx="42%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#8f5a34"/>
          <stop offset="60%" stop-color="#5a3014"/>
          <stop offset="100%" stop-color="#381c0a"/>
        </radialGradient>
        <radialGradient id="g-taz-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="109" cy="207" rx="68" ry="11" fill="url(#g-taz-sh)"/>
      <g data-p="taza" data-ex="0,0">
        <path fill-rule="evenodd" d="M161 84c31-2 47 16 43 42-4 26-26 38-49 34l1-15c15 2 28-6 31-21 2-15-8-26-26-25Z" fill="url(#g-taz-handle)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M52 68h114l-9 116c-1 10-8 16-18 16H79c-10 0-17-6-18-16Z" fill="url(#g-taz-porc)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="109" cy="68" rx="57" ry="11.5" fill="#fbf8ef" stroke="#14201a" stroke-width="2.5"/>
        <ellipse cx="109" cy="69.5" rx="48" ry="7.8" fill="url(#g-taz-coffee)" stroke="#3c200d" stroke-width="1.5"/>
        <ellipse cx="100" cy="68" rx="20" ry="2.8" fill="#b87e52" opacity=".55"/>
        <path d="M56 109c26 6.5 80 6.5 106 0" fill="none" stroke="#1f5bd0" stroke-width="6.5"/>
        <path d="M58 123c25 5.5 77 5.5 102 0" fill="none" stroke="#0e7c86" stroke-width="2.4"/>
        <path d="M72 86l5 95" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".86"/>
        <path d="M84 90l3 86" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>
        <path d="M90 48c-7-10 7-16 0-26M110 45c-7-10 7-16 0-26M128 48c-6-9 6-15 0-23" fill="none" stroke="#8d959e" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
      </g>`,

    brik: `
      <defs>
        <linearGradient id="g-brk-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fbf9f3"/>
          <stop offset="100%" stop-color="#e3ddce"/>
        </linearGradient>
        <linearGradient id="g-brk-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d8d1bf"/>
          <stop offset="100%" stop-color="#b8b09c"/>
        </linearGradient>
        <linearGradient id="g-brk-blue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2c6de8"/>
          <stop offset="100%" stop-color="#1847a6"/>
        </linearGradient>
        <radialGradient id="g-brk-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="213" rx="68" ry="10" fill="url(#g-brk-sh)"/>
      <g data-p="envase" data-ex="0,10">
        <path d="M62 72h76v130H62Z" fill="url(#g-brk-front)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M138 72l40-16v130l-40 16Z" fill="url(#g-brk-side)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M62 72l22-30h72l-18 30Z" fill="#fdfbf5" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M138 72l18-30 22 14Z" fill="#cfc8b6" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M84 42V31h72v11Z" fill="#ece7d9" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M86 36.5h68" stroke="#c3bba6" stroke-width="1.3"/>
        <path d="M62 114h76v54H62Z" fill="url(#g-brk-blue)" stroke="#14201a" stroke-width="2.1"/>
        <path d="M138 114l40-16v54l-40 16Z" fill="#153e91" stroke="#14201a" stroke-width="2.1"/>
        <path d="M62 104c18-10 38 8 76-4" fill="none" stroke="#1f5bd0" stroke-width="3.2"/>
        <text x="100" y="149" text-anchor="middle" font-family="Big Shoulders, Arial Narrow, sans-serif" font-weight="900" font-size="27" fill="#fff" letter-spacing="1">MILK</text>
        <text x="100" y="162" text-anchor="middle" font-family="Martian Mono, monospace" font-size="6.8" font-weight="700" fill="#cfe2ff">1L · TETRA</text>
        <path d="M148 124l22-9M148 134l22-9M148 144l16-6.5" stroke="#8ab2ff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>
        <path d="M69 78v118" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>
      </g>
      <g data-p="tapon" data-ex="-6,-22">
        <g transform="rotate(-14 106 54)">
          <ellipse cx="106" cy="58" rx="16" ry="5.2" fill="#d4a71e" stroke="#14201a" stroke-width="2"/>
          <path d="M94 42h24v15c0 3-24 3-24 0Z" fill="#ffd23f" stroke="#14201a" stroke-width="2.2"/>
          <ellipse cx="106" cy="42" rx="12" ry="4.2" fill="#ffeb8a" stroke="#14201a" stroke-width="2"/>
          <path d="M98 45v11M102 46v11M106 46v11M110 46v11M114 45v11" stroke="#a87c07" stroke-width="1.3"/>
        </g>
      </g>`,

    silla: `
      <defs>
        <linearGradient id="g-sil-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#69727b"/>
          <stop offset="45%" stop-color="#d5dce3"/>
          <stop offset="100%" stop-color="#535b64"/>
        </linearGradient>
        <linearGradient id="g-sil-ply" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#47b36b"/>
          <stop offset="55%" stop-color="#2f8a4c"/>
          <stop offset="100%" stop-color="#1d6134"/>
        </linearGradient>
        <radialGradient id="g-sil-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="120" cy="213" rx="74" ry="11" fill="url(#g-sil-sh)"/>
      <g data-p="estructura" data-ex="0,12">
        <path d="M74 128L56 206M166 128l18 78M84 126l-6 74M156 126l6 74M80 124V44M160 124V44" fill="none" stroke="#14201a" stroke-width="9" stroke-linecap="round"/>
        <path d="M74 128L56 206M166 128l18 78M84 126l-6 74M156 126l6 74M80 124V44M160 124V44" fill="none" stroke="url(#g-sil-steel)" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M75 135h90M80 164h80" stroke="#14201a" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M75 135h90M80 164h80" stroke="#adb6c0" stroke-width="3" stroke-linecap="round"/>
        <rect x="51" y="202" width="10" height="8" rx="2.5" fill="#14201a"/>
        <rect x="179" y="202" width="10" height="8" rx="2.5" fill="#14201a"/>
        <rect x="73.5" y="196" width="9" height="7" rx="2" fill="#14201a"/>
        <rect x="157.5" y="196" width="9" height="7" rx="2" fill="#14201a"/>
      </g>
      <g data-p="asiento" data-ex="0,-14">
        <rect x="64" y="28" width="112" height="52" rx="9" fill="url(#g-sil-ply)" stroke="#14201a" stroke-width="2.5"/>
        <path d="M64 73c0 4 3 7 8 7h96c5 0 8-3 8-7v-4H64Z" fill="#dfb982" stroke="#14201a" stroke-width="1.8"/>
        <path d="M67 74.5h106" stroke="#a87c45" stroke-width="1.1"/>
        <circle cx="80" cy="46" r="3" fill="#dce2e8" stroke="#14201a" stroke-width="1.3"/>
        <circle cx="160" cy="46" r="3" fill="#dce2e8" stroke="#14201a" stroke-width="1.3"/>
        <path d="M62 110h116c5 0 9 3 7 8l-9 14H64l-9-14c-2-5 2-8 7-8Z" fill="url(#g-sil-ply)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 128h112l-3 5.5H67Z" fill="#dfb982" stroke="#14201a" stroke-width="1.8"/>
        <path d="M76 37h88M74 116h92" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>
      </g>`,

    bloque: `
      <defs>
        <linearGradient id="g-blq-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#deded6"/>
          <stop offset="100%" stop-color="#b4b4ab"/>
        </linearGradient>
        <linearGradient id="g-blq-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b8b8af"/>
          <stop offset="100%" stop-color="#8c8c83"/>
        </linearGradient>
        <linearGradient id="g-blq-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8a8a82"/>
          <stop offset="100%" stop-color="#696961"/>
        </linearGradient>
        <radialGradient id="g-blq-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14201a" stop-opacity=".2"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="122" cy="193" rx="92" ry="15" fill="url(#g-blq-sh)"/>
      <g data-p="bloque" data-ex="0,0">
        <path d="M28 96l52-36h128l-52 36Z" fill="url(#g-blq-top)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M156 96l52-36v82l-52 36Z" fill="url(#g-blq-side)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M28 96h128v82H28Z" fill="url(#g-blq-front)" stroke="#14201a" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M33 96h118" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>
        <path d="M60 85l24-16h34l-24 16Z" fill="#464640" stroke="#14201a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M114 85l24-16h34l-24 16Z" fill="#464640" stroke="#14201a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M84 69v16M138 69v16" stroke="#2c2c28" stroke-width="1.6"/>
        <path d="M60 85l24-16v16Z" fill="#32322d"/>
        <path d="M114 85l24-16v16Z" fill="#32322d"/>
        <g fill="#64645c" opacity=".8">
          <circle cx="46" cy="116" r="2.2"/><circle cx="82" cy="140" r="2.6"/><circle cx="116" cy="118" r="2"/><circle cx="64" cy="160" r="2.3"/>
          <circle cx="136" cy="154" r="2.5"/><circle cx="96" cy="112" r="1.8"/><circle cx="176" cy="118" r="2.2"/><circle cx="188" cy="144" r="2"/>
          <circle cx="44" cy="148" r="1.6"/><circle cx="104" cy="162" r="1.9"/><circle cx="168" cy="152" r="1.7"/>
        </g>
        <g fill="#f0f0ea" opacity=".45">
          <circle cx="56" cy="128" r="1.4"/><circle cx="124" cy="134" r="1.5"/><circle cx="76" cy="112" r="1.3"/><circle cx="144" cy="116" r="1.4"/>
        </g>
      </g>`
  };

  function buildSpecimenDefs(mat, uid) {
    const c = mat.color;
    switch (mat.tex) {
      case 'metal-light':
      case 'metal-dark':
      case 'metal-copper':
      case 'metal-brass':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity=".75"/>
          <stop offset="22%" stop-color="${c}"/>
          <stop offset="50%" stop-color="#ffffff" stop-opacity=".42"/>
          <stop offset="72%" stop-color="${c}"/>
          <stop offset="100%" stop-color="#14201a" stop-opacity=".28"/></linearGradient>`;
      case 'glass':
      case 'pet':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity=".92"/>
          <stop offset="32%" stop-color="${c}" stop-opacity=".55"/>
          <stop offset="62%" stop-color="#ffffff" stop-opacity=".78"/>
          <stop offset="100%" stop-color="#76b8cf" stop-opacity=".76"/></linearGradient>`;
      case 'plastic-translucent':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity=".8"/>
          <stop offset="45%" stop-color="${c}" stop-opacity=".88"/>
          <stop offset="100%" stop-color="#cfd5c6" stop-opacity=".94"/></linearGradient>`;
      case 'ceramic':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="55%" stop-color="${c}"/>
          <stop offset="100%" stop-color="#d4cfc4"/></linearGradient>`;
      case 'wood':
        return `<pattern id="${uid}" width="32" height="16" patternUnits="userSpaceOnUse">
          <rect width="32" height="16" fill="${c}"/>
          <path d="M0 3q16 3.5 32 0M0 9q16-3 32 0M0 14q16 2.5 32 0" fill="none" stroke="#6e4414" stroke-opacity=".28" stroke-width="1.4"/>
          <path d="M0 6q16 2 32 0" fill="none" stroke="#fff6e0" stroke-opacity=".22" stroke-width="1"/></pattern>`;
      case 'plywood':
        return `<pattern id="${uid}" width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill="${c}"/>
          <path d="M0 4h24M0 8h24" stroke="#14201a" stroke-opacity=".18" stroke-width="1.1"/>
          <path d="M0 2q12 2 24 0" fill="none" stroke="#ffffff" stroke-opacity=".18" stroke-width="1"/></pattern>`;
      case 'cardboard':
        return `<pattern id="${uid}" width="18" height="10" patternUnits="userSpaceOnUse">
          <rect width="18" height="10" fill="${c}"/>
          <path d="M0 5q4.5-3 9 0t9 0" fill="none" stroke="#6b4a24" stroke-opacity=".28" stroke-width="1.3"/></pattern>`;
      case 'cork':
      case 'concrete':
        return `<pattern id="${uid}" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="${c}"/>
          <circle cx="4" cy="4" r="1.5" fill="#14201a" fill-opacity=".24"/>
          <circle cx="11" cy="9" r="1.9" fill="#ffffff" fill-opacity=".26"/>
          <circle cx="7" cy="13" r="1.3" fill="#14201a" fill-opacity=".22"/>
          <circle cx="13" cy="3" r="1.1" fill="#14201a" fill-opacity=".18"/></pattern>`;
      case 'foam':
        return `<pattern id="${uid}" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#fbfbf6"/>
          <circle cx="4" cy="4" r="3.1" fill="#f2f4ef" stroke="#cfd5d0" stroke-width=".95"/>
          <circle cx="10" cy="9.5" r="2.8" fill="#f5f7f2" stroke="#cfd5d0" stroke-width=".95"/></pattern>`;
      case 'graphite':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6c737c"/>
          <stop offset="38%" stop-color="${c}"/>
          <stop offset="72%" stop-color="#565c63"/>
          <stop offset="100%" stop-color="#202326"/></linearGradient>`;
      case 'rubber':
      case 'plastic-solid':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c}"/>
          <stop offset="25%" stop-color="${c}"/>
          <stop offset="100%" stop-color="${c}" stop-opacity=".84"/></linearGradient>`;
      case 'brik':
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2ede0"/>
          <stop offset="36%" stop-color="#c49a6c"/>
          <stop offset="68%" stop-color="#cfd5de"/>
          <stop offset="100%" stop-color="#e9e4d6"/></linearGradient>`;
      default:
        return `<linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c}"/><stop offset="100%" stop-color="${c}" stop-opacity=".86"/></linearGradient>`;
    }
  }

  function swatchStyle(mat) {
    if (mat.tex === 'wood') return `background:repeating-linear-gradient(15deg,${mat.color} 0 5px,#c99a5b 5px 7px)`;
    if (mat.tex === 'plywood') return `background:linear-gradient(180deg,${mat.color} 0 46%,#14201a 46% 48%,#e6c48f 48% 60%,#b98a50 60% 72%,#e6c48f 72% 84%,#b98a50 84%)`;
    if (mat.tex === 'cardboard') return `background:repeating-linear-gradient(90deg,#b98750 0 2px,${mat.color} 2px 7px,#d8b487 7px 9px)`;
    if (mat.tex === 'cork' || mat.tex === 'concrete') return `background:radial-gradient(rgba(20,32,26,.25) 1px,transparent 1.3px) 0 0/6px 6px,${mat.color}`;
    if (mat.tex === 'foam') return `background:radial-gradient(#d8ded9 1.5px,#fbfbf6 2px) 0 0/7px 7px`;
    if (mat.tex && mat.tex.startsWith('metal')) return `background:linear-gradient(135deg,#fff 0%,${mat.color} 42%,#6f7780 100%)`;
    if (mat.tex === 'glass' || mat.tex === 'pet') return `background:linear-gradient(135deg,#fff 10%,${mat.color} 60%,#92c6d8 100%)`;
    if (mat.tex === 'brik') return `background:linear-gradient(180deg,#e9e4d6 0 33%,#c49a6c 33% 66%,#c9ced6 66% 100%)`;
    return `background:${mat.color}`;
  }

  function binSVG(c) {
    const id = c.id || 'bin';
    if (id === 'reutilizar') {
      return `<svg viewBox="0 0 80 86" aria-hidden="true">
        <defs>
          <linearGradient id="g-bin-${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#5ec98c"/><stop offset="40%" stop-color="${c.color}"/><stop offset="100%" stop-color="#48b375"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="80" rx="28" ry="4" fill="#14201a" opacity=".14"/>
        <rect x="13" y="27" width="54" height="50" rx="5" fill="url(#g-bin-${id})" stroke="#14201a" stroke-width="2.4"/>
        <path d="M18 35v34M62 35v34" stroke="#14201a" stroke-width="1.3" opacity=".18"/>
        <g class="bin-lid">
          <rect x="9" y="19" width="62" height="9" rx="3" fill="#49bd7b" stroke="#14201a" stroke-width="2.4"/>
          <path d="M14 22.5h52" stroke="#b9f5d2" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
          <rect x="30" y="12" width="20" height="7" rx="2.5" fill="#14201a"/>
        </g>
        <circle cx="40" cy="52" r="15" fill="#fbf8ef" fill-opacity=".9" stroke="#14201a" stroke-width="1.8"/>
        <path d="M40 42a10 10 0 1 1-8.5 5" fill="none" stroke="#1f8a4c" stroke-width="3" stroke-linecap="round"/>
        <path d="M27.5 48l4.2-4.5 5 3.6" fill="none" stroke="#1f8a4c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    if (id === 'punto') {
      return `<svg viewBox="0 0 80 86" aria-hidden="true">
        <defs>
          <linearGradient id="g-bin-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff8542"/><stop offset="100%" stop-color="${c.color}"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="80" rx="31" ry="4" fill="#14201a" opacity=".14"/>
        <g class="bin-lid">
          <path d="M8 27l14-14h36l14 14Z" fill="#ff9e66" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M24 18h32" stroke="#ffe1cc" stroke-width="2" stroke-linecap="round" opacity=".75"/>
        </g>
        <rect x="11" y="27" width="58" height="50" rx="3" fill="url(#g-bin-${id})" stroke="#14201a" stroke-width="2.4"/>
        <rect x="15" y="31" width="50" height="8" rx="1.5" fill="#14201a"/>
        <text x="40" y="37.2" text-anchor="middle" font-family="Martian Mono, monospace" font-size="6" font-weight="800" fill="#ffd23f">ECO-PARK</text>
        <rect x="18" y="44" width="16" height="15" rx="2" fill="#fbf8ef" stroke="#14201a" stroke-width="1.8"/>
        <path d="M26 47l-3 5h3l-2 4" fill="none" stroke="#ff6a1f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="46" y="44" width="16" height="15" rx="2" fill="#fbf8ef" stroke="#14201a" stroke-width="1.8"/>
        <circle cx="54" cy="51.5" r="4" fill="none" stroke="#14201a" stroke-width="1.6"/>
        <rect x="33" y="63" width="14" height="14" rx="1.5" fill="#14201a"/>
      </svg>`;
    }
    if (id === 'verde') {
      return `<svg viewBox="0 0 80 86" aria-hidden="true">
        <defs>
          <linearGradient id="g-bin-${id}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#146334"/><stop offset="35%" stop-color="#2ea65f"/><stop offset="78%" stop-color="${c.color}"/><stop offset="100%" stop-color="#11522b"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="80" rx="28" ry="4" fill="#14201a" opacity=".15"/>
        <path d="M14 77V44c0-17 11-26 26-26s26 9 26 26v33Z" fill="url(#g-bin-${id})" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M22 44c0-10 6-17 14-19" fill="none" stroke="#a6f0c4" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>
        <g class="bin-lid">
          <path d="M26 21c4-7 24-7 28 0Z" fill="#2ea65f" stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"/>
          <rect x="34" y="11" width="12" height="5" rx="2" fill="#14201a"/>
        </g>
        <circle cx="40" cy="40" r="9.5" fill="#14201a" stroke="#fbf8ef" stroke-width="2"/>
        <circle cx="40" cy="40" r="6" fill="#2c3531"/>
        <path d="M36 56h8v14h-8Z" fill="#fbf8ef" stroke="#14201a" stroke-width="1.6"/>
        <path d="M38 52h4v4h-4Z" fill="#fbf8ef" stroke="#14201a" stroke-width="1.4"/>
      </svg>`;
    }
    const badge = id === 'amarillo'
      ? `<path d="M34 45h5v13h-5Z" fill="#ffd23f" stroke="#14201a" stroke-width="1.5"/><path d="M35.5 42h2v3h-2Z" fill="#14201a"/><rect x="42" y="47" width="6" height="11" rx="1" fill="#c9ced6" stroke="#14201a" stroke-width="1.5"/>`
      : id === 'azul'
      ? `<path d="M33 44h10l4 4v10H33Z" fill="#d8e8ff" stroke="#14201a" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 50h8M36 54h6" stroke="#1f5bd0" stroke-width="1.5" stroke-linecap="round"/>`
      : `<path d="M35 46l10 10M45 46L35 56" stroke="#d7262c" stroke-width="2.5" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 80 86" aria-hidden="true">
      <defs>
        <linearGradient id="g-bin-${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${c.color}" stop-opacity=".86"/><stop offset="32%" stop-color="${c.color}"/><stop offset="100%" stop-color="${c.color}" stop-opacity=".8"/>
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="80" rx="26" ry="4" fill="#14201a" opacity=".15"/>
      <path d="M15 26h50l-5 50H20Z" fill="url(#g-bin-${id})" stroke="#14201a" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M23 32l3 38M57 32l-3 38" stroke="#14201a" stroke-width="1.4" opacity=".18"/>
      <path d="M21 31l2 39" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".32"/>
      <g class="bin-lid">
        <rect x="10" y="18" width="60" height="9" rx="3" fill="${c.color}" stroke="#14201a" stroke-width="2.4"/>
        <path d="M15 21.5h50" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
        <rect x="30" y="12" width="20" height="6" rx="2" fill="#14201a"/>
      </g>
      <circle cx="40" cy="51" r="12" fill="#fbf8ef" fill-opacity=".92" stroke="#14201a" stroke-width="1.8"/>
      ${badge}
      <circle cx="23" cy="76" r="4.5" fill="#14201a"/><circle cx="23" cy="76" r="1.6" fill="#9aa3ad"/>
      <circle cx="57" cy="76" r="4.5" fill="#14201a"/><circle cx="57" cy="76" r="1.6" fill="#9aa3ad"/>
    </svg>`;
  }

  const FX = (() => {
    const stageMap = new WeakMap();
    let popupOffset = 0;
  
    function ensureState(cv) {
      let st = stageMap.get(cv);
      if (!st) {
        st = { pts: [], rings: [], raf: 0 };
        stageMap.set(cv, st);
      }
      return st;
    }
  
    function spawnStage(escEl, kind, x, y, count = 12, color = '#ffd23f') {
      const cv = escEl?.querySelector('canvas.fx-layer');
      if (!cv) return;
      if (cv.width !== 560 || cv.height !== 300) {
        cv.width = 560; cv.height = 300;
      }
      const ctx = cv.getContext('2d');
      const st = ensureState(cv);
  
      // Magnetic / shock ripple rings
      if (kind === 'ripple' || kind === 'magnetic' || (kind === 'spark' && color === '#7fe0ff')) {
        const ringCount = kind === 'spark' ? 2 : Math.max(2, Math.min(5, count));
        for (let i = 0; i < ringCount; i++) {
          st.rings.push({
            x, y,
            r: 6 + i * 7,
            vr: 2.1 + i * 0.55,
            life: 1 - i * 0.14,
            decay: 0.026,
            color: color || '#7fe0ff'
          });
        }
        if (kind === 'ripple' || kind === 'magnetic') {
          startLoop(cv, ctx, st);
          return;
        }
      }
  
      for (let i = 0; i < count; i++) {
        let ang, spd, vx, vy, g, r, decay, rot, vrot, shape;
  
        if (kind === 'spark') {
          ang = -Math.PI * 0.85 + Math.random() * Math.PI * 1.7;
          spd = 2.4 + Math.random() * 5.6;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd - 1.4;
          g = 0.20;
          r = 1.6 + Math.random() * 2.0;
          decay = 0.032 + Math.random() * 0.025;
          rot = ang; vrot = 0;
        } else if (kind === 'shaving') {
          ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
          spd = 1.4 + Math.random() * 3.2;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd - 1.8;
          g = 0.13;
          r = 4.5 + Math.random() * 4.5;
          decay = 0.018 + Math.random() * 0.014;
          rot = Math.random() * Math.PI * 2;
          vrot = (Math.random() - 0.5) * 0.28;
        } else if (kind === 'shard') {
          ang = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
          spd = 1.8 + Math.random() * 4.8;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd - 2.4;
          g = 0.26;
          r = 4.2 + Math.random() * 5.8;
          decay = 0.017 + Math.random() * 0.015;
          rot = Math.random() * Math.PI * 2;
          vrot = (Math.random() - 0.5) * 0.34;
          // Random angular polygon (3 or 4 vertices)
          const n = Math.random() < 0.55 ? 3 : 4;
          shape = Array.from({ length: n }, (_, k) => {
            const a = (k / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
            const rad = r * (0.55 + Math.random() * 0.55);
            return [Math.cos(a) * rad, Math.sin(a) * rad];
          });
        } else if (kind === 'droplet') {
          ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
          spd = 2.2 + Math.random() * 4.4;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd - 1.6;
          g = 0.24;
          r = 2.2 + Math.random() * 2.8;
          decay = 0.022 + Math.random() * 0.018;
          rot = 0; vrot = 0;
        } else if (kind === 'bubble') {
          ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.55;
          spd = 0.65 + Math.random() * 1.35;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd;
          g = -0.035;
          r = 2.2 + Math.random() * 4.0;
          decay = 0.015 + Math.random() * 0.014;
          rot = Math.random() * Math.PI * 2; // wobble phase
          vrot = 0.14 + Math.random() * 0.08;
        } else {
          // 'mote' (luminous beam dust)
          ang = Math.random() * Math.PI * 2;
          spd = 0.22 + Math.random() * 0.55;
          vx = Math.cos(ang) * spd;
          vy = Math.sin(ang) * spd - 0.1;
          g = 0;
          r = 1.6 + Math.random() * 2.4;
          decay = 0.015 + Math.random() * 0.012;
          rot = Math.random() * Math.PI * 2;
          vrot = 0.12;
        }
  
        st.pts.push({
          x, y, px: x, py: y,
          vx, vy, g, r,
          life: 1, decay,
          rot, vrot, shape,
          color, kind
        });
      }
  
      startLoop(cv, ctx, st);
    }
  
    function startLoop(cv, ctx, st) {
      if (st.raf) return;
      const tick = () => {
        if (!document.contains(cv) || (!st.pts.length && !st.rings.length)) {
          st.raf = 0;
          ctx.clearRect(0, 0, cv.width, cv.height);
          return;
        }
        ctx.clearRect(0, 0, cv.width, cv.height);
  
        // Update & draw magnetic/shock ripple rings
        for (let i = st.rings.length - 1; i >= 0; i--) {
          const rg = st.rings[i];
          rg.r += rg.vr;
          rg.vr *= 0.96;
          rg.life -= rg.decay;
          if (rg.life <= 0) { st.rings.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, rg.life * 0.78);
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = 2.4 * rg.life + 0.6;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
  
        // Update & draw particles
        for (let i = st.pts.length - 1; i >= 0; i--) {
          const p = st.pts[i];
          p.px = p.x; p.py = p.y;
          p.vy += p.g;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
  
          if (p.kind === 'bubble') {
            p.x += Math.sin(p.rot) * 0.45;
            if (p.y < 105) {
              // Pop ring at water surface
              st.rings.push({ x: p.x, y: 108, r: 2, vr: 0.9, life: 0.65, decay: 0.055, color: '#ffffff' });
              p.life = 0;
            }
          } else if (p.y > 262 && p.g > 0) {
            // Table bounce with realistic damping
            p.y = 262;
            p.vy *= p.kind === 'shard' ? -0.42 : p.kind === 'spark' ? -0.52 : -0.25;
            p.vx *= 0.72;
            p.vrot *= 0.68;
            if (p.kind === 'droplet') p.life *= 0.55;
          }
  
          p.life -= p.decay;
          if (p.life <= 0) { st.pts.splice(i, 1); continue; }
  
          const alpha = Math.max(0, Math.min(1, p.life));
          ctx.save();
          ctx.globalAlpha = alpha;
  
          if (p.kind === 'spark') {
            // Glowing streak spark with bright white core
            const tx = p.x - p.vx * 2.2, ty = p.y - p.vy * 2.2;
            ctx.lineCap = 'round';
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.r * 2.1;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(1, p.r * 0.85);
            ctx.beginPath(); ctx.moveTo((tx + p.x) * 0.5, (ty + p.y) * 0.5); ctx.lineTo(p.x, p.y); ctx.stroke();
          } else if (p.kind === 'shaving') {
            // Curled wood/metal shaving ribbon
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, p.r, 0, Math.PI * 1.25);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(20,32,26,0.35)';
            ctx.lineWidth = 0.9;
            ctx.stroke();
          } else if (p.kind === 'shard') {
            // Spinning polygonal shard with specular edge
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.beginPath();
            ctx.moveTo(p.shape[0][0], p.shape[0][1]);
            for (let k = 1; k < p.shape.length; k++) ctx.lineTo(p.shape[k][0], p.shape[k][1]);
            ctx.closePath();
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(20,32,26,0.55)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(p.shape[0][0], p.shape[0][1]);
            ctx.lineTo(p.shape[1][0], p.shape[1][1]);
            ctx.stroke();
          } else if (p.kind === 'droplet') {
            // Velocity-aligned teardrop splash
            const a = Math.atan2(p.vy, p.vx);
            ctx.translate(p.x, p.y);
            ctx.rotate(a);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.beginPath();
            ctx.arc(p.r * 0.35, -p.r * 0.22, p.r * 0.28, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'bubble') {
            // Glossy rising bubble with specular dot
            ctx.strokeStyle = p.color;
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x - p.r * 0.32, p.y - p.r * 0.32, Math.max(0.8, p.r * 0.28), 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Twinkling luminous dust mote
            const tw = 0.65 + 0.35 * Math.sin(p.rot * 2.5);
            ctx.globalAlpha = alpha * tw;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
  
        st.raf = requestAnimationFrame(tick);
      };
      st.raf = requestAnimationFrame(tick);
    }
  
    function popup(txt, color = 'var(--orange)') {
      const el = document.createElement('div');
      el.className = 'xp-float';
      el.style.color = color;
      const dx = ((popupOffset++ % 3) - 1) * 34;
      el.style.marginLeft = `${dx}px`;
      el.textContent = txt;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 980);
    }
  
    function shake(el) {
      if (!el) return;
      el.classList.remove('shake-fx');
      void el.offsetWidth;
      el.classList.add('shake-fx');
    }
  
    function confetti() {
      const cv = document.getElementById('confetti');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth, h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  
      const cols = ['#ffd23f', '#0e7c86', '#ff6a1f', '#1f8a4c', '#1f5bd0', '#d7262c', '#7fe0a8'];
      const pts = Array.from({ length: 82 }, () => ({
        x: w * (0.22 + Math.random() * 0.56),
        y: h * (0.26 + Math.random() * 0.14),
        vx: (Math.random() - 0.5) * 12.5,
        vy: -4.5 - Math.random() * 8.5,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        flip: Math.random() * Math.PI * 2,
        vflip: 0.14 + Math.random() * 0.16,
        shape: Math.random() < 0.2 ? 'circle' : 'rect',
        c: cols[Math.floor(Math.random() * cols.length)],
        life: 1
      }));
  
      const tick = () => {
        ctx.clearRect(0, 0, w, h);
        let alive = false;
        for (const p of pts) {
          p.vy += 0.24;
          p.vx *= 0.992;
          p.x += p.vx + Math.sin(p.flip) * 0.5;
          p.y += p.vy;
          p.rot += p.vrot;
          p.flip += p.vflip;
          p.life -= 0.011;
          if (p.life > 0 && p.y < h + 24) {
            alive = true;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, Math.cos(p.flip));
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
            ctx.fillStyle = p.c;
            if (p.shape === 'circle') {
              ctx.beginPath(); ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            }
            ctx.restore();
          }
        }
        if (alive) requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, w, h);
      };
      requestAnimationFrame(tick);
    }
  
    return { spawnStage, popup, shake, confetti };
  })();

  function escenaSVG(eid, p, oculto = false) {
    const m = p.m, v = p.v;
    const fColor = oculto ? '#b8c0c8' : m.color;
    const fOp = oculto ? 0.94 : (v.luz === 'transparente' ? 0.56 : v.luz === 'translucido' ? 0.85 : 1);
    const uid = 'spec-' + eid + '-' + (oculto ? 'm' : p.matId);
    const specDefs = oculto
      ? `<linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef2f6"/><stop offset="50%" stop-color="#c3cbd4"/><stop offset="100%" stop-color="#8b949e"/></linearGradient>`
      : buildSpecimenDefs(m, uid);
    const fillAttr = `fill="url(#${uid})" fill-opacity="${fOp}"`;
    const ink = 'stroke="#14201a" stroke-width="2.2" stroke-linejoin="round"';
    const box3D = (x, y, w, h, dx, dy, cls = '') => {
      const f = `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      const t = `M${x} ${y}L${x + dx} ${y - dy}H${x + w + dx}L${x + w} ${y}Z`;
      const s = `M${x + w} ${y}L${x + w + dx} ${y - dy}V${y + h - dy}L${x + w} ${y + h}Z`;
      return `<g ${cls ? `class="${cls}"` : ''}>
        <path d="${f}" ${fillAttr} ${ink}/>
        <path d="${t}" ${fillAttr}/><path d="${t}" fill="#fff" fill-opacity=".22" ${ink}/>
        <path d="${s}" ${fillAttr}/><path d="${s}" fill="#14201a" fill-opacity=".24" ${ink}/>
        <path d="M${x + 4} ${y + 4}H${x + w - 4}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".38"/>
      </g>`;
    };
    const commonDefs = `
      <linearGradient id="g-lab-bench-${eid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e3d7bc"/><stop offset="18%" stop-color="#d5c6a5"/><stop offset="100%" stop-color="#bfa982"/>
      </linearGradient>
      <linearGradient id="g-lab-steel-${eid}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#69727b"/><stop offset="35%" stop-color="#dce2e8"/><stop offset="70%" stop-color="#9ca6b2"/><stop offset="100%" stop-color="#535c66"/>
      </linearGradient>
      <linearGradient id="g-lab-iron-${eid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6b7570"/><stop offset="50%" stop-color="#4e5853"/><stop offset="100%" stop-color="#353d39"/>
      </linearGradient>
      <linearGradient id="g-lab-brass-${eid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fff0a6"/><stop offset="48%" stop-color="#d4b048"/><stop offset="100%" stop-color="#876817"/>
      </linearGradient>
      <pattern id="g-lab-grid-${eid}" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" stroke="#0e7c86" stroke-opacity=".07" stroke-width="1"/>
      </pattern>`;
    const mesa = `
      <rect x="-600" y="0" width="1760" height="264" fill="url(#g-lab-grid-${eid})"/>
      <rect x="-600" y="264" width="1760" height="36" fill="url(#g-lab-bench-${eid})"/>
      <path d="M-600 264H1160" stroke="#14201a" stroke-width="2.4"/>
      <path d="M-600 272H1160" stroke="#b59f79" stroke-width="1.2"/>
      <path d="M-600 286H1160" stroke="#c8b694" stroke-width="1" stroke-dasharray="14 22" opacity=".6"/>`;
    let extraDefs = '';
    let body = '';

    switch (eid) {
      case 'luz': {
        extraDefs = `
          <linearGradient id="g-luz-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#fff7b8" stop-opacity=".92"/>
            <stop offset="60%" stop-color="#ffd23f" stop-opacity=".68"/>
            <stop offset="100%" stop-color="#ffd23f" stop-opacity=".32"/>
          </linearGradient>
          <linearGradient id="g-luz-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4282f5"/><stop offset="45%" stop-color="#1f5bd0"/><stop offset="100%" stop-color="#113785"/>
          </linearGradient>
          <radialGradient id="g-luz-lens" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#fff3a1"/><stop offset="100%" stop-color="#f5c42f"/>
          </radialGradient>`;
        body = `${mesa}
          <!-- Optical rail -->
          <rect x="34" y="252" width="468" height="12" rx="2" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <path d="M60 252v5M100 252v7M140 252v5M180 252v7M220 252v5M260 252v7M300 252v5M340 252v7M380 252v5M420 252v7M460 252v5" stroke="#14201a" stroke-width="1.2" opacity=".55"/>
          <!-- Torch stand & degree arc -->
          <path d="M70 112a44 44 0 0 1 44 44" fill="none" stroke="#0e7c86" stroke-width="1.6" stroke-dasharray="3 3" opacity=".7"/>
          <text x="114" y="118" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12.5" font-weight="700" fill="#0e7c86">0°</text>
          <rect x="64" y="156" width="12" height="96" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <rect x="46" y="246" width="48" height="12" rx="2.5" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <circle cx="56" cy="252" r="2.2" fill="#c9ced6"/><circle cx="84" cy="252" r="2.2" fill="#c9ced6"/>
          <!-- Torch assembly -->
          <g class="linterna" style="transform-box:view-box;transform-origin:70px 156px">
            <rect x="12" y="100" width="146" height="98" fill="transparent"/>
            <rect x="18" y="142" width="10" height="28" rx="3" fill="#14201a"/>
            <rect x="24" y="138" width="86" height="36" rx="6" fill="url(#g-luz-body)" ${ink}/>
            <path d="M36 142v28M42 142v28M48 142v28" stroke="#0f3278" stroke-width="1.6" opacity=".6"/>
            <path d="M30 144h74" stroke="#8cb6ff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
            <rect x="58" y="129" width="24" height="9" rx="2.5" fill="#d7262c" ${ink}/>
            <path d="M110 133L138 119v74l-28-14Z" fill="url(#g-lab-steel-${eid})" ${ink}/>
            <path d="M114 137l20-10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
            <ellipse cx="138" cy="156" rx="5" ry="35" fill="url(#g-luz-lens)" stroke="#14201a" stroke-width="2"/>
            <circle cx="70" cy="156" r="6" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.8"/>
          </g>
          <!-- Incident beam -->
          <polygon class="haz h1" points="140,122 274,98 274,214 140,190" fill="url(#g-luz-beam)" opacity="0"/>
          <!-- Specimen & clamp holder -->
          ${box3D(274, 78, 20, 156, 12, 9)}
          <rect x="262" y="232" width="52" height="22" rx="3" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <rect x="272" y="226" width="32" height="8" rx="1.5" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <circle cx="318" cy="243" r="4.5" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <!-- Transmitted beam -->
          <polygon class="haz h2" points="300,100 472,72 472,240 300,212" fill="url(#g-luz-beam)" opacity="0"/>
          <!-- Calibrated target screen -->
          <rect x="472" y="42" width="18" height="210" rx="2" fill="#fbf8ef" ${ink}/>
          <path d="M472 76h10M472 116h6M472 156h12M472 196h6M472 236h10" stroke="#0e7c86" stroke-width="1.2" opacity=".5"/>
          <rect x="462" y="246" width="38" height="12" rx="2.5" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <ellipse class="mancha" cx="472" cy="156" rx="8" ry="62" fill="#ffd23f" opacity="0"/>
          <!-- Digital LUX Meter -->
          <g transform="translate(498,52)">
            <rect width="52" height="126" rx="5" fill="#1b2621" stroke="#14201a" stroke-width="2.2"/>
            <rect x="4" y="4" width="44" height="18" rx="2" fill="#0e7c86"/>
            <text x="26" y="16" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12.5" font-weight="800" fill="#fff">LUX</text>
            <rect x="15" y="24" width="20" height="74" rx="2" fill="#2c3833" stroke="#45544d" stroke-width="1"/>
            <path d="M11 28h3M11 46h3M11 64h3M11 82h3M11 96h3" stroke="#8da198" stroke-width="1.2"/>
            <rect class="lux-bar" x="18" y="96" width="14" height="0" rx="1" fill="#ffd23f"/>
            <rect x="6" y="102" width="40" height="18" rx="2" fill="#0f1714"/>
            <text class="lux-txt" x="26" y="114" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="14" font-weight="800" fill="#7fe0a8">--%</text>
          </g>`;
        break;
      }
      case 'conductor': {
        extraDefs = `
          <radialGradient id="g-cond-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff8b0" stop-opacity=".95"/>
            <stop offset="45%" stop-color="#ffd23f" stop-opacity=".55"/>
            <stop offset="100%" stop-color="#ffd23f" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="g-cond-bat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c3531"/><stop offset="100%" stop-color="#141a17"/>
          </linearGradient>
          <linearGradient id="g-cond-org" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ff8c47"/><stop offset="100%" stop-color="#e0530b"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Insulated circuit wires (complete series loop: battery - -> left clip -> specimen -> right clip -> ammeter -> bulb -> battery +) -->
          <path d="M118 184V164H158V214H216V184M344 184V120H414M414 88H318V108H296M258 108H70V184" fill="none" stroke="#14201a" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M118 184V164H158V214H216V184" fill="none" stroke="#3b4440" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M344 184V120H414M414 88H318V108H296M258 108H70V184" fill="none" stroke="#c92931" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="corriente" d="M118 184V164H158V214H216V184M344 184V120H414M414 88H318V108H296M258 108H70V184" fill="none" stroke="#ffd23f" stroke-width="2.8" stroke-dasharray="6 12" opacity="0"/>
          <!-- Ammeter binding posts -->
          <circle cx="412" cy="88" r="4.5" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <circle cx="412" cy="120" r="4.5" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <!-- 4.5V Lantern Battery -->
          <g>
            <rect x="64" y="182" width="11" height="18" rx="1.5" fill="url(#g-lab-brass-${eid})" ${ink}/>
            <rect x="113" y="182" width="11" height="18" rx="1.5" fill="url(#g-lab-steel-${eid})" ${ink}/>
            <rect x="42" y="198" width="98" height="62" rx="5" fill="url(#g-cond-bat)" ${ink}/>
            <rect x="42" y="198" width="33" height="62" rx="5" fill="url(#g-cond-org)" ${ink}/>
            <text x="58" y="218" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13" font-weight="800" fill="#14201a">+</text>
            <text x="122" y="218" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13" font-weight="800" fill="#c9ced6">−</text>
            <text x="106" y="241" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13" font-weight="800" fill="#ffd23f">4,5 V</text>
            <path d="M48 204h86" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".25"/>
          </g>
          <!-- Edison Bulb & Socket -->
          <circle class="brillo" cx="277" cy="64" r="58" fill="url(#g-cond-glow)" opacity="0"/>
          <circle class="bulbo" cx="277" cy="64" r="25" fill="#fbf8ef" ${ink}/>
          <path d="M268 78l4-18 5 12 5-12 4 18" fill="none" stroke="#ff6a1f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M262 52a16 16 0 0 1 12-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".82"/>
          <rect x="264" y="88" width="26" height="19" rx="2" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <path d="M266 93h22M266 98h22M266 103h22" stroke="#535c66" stroke-width="1.4"/>
          <rect x="255" y="105" width="44" height="10" rx="2.5" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <text class="apagada" x="314" y="54" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13" font-weight="800" fill="#d7262c" opacity="0">OFF</text>
          <!-- Analog Ammeter -->
          <g transform="translate(414,48)">
            <rect width="112" height="88" rx="6" fill="url(#g-lab-iron-${eid})" ${ink}/>
            <rect x="6" y="6" width="100" height="76" rx="4" fill="#fbf8ef" stroke="#14201a" stroke-width="1.8"/>
            <path d="M20 62a36 36 0 0 1 72 0" fill="none" stroke="#cfd6d2" stroke-width="7"/>
            <path d="M72 31a36 36 0 0 1 20 31" fill="none" stroke="#1f8a4c" stroke-width="7" opacity=".45"/>
            <path d="M20 62a36 36 0 0 1 72 0" fill="none" stroke="#14201a" stroke-width="1.5"/>
            <path d="M24 52l4 2M36 36l3 4M56 26v5M76 36l-3 4M88 52l-4 2" stroke="#14201a" stroke-width="1.5"/>
            <text x="56" y="21" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12.5" font-weight="800" fill="#0e7c86">AMPERIOS (A)</text>
            <g class="aguja" style="transform-box:view-box;transform-origin:54px 62px;transform:rotate(-75deg)">
              <line x1="54" y1="62" x2="54" y2="27" stroke="#d7262c" stroke-width="2.6" stroke-linecap="round"/>
            </g>
            <circle cx="54" cy="62" r="5" fill="#14201a"/>
            <circle cx="54" cy="62" r="2" fill="#d4b048"/>
          </g>
          <!-- Brass Alligator Clips -->
          <g>
            <rect x="208" y="182" width="16" height="10" rx="2" fill="#14201a"/>
            <path d="M204 166h24l-4 18h-16Z" fill="url(#g-lab-brass-${eid})" ${ink}/>
            <path d="M208 168l3 4 3-4 3 4 3-4" fill="none" stroke="#14201a" stroke-width="1.3"/>
            <rect x="336" y="182" width="16" height="10" rx="2" fill="#d7262c" stroke="#14201a" stroke-width="1.6"/>
            <path d="M332 166h24l-4 18h-16Z" fill="url(#g-lab-brass-${eid})" ${ink}/>
            <path d="M336 168l3 4 3-4 3 4 3-4" fill="none" stroke="#14201a" stroke-width="1.3"/>
          </g>
          <!-- Draggable Specimen -->
          <g class="mc" style="transform:translateY(52px)">
            <rect x="192" y="158" width="176" height="46" fill="transparent"/>
            ${box3D(202, 172, 152, 20, 8, 6)}
          </g>`;
        break;
      }
      case 'dureza': {
        extraDefs = `
          <linearGradient id="g-dur-handle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f2575d"/><stop offset="48%" stop-color="#d7262c"/><stop offset="100%" stop-color="#8c1216"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Heavy Cast-Iron Workshop Vise -->
          <rect x="74" y="244" width="412" height="20" rx="3" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <circle cx="88" cy="254" r="3" fill="#c9ced6" stroke="#14201a" stroke-width="1.2"/>
          <circle cx="472" cy="254" r="3" fill="#c9ced6" stroke="#14201a" stroke-width="1.2"/>
          <!-- Fixed Left Jaw -->
          <path d="M84 206h26v38H84Z" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <rect x="104" y="206" width="6" height="38" fill="url(#g-lab-steel-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <!-- Movable Right Jaw & Lead Screw -->
          <path d="M424 192h24v52h-24Z" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <rect x="418" y="196" width="6" height="48" fill="url(#g-lab-steel-${eid})" stroke="#14201a" stroke-width="1.6"/>
          <rect x="448" y="213" width="28" height="12" rx="1.5" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <path d="M453 213v12M459 213v12M465 213v12M471 213v12" stroke="#535c66" stroke-width="1.4"/>
          <rect x="476" y="198" width="9" height="42" rx="4" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <circle cx="480.5" cy="198" r="5" fill="#14201a"/>
          <circle cx="480.5" cy="240" r="5" fill="#14201a"/>
          <!-- 3D Specimen Block -->
          ${box3D(110, 186, 276, 60, 40, 26)}
          <!-- Scratch Groove -->
          <path class="rayado" pathLength="240" d="M156 173H396" stroke="#14201a" stroke-linecap="round" fill="none" stroke-dasharray="240" stroke-dashoffset="240"/>
          <!-- Shavings -->
          <g class="virutas" opacity="0" fill="${fColor}" stroke="#14201a" stroke-width="1.3">
            <path d="M196 171c5-12 15-8 11 1c-2 4-7 3-6-1M266 171c6-13 16-7 11 2c-3 4-8 2-6-2M344 171c5-11 15-7 10 2"/>
            <circle cx="228" cy="168" r="2.2"/><circle cx="310" cy="167" r="2.5"/><circle cx="372" cy="169" r="2"/>
          </g>
          <!-- Hardened Steel Scriber -->
          <g class="punzon">
            <rect x="110" y="14" width="76" height="166" fill="transparent"/>
            <path d="M156 173L145 128l8-28" fill="none" stroke="#14201a" stroke-width="8.5" stroke-linecap="round"/>
            <path d="M156 173L145 128l8-28" fill="none" stroke="url(#g-lab-steel-${eid})" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M156 173l-7.5-13 7-3Z" fill="#eef2f6" stroke="#14201a" stroke-width="1.5" stroke-linejoin="round"/>
            <rect x="135" y="94" width="18" height="14" rx="2.5" transform="rotate(-14 144 101)" fill="url(#g-lab-brass-${eid})" ${ink}/>
            <path d="M141 96L124 30" stroke="#14201a" stroke-width="20" stroke-linecap="round"/>
            <path d="M141 96L124 30" stroke="url(#g-dur-handle)" stroke-width="13" stroke-linecap="round"/>
            <path d="M136 86L125 42" stroke="#ffa8ab" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
            <path d="M132 76l9-2.5M129 64l9-2.5M126 52l9-2.5" stroke="#7d0f13" stroke-width="1.6" opacity=".65"/>
            <circle cx="124" cy="30" r="5.5" fill="url(#g-lab-steel-${eid})" stroke="#14201a" stroke-width="1.8"/>
          </g>
          <!-- Sparks -->
          <g class="chispas" opacity="0" stroke="#ff6a1f" stroke-width="2.4" stroke-linecap="round">
            <path d="M198 158l-9-11M204 156l6-13M210 162l11-6M201 164l-10-2"/>
            <path d="M284 154l-9-11M290 152l6-13M296 158l11-6M287 160l-10-2"/>
            <path d="M364 158l-9-11M370 156l6-13M376 162l11-6M367 164l-10-2"/>
          </g>`;
        break;
      }
      case 'doblar': {
        extraDefs = `
          <linearGradient id="g-dob-grip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe680"/><stop offset="55%" stop-color="#ffd23f"/><stop offset="100%" stop-color="#d49c0d"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Flexion Rig Pedestal & Protractor -->
          <rect x="236" y="246" width="88" height="18" rx="3" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <rect x="266" y="180" width="28" height="66" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <path d="M204 165a76 76 0 0 0 152 0" fill="#fbf8ef" fill-opacity=".9" stroke="#14201a" stroke-width="2"/>
          <path d="M214 165a66 66 0 0 0 132 0" fill="none" stroke="#0e7c86" stroke-width="1.5" stroke-dasharray="4 4"/>
          <path d="M224 205l5-4M250 227l3-5M280 234v-6M310 227l-3-5M336 205l-5-4" stroke="#14201a" stroke-width="1.5"/>
          <text x="280" y="220" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12" font-weight="800" fill="#0e7c86" class="ang-txt">0°</text>
          <!-- 3D Bending Bar -->
          <path class="barra-top" d="M134 150 L144 142 Q290 142 436 142 L426 150 Q280 150 134 150 Z" ${fillAttr}/>
          <path class="barra-top-hi" d="M134 150 L144 142 Q290 142 436 142 L426 150 Q280 150 134 150 Z" fill="#fff" fill-opacity=".22" ${ink}/>
          <path class="barra-flex" d="M134 150 Q280 150 426 150 L426 172 Q280 172 134 172 Z" ${fillAttr} ${ink}/>
          <!-- Snapped Halves -->
          <g class="flex-rota" opacity="0">
            <path class="mitad-i" d="M134 150 L276 150 L270 160 L275 166 L268 172 L134 172 Z" ${fillAttr} ${ink}/>
            <path class="mitad-d" d="M284 150 L426 150 L426 172 L292 172 L286 164 L291 158 Z" ${fillAttr} ${ink}/>
          </g>
          <path class="grieta" d="M280 136l-8 13 10 8-9 13 7 11" stroke="#d7262c" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0"/>
          <!-- Central Anvil Fulcrum -->
          <rect x="266" y="136" width="28" height="48" rx="4" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <circle cx="280" cy="146" r="4" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.5"/>
          <circle cx="280" cy="174" r="4" fill="url(#g-lab-brass-${eid})" stroke="#14201a" stroke-width="1.5"/>
          <rect class="zona-barra" x="150" y="124" width="260" height="74" fill="transparent"/>
          <!-- Left & Right Mechanical Lever Clamps -->
          <g class="pal-i" style="transform-box:view-box;transform-origin:280px 161px">
            <rect x="108" y="110" width="68" height="94" fill="transparent"/>
            <rect x="125" y="134" width="26" height="52" rx="5" fill="url(#g-dob-grip)" ${ink}/>
            <path d="M130 144h16M130 150h16M130 170h16M130 176h16" stroke="#9e7206" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="138" cy="160" r="5" fill="#14201a"/>
            <circle cx="138" cy="160" r="2" fill="#c9ced6"/>
          </g>
          <g class="pal-d" style="transform-box:view-box;transform-origin:280px 161px">
            <rect x="384" y="110" width="68" height="94" fill="transparent"/>
            <rect x="409" y="134" width="26" height="52" rx="5" fill="url(#g-dob-grip)" ${ink}/>
            <path d="M414 144h16M414 150h16M414 170h16M414 176h16" stroke="#9e7206" stroke-width="1.6" stroke-linecap="round"/>
            <circle cx="422" cy="160" r="5" fill="#14201a"/>
            <circle cx="422" cy="160" r="2" fill="#c9ced6"/>
          </g>`;
        break;
      }
      case 'aplastar': {
        extraDefs = `
          <linearGradient id="g-apl-ram" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe680"/><stop offset="55%" stop-color="#ffd23f"/><stop offset="100%" stop-color="#d49c0d"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Hydraulic Hose to Gauge -->
          <path d="M300 22h176v32" fill="none" stroke="#14201a" stroke-width="6" stroke-linejoin="round"/>
          <path d="M300 22h176v32" fill="none" stroke="#55605a" stroke-width="2.5" stroke-linejoin="round"/>
          <!-- Hydraulic Cylinder Head -->
          <rect x="248" y="4" width="64" height="24" rx="3" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <!-- Bolted H-Frame -->
          <rect x="144" y="26" width="272" height="24" rx="3" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <circle cx="158" cy="38" r="3.5" fill="#c9ced6" stroke="#14201a" stroke-width="1.4"/>
          <circle cx="402" cy="38" r="3.5" fill="#c9ced6" stroke="#14201a" stroke-width="1.4"/>
          <rect x="158" y="50" width="18" height="194" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <rect x="384" y="50" width="18" height="194" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <!-- Heavy Anvil Base -->
          <rect x="142" y="244" width="276" height="20" rx="2.5" fill="url(#g-lab-iron-${eid})" ${ink}/>
          <circle cx="158" cy="254" r="3" fill="#c9ced6" stroke="#14201a" stroke-width="1.2"/>
          <circle cx="402" cy="254" r="3" fill="#c9ced6" stroke="#14201a" stroke-width="1.2"/>
          <!-- MPa Pressure Dial -->
          <g transform="translate(432,54)">
            <circle cx="44" cy="44" r="39" fill="url(#g-lab-iron-${eid})" ${ink}/>
            <circle cx="44" cy="44" r="34" fill="#fbf8ef" stroke="#14201a" stroke-width="1.8"/>
            <path d="M20 56a27 27 0 1 1 48 0" fill="none" stroke="#cfd6d2" stroke-width="6"/>
            <path d="M56 26a27 27 0 0 1 12 30" fill="none" stroke="#d7262c" stroke-width="6"/>
            <path d="M20 44h5M29 24l3 4M44 17v5M59 24l-3 4M68 44h-5" stroke="#14201a" stroke-width="1.4"/>
            <text x="44" y="70" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="14" font-weight="800" fill="#14201a">MPa</text>
            <g class="aguja-mpa" style="transform-box:view-box;transform-origin:44px 44px;transform:rotate(-115deg)">
              <line x1="44" y1="44" x2="44" y2="16" stroke="#d7262c" stroke-width="2.8" stroke-linecap="round"/>
            </g>
            <circle cx="44" cy="44" r="4.8" fill="#14201a"/>
            <circle cx="44" cy="44" r="1.8" fill="#ffd23f"/>
          </g>
          <!-- Hydraulic Ram Platen -->
          <g class="prensa">
            <rect x="180" y="4" width="200" height="86" fill="transparent"/>
            <rect x="267" y="-30" width="26" height="94" fill="url(#g-lab-steel-${eid})" ${ink}/>
            <rect x="204" y="64" width="152" height="22" rx="2.5" fill="url(#g-apl-ram)" ${ink}/>
            <path d="M218 65l12 20M246 65l12 20M274 65l12 20M302 65l12 20M330 65l12 20" stroke="#14201a" stroke-width="6"/>
            <path d="M208 67h144" stroke="#fff" stroke-width="1.6" opacity=".5"/>
          </g>
          <rect class="zona-prensa" x="150" y="0" width="260" height="92" fill="transparent"/>
          <!-- Specimen Block -->
          <g class="ma" style="transform-box:view-box;transform-origin:280px 244px">
            ${box3D(214, 186, 118, 58, 20, 14)}
          </g>
          <!-- Shattered Fragments -->
          <g class="trozos" opacity="0" ${fillAttr} ${ink}>
            <path d="M206 244l30-38 22 38Z"/>
            <path d="M256 244l24-48 30 48Z"/>
            <path d="M306 244l22-28 24 28Z"/>
            <path d="M236 244l12-16 12 16Z"/>
            <path d="M290 244l10-18 14 18Z"/>
          </g>`;
        break;
      }
      case 'iman': {
        extraDefs = `
          <linearGradient id="g-ima-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2444b"/><stop offset="50%" stop-color="#d7262c"/><stop offset="100%" stop-color="#8c1216"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Graduated Precision Rail -->
          <rect x="86" y="250" width="388" height="14" rx="2.5" fill="url(#g-lab-steel-${eid})" ${ink}/>
          <path d="M110 250v6M140 250v8M170 250v6M200 250v8M230 250v6M260 250v8M290 250v6M320 250v8M350 250v6M380 250v8M410 250v6M440 250v8" stroke="#14201a" stroke-width="1.3" opacity=".6"/>
          <rect x="84" y="242" width="8" height="22" rx="1.5" fill="#14201a"/>
          <rect x="468" y="242" width="8" height="22" rx="1.5" fill="#14201a"/>
          <!-- Wheeled Specimen Trolley -->
          <g class="mi">
            <rect x="146" y="234" width="92" height="12" rx="2.5" fill="url(#g-lab-iron-${eid})" ${ink}/>
            <circle cx="164" cy="248" r="6" fill="#14201a"/><circle cx="164" cy="248" r="2.2" fill="#c9ced6"/>
            <circle cx="220" cy="248" r="6" fill="#14201a"/><circle cx="220" cy="248" r="2.2" fill="#c9ced6"/>
            ${box3D(156, 188, 64, 46, 16, 11)}
          </g>
          <!-- Magnetic Flux Field Lines -->
          <g class="campo-m" opacity="0" fill="none" stroke="#1f5bd0" stroke-width="2.2" stroke-dasharray="5 5">
            <path d="M312 194c-38 6-38 36 0 42"/>
            <path d="M304 182c-56 10-56 58 0 68"/>
            <path d="M296 172c-72 14-72 74 0 88" opacity=".6"/>
          </g>
          <!-- Alnico Horseshoe Magnet -->
          <g class="ig" style="transform:translateX(84px)">
            <rect x="268" y="154" width="188" height="110" fill="transparent"/>
            <path d="M314 184h98a28 28 0 0 1 0 56h-98v-17h98a11 11 0 0 0 0-22h-98Z" fill="url(#g-ima-red)" ${ink}/>
            <path d="M342 189h68a22 22 0 0 1 20 12" fill="none" stroke="#ffa8ab" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
            <rect x="314" y="184" width="26" height="17" fill="url(#g-lab-steel-${eid})" ${ink}/>
            <rect x="314" y="223" width="26" height="17" fill="url(#g-lab-steel-${eid})" ${ink}/>
            <text x="327" y="196.5" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="16" font-weight="800" fill="#14201a">N</text>
            <text x="327" y="235.5" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="16" font-weight="800" fill="#14201a">S</text>
          </g>`;
        break;
      }
      case 'agua': {
        extraDefs = `
          <linearGradient id="g-agu-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#87d2fa" stop-opacity=".5"/>
            <stop offset="50%" stop-color="#4ea4e3" stop-opacity=".46"/>
            <stop offset="100%" stop-color="#2271b5" stop-opacity=".58"/>
          </linearGradient>
          <linearGradient id="g-agu-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ffffff" stop-opacity=".65"/>
            <stop offset="14%" stop-color="#ffffff" stop-opacity=".12"/>
            <stop offset="86%" stop-color="#ffffff" stop-opacity=".08"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity=".5"/>
          </linearGradient>`;
        body = `${mesa}
          <!-- Borosilicate Tank Back & Water -->
          <rect x="162" y="72" width="236" height="190" fill="url(#g-agu-glass)"/>
          <rect x="164" y="114" width="232" height="146" fill="url(#g-agu-water)"/>
          <path d="M180 142q40-4 80 0t80 0M190 198q45 4 90 0t90 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".32"/>
          <path class="agua-sup" d="M164 114 Q222 108 280 114 T396 114" fill="none" stroke="#1f5bd0" stroke-width="2.8"/>
          <!-- Specimen -->
          <g class="mw">
            <rect x="234" y="8" width="96" height="62" fill="transparent"/>
            ${box3D(244, 24, 62, 34, 14, 10)}
          </g>
          <!-- Bubbles -->
          <g class="burbujas" opacity="0" fill="#fff" fill-opacity=".8" stroke="#1f5bd0" stroke-width="1.3">
            <circle cx="264" cy="166" r="4.5"/><circle cx="294" cy="144" r="3.4"/><circle cx="276" cy="128" r="2.6"/><circle cx="304" cy="176" r="2.8"/>
          </g>
          <!-- Borosilicate Glass Tank Walls & ml Scale -->
          <path d="M160 72V262H400V72" fill="none" stroke="#14201a" stroke-width="4" stroke-linejoin="round"/>
          <path d="M156 72h248" stroke="#14201a" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M168 82v170" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".55"/>
          <path d="M162 114h16M162 148h10M162 182h16M162 216h10M162 246h16" stroke="#14201a" stroke-width="1.8"/>
          <text x="182" y="117" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12.5" font-weight="700" fill="#14201a" opacity=".7">500 ml</text>
          <text x="182" y="185" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12.5" font-weight="700" fill="#14201a" opacity=".7">250 ml</text>
          <!-- Digital Densimeter Readout -->
          <g transform="translate(410,92)">
            <rect width="142" height="64" rx="5" fill="#1b2621" stroke="#14201a" stroke-width="2.2"/>
            <rect x="6" y="6" width="130" height="14" rx="2" fill="#0e7c86"/>
            <text x="71" y="16" text-anchor="middle" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="12" font-weight="800" fill="#fff">DENSÍMETRO · g/cm³</text>
            <text x="12" y="37" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13.5" font-weight="800" fill="#87d2fa">Agua: 1,00 g/cm³</text>
            ${oculto
              ? `<text x="12" y="54" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="14" font-weight="700" fill="#ffd23f">Muestra: ??? g/cm³</text>`
              : `<text x="12" y="54" font-family="Atkinson Hyperlegible Next,sans-serif" font-size="13.5" font-weight="700" fill="#7fe0a8">Muestra: ${String(v.densidad).replace('.', ',')} g/cm³</text>`}
          </g>`;
        break;
      }
    }
    return `<svg viewBox="0 0 560 300" role="img" aria-label="${esc(ensayo(eid).es)}"><title>${esc(ensayo(eid).es)}</title><defs>${commonDefs}${extraDefs}${specDefs}</defs>${body}</svg><canvas class="fx-layer" width="560" height="300" aria-hidden="true"></canvas>`;
  }

  function puntoSVG(svg, ev) {
    const q = svg.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY;
    return q.matrixTransform(svg.getScreenCTM().inverse());
  }
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));

  const LUZ = { transparente: ['.68', '.92', 'none', 68, '96%'], translucido: ['.26', '.45', 'blur(4px)', 32, '42%'], opaco: ['0', '0', 'none', 2, '0%'] };
  function curva(svg, deg) {
    const g = { $: q => svg.querySelector(q) };
    const rad = deg * Math.PI / 180;
    const drop = Math.sin(rad) * 85;
    g.$('.barra-flex').setAttribute('d', `M134 ${150 + drop * 0.45} Q280 ${150 - drop * 0.5} 426 ${150 + drop * 0.45} L426 ${172 + drop * 0.45} Q280 ${172 - drop * 0.5} 134 ${172 + drop * 0.45} Z`);
    const topD = `M134 ${150 + drop * 0.45} L144 ${142 + drop * 0.45} Q290 ${142 - drop * 0.5} 436 ${142 + drop * 0.45} L426 ${150 + drop * 0.45} Q280 ${150 - drop * 0.5} 134 ${150 + drop * 0.45} Z`;
    g.$('.barra-top').setAttribute('d', topD);
    g.$('.barra-top-hi').setAttribute('d', topD);
    g.$('.pal-i').style.transform = `translateY(${drop * 0.45}px) rotate(${-deg * 0.45}deg)`;
    g.$('.pal-d').style.transform = `translateY(${drop * 0.45}px) rotate(${deg * 0.45}deg)`;
    g.$('.ang-txt').textContent = Math.round(deg) + '°';
  }
  // cómo queda cada aparato cuando el ensayo ya está hecho (sin animación)
  function estadoFinal(escEl, eid, p) {
    const svg = escEl.querySelector('svg'); if (!svg) return;
    const res = p.v[eid], $ = q => svg.querySelector(q), pon = (q, css) => Object.assign($(q).style, css);
    if (eid === 'luz') {
      const [o2, om, flt, barH, txt] = LUZ[res];
      pon('.linterna', { transform: 'rotate(0deg)' }); pon('.h1', { opacity: '.78' }); pon('.h2', { opacity: o2, filter: flt }); pon('.mancha', { opacity: om, filter: flt });
      $('.lux-bar').setAttribute('y', String(96 - barH)); $('.lux-bar').setAttribute('height', String(barH)); $('.lux-txt').textContent = txt;
    } else if (eid === 'conductor') {
      pon('.mc', { transform: 'translateY(0px)' });
      if (res === 'si') {
        const flojo = !!p.v.poco;
        pon('.brillo', { opacity: flojo ? '0.32' : '0.88' }); $('.bulbo').setAttribute('fill', flojo ? '#fff2aa' : '#fff9c4');
        pon('.corriente', { opacity: '1' }); pon('.aguja', { transform: flojo ? 'rotate(-18deg)' : 'rotate(64deg)' });
      } else pon('.apagada', { opacity: '1' });
    } else if (eid === 'dureza') {
      pon('.punzon', { transform: 'translate(240px, 0px)' });
      pon('.rayado', { strokeDashoffset: '0', strokeWidth: res === 'facil' ? '6' : '2.2', opacity: res === 'no' ? '0' : res === 'esfuerzo' ? '0.62' : '1' });
      if (res === 'facil') pon('.virutas', { opacity: '1' });
      if (res === 'no') pon('.chispas', { opacity: '1' });
    } else if (eid === 'doblar') {
      if (res === 'plastico') curva(svg, 28);
      if (res === 'fragil') {
        curva(svg, 12); ['.barra-flex', '.barra-top', '.barra-top-hi'].forEach(q => pon(q, { opacity: '0' })); pon('.flex-rota', { opacity: '1' }); pon('.grieta', { opacity: '1' });
        pon('.mitad-i', { transformBox: 'fill-box', transformOrigin: '100% 50%', transform: 'translate(-14px,18px) rotate(-20deg)' });
        pon('.mitad-d', { transformBox: 'fill-box', transformOrigin: '0% 50%', transform: 'translate(14px,18px) rotate(20deg)' });
      }
    } else if (eid === 'aplastar') {
      pon('.aguja-mpa', { transform: 'rotate(95deg)' });
      if (res === 'deforma') pon('.ma', { transform: 'scale(1.34, 0.48)' });
      if (res === 'rompe') { pon('.ma', { opacity: '0' }); pon('.trozos', { opacity: '1' }); }
    } else if (eid === 'iman') {
      if (res === 'si') { pon('.ig', { transform: 'translateX(12px)' }); pon('.mi', { transform: 'translateX(98px)' }); }
    } else if (eid === 'agua') {
      pon('.mw', { transform: `translateY(${res === 'hunde' ? 202 : p.v.densidad < 0.3 ? 82 : 95}px)` });
      if (res === 'hunde') pon('.burbujas', { opacity: '1' });
    }
  }

  // Motor unificado de minijuegos físicos (sirve para Misión Detective y Reto Misterio)
  function attachLabRig(escEl, eid, p, onFinish, autoMode = false) {
    const svg = escEl.querySelector('svg'); if (!svg) return;
    const res = p.v[eid];
    const g = {
      p, eid, res, svg, esc: escEl, activo: false, fin: false,
      $: q => svg.querySelector(q), $$: q => svg.querySelectorAll(q)
    };
    const finish = (delay = 450) => {
      if (g.fin) return;
      g.fin = true; g.activo = false;
      escEl.classList.remove('agarra'); escEl.classList.add('jugado');
      document.documentElement.classList.remove('arrastrando');
      escEl.dispatchEvent(new CustomEvent('ensayado'));
      setTimeout(() => onFinish(res), delay * 1.6);
    };

    const rigs = {
      luz: {
        asa: '.linterna',
        init() { g.a = 28; g.el.style.transform = 'rotate(28deg)'; },
        baja(pt) { g.a0 = g.a; g.ang0 = Math.atan2(pt.y - 156, Math.max(pt.x, 90) - 70); },
        mueve(pt) {
          g.a = lim(g.a0 + (Math.atan2(pt.y - 156, Math.max(pt.x, 90) - 70) - g.ang0) * 180 / Math.PI, -10, 30);
          g.el.style.transform = `rotate(${g.a}deg)`;
          if (g.a < 5) this.run();
        },
        suelta() { if (g.a < 10) this.run(); else aviso('Gira la linterna hasta apuntar a la muestra'); },
        run() {
          if (g.fin) return;
          g.el.style.transform = 'rotate(0deg)';
          SFX.torchClick();
          const h1 = g.$('.h1'), h2 = g.$('.h2'), man = g.$('.mancha'), lb = g.$('.lux-bar'), lt = g.$('.lux-txt');
          h1.style.opacity = '.78';
          const [o2, om, flt, barH, txt] = LUZ[res];
          setTimeout(() => {
            h2.style.opacity = o2; h2.style.filter = flt;
            man.style.opacity = om; man.style.filter = flt;
            lb.setAttribute('y', String(96 - barH)); lb.setAttribute('height', String(barH));
            lt.textContent = txt;
            FX.spawnStage(escEl, 'mote', 200, 155, 14, '#ffd23f');
            if (res !== 'opaco') FX.spawnStage(escEl, 'mote', 385, 155, 12, '#fff6b0');
          }, 260);
          finish(950);
        }
      },
      conductor: {
        asa: '.mc',
        init() { g.y = 52; g.el.style.transform = 'translateY(52px)'; },
        baja() { g.y0 = g.y; },
        mueve(pt) { g.y = lim(g.y0 + (pt.y - g.p0.y), 0, 52); g.el.style.transform = `translateY(${g.y}px)`; if (g.y < 10) this.run(); },
        suelta() { if (g.y < 18) this.run(); else { g.y = 52; g.el.style.transform = 'translateY(52px)'; aviso('Sube la pieza hasta tocar las pinzas'); } },
        run() {
          if (g.fin) return;
          g.el.style.transform = 'translateY(0px)';
          const ok = res === 'si';
          SFX.electricHum(ok);
          if (ok) {
            const dim = !!p.v.poco;
            g.$('.brillo').style.opacity = dim ? '0.32' : '0.88';
            g.$('.bulbo').setAttribute('fill', dim ? '#fff2aa' : '#fff9c4');
            g.$('.corriente').style.opacity = '1';
            g.$('.corriente').animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -36 }], { duration: 1500, iterations: Infinity });
            g.$('.aguja').style.transition = 'transform .5s cubic-bezier(.2,1.4,.4,1)';
            g.$('.aguja').style.transform = dim ? 'rotate(-18deg)' : 'rotate(64deg)';
            FX.spawnStage(escEl, 'spark', 216, 174, 10, '#ffd23f');
            FX.spawnStage(escEl, 'spark', 344, 174, 10, '#7fe0ff');
          } else {
            g.$('.apagada').style.opacity = '1';
            g.$('.aguja').style.transform = 'rotate(-75deg)';
          }
          finish(1050);
        }
      },
      dureza: {
        asa: '.punzon',
        init() { g.x = 0; g.max = 0; },
        baja() {
          g.x0 = g.x;
          const r = g.$('.rayado');
          r.style.strokeWidth = res === 'facil' ? '6' : '2.2';
          r.style.opacity = res === 'no' ? '0' : res === 'esfuerzo' ? '0.62' : '1';
        },
        mueve(pt) {
          const factor = res === 'esfuerzo' ? 0.62 : 1;
          g.x = lim(g.x0 + (pt.x - g.p0.x) * factor, 0, 240);
          g.max = Math.max(g.max, g.x);
          const vib = res === 'esfuerzo' ? (Math.random() * 3 - 1.5) : 0;
          g.el.style.transform = `translate(${g.x}px, ${vib}px)`;
          g.$('.rayado').style.strokeDashoffset = String(240 - g.max);
          if (res === 'facil' && g.max > 40) {
            g.$('.virutas').style.opacity = '1';
            if (Math.random() < 0.25) { SFX.scratchSoft(); FX.spawnStage(escEl, 'shard', 156 + g.x, 172, 3, colorDe(p)); }
          }
          if (res === 'no' && g.max > 35) {
            g.$('.chispas').style.opacity = '1';
            if (Math.random() < 0.35) { SFX.scratchSpark(); FX.spawnStage(escEl, 'spark', 156 + g.x, 172, 5, '#ff6a1f'); }
          }
          if (g.max >= 218) finish(450);
        },
        suelta() { if (g.max > 10 && !g.fin) aviso('Sigue deslizando el punzón hasta el final'); },
        run() {
          const r = g.$('.rayado');
          r.style.strokeWidth = res === 'facil' ? '6' : '2.2';
          r.style.opacity = res === 'no' ? '0' : res === 'esfuerzo' ? '0.62' : '1';
          let t = 0;
          const step = () => {
            t += 0.024; g.x = Math.min(240, t * 240);
            g.el.style.transform = `translate(${g.x}px, ${res === 'esfuerzo' ? (Math.random() * 2.5 - 1.2) : 0}px)`;
            r.style.strokeDashoffset = String(240 - g.x);
            if (res === 'facil' && g.x > 60) { g.$('.virutas').style.opacity = '1'; if (Math.random() < 0.3) FX.spawnStage(escEl, 'shard', 156 + g.x, 172, 2, colorDe(p)); }
            if (res === 'no' && g.x > 40) { g.$('.chispas').style.opacity = (Math.sin(t * 24) > 0 ? '1' : '0.2'); if (Math.random() < 0.35) FX.spawnStage(escEl, 'spark', 156 + g.x, 172, 4, '#ffd23f'); }
            if (t < 1) requestAnimationFrame(step);
            else { if (res === 'no') SFX.scratchSpark(); else SFX.scratchSoft(); finish(400); }
          };
          requestAnimationFrame(step);
        }
      },
      doblar: {
        asa: '.pal-i, .pal-d, .zona-barra',
        setBend(deg) { curva(svg, deg); },
        init() { g.deg = 0; },
        baja() { SFX.bendCreak(); },
        mueve(pt) {
          const dy = lim(pt.y - g.p0.y, 0, 95);
          const cap = { elastico: 38, plastico: 38, fragil: 12, rigido: 3 }[res];
          g.deg = Math.min((dy / 95) * 40, cap);
          this.setBend(g.deg);
          if (res === 'fragil' && (dy / 95) * 40 >= 12) this.snap();
          else if (res === 'rigido' && dy >= 62) { this.setBend(0); finish(500); }
        },
        suelta() {
          if (g.fin) return;
          if (g.deg >= 26 && res === 'elastico') { this.animateElastic(g.deg); finish(750); }
          else if (g.deg >= 26 && res === 'plastico') { this.setBend(28); finish(550); }
          else { this.setBend(0); aviso('Tira más hacia abajo para doblar la muestra'); }
        },
        animateElastic(start) {
          const t0 = performance.now();
          const tick = now => {
            const p = Math.min(1, (now - t0) / 650);
            const val = start * Math.exp(-5 * p) * Math.cos(14 * p);
            this.setBend(val);
            if (p < 1) requestAnimationFrame(tick); else this.setBend(0);
          };
          requestAnimationFrame(tick);
        },
        snap() {
          if (g.fin) return;
          SFX.brittleSnap(); FX.shake(escEl);
          FX.spawnStage(escEl, 'shard', 280, 155, 16, colorDe(p));
          g.$('.barra-flex').style.opacity = '0'; g.$('.barra-top').style.opacity = '0'; g.$('.barra-top-hi').style.opacity = '0';
          g.$('.flex-rota').style.opacity = '1'; g.$('.grieta').style.opacity = '1';
          const mi = g.$('.mitad-i'), md = g.$('.mitad-d');
          mi.style.transformBox = 'fill-box'; mi.style.transformOrigin = '100% 50%';
          md.style.transformBox = 'fill-box'; md.style.transformOrigin = '0% 50%';
          mi.animate([{ transform: 'none' }, { transform: 'translate(-14px,18px) rotate(-20deg)' }], { duration: 850, fill: 'forwards' });
          md.animate([{ transform: 'none' }, { transform: 'translate(14px,18px) rotate(20deg)' }], { duration: 850, fill: 'forwards' });
          finish(700);
        },
        run() {
          let t = 0;
          const tick = () => {
            t += 0.024;
            if (res === 'fragil' && t >= 0.45) { this.snap(); return; }
            const cap = { elastico: 34, plastico: 34, rigido: 2.5 }[res] || 30;
            this.setBend(Math.min(1, t * 1.4) * cap);
            if (t < 0.75) requestAnimationFrame(tick);
            else {
              if (res === 'elastico') this.animateElastic(cap);
              else if (res === 'rigido') this.setBend(0);
              finish(700);
            }
          };
          SFX.bendCreak(); requestAnimationFrame(tick);
        }
      },
      aplastar: {
        asa: '.prensa, .zona-prensa',
        apply(t) {
          const extra = { resiste: 0, deforma: 34, rompe: 24 }[res];
          const k = t < 0.55 ? 0 : (t - 0.55) / 0.45;
          const y = t < 0.55 ? (t / 0.55) * 96 : 96 + k * extra;
          g.$('.prensa').style.transform = `translateY(${y}px)`;
          g.$('.aguja-mpa').style.transform = `rotate(${-115 + t * 210}deg)`;
          if (res === 'resiste') g.$('.ma').style.transform = t > 0.55 ? 'scale(1.03, 0.96)' : '';
          if (res === 'deforma') g.$('.ma').style.transform = `scale(${1 + 0.34 * k}, ${1 - 0.52 * k})`;
          if (res === 'rompe' && t >= 0.82 && g.$('.trozos').style.opacity !== '1') {
            SFX.brittleSnap(); FX.shake(escEl);
            FX.spawnStage(escEl, 'shard', 280, 215, 22, colorDe(p));
            g.$('.ma').style.opacity = '0'; g.$('.trozos').style.opacity = '1';
          }
        },
        baja() {
          SFX.pressHiss();
          const t0 = performance.now();
          const tick = now => {
            if (!g.activo || g.fin || !document.contains(g.el)) return;
            const t = lim((now - t0) / 1450, 0, 1);
            this.apply(t);
            if (t >= 1) {
              g.$('.prensa').animate([{ transform: g.$('.prensa').style.transform }, { transform: 'none' }], { duration: 750, fill: 'forwards' });
              if (res === 'resiste') g.$('.ma').style.transform = '';
              finish(450);
            } else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        mueve() {},
        suelta() {
          if (g.fin) return;
          g.$('.prensa').style.transform = 'none';
          g.$('.aguja-mpa').style.transform = 'rotate(-115deg)';
          if (res !== 'rompe') g.$('.ma').style.transform = '';
          aviso('Mantén pulsada la prensa hasta completar la compresión');
        },
        run() {
          SFX.pressHiss();
          const t0 = performance.now();
          const tick = now => {
            const t = lim((now - t0) / 1900, 0, 1);
            this.apply(t);
            if (t < 1) requestAnimationFrame(tick);
            else {
              g.$('.prensa').animate([{ transform: g.$('.prensa').style.transform }, { transform: 'none' }], { duration: 750, fill: 'forwards' });
              if (res === 'resiste') g.$('.ma').style.transform = '';
              finish(450);
            }
          };
          requestAnimationFrame(tick);
        }
      },
      iman: {
        asa: '.ig',
        init() { g.o = 84; g.el.style.transform = 'translateX(84px)'; },
        baja() { g.o0 = g.o; },
        mueve(pt) {
          g.o = lim(g.o0 + (pt.x - g.p0.x), 0, 84);
          g.el.style.transform = `translateX(${g.o}px)`;
          g.$('.campo-m').style.opacity = g.o < 55 ? '0.85' : '0';
          if (res === 'si' && g.o <= 34) this.snapMag();
          else if (res === 'no' && g.o <= 8) finish(650);
        },
        suelta() {
          if (g.fin) return;
          if (g.o <= 26) { if (res === 'si') this.snapMag(); else finish(550); }
          else aviso('Acerca más el imán a la muestra');
        },
        snapMag() {
          if (g.fin) return;
          SFX.magnetClank(); FX.shake(escEl);
          FX.spawnStage(escEl, 'spark', 310 + g.o, 210, 12, '#7fe0ff');
          g.$('.mi').animate([{ transform: 'none' }, { transform: `translateX(${86 + g.o}px)` }], { duration: 320, fill: 'forwards' });
          finish(550);
        },
        run() {
          g.el.animate([{ transform: 'translateX(84px)' }, { transform: 'translateX(12px)' }], { duration: 1000, fill: 'forwards' });
          g.$('.campo-m').style.opacity = '0.85';
          setTimeout(() => { if (res === 'si') { g.o = 12; this.snapMag(); } else finish(550); }, 1020);
        }
      },
      agua: {
        asa: '.mw',
        init() { g.y = 0; },
        baja() { g.y0 = g.y; },
        mueve(pt) {
          g.y = lim(g.y0 + (pt.y - g.p0.y), 0, 84);
          g.el.style.transform = `translateY(${g.y}px)`;
          if (g.y >= 74) this.drop();
        },
        suelta() {
          if (g.fin) return;
          if (g.y < 32) { g.y = 0; g.el.style.transform = 'none'; aviso('Baja la muestra hasta el agua y suéltala'); }
          else this.drop();
        },
        drop() {
          if (g.fin) return;
          const sink = res === 'hunde';
          SFX.waterSplash(sink);
          FX.spawnStage(escEl, 'droplet', 280, 114, 16, '#5aa9e6');
          setTimeout(() => FX.spawnStage(escEl, 'bubble', 280, sink ? 210 : 140, 12, '#ffffff'), 220);
          g.$('.burbujas').style.opacity = '1';
          const targetY = sink ? 202 : (p.v.densidad < 0.3 ? 82 : 95);
          const keys = sink
            ? [{ transform: `translateY(${g.y}px)` }, { transform: 'translateY(115px)', offset: 0.3 }, { transform: `translateY(${targetY}px)` }]
            : [{ transform: `translateY(${g.y}px)` }, { transform: 'translateY(134px)', offset: 0.35 }, { transform: `translateY(${targetY - 12}px)`, offset: 0.65 }, { transform: `translateY(${targetY}px)` }];
          g.el.animate(keys, { duration: 1600, easing: 'ease-out', fill: 'forwards' });
          g.$('.agua-sup').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)', offset: 0.4 }, { transform: 'translateY(0)' }], { duration: 1300 });
          finish(1000);
        },
        run() { g.y = 74; this.drop(); }
      }
    };

    const rig = rigs[eid]; if (!rig) return;
    g.el = svg.querySelector(rig.asa.split(',')[0].trim());
    if (rig.init) rig.init();

    if (autoMode) { rig.run(); return; }

    svg.querySelectorAll(rig.asa).forEach(asa => {
      asa.classList.add('asa');
      asa.addEventListener('pointerdown', ev => {
        if (g.fin || ev.button > 0) return;
        ev.preventDefault();
        try { asa.setPointerCapture(ev.pointerId); } catch (e) {}
        g.activo = true; g.p0 = puntoSVG(svg, ev);
        escEl.classList.add('agarra'); document.documentElement.classList.add('arrastrando');
        if (rig.baja) rig.baja(g.p0);
      });
      asa.addEventListener('pointermove', ev => { if (g.activo && !g.fin) rig.mueve(puntoSVG(svg, ev)); });
      const end = () => {
        document.documentElement.classList.remove('arrastrando');
        if (!g.activo || g.fin) return;
        g.activo = false; escEl.classList.remove('agarra');
        rig.suelta();
      };
      asa.addEventListener('pointerup', end);
      asa.addEventListener('pointercancel', end);
      asa.addEventListener('lostpointercapture', end);
    });

    const autoBtn = escEl.querySelector('[data-a="autoRig"]');
    if (autoBtn) autoBtn.onclick = () => {
      if (g.fin) return;
      rig.run();
    };
  }

  return { SFX, FX, DIB, escenaSVG, estadoFinal, buildSpecimenDefs, swatchStyle, binSVG, attachLabRig, puntoSVG, lim, alAvisar: f => { aviso = f; } };
})();
