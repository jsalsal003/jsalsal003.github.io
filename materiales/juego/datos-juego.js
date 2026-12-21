/* ===========================================================================
   MATERIAL DETECTIVES · datos del juego (se pueden corregir sin tocar el programa)
   Los materiales y sus ensayos salen de ../datos.js, el mismo archivo que usa el Laboratorio.
   CASOS: sos = sospechosos (nombre, objeto y material). En cada partida el programa elige
     un culpable al azar de «culp», así que dos portátiles seguidos no tienen la misma solución.
     Para que un caso tenga solución, dos sospechosos no pueden dar lo mismo en los 7 ensayos
     (tools/pruebas/juego.js lo comprueba).
   PLANTA: a = contenedores que valen · abre = piezas en que se separa al abrirlo.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.JUEGO = {
  casos: [
    { id: 'puerta', es: 'La puerta atascada', en: 'The jammed door',
      txt: { es: 'La puerta del taller no cierra: hay un trocito de algo dentro de la cerradura.', en: 'The workshop door won’t close: there is a tiny piece of something in the lock.' },
      sos: [['Lola', 'llave', 'key', 'acero'], ['Hugo', 'lata', 'can', 'aluminio'], ['Inés', 'regla', 'ruler', 'ps'], ['Omar', 'tapón', 'stopper', 'corcho']], culp: ['acero', 'aluminio', 'ps', 'corcho'] },
    { id: 'pecera', es: 'La pecera turbia', en: 'The cloudy fish tank',
      txt: { es: 'Algo se ha caído en la pecera del pasillo y los peces no se acercan a ese rincón.', en: 'Something fell into the fish tank and the fish are avoiding that corner.' },
      sos: [['Noa', 'canica', 'marble', 'vidrio'], ['Leo', 'bolígrafo', 'pen', 'ps'], ['Sara', 'botella', 'bottle', 'pet'], ['Iván', 'taza', 'mug', 'porcelana'], ['Aya', 'goma', 'eraser', 'goma']], culp: ['vidrio', 'ps', 'pet', 'porcelana', 'goma'] },
    { id: 'apagon', es: 'Apagón en el concierto', en: 'Blackout at the concert',
      txt: { es: 'En mitad del ensayo se fue la luz: un trozo de algo tocó dos cables del amplificador.', en: 'The lights went out during rehearsal: a piece of something touched two amplifier wires.' },
      sos: [['Dani', 'alambre', 'wire', 'cobre'], ['Vera', 'clip', 'paper clip', 'acero'], ['Samu', 'llavero', 'key ring', 'laton'], ['Carla', 'mina', 'pencil lead', 'mina'], ['Teo', 'sacapuntas', 'sharpener', 'magnesio']], culp: ['cobre', 'acero', 'laton', 'mina', 'magnesio'] },
    { id: 'robot', es: 'El robot cojo', en: 'The limping robot',
      txt: { es: 'El robot de la clase no anda recto: lleva un trozo de algo enganchado en la rueda.', en: 'The class robot can’t go straight: something is stuck in its wheel.' },
      sos: [['Mara', 'gomilla', 'rubber band', 'caucho'], ['Pol', 'goma', 'eraser', 'goma'], ['Lina', 'táper', 'lunchbox', 'pp'], ['Yago', 'regla', 'ruler', 'pino'], ['Rita', 'botella', 'bottle', 'pet'], ['Kai', 'caja', 'box', 'carton']], culp: ['caucho', 'goma', 'pp', 'pino', 'pet', 'carton'] },
    { id: 'fregadero', es: 'El fregadero atascado', en: 'The blocked sink',
      txt: { es: 'El fregadero del aula-taller no traga. En el desagüe ha aparecido este trozo.', en: 'The workshop sink is blocked. This piece was in the drain.' },
      sos: [['Nico', 'corcho', 'cork', 'corcho'], ['Alma', 'embalaje', 'packaging', 'eps'], ['Biel', 'caja', 'box', 'carton'], ['Zoe', 'palillo', 'stick', 'pino'], ['Unai', 'tubo', 'pipe', 'pvc'], ['Emma', 'tapón', 'cap', 'pp']], culp: ['corcho', 'eps', 'carton', 'pino', 'pvc', 'pp'] },
    { id: 'raya', es: 'La raya en el examen', en: 'The line on the exam',
      txt: { es: 'Un examen ha aparecido con una raya gris. Quien lo hizo dejó este trozo en la mesa.', en: 'There is a grey line across an exam. Whoever did it left this piece on the desk.' },
      sos: [['Gael', 'mina', 'pencil lead', 'mina'], ['Lucas', 'sacapuntas', 'sharpener', 'magnesio'], ['Irene', 'papel de plata', 'foil', 'aluminio'], ['Saúl', 'trozo de bloque', 'block chip', 'hormigon'], ['Nerea', 'escuadra', 'set square', 'ps'], ['Hana', 'tijeras', 'scissors', 'acero']], culp: ['mina', 'magnesio', 'aluminio', 'hormigon', 'ps', 'acero'] },
    { id: 'trofeo', es: 'El trofeo falso', en: 'The fake trophy',
      txt: { es: 'Seis artesanos hicieron copias pintadas del trofeo, cada uno con su material. Raspamos un trocito: ¿quién hizo esta?', en: 'Six people made painted copies of the trophy, each with a different material. We scraped a piece off: who made this one?' },
      sos: [['Rosa', 'copia', 'copy', 'laton'], ['Blas', 'copia', 'copy', 'cobre'], ['Cloe', 'copia', 'copy', 'acero'], ['Elio', 'copia', 'copy', 'magnesio'], ['Dora', 'copia', 'copy', 'porcelana'], ['Ugo', 'copia', 'copy', 'contrachapado']], culp: ['laton', 'cobre', 'acero', 'magnesio', 'porcelana', 'contrachapado'] },
    { id: 'almacen', es: 'El gran caso del almacén', en: 'The big storeroom case',
      txt: { es: 'Alguien ha desordenado todo el almacén. Nueve sospechosos y una sola muestra.', en: 'Someone has messed up the whole storeroom. Nine suspects and only one sample.' },
      sos: [['Abril', 'canica', 'marble', 'vidrio'], ['Bruno', 'bolígrafo', 'pen', 'ps'], ['Celia', 'botella', 'bottle', 'pet'], ['Diego', 'tapón', 'cap', 'pp'], ['Elsa', 'tubo', 'pipe', 'pvc'], ['Fran', 'gomilla', 'rubber band', 'caucho'], ['Gala', 'caja', 'box', 'carton'], ['Héctor', 'trozo de bloque', 'block chip', 'hormigon'], ['Iria', 'mina', 'pencil lead', 'mina']], culp: ['vidrio', 'ps', 'pet', 'pp', 'pvc', 'caucho', 'carton', 'hormigon', 'mina'] }
  ],

  consignas: {
    luz: ['Gira la linterna hasta que apunte a la muestra', 'Turn the torch until it points at the sample'],
    conductor: ['Sube la muestra hasta las pinzas', 'Push the sample up to the clips'],
    dureza: ['Arrastra el punzón por la muestra', 'Drag the steel point along the sample'],
    doblar: ['Tira hacia abajo y suelta', 'Pull down and let go'],
    aplastar: ['Mantén pulsada la prensa', 'Press and hold the press'],
    iman: ['Acerca el imán a la muestra', 'Move the magnet towards the sample'],
    agua: ['Lleva la muestra hasta el agua', 'Take the sample down to the water']
  },

  /* lo que se dice de la muestra según cada resultado: «It is magnetic» */
  frase: {
    luz: { transparente: ['es transparente', 'it is transparent'], translucido: ['es translúcido', 'it is translucent'], opaco: ['es opaco', 'it is opaque'] },
    conductor: { si: ['conduce la electricidad', 'it conducts electricity'], no: ['es aislante', 'it is an insulator'] },
    dureza: { facil: ['es blando: se raya fácilmente', 'it is soft: it scratches easily'], esfuerzo: ['es bastante duro', 'it is quite hard'], no: ['es muy duro: no se raya', 'it is very hard: it doesn’t scratch'] },
    doblar: { elastico: ['es elástico: vuelve a su forma', 'it is elastic: it goes back to its shape'], plastico: ['es plástico: se queda doblado', 'it is plastic: it stays bent'], rigido: ['es rígido: no se dobla', 'it is rigid: it doesn’t bend'], fragil: ['es frágil: se rompe al doblarlo', 'it is brittle: it breaks when you bend it'] },
    aplastar: { resiste: ['resiste la prensa', 'it resists the press'], deforma: ['se aplasta', 'it gets squashed'], rompe: ['se rompe al aplastarlo', 'it breaks when you crush it'] },
    iman: { si: ['es magnético', 'it is magnetic'], no: ['no es magnético', 'it is not magnetic'] },
    agua: { flota: ['flota', 'it floats'], hunde: ['se hunde', 'it sinks'] }
  },

  planta: {
    turnos: [
      { id: 'manana', es: 'Turno de mañana', en: 'Morning shift', sub: { es: '14 objetos · cinta lenta', en: '14 items · slow belt' }, n: 14, vel: 62, cada: 3.1, abre: false },
      { id: 'tarde', es: 'Turno de tarde', en: 'Afternoon shift', sub: { es: '20 objetos · algunos hay que separarlos', en: '20 items · some must be taken apart' }, n: 20, vel: 84, cada: 2.4, abre: true },
      { id: 'noche', es: 'Turno de noche', en: 'Night shift', sub: { es: '28 objetos · cinta rápida', en: '28 items · fast belt' }, n: 28, vel: 112, cada: 1.8, abre: true }
    ],
    cosas: {
      botella: { es: 'botella de agua', en: 'water bottle', mat: 'pet', a: ['amarillo'] },
      lata: { es: 'lata de refresco', en: 'drink can', mat: 'aluminio', a: ['amarillo'] },
      brik: { es: 'brik de leche', en: 'milk carton', mat: 'brik', a: ['amarillo'] },
      bandeja: { es: 'bandeja de corcho blanco', en: 'polystyrene tray', mat: 'eps', a: ['amarillo'] },
      caja: { es: 'caja de cartón', en: 'cardboard box', mat: 'carton', a: ['azul'] },
      periodico: { es: 'periódico', en: 'newspaper', mat: 'carton', a: ['azul'] },
      vino: { es: 'botella de vidrio', en: 'glass bottle', mat: 'vidrio', a: ['verde'] },
      frasco: { es: 'tarro sin tapa', en: 'jar without lid', mat: 'vidrio', a: ['verde'], dib: 'tarro', sin: 'tapa' },
      tapa: { es: 'tapa de acero', en: 'steel lid', mat: 'acero', a: ['amarillo'], dib: 'tarro', sin: 'tarro' },
      tarro: { es: 'tarro con tapa', en: 'jar with its lid', mat: 'vidrio', a: [], abre: ['frasco', 'tapa'] },
      paquete: { es: 'caja con corcho blanco', en: 'box with polystyrene inside', mat: 'carton', a: [], abre: ['caja', 'bandeja'] },
      taza: { es: 'taza rajada', en: 'cracked mug', mat: 'porcelana', a: ['punto', 'resto'], trampa: { es: 'La porcelana no es vidrio: estropea el reciclado del iglú verde.', en: 'Porcelain is not glass: it spoils the glass recycling.' } },
      cable: { es: 'cable de cargador', en: 'charger cable', mat: 'cobre', a: ['punto'], trampa: { es: 'Los cables son aparatos eléctricos: al punto limpio.', en: 'Cables are electrical waste: take them to the recycling centre.' } },
      silla: { es: 'silla del aula', en: 'classroom chair', mat: 'contrachapado', a: ['punto'] },
      bloque: { es: 'bloque de hormigón', en: 'concrete block', mat: 'hormigon', a: ['punto'] },
      bombilla: { es: 'bombilla', en: 'light bulb', mat: 'vidrio', a: ['punto'], trampa: { es: 'La bombilla lleva metal y electrónica: no va con las botellas de vidrio.', en: 'A light bulb has metal and electronics: it doesn’t go with glass bottles.' } },
      tijeras: { es: 'tijeras viejas', en: 'old scissors', mat: 'acero', a: ['punto', 'resto'], trampa: { es: 'Al amarillo solo van envases, y unas tijeras no son un envase.', en: 'Only packaging goes in yellow, and scissors are not packaging.' } },
      boli: { es: 'bolígrafo gastado', en: 'used pen', mat: 'ps', a: ['resto', 'punto'], trampa: { es: 'Es de plástico, pero no es un envase: al amarillo no va.', en: 'It is plastic, but it is not packaging: it doesn’t go in yellow.' } },
      lapiz: { es: 'lápiz gastado', en: 'used pencil', mat: 'pino', a: ['resto'] },
      sacapuntas: { es: 'sacapuntas metálico', en: 'metal sharpener', mat: 'magnesio', a: ['resto', 'punto'] }
    },
    bolsas: {
      facil: ['botella', 'lata', 'brik', 'caja', 'periodico', 'vino', 'cable', 'silla', 'boli', 'lapiz'],
      todo: ['botella', 'lata', 'brik', 'bandeja', 'caja', 'periodico', 'vino', 'tarro', 'tarro', 'paquete', 'taza', 'cable', 'silla', 'bloque', 'bombilla', 'tijeras', 'boli', 'lapiz', 'sacapuntas']
    }
  },

  rangos: [[0, 'Aprendiz', 'Trainee'], [6, 'Ayudante', 'Assistant'], [15, 'Detective', 'Detective'], [27, 'Inspección', 'Inspector'], [40, 'Jefatura', 'Chief'], [57, 'Leyenda', 'Legend']]
};
