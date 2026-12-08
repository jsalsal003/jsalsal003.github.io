/* ===========================================================================
   LABORATORIO DE MATERIALES · dibujos de los objetos (SVG 200 × 200)
   Cada pieza va en un <g data-p="…"> con el mismo id que en datos.js,
   para poder resaltarla. Solo atributos (sin clases) para poder pasarlos a PNG.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.LABMAT_DIBUJOS = {
  lapiz: `
    <g transform="rotate(-32 100 100)">
      <g data-p="cuerpo"><path d="M44 86h104v28H44z" fill="#ffc83d"/><path d="M44 95.5h104M44 104.5h104" stroke="#d9a21a" stroke-width="1.5"/><path d="M148 86l26 14-26 14z" fill="#ecc896"/></g>
      <g data-p="mina"><path d="M165 95.2l13 4.8-13 4.8z" fill="#3a3d40"/></g>
      <g data-p="anilla"><path d="M28 85h17v30H28z" fill="#c9ced6"/><path d="M33 85v30M39 85v30" stroke="#8d959e" stroke-width="1.5"/></g>
      <g data-p="goma"><path d="M28 86h-8a7 7 0 0 0-7 7v14a7 7 0 0 0 7 7h8z" fill="#f29bb0"/></g>
    </g>`,
  botella: `
    <g data-p="botella"><path d="M86 46h28v10c0 8 22 14 22 34v84c0 7-5 10-12 10H76c-7 0-12-3-12-10V90c0-20 22-26 22-34z" fill="#d8eef5" fill-opacity=".8"/>
      <path d="M64 112h72M64 146h72" stroke="#7fb8cc" stroke-width="2"/><path d="M76 98v68" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><rect x="64" y="118" width="72" height="22" fill="#1f5bd0" opacity=".85"/></g>
    <g data-p="tapon"><rect x="82" y="22" width="36" height="25" rx="3" fill="#1f8a4c"/><path d="M89 22v25M96 22v25M103 22v25M110 22v25" stroke="#14201a" stroke-width="1.2" opacity=".5"/></g>`,
  lata: `
    <g data-p="lata"><path d="M58 40c0-8 84-8 84 0v124c0 8-84 8-84 0z" fill="#d7262c"/>
      <ellipse cx="100" cy="40" rx="42" ry="9" fill="#c9ced6"/><ellipse cx="100" cy="40" rx="34" ry="6" fill="#e3e6ea"/><path d="M92 38h18" stroke="#8d959e" stroke-width="4" stroke-linecap="round"/>
      <path d="M58 60c0 8 84 8 84 0M58 150c0 8 84 8 84 0" fill="none" stroke="#c9ced6" stroke-width="4"/>
      <path d="M72 70v74" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
      <text x="100" y="114" text-anchor="middle" font-family="Big Shoulders Stencil, Arial Narrow, sans-serif" font-weight="900" font-size="28" fill="#fff" stroke="none">COLA</text></g>`,
  tijeras: `
    <g data-p="hojas"><path d="M104 104L176 30l6 6-70 76z" fill="#c9ced6"/><path d="M96 104L176 170l-5 6-79-62z" fill="#aeb5bd"/><circle cx="102" cy="108" r="5" fill="#8d959e"/></g>
    <g data-p="mangos"><path d="M92 112c-12 4-18 4-26 0-14-6-30 2-30 18s16 24 30 16c10-6 16-14 30-22z" fill="#ff6a1f"/><circle cx="56" cy="130" r="9" fill="#fbf8ef"/>
      <path d="M92 100c-12-4-18-6-26-2-14 6-30-2-30-18s16-24 30-16c10 6 16 14 30 22z" fill="#ff6a1f"/><circle cx="56" cy="80" r="9" fill="#fbf8ef"/></g>`,
  cable: `
    <g data-p="funda"><path d="M44 150c20-60 40 10 70-40s50-30 52-70" fill="none" stroke="#14201a" stroke-width="15" stroke-linecap="round"/>
      <path d="M44 150c20-60 40 10 70-40s50-30 52-70" fill="none" stroke="#f3efe4" stroke-width="10" stroke-linecap="round"/>
      <rect x="26" y="150" width="34" height="34" rx="4" fill="#f3efe4"/><rect x="34" y="176" width="18" height="14" fill="#c9ced6"/></g>
    <g data-p="hilos"><path d="M165 42l-6-22M167 42l1-23M169 42l8-20" fill="none" stroke="#c8743a" stroke-width="3.5" stroke-linecap="round"/></g>`,
  boli: `
    <g transform="rotate(-38 100 100)">
      <g data-p="cuerpo"><path d="M30 88h118l8 6v12l-8 6H30z" fill="#e3f1f6" fill-opacity=".85"/><path d="M36 100h112" stroke="#1f5bd0" stroke-width="4"/><rect x="18" y="86" width="16" height="28" rx="3" fill="#1f5bd0"/><path d="M40 82h50v6H40z" fill="#1f5bd0"/></g>
      <g data-p="punta"><path d="M156 93l22 7-22 7z" fill="#d4b048"/><circle cx="179" cy="100" r="2.5" fill="#14201a"/></g>
    </g>`,
  sacapuntas: `
    <g data-p="cuerpo"><path d="M50 70h100v70H50z" fill="#b5bcc4"/><path d="M50 70l14-14h100l-14 14zM150 70l14-14v70l-14 14z" fill="#d6dbe0"/>
      <circle cx="82" cy="105" r="17" fill="#3a3d40"/><circle cx="82" cy="105" r="9" fill="#14201a"/><path d="M60 128h80" stroke="#8d959e" stroke-width="2"/></g>
    <g data-p="cuchilla"><path d="M98 84h42v30H98z" fill="#8d959e"/><path d="M98 114l42-4" stroke="#fbf8ef" stroke-width="2"/><circle cx="128" cy="94" r="4" fill="#d6dbe0"/></g>`,
  tarro: `
    <g data-p="tarro"><path d="M60 58h80v14c10 6 12 14 12 26v68c0 10-6 14-16 14H64c-10 0-16-4-16-14V98c0-12 2-20 12-26z" fill="#bfe3dc" fill-opacity=".75"/>
      <path d="M52 108h96v60H52z" fill="#b3261e" opacity=".75"/><path d="M64 84v86" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <rect x="70" y="120" width="60" height="30" fill="#fbf8ef" stroke-width="1.5"/><text x="100" y="140" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="16" fill="#b3261e" stroke="none">Jam</text></g>
    <g data-p="tapa"><rect x="54" y="30" width="92" height="28" rx="4" fill="#d7262c"/><path d="M54 40h92" stroke="#14201a" stroke-width="1.2" opacity=".4"/><path d="M62 52h76" stroke="#fff" stroke-width="2" opacity=".5"/></g>`,
  taza: `
    <g data-p="taza"><path d="M138 82c26-4 36 10 30 30s-26 22-36 18" fill="none" stroke="#14201a" stroke-width="16" stroke-linecap="round"/>
      <path d="M138 82c26-4 36 10 30 30s-26 22-36 18" fill="none" stroke="#f4f1ea" stroke-width="10" stroke-linecap="round"/>
      <path d="M42 60h104l-8 104c-1 8-6 12-14 12H64c-8 0-13-4-14-12z" fill="#f4f1ea"/><ellipse cx="94" cy="60" rx="52" ry="8" fill="#6b3d1f"/>
      <path d="M56 100h76" stroke="#1f5bd0" stroke-width="5"/><path d="M58 116h72" stroke="#1f5bd0" stroke-width="2"/>
      <path d="M80 44c-6-8 6-12 0-20M104 44c-6-8 6-12 0-20" fill="none" stroke="#8d959e" stroke-width="2" stroke-linecap="round"/></g>`,
  brik: `
    <g data-p="envase"><path d="M56 62l18-28h52l18 28v118H56z" fill="#e9e4d6"/><path d="M144 62H56M74 34l-6 28M126 34l6 28" fill="none" stroke-width="1.5"/>
      <path d="M56 100h88v50H56z" fill="#1f5bd0"/><text x="100" y="132" text-anchor="middle" font-family="Big Shoulders Stencil, Arial Narrow, sans-serif" font-weight="900" font-size="24" fill="#fff" stroke="none">MILK</text>
      <path d="M70 84c8-6 16 6 24 0s16 6 24 0 14 6 20 0" fill="none" stroke="#1f5bd0" stroke-width="2"/></g>
    <g data-p="tapon"><rect x="88" y="40" width="24" height="16" rx="3" fill="#ffd23f"/></g>`,
  silla: `
    <g data-p="estructura" fill="none" stroke-linecap="round"><path d="M64 104L52 182M136 104l12 78M70 104l-4 78M130 104l4 78" stroke="#14201a" stroke-width="7"/>
      <path d="M64 104L52 182M136 104l12 78M70 104l-4 78M130 104l4 78" stroke="#8d959e" stroke-width="3.5"/>
      <path d="M70 100V40M130 100V40" stroke="#14201a" stroke-width="7"/><path d="M70 100V40M130 100V40" stroke="#8d959e" stroke-width="3.5"/></g>
    <g data-p="asiento"><path d="M60 26h80c4 0 6 3 6 6v34c0 3-2 6-6 6H60c-4 0-6-3-6-6V32c0-3 2-6 6-6z" fill="#2f8a4c"/>
      <path d="M54 66c0 3 2 6 6 6h80c4 0 6-3 6-6v-3H54z" fill="#d9b27a"/>
      <path d="M46 96h108c4 0 6 3 4 6l-6 10H48l-6-10c-2-3 0-6 4-6z" fill="#2f8a4c"/><path d="M48 110h104l-2 3H50z" fill="#d9b27a"/>
      <path d="M64 40h72M64 48h60" stroke="#fff" stroke-width="2" opacity=".25"/></g>`,
  bloque: `
    <g data-p="bloque"><path d="M30 86l40-26h100l-40 26z" fill="#c2c2ba"/><path d="M130 86l40-26v74l-40 26z" fill="#8f8f87"/><path d="M30 86h100v74H30z" fill="#a3a39b"/>
      <path d="M52 76l12-8h26l-12 8zM96 76l12-8h26l-12 8z" fill="#5f5f58"/>
      <g fill="#7d7d75" stroke="none"><circle cx="48" cy="104" r="2"/><circle cx="76" cy="128" r="2.4"/><circle cx="104" cy="112" r="1.8"/><circle cx="62" cy="146" r="2"/><circle cx="118" cy="142" r="2.2"/><circle cx="92" cy="96" r="1.6"/><circle cx="150" cy="104" r="2"/><circle cx="156" cy="128" r="1.8"/></g></g>`
};
