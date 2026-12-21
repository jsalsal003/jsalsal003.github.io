/* ===========================================================================
   MATERIAL DETECTIVES · Inventos: eliges el material y se ve lo que pasaría de verdad
   Cada invento: opc = materiales de la estantería · vale(m) = ¿funciona? · dibujo(m, f) = escena SVG (en dibujos-inventos.js)
   (f = relleno del material) · prueba(c, m) = animación; devuelve la explicación { es, en }
   claves = motivos entre los que elegir después («funciona porque…»), con ok en el correcto.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.INVENTOS = (function () {
  'use strict';
  const D = k => window.LABMAT.materiales[k];
  const Nom = m => m.es.replace(/\s*\(.*\)\s*$/, ''), nom = m => /^[A-Z]{2}/.test(m.es) ? Nom(m) : Nom(m).charAt(0).toLowerCase() + Nom(m).slice(1);
  const El = m => /^(aleac|mader|porce|mina|goma)/.test(nom(m)) ? 'La ' + nom(m) : 'El ' + nom(m), nomE = m => m.en.replace(/\s*\(.*\)\s*$/, '');
  const low = m => /^[A-Z]{2}/.test(m.en) ? nomE(m) : nomE(m).toLowerCase();
  // viga entre dos apoyos que se comba «s» píxeles en el centro
  const viga = (x0, x1, y, h, s) => `M${x0} ${y}Q${(x0 + x1) / 2} ${y + s * 2} ${x1} ${y}V${y + h}Q${(x0 + x1) / 2} ${y + h + s * 2} ${x0} ${y + h}Z`;

  return [
    { id: 'balsa', es: 'La balsa del pato', en: 'The duck’s raft', opc: ['acero', 'pino', 'pet', 'carton', 'porcelana', 'corcho'],
      txt: { es: 'Este pato no quiere mojarse. Haz una balsa que llegue a la otra orilla.', en: 'This duck doesn’t want to get wet. Build a raft that reaches the other side.' },
      vale: m => m.densidad < 1 && m !== D('carton'),
      claves: [{ es: 'es menos denso que el agua', en: 'it is less dense than water', ok: 1 }, { es: 'es muy duro', en: 'it is very hard' }, { es: 'es aislante', en: 'it is an insulator' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.balsa(m, f),
      async prueba(c, m) {
        const flota = m.densidad < 1, papel = m === D('carton'), hasta = papel ? 190 : 350;
        if (!flota) {
          c.SFX.waterSplash(true); c.fx('droplet', 98, 190, 18, '#5aa9e6');
          c.anim('.balsa', [{ transform: 'none' }, { transform: 'translateY(96px) rotate(8deg)' }], 1300);
          await c.anim('.pato', [{ transform: 'none' }, { transform: 'translateY(30px)', offset: .4 }, { transform: 'translate(-22px,14px) rotate(-10deg)' }], 1400);
          return { es: `La balsa de ${nom(m)} tiene ${String(m.densidad).replace('.', ',')} g/cm³: es más densa que el agua (1 g/cm³) y se hunde. El pato, nadando.`, en: `At ${m.densidad} g/cm³ it is denser than water, so it sinks.` };
        }
        c.SFX.waterSplash(false);
        const bob = x => [0, .25, .5, .75, 1].map((o, i) => ({ transform: `translate(${x * o}px,${i % 2 ? -5 : 2}px) rotate(${i % 2 ? 2 : -2}deg)` }));
        c.anim('.pato', bob(hasta), papel ? 1500 : 2300); await c.anim('.balsa', bob(hasta), papel ? 1500 : 2300);
        if (papel) {
          c.SFX.waterSplash(true);
          c.anim('.balsa', [{ transform: `translate(${hasta}px,2px)`, filter: 'none' }, { transform: `translate(${hasta}px,80px) skewX(16deg)`, filter: 'brightness(.6)' }], 1200);
          await c.anim('.pato', [{ transform: `translate(${hasta}px,2px)` }, { transform: `translate(${hasta + 20}px,16px) rotate(8deg)` }], 1200);
          return { es: 'El cartón flota al principio, pero se empapa y se deshace a mitad de camino.', en: 'Cardboard floats at first, but it soaks up water and falls apart halfway.' };
        }
        c.fx('star', 470, 150, 10, '#ffd23f');
        return { es: 'Flota todo el camino. ¡El pato llega seco!', en: 'It floats all the way. The duck stays dry!' };
      } },

    { id: 'puente', es: 'El puente del camión', en: 'The truck bridge', opc: ['carton', 'hormigon', 'acero', 'caucho', 'ps', 'pino'],
      txt: { es: 'El camión tiene que cruzar el barranco. Solo hay sitio para una plancha, sin columnas.', en: 'The truck must cross the gap. There is only room for one plank, with no columns.' },
      vale: m => m.aplastar === 'resiste' && m.doblar !== 'fragil',
      claves: [{ es: 'aguanta el peso sin romperse ni doblarse demasiado', en: 'it holds the weight without breaking or bending too much', ok: 1 }, { es: 'es muy blando', en: 'it is very soft' }, { es: 'es menos denso que el agua', en: 'it is less dense than water' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.puente(m, f),
      async prueba(c, m) {
        const fr = m.doblar === 'fragil', bl = m.aplastar === 'deforma' && !fr, cam = c.$('.camion'), v = c.$('.viga');
        const S = bl ? 34 : fr ? 3 : m.doblar === 'elastico' ? 5 : 2;
        const alto = (x, s) => { const u = (x + 60 - 132) / 296; return u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u) * s; };
        const fin = bl || fr ? 215 : 430;
        c.SFX.pressHiss();
        await c.tween(bl || fr ? 1500 : 2500, t => { const x = t * fin, u = Math.max(0, Math.min(1, (x + 60 - 132) / 296)), s = S * Math.sin(Math.PI * u); v.setAttribute('d', viga(132, 428, 168, 15, s)); cam.style.transform = `translate(${x}px,${alto(x, s)}px)`; });
        if (fr) {
          c.SFX.brittleSnap(); c.shake(); c.fx('shard', 280, 172, 24, m.color);
          c.$('.entera').style.opacity = 0; c.$('.rota').style.opacity = 1;
          c.anim('.ri', [{ transform: 'none' }, { transform: 'rotate(38deg)' }], 600, { origen: '140px 176px' }); c.anim('.rd', [{ transform: 'none' }, { transform: 'rotate(-38deg)' }], 600, { origen: '420px 176px' });
          await c.anim('.camion', [{ transform: `translate(${fin}px,2px)` }, { transform: `translate(${fin + 10}px,124px) rotate(16deg)` }], 750);
          c.SFX.waterSplash(true); c.fx('droplet', 280, 270, 22, '#5aa9e6');
          return m === D('hormigon') ? { es: 'Sorpresa: el hormigón aguanta muchísimo si lo aplastas, pero al doblarse se parte. Por eso los puentes llevan barras de acero por dentro.', en: 'Surprise! Concrete is strong when you crush it, but it breaks when it bends. That is why bridges have steel bars inside.' }
            : { es: `${El(m)} es frágil: se parte de golpe con el peso.`, en: `${nomE(m)} is brittle: it snaps under the weight.` };
        }
        if (bl) {
          c.SFX.bendCreak();
          const y0 = alto(fin, S), s0 = S * Math.sin(Math.PI * Math.min(1, (fin - 72) / 296));
          await c.tween(900, t => { v.setAttribute('d', viga(132, 428, 168, 15, s0 + t * 26)); cam.style.transform = `translate(${fin}px,${y0 + t * 40}px) rotate(${t * 9}deg)`; });
          await c.anim('.camion', [{ transform: `translate(${fin}px,${y0 + 40}px) rotate(9deg)` }, { transform: `translate(${fin + 14}px,134px) rotate(22deg)` }], 500);
          c.SFX.waterSplash(true); c.fx('droplet', 290, 270, 22, '#5aa9e6');
          return { es: `La plancha de ${nom(m)} se comba y el camión acaba en el agua.`, en: `The ${low(m)} plank bends too much and the truck falls into the water.` };
        }
        c.fx('star', 480, 130, 10, '#ffd23f');
        return { es: 'La plancha casi no se mueve y el camión cruza.', en: 'The plank hardly moves and the truck gets across.' };
      } },

    { id: 'faro', es: 'El faro apagado', en: 'The dark lighthouse', opc: ['pvc', 'mina', 'vidrio', 'cobre', 'pino', 'laton'],
      txt: { es: 'Falta un trozo de cable y el faro no luce. Viene un barco. ¿Con qué cierras el circuito?', en: 'A piece of wire is missing and the lighthouse is off. A ship is coming. What closes the circuit?' },
      vale: m => m.conductor === 'si' && !m.poco,
      claves: [{ es: 'conduce la electricidad', en: 'it conducts electricity', ok: 1 }, { es: 'flota en el agua', en: 'it floats on water' }, { es: 'es un metal magnético', en: 'it is a magnetic metal' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.faro(m, f),
      async prueba(c, m) {
        const si = m.conductor === 'si', poco = !!m.poco;
        await c.anim('.puenteC', [{ transform: 'translateY(-62px)' }, { transform: 'none' }], 450);
        c.SFX.electricHum(si);
        if (si) { c.fx('spark', 478, 150, 14, '#ffd23f'); c.$('.lampara').setAttribute('fill', poco ? '#a08a3a' : '#ffd23f'); c.$('.luz').style.opacity = poco ? .14 : .62; }
        if (si && !poco) {
          c.anim('.luz', [{ transform: 'rotate(5deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(5deg)' }], 2400, { origen: '420px 82px' });
          await c.anim('.barco', [{ transform: 'none' }, { transform: 'translateX(78px)', offset: .45 }, { transform: 'translate(20px,30px) scale(1.15)' }], 2400, { origen: '46px 240px' });
          return { es: 'El circuito se cierra, el faro luce y el barco esquiva las rocas.', en: 'The circuit is closed, the lighthouse shines and the ship avoids the rocks.' };
        }
        await c.anim('.barco', [{ transform: 'none' }, { transform: 'translateX(118px)' }], 1700);
        c.SFX.brittleSnap(); c.shake(); c.fx('shard', 200, 238, 16, '#d7262c');
        await c.anim('.barco', [{ transform: 'translateX(118px)' }, { transform: 'translate(112px,26px) rotate(-20deg)' }], 700, { origen: '46px 240px' });
        return poco ? { es: 'La mina de lápiz conduce, pero poco: el faro casi no luce y el barco no lo ve a tiempo.', en: 'Pencil lead conducts, but only a little: the light is too dim.' }
          : { es: `${Nom(m)}: es aislante. La corriente no pasa, el faro sigue apagado y… ¡crac!`, en: `${nomE(m)} is an insulator. No current, no light… crash!` };
      } },

    { id: 'vitrina', es: 'La vitrina a prueba de balón', en: 'The ball-proof display case', opc: ['vidrio', 'acero', 'pp', 'pet', 'ps', 'contrachapado'],
      txt: { es: 'La copa del colegio está junto al patio. Hay que verla bien… y que aguante un balonazo.', en: 'The school cup is next to the playground. People must see it well… and it must survive a ball.' },
      vale: m => m.luz === 'transparente' && m.doblar !== 'fragil',
      claves: [{ es: 'es transparente y no es frágil', en: 'it is transparent and it is not brittle', ok: 1 }, { es: 'es transparente y conduce', en: 'it is transparent and it conducts' }, { es: 'es muy duro y no se raya', en: 'it is very hard and it doesn’t scratch' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.vitrina(m, f),
      async prueba(c, m) {
        if (m.luz !== 'transparente') {
          c.SFX.buzzWrong(); c.$('.duda').setAttribute('opacity', 1);
          await c.anim('.gente', [{ transform: 'none' }, { transform: 'translateX(26px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(20px)' }], 1300);
          return m.luz === 'translucido' ? { es: 'El polipropileno es translúcido: pasa algo de luz, pero la copa no se distingue.', en: 'Polypropylene is translucent: some light gets through, but you can’t see the cup clearly.' }
            : { es: `${Nom(m)}: es opaco. Muy resistente, pero nadie ve la copa.`, en: `${nomE(m)} is opaque. Nobody can see the cup.` };
        }
        await c.anim('.balon', [{ transform: 'none' }, { transform: 'translate(130px,-120px) rotate(200deg)', offset: .5 }, { transform: 'translate(246px,-36px) rotate(400deg)' }], 850);
        if (m.doblar === 'fragil') {
          c.SFX.brittleSnap(); c.shake(); c.fx('shard', 340, 165, 34, '#bfe3dc'); c.$('.panel').style.opacity = 0;
          c.anim('.balon', [{ transform: 'translate(246px,-36px)' }, { transform: 'translate(300px,-30px)', offset: .3 }, { transform: 'translate(270px,33px)' }], 900);
          await c.anim('.copa', [{ transform: 'none' }, { transform: 'rotate(24deg) translate(26px,6px)' }], 700, { origen: '370px 250px' });
          return { es: `${El(m)} deja ver la copa, pero es frágil: un balonazo y a barrer cristales.`, en: `You can see through ${low(m)}, but it is brittle: one ball and it shatters.` };
        }
        c.SFX.bendCreak(); c.fx('star', 292, 165, 8, '#ffd23f');
        c.anim('.panel', [{ transform: 'none' }, { transform: 'scaleX(.96) translateX(14px)' }, { transform: 'none' }], 420);
        await c.anim('.balon', [{ transform: 'translate(246px,-36px)' }, { transform: 'translate(150px,-70px)', offset: .5 }, { transform: 'translate(70px,33px)' }], 900);
        return { es: 'Se ve la copa y el balón rebota.', en: 'You can see the cup and the ball bounces off.' };
      } },

    { id: 'grua', es: 'La grúa imán', en: 'The magnet crane', opc: ['aluminio', 'cobre', 'pp', 'laton', 'magnesio', 'acero'],
      txt: { es: 'La grúa solo tiene un imán, sin gancho. ¿De qué hacemos la caja para que pueda levantarla?', en: 'The crane has a magnet and no hook. What should the box be made of so it can lift it?' },
      vale: m => m.iman === 'si',
      claves: [{ es: 'es magnético: el imán lo atrae', en: 'it is magnetic: the magnet attracts it', ok: 1 }, { es: 'es un metal, y todos los metales son magnéticos', en: 'it is a metal, and all metals are magnetic' }, { es: 'conduce la electricidad', en: 'it conducts electricity' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.grua(m, f),
      async prueba(c, m) {
        const cable = c.$('.cable'), iman = c.$('.iman'), caja = c.$('.cajaG'), carro = c.$('.carro'), si = m.iman === 'si';
        const pon = (x, y) => { cable.setAttribute('d', `M220 60V${104 + y}`); iman.style.transform = `translateY(${y}px)`; carro.style.transform = `translateX(${x}px)`; };
        await c.tween(800, t => pon(0, 76 * t));
        if (si) { c.SFX.magnetClank(); c.shake(); c.fx('spark', 220, 206, 12, '#7fe0ff'); } else await c.espera(250);
        await c.tween(800, t => { pon(0, 76 - 60 * t); if (si) caja.style.transform = `translateY(${-60 * t}px)`; });
        await c.tween(1100, t => { pon(230 * t, 16); if (si) caja.style.transform = `translate(${230 * t}px,-60px)`; });
        if (!si) { c.SFX.buzzWrong(); return m.grupo === 'metal' ? { es: `¡Ojo! ${El(m)} es un metal, pero el imán no hace nada. No todos los metales son magnéticos: el hierro y el acero, sí.`, en: `Careful! ${nomE(m)} is a metal, but the magnet doesn’t attract it. Not all metals are magnetic: iron and steel are.` } : { es: `El imán no atrae este material (${nom(m)}): la caja ni se mueve.`, en: `The magnet doesn’t attract ${low(m)}.` }; }
        await c.tween(600, t => { pon(230, 16 + 34 * t); caja.style.transform = `translate(230px,${-60 + 34 * t}px)`; });
        c.SFX.binLid();
        return { es: '¡Clanc! El imán agarra la caja y la deja en el camión.', en: 'Clang! The magnet grabs the box and puts it on the truck.' };
      } },

    { id: 'mango', es: 'El destornillador del robot', en: 'The robot’s screwdriver', opc: ['cobre', 'pp', 'aluminio', 'porcelana', 'acero', 'pvc'],
      txt: { es: 'Este robot arregla enchufes y ya se le ha caído la herramienta dos veces. ¿De qué hacemos el mango?', en: 'This robot fixes sockets, and it has dropped its tool twice. What should the handle be made of?' },
      vale: m => m.conductor === 'no' && m.doblar !== 'fragil',
      claves: [{ es: 'es aislante y no se rompe al caer', en: 'it is an insulator and it doesn’t break when it falls', ok: 1 }, { es: 'conduce bien la electricidad', en: 'it conducts electricity well' }, { es: 'es muy denso y pesado', en: 'it is very dense and heavy' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.mango(m, f),
      async prueba(c, m) {
        if (m.doblar === 'fragil') {
          await c.anim('.herr', [{ transform: 'none' }, { transform: 'translateY(76px) rotate(4deg)' }], 520);
          c.SFX.brittleSnap(); c.shake(); c.fx('shard', 300, 246, 26, m.color); c.$('.herr').style.opacity = .25; await c.espera(700);
          return { es: 'La porcelana es aislante, sí, pero es frágil: se cae una vez y el mango se hace añicos.', en: 'Porcelain is an insulator, but it is brittle: one fall and the handle breaks.' };
        }
        await c.anim('.herr', [{ transform: 'none' }, { transform: 'translateX(-34px)' }], 600);
        c.$('.robot').style.transform = 'translateX(-34px)'; c.fx('spark', 134, 164, 16, '#ffd23f');
        if (m.conductor === 'si') {
          c.SFX.electricHum(true); c.shake(); document.querySelectorAll('.ojo').forEach(o => o.setAttribute('fill', '#ffd23f')); c.$('.boca').setAttribute('d', 'M414 84l6-6 6 6 6-6 6 6 6-6 6 6');
          for (let k = 0; k < 4; k++) { c.fx('spark', 330 - k * 40, 160, 12, '#7fe0ff'); await c.anim('.robot', [{ transform: 'translateX(-34px)' }, { transform: 'translate(-26px,-8px) rotate(3deg)' }, { transform: 'translate(-42px,4px) rotate(-3deg)' }, { transform: 'translateX(-34px)' }], 260); }
          return { es: `${El(m)} conduce la electricidad: la corriente pasa por el mango y… ¡calambrazo!`, en: `${nomE(m)} conducts electricity: the current goes through the handle and… zap!` };
        }
        c.$('.boca').setAttribute('d', 'M414 78q18 14 36 0'); c.SFX.stampOk(); await c.espera(700);
        return { es: 'Saltan chispas en el enchufe, pero al robot no le llega nada.', en: 'There are sparks in the socket, but the robot is safe.' };
      } },

    { id: 'dron', es: 'El dron repartidor', en: 'The delivery drone', opc: ['acero', 'eps', 'magnesio', 'laton', 'carton', 'hormigon'],
      txt: { es: 'El chasis del dron tiene que pesar poco y aguantar el aterrizaje con el paquete.', en: 'The drone’s frame must be light and survive landing with the parcel.' },
      vale: m => m.densidad < 3 && m.aplastar === 'resiste' && m.doblar !== 'fragil',
      claves: [{ es: 'es ligero y resistente', en: 'it is light and strong', ok: 1 }, { es: 'es ligero y transparente', en: 'it is light and transparent' }, { es: 'es denso y magnético', en: 'it is dense and magnetic' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.dron(m, f),
      async prueba(c, m) {
        c.$('.helices').classList.add('gira'); c.SFX.pressHiss();
        if (m.densidad >= 2.3) {
          for (let k = 0; k < 3; k++) { c.SFX.bendCreak(); await c.anim('.dron', [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-2deg)' }, { transform: 'none' }], 480); }
          c.$('.helices').classList.remove('gira'); c.SFX.buzzWrong();
          return { es: `Con ${String(m.densidad).replace('.', ',')} g/cm³, el chasis de ${nom(m)} pesa demasiado: el dron ni despega.`, en: `At ${String(m.densidad)} g/cm³ the frame is too heavy: the drone can’t take off.` };
        }
        await c.anim('.dron', [{ transform: 'none' }, { transform: 'translate(40px,-150px)', offset: .4 }, { transform: 'translate(340px,-150px)', offset: .8 }, { transform: 'translate(340px,-116px)' }], 2300);
        if (m.aplastar !== 'resiste' || m.doblar === 'fragil') {
          c.SFX.brittleSnap(); c.shake(); c.fx('shard', 470, 96, 20, m.color); c.$('.helices').classList.remove('gira');
          c.anim('.chasis', [{ transform: 'none' }, { transform: 'scaleY(.35) skewX(20deg)' }], 350, { origen: '130px 216px' });
          await c.anim('.helices', [{ transform: 'none' }, { transform: 'translateY(22px) rotate(8deg)' }], 500, { origen: '130px 190px' });
          return { es: `${El(m)} pesa poquísimo y vuela genial, pero no aguanta el aterrizaje.`, en: `${nomE(m)} is very light and flies well, but it can’t survive the landing.` };
        }
        c.SFX.stampOk(); c.fx('star', 470, 110, 12, '#ffd23f');
        return { es: 'Despega, vuela y aterriza entero. ¡Paquete entregado!', en: 'It takes off, flies and lands in one piece. Parcel delivered!' };
      } },

    { id: 'parachoques', es: 'El coche de choque', en: 'The bumper car', opc: ['vidrio', 'aluminio', 'caucho', 'carton', 'porcelana', 'goma'],
      txt: { es: 'Este coche va a chocar todo el rato. El parachoques tiene que quedar como nuevo cada vez.', en: 'This car will crash all the time. The bumper must be as good as new after every crash.' },
      vale: m => m.doblar === 'elastico',
      claves: [{ es: 'es elástico: vuelve a su forma', en: 'it is elastic: it goes back to its shape', ok: 1 }, { es: 'es plástico: se queda deformado', en: 'it is plastic: it stays deformed' }, { es: 'es muy duro: no se raya', en: 'it is very hard: it doesn’t scratch' }],
      dibujo: (m, f) => window.DIBUJOS_INVENTOS.parachoques(m, f),
      async prueba(c, m) {
        const o = { origen: '188px 208px' };
        await c.anim('.coche', [{ transform: 'none' }, { transform: 'translateX(252px)' }], 800, { curva: 'ease-in' });
        c.shake();
        if (m.doblar === 'fragil') {
          c.SFX.brittleSnap(); c.fx('shard', 460, 208, 28, m.color); c.$('.para').style.opacity = 0;
          await c.anim('.coche', [{ transform: 'translateX(252px)' }, { transform: 'translateX(276px)', offset: .15 }, { transform: 'translateX(180px)' }], 900);
          return { es: `El parachoques de ${nom(m)} es frágil: en el primer golpe, a la basura.`, en: `${nomE(m)} is brittle: the bumper breaks in the first crash.` };
        }
        c.SFX.bendCreak(); const el = m.doblar === 'elastico';
        c.anim('.para', el ? [{ transform: 'none' }, { transform: 'scale(.3,1.2)', offset: .2 }, { transform: 'scale(1.15,.95)', offset: .5 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scale(.32,1.15)', offset: .25 }, { transform: 'scale(.4,1.1)' }], 700, o);
        await c.anim('.coche', [{ transform: 'translateX(252px)' }, { transform: 'translateX(274px)', offset: .2 }, { transform: `translateX(${el ? 90 : 215}px)` }], 1000);
        if (!el) return { es: `${El(m)} no se rompe, pero se queda abollado: su deformación es plástica.`, en: `${nomE(m)} doesn’t break, but it stays bent: its deformation is plastic.` };
        c.anim('.para', [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 300, o); c.fx('star', 300, 200, 10, '#ffd23f');
        return { es: 'Se aplasta, rebota y vuelve a su forma. ¡Otra vuelta!', en: 'It squashes, bounces and goes back to its shape. Another round!' };
      } }
  ];
})();
