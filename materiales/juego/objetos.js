/* ===========================================================================
   MATERIAL DETECTIVES · objetos propios de la planta de reciclaje
   Mismo estilo que los de BANCOS.DIB: 240 × 240, tinta de 2,5, volumen con
   degradados de varios tonos, brillos y sombra en el suelo.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.OBJETOS_PLANTA = (function () {
  'use strict';
  const L = 'stroke="#14201a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  const lin = (id, x2, y2, t) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${t.map(([o, c, a]) => `<stop offset="${o}%" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const sombra = id => `<radialGradient id="${id}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#14201a" stop-opacity=".2"/><stop offset="100%" stop-color="#14201a" stop-opacity="0"/></radialGradient>`;
  // bolitas del corcho blanco: siempre en el mismo sitio, repartidas sin que se note la cuadrícula
  const bolitas = (x0, y0, w, h, n, dx = 0) => Array.from({ length: n }, (_, k) => {
    const a = (k * 0.618034) % 1, b = (k + .5) / n; return `<circle cx="${(x0 + a * w + b * dx).toFixed(1)}" cy="${(y0 + b * h).toFixed(1)}" r="${(1.5 + (k % 3) * .55).toFixed(1)}"/>`; }).join('');
  const carton = p => lin(p + '-f', 0, 1, [[0, '#dcb380'], [45, '#cfa06a'], [100, '#b98650']]) + lin(p + '-s', 1, 0, [[0, '#a87643'], [100, '#8c5f33']]) +
    lin(p + '-t', 1, 0, [[0, '#ecc999'], [100, '#d6ab74']]) + lin(p + '-c', 1, 0, [[0, '#f3e2bd', .95], [50, '#e3c48c', .9], [100, '#cfa768', .95]]);

  const caja = `
    <defs>${carton('g-caj')}${sombra('g-caj-sh')}</defs>
    <ellipse cx="124" cy="209" rx="96" ry="12" fill="url(#g-caj-sh)"/>
    <path d="M32 94h122v108H32Z" fill="url(#g-caj-f)" ${L}/>
    <path d="M154 94l52-34v106l-52 36Z" fill="url(#g-caj-s)" ${L}/>
    <path d="M32 94l54-34h120l-52 34Z" fill="url(#g-caj-t)" ${L}/>
    <path d="M59 77h121" stroke="#9c6f3f" stroke-width="1.8"/><path d="M59 79h121" stroke="#fbe3bb" stroke-width="1.2" opacity=".8"/>
    <path d="M82 94l53-34h22l-53 34v24l-4.4 4-4.4-4-4.4 4-4.4-4-4.4 4Z" fill="url(#g-caj-c)" stroke="#8a6235" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M90 92l49-31" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <path d="M38 99h38M110 99h38" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>
    <path d="M38 124h110M38 146h110M38 168h110M38 190h110" stroke="#8a6235" stroke-width="1" opacity=".22"/>
    <path d="M168 124q0-7 5-10l12-8q5-2 5 4t-5 10l-12 8q-5 2-5-4Z" fill="#4a2f16" ${L}/>
    <path d="M171 126l16-11" stroke="#c69560" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
    <g transform="translate(42,142)"><rect width="50" height="40" rx="1.5" fill="#fbf8ef" stroke="#14201a" stroke-width="1.9"/><path d="M6 8h26M6 14h18" stroke="#55605a" stroke-width="2.2" stroke-linecap="round"/><path d="M7 21v13M10 21v13M14.500 21v13M17 21v13M21.500 21v13M26 21v13M28.500 21v13M33 21v13M36.500 21v13M40 21v13M43 21v13" stroke="#14201a" stroke-width="1.7"/><path d="M38 5h7v7h-7Z" fill="#d7262c"/></g>
    <g fill="none" stroke="#6d4520" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><path d="M114 180v-28M107 159l7-8 7 8M134 180v-28M127 159l7-8 7 8M104 187h40"/></g>`;

  const bandejaPiezas = `
      <path d="M22 100h196l-20 74q-3 10-14 10H56q-11 0-14-10Z" fill="url(#g-ban-f)" ${L}/>
      <path d="M16 92q0-8 8-10l26-22q4-4 10-4h120q6 0 10 4l26 22q8 2 8 10v6q0 6-7 6H23q-7 0-7-6Z" fill="url(#g-ban-r)" ${L}/>
      <path d="M44 88l18-18h116l18 18Z" fill="url(#g-ban-i)" stroke="#14201a" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M62 70l8 14h100l8-14" fill="none" stroke="#a9b8b8" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M22 98h196" stroke="#a9b8b8" stroke-width="1.8" opacity=".8"/>`;
  const bandeja = `
    <defs>${lin('g-ban-f', 0, 1, [[0, '#ffffff'], [40, '#f1f5f3'], [100, '#c3cfcd']])}${lin('g-ban-r', 0, 1, [[0, '#ffffff'], [70, '#f4f8f6'], [100, '#d8e1df']])}${lin('g-ban-i', 0, 1, [[0, '#b9c6c5'], [100, '#e3eae8']])}${sombra('g-ban-sh')}</defs>
    <ellipse cx="120" cy="190" rx="92" ry="11" fill="url(#g-ban-sh)"/>
    ${bandejaPiezas}
    <g fill="none" stroke="#9fb0ae" stroke-width="1.1" opacity=".75">${bolitas(48, 112, 128, 64, 44, 6)}</g>
    <g fill="#fff" opacity=".9">${bolitas(44, 114, 140, 58, 22)}</g>
    <path d="M36 110l15 58" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <path d="M64 62h110" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(120,146)" opacity=".62"><path d="M0-19L18 12H-18Z" fill="none" stroke="#6d7f7c" stroke-width="3" stroke-linejoin="round"/><text y="7" text-anchor="middle" font-family="Martian Mono, monospace" font-size="13" font-weight="800" fill="#6d7f7c">6</text><text y="27" text-anchor="middle" font-family="Martian Mono, monospace" font-size="9" font-weight="800" fill="#6d7f7c">EPS</text></g>`;

  const paquete = `
    <defs>${carton('g-paq')}${lin('g-paq-d', 0, 1, [[0, '#6b4522'], [100, '#4a2f16']])}${lin('g-paq-e', 0, 1, [[0, '#ffffff'], [55, '#eef3f1'], [100, '#bccac8']])}${lin('g-paq-l', 1, 0, [[0, '#d3dddb'], [100, '#aebdbb']])}${sombra('g-paq-sh')}</defs>
    <ellipse cx="122" cy="215" rx="92" ry="11" fill="url(#g-paq-sh)"/>
    <path d="M40 112l46-30h112l-46 30Z" fill="url(#g-paq-d)" ${L}/>
    <path d="M86 82L74 50l110-2 14 34Z" fill="url(#g-paq-s)" ${L}/>
    <path d="M56 104V56l30-20h92v48l-30 26H56Z" fill="url(#g-paq-e)" ${L}/>
    <path d="M148 110V58l30-22v50Z" fill="url(#g-paq-l)" ${L}/>
    <path d="M56 58l30-22h92l-30 22Z" fill="#fff" ${L}/>
    <path d="M88 58l12-9h36l-12 9v18q0 8-8 8h-20q-8 0-8-8Z" fill="#c4d0ce" stroke="#14201a" stroke-width="2.1" stroke-linejoin="round"/><path d="M88 58h36" stroke="#8fa09d" stroke-width="1.6"/>
    <g fill="none" stroke="#9fb0ae" stroke-width="1.1" opacity=".8">${bolitas(61, 66, 22, 34, 12)}${bolitas(128, 66, 15, 34, 10)}</g>
    <path d="M62 64v34M92 41h42" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M40 112h112v94H40Z" fill="url(#g-paq-f)" ${L}/>
    <path d="M152 112l46-30v92l-46 32Z" fill="url(#g-paq-s)" ${L}/>
    <path d="M40 112h112l-10 27H26Z" fill="url(#g-paq-t)" ${L}/><path d="M34 134h103" stroke="#9c6f3f" stroke-width="1.5" opacity=".7"/>
    <path d="M198 82l26 13-44 32-28-15Z" fill="url(#g-paq-t)" ${L}/>
    <path d="M46 116h98" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
    <path d="M46 160h100M46 180h100" stroke="#8a6235" stroke-width="1" opacity=".25"/>
    <g fill="none" stroke="#6d4520" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><path d="M60 152h16q0 15-8 15t-8-15M68 167v18M61 187h14"/><path d="M98 186v-30M91 164l7-8 7 8M118 186v-30M111 164l7-8 7 8M88 193h40"/></g>`;

  const periodico = `
    <defs>${lin('g-per-p', 1, 1, [[0, '#fffdf6'], [60, '#f3eddd'], [100, '#dfd6c0']])}${lin('g-per-b', 1, 0, [[0, '#d9d0ba'], [100, '#b8ad93']])}${lin('g-per-c', 0, 1, [[0, '#8ec3dc'], [60, '#d9e9e4'], [61, '#6f9b72'], [100, '#3f6a4b']])}${lin('g-per-r', 1, 1, [[0, '#c9bfa6'], [45, '#fffdf6'], [100, '#cfc5ad']])}${sombra('g-per-sh')}</defs>
    <ellipse cx="124" cy="214" rx="88" ry="10" fill="url(#g-per-sh)"/>
    <g transform="rotate(-5 120 120)">
      <path d="M66 40l128 6v156l-128 6Z" fill="url(#g-per-b)" ${L}/>
      <path d="M58 36l130 5v160l-130 6Z" fill="#e6ddc8" ${L}/>
      <path d="M190 60v136M194 64v128" stroke="#8d8268" stroke-width="1.2" opacity=".7"/>
      <path d="M46 32h134v142l-28 30H46Z" fill="url(#g-per-p)" ${L}/>
      <path d="M180 174q-18-6-30 2 6 12 2 28Z" fill="url(#g-per-r)" ${L}/>
      <path d="M54 42h118" stroke="#14201a" stroke-width="1.5"/>
      <text x="113" y="64" text-anchor="middle" font-family="Big Shoulders Stencil, Arial Narrow, sans-serif" font-size="25" font-weight="900" letter-spacing="1.500" fill="#14201a">LA GACETA</text>
      <path d="M54 70h118M54 73h118" stroke="#14201a" stroke-width="1.300"/>
      <path d="M55 82h115" stroke="#14201a" stroke-width="6.500"/><path d="M55 93h82" stroke="#14201a" stroke-width="6.500"/>
      <rect x="55" y="103" width="60" height="44" fill="url(#g-per-c)" stroke="#14201a" stroke-width="1.900"/>
      <path d="M55 134l16-17 11 11 9-8 24 18v9H55Z" fill="#4d7a59"/><path d="M71 117l5 5-5 3-5-2Z" fill="#fff"/><circle cx="101" cy="113" r="5" fill="#ffd23f"/>
      <path d="M123 105h48M123 112h48M123 119h42M123 126h48M123 133h46M123 140h48M123 147h30M55 156h54M55 163h54M55 170h48M55 177h54M55 184h50M55 191h30M123 156h48M123 163h40M123 170h30" stroke="#7a7f76" stroke-width="2.100"/>
      <path d="M50 37v160" stroke="#fff" stroke-width="3" opacity=".9"/>
    </g>`;

  const vino = `
    <defs>${lin('g-vin-g', 1, 0, [[0, '#0f4a28'], [16, '#3f9a5e'], [38, '#2a7d48'], [72, '#17592f'], [100, '#0a3a1d']])}${lin('g-vin-l', 1, 0, [[0, '#d9d0b8'], [22, '#fffdf4'], [70, '#f3ecd9'], [100, '#c2b795']])}${lin('g-vin-a', 1, 0, [[0, '#8f6b12'], [35, '#f6d36a'], [100, '#8f6b12']])}${sombra('g-vin-sh')}</defs>
    <ellipse cx="122" cy="224" rx="56" ry="9" fill="url(#g-vin-sh)"/>
    <path d="M107 26h26v44c0 18 27 24 27 52v90c0 7-6 11-13 11H93c-7 0-13-4-13-11v-90c0-28 27-34 27-52Z" fill="url(#g-vin-g)" ${L}/>
    <ellipse cx="120" cy="20" rx="15" ry="5" fill="#0c4122" ${L}/><path d="M105 20v8c0 6 30 6 30 0v-8c0 6-30 6-30 0Z" fill="url(#g-vin-g)" ${L}/><ellipse cx="120" cy="19.500" rx="9" ry="2.600" fill="#062613"/>
    <path d="M84 212q36 12 72 0" fill="none" stroke="#7fd39c" stroke-width="2" opacity=".5"/><path d="M96 219q24-20 48 0" fill="#062613" opacity=".45"/>
    <path d="M80 126q40 9 80 0v64q-40 9-80 0Z" fill="url(#g-vin-l)" stroke="#14201a" stroke-width="2.200" stroke-linejoin="round"/>
    <path d="M81 132q39 9 78 0M81 184q39 9 78 0" fill="none" stroke="url(#g-vin-a)" stroke-width="2.600"/>
    <g stroke-linecap="round"><path d="M98 158q20-16 44-8" fill="none" stroke="#5b6a2c" stroke-width="2.400"/><g fill="#7d9a3a" stroke="#3c4a1a" stroke-width="1.100"><path d="M104 153q-3-9 3-12 5 6-3 12ZM118 147q-1-9 6-10 3 7-6 10ZM132 147q3-8 9-6 0 7-9 6ZM112 151q6 7 1 11-6-4-1-11Z"/></g><ellipse cx="126" cy="156" rx="5" ry="6.500" fill="#4a5a1c" stroke="#2c3710" stroke-width="1.300"/><path d="M124 153v3" stroke="#d9e8a0" stroke-width="1.700"/></g>
    <text x="120" y="180" text-anchor="middle" font-family="Big Shoulders Stencil, Arial Narrow, sans-serif" font-size="17" font-weight="900" letter-spacing="1.500" fill="#14201a">OLIVA</text>
    <path d="M112 34v36c0 18-24 24-25 48" fill="none" stroke="#c8f5d6" stroke-width="4.500" stroke-linecap="round" opacity=".75"/><path d="M87 196v10" stroke="#c8f5d6" stroke-width="4" stroke-linecap="round" opacity=".6"/>
    <path d="M153 116v4M153 196v12" stroke="#c8f5d6" stroke-width="2" stroke-linecap="round" opacity=".45"/>`;

  const bombilla = `
    <defs><radialGradient id="g-bom-v" cx="38%" cy="32%" r="78%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".97"/><stop offset="42%" stop-color="#fff6cf" stop-opacity=".9"/><stop offset="80%" stop-color="#f2dc93" stop-opacity=".88"/><stop offset="100%" stop-color="#c9ad5c" stop-opacity=".92"/></radialGradient>${lin('g-bom-m', 1, 0, [[0, '#5d666f'], [24, '#eef2f5'], [48, '#aab3bc'], [80, '#6f7881'], [100, '#434b53']])}${lin('g-bom-p', 1, 0, [[0, '#b9c1c2'], [30, '#ffffff'], [100, '#9aa5a6']])}${lin('g-bom-f', 0, 1, [[0, '#ffb52e'], [100, '#ff7a1a']])}${sombra('g-bom-sh')}</defs>
    <ellipse cx="122" cy="224" rx="46" ry="8" fill="url(#g-bom-sh)"/>
    <path d="M120 16c36 0 60 26 60 58 0 24-13 37-22 51-5 8-7 14-8 23H90c-1-9-3-15-8-23-9-14-22-27-22-51 0-32 24-58 60-58Z" fill="url(#g-bom-v)" ${L}/>
    <path d="M112 148l3-40h10l3 40Z" fill="#dfe9e8" stroke="#6f7c7a" stroke-width="1.700" stroke-linejoin="round" opacity=".95"/>
    <path d="M116 110L94 98M124 110l22-12M117 108l-8-52M123 108l8-52M94 98l15-42M146 98l-15-42M109 56h22" fill="none" stroke="#7d8790" stroke-width="1.700" stroke-linecap="round"/>
    <g stroke="url(#g-bom-f)" stroke-width="6" stroke-linecap="round"><path d="M96 94l11-32M144 94l-11-32M112.500 66l4.500 32M127.500 66l-4.500 32"/></g>
    <g stroke="#fff2b0" stroke-width="1.700" stroke-linecap="round"><path d="M96 92l10-28M144 92l-10-28M113 69l4 26M127 69l-4 26"/></g>
    <path d="M74 84c-6-26 10-48 32-54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".95"/><path d="M79 101q3 6 7 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M168 66q4 24-14 44" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".6"/>
    <path d="M86 146h68l-3 17q-31 7-62 0Z" fill="url(#g-bom-p)" ${L}/><path d="M92 154h56" stroke="#8d9899" stroke-width="1.500"/>
    <path d="M92 164q28 6 56 0v38q0 5-5 6l-12 5h-22l-12-5q-5-1-5-6Z" fill="url(#g-bom-m)" ${L}/>
    <path d="M90 172q30 9 60 1M90 183q30 9 60 1M90 194q30 9 60 1" fill="none" stroke="#14201a" stroke-width="2.200" stroke-linecap="round"/><path d="M93 176q27 7 54 1M93 187q27 7 54 1M93 198q27 7 54 1" fill="none" stroke="#fff" stroke-width="1.500" opacity=".6"/>
    <path d="M108 211h24l-5 9h-14Z" fill="#26302b" ${L}/><path d="M113 219h14v3q-7 4-14 0Z" fill="#d4b048" stroke="#14201a" stroke-width="1.700"/>`;

  return { caja, bandeja, paquete, periodico, vino, bombilla };
})();
