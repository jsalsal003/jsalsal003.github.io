/* ===========================================================================
   LABORATORIO DE MATERIALES · datos
   Este archivo se puede corregir sin tocar el programa (app.js).
   Reglas para editarlo:
     - Cada texto va en inglés (en) y en español (es).
     - Los valores de los ensayos tienen que ser uno de los «resultados» de ENSAYOS:
         luz:       'transparente' | 'translucido' | 'opaco'
         conductor: 'si' | 'no'
         dureza:    'facil' (se raya fácilmente) | 'esfuerzo' (se raya con esfuerzo) | 'no' (no se raya)
         doblar:    'elastico' | 'plastico' | 'rigido' (no se dobla con los dedos) | 'fragil'
         porGrosor: true = en tira fina se dobla y vuelve, pero una pieza gruesa no se dobla con los dedos: al doblar valen «elástico» y «rígido»
         aplastar:  'resiste' | 'deforma' | 'rompe'
         iman:      'si' | 'no'
         densidad:  número en g/cm³ (menos de 1 → flota; 1 o más → se hunde)
     - fin: contenedores donde puede ir (vale cualquiera de la lista):
         'amarillo' | 'azul' | 'verde' | 'punto' (punto limpio) | 'resto' | 'reutilizar'
     - Una pieza de un objeto puede sobrescribir cualquier valor de su material
       (por ejemplo, un tapón de PP de color es opaco aunque el PP sea translúcido).
   Natural / artificial (SM Revuela 2.º, págs. 52 y 54): natural = materia prima sin
   transformar; todo lo que ha transformado el ser humano es artificial.
   © 2026 Juan Salguero Salguero · CC BY-NC-SA 4.0
   =========================================================================== */
window.LABMAT = {

  /* ---------------- grupos de materiales ---------------- */
  grupos: {
    metal:     { en: 'Metals', es: 'Metales', uno: { en: 'a metal', es: 'un metal' }, color: '#8d9aa8',
                 pista: { en: 'Shiny, cold to the touch, and it conducts electricity.', es: 'Brilla, está frío al tocarlo y conduce la electricidad.' } },
    ceramico:  { en: 'Ceramics', es: 'Cerámicos', uno: { en: 'a ceramic', es: 'un cerámico' }, color: '#d98b5f',
                 pista: { en: 'Made from clay or sand baked in an oven: hard but it breaks easily.', es: 'Se hace con arcilla o arena cocida en un horno: duro, pero se rompe.' } },
    polimero:  { en: 'Polymers (plastics)', es: 'Polímeros (plásticos)', uno: { en: 'a polymer (plastic)', es: 'un polímero (plástico)' }, color: '#3aa0c8',
                 pista: { en: 'Usually made from petroleum: light, insulating and easy to shape.', es: 'Casi siempre sale del petróleo: ligero, aislante y fácil de moldear.' } },
    compuesto: { en: 'Composites', es: 'Compuestos', uno: { en: 'a composite', es: 'un compuesto' }, color: '#7b8f4a',
                 pista: { en: 'A mix of two or more different materials working together.', es: 'Es una mezcla de dos o más materiales distintos que trabajan juntos.' } },
    madera:    { en: 'Wood and wood products', es: 'Madera y derivados', uno: { en: 'a wood product', es: 'madera o un derivado' }, color: '#b8843f',
                 pista: { en: 'It comes from trees: wood, paper, cardboard, cork…', es: 'Viene de los árboles: madera, papel, cartón, corcho…' } }
  },

  /* ---------------- origen de la materia prima ---------------- */
  origenes: {
    animal:  { en: 'Animal', es: 'Animal', icono: '🐑', pista: { en: 'From animals: wool, leather, silk…', es: 'De los animales: lana, cuero, seda…' } },
    vegetal: { en: 'Plant', es: 'Vegetal', icono: '🌳', pista: { en: 'From plants: wood, cotton, latex, cellulose…', es: 'De las plantas: madera, algodón, látex, celulosa…' } },
    mineral: { en: 'Mineral', es: 'Mineral', icono: '⛰️', pista: { en: 'From the ground: rocks, ores, sand, clay, petroleum…', es: 'Del suelo: rocas, minerales, arena, arcilla, petróleo…' } }
  },

  /* ---------------- materiales ---------------- */
  materiales: {
    aluminio: { en: 'Aluminium', es: 'Aluminio', grupo: 'metal', mp: { en: 'bauxite', es: 'bauxita' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', dureza: 'facil', doblar: 'plastico', aplastar: 'deforma', iman: 'no', densidad: 2.7, fin: ['punto'], color: '#c9ced6',
      pista: { en: 'A light, shiny grey metal. Drink cans are made of it.', es: 'Un metal gris, brillante y ligero. Las latas de refresco son de él.' } },
    acero: { en: 'Steel', es: 'Acero', grupo: 'metal', mp: { en: 'iron ore', es: 'mineral de hierro' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', dureza: 'esfuerzo', doblar: 'elastico', porGrosor: true, aplastar: 'resiste', iman: 'si', densidad: 7.8, fin: ['punto'], color: '#8d959e',
      pista: { en: 'A strong, heavy grey metal. A magnet sticks to it.', es: 'Un metal gris, fuerte y pesado. Los imanes se pegan a él.' } },
    cobre: { en: 'Copper', es: 'Cobre', grupo: 'metal', mp: { en: 'copper ore', es: 'mineral de cobre' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', dureza: 'facil', doblar: 'plastico', aplastar: 'deforma', iman: 'no', densidad: 8.9, fin: ['punto'], color: '#c8743a',
      pista: { en: 'A reddish metal. It is inside electric cables.', es: 'Un metal rojizo. Está dentro de los cables eléctricos.' } },
    laton: { en: 'Brass', es: 'Latón', grupo: 'metal', mp: { en: 'copper and zinc', es: 'cobre y cinc' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', dureza: 'esfuerzo', doblar: 'plastico', aplastar: 'resiste', iman: 'no', densidad: 8.5, fin: ['punto'], color: '#d4b048',
      pista: { en: 'A golden-yellow metal, a mix of copper and zinc.', es: 'Un metal amarillo dorado, mezcla de cobre y cinc.' } },
    magnesio: { en: 'Magnesium alloy', es: 'Aleación de magnesio', grupo: 'metal', mp: { en: 'dolomite and seawater', es: 'dolomita y agua de mar' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', dureza: 'facil', doblar: 'rigido', aplastar: 'resiste', iman: 'no', densidad: 1.8, fin: ['resto', 'punto'], color: '#b5bcc4',
      pista: { en: 'The lightest metal you can build with. Metal pencil sharpeners are made of it.', es: 'El metal más ligero para fabricar cosas. Los sacapuntas metálicos son de él.' } },
    vidrio: { en: 'Glass', es: 'Vidrio', grupo: 'ceramico', mp: { en: 'silica sand', es: 'arena de sílice' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'transparente', conductor: 'no', dureza: 'no', doblar: 'fragil', noSeDobla: true, aplastar: 'rompe', iman: 'no', densidad: 2.5, fin: ['verde'], color: '#bfe3dc',
      pista: { en: 'Hard and transparent, made by melting sand. It breaks easily.', es: 'Duro y transparente, se hace fundiendo arena. Se rompe con facilidad.' } },
    porcelana: { en: 'Porcelain', es: 'Porcelana', grupo: 'ceramico', mp: { en: 'clay and kaolin', es: 'arcilla y caolín' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'no', doblar: 'fragil', noSeDobla: true, aplastar: 'rompe', iman: 'no', densidad: 2.4, fin: ['punto', 'resto'], color: '#f4f1ea',
      pista: { en: 'White, smooth and hard, made from baked clay. Mugs and plates.', es: 'Blanca, lisa y dura, de arcilla cocida. Tazas y platos.' } },
    pet: { en: 'PET', es: 'PET', grupo: 'polimero', mp: { en: 'petroleum', es: 'petróleo' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'transparente', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 1.38, fin: ['amarillo'], color: '#d8eef5',
      pista: { en: 'A transparent plastic. Water bottles are made of it.', es: 'Un plástico transparente. Las botellas de agua son de él.' } },
    pp: { en: 'Polypropylene (PP)', es: 'Polipropileno (PP)', grupo: 'polimero', mp: { en: 'petroleum', es: 'petróleo' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'translucido', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 0.90, fin: ['amarillo'], color: '#eef0e6',
      pista: { en: 'A tough plastic for caps, handles and chairs. It floats.', es: 'Un plástico resistente para tapones, mangos y sillas. Flota.' } },
    ps: { en: 'Polystyrene (PS)', es: 'Poliestireno (PS)', grupo: 'polimero', mp: { en: 'petroleum', es: 'petróleo' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'transparente', conductor: 'no', dureza: 'facil', doblar: 'fragil', aplastar: 'rompe', iman: 'no', densidad: 1.05, fin: ['resto', 'punto'], color: '#e3f1f6',
      pista: { en: 'A rigid transparent plastic that cracks if you bend it. Pen bodies.', es: 'Un plástico rígido y transparente que se parte si lo doblas. Cuerpos de bolígrafo.' } },
    eps: { en: 'Expanded polystyrene (EPS)', es: 'Poliestireno expandido (corcho blanco)', grupo: 'polimero', mp: { en: 'petroleum', es: 'petróleo' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'fragil', aplastar: 'deforma', iman: 'no', densidad: 0.02, fin: ['amarillo'], color: '#fbfbf6',
      pista: { en: 'White and very, very light: it is full of air. Used in packaging.', es: 'Blanco y ligerísimo: está lleno de aire. Se usa en embalajes.' } },
    pvc: { en: 'PVC', es: 'PVC', grupo: 'polimero', mp: { en: 'petroleum and salt', es: 'petróleo y sal' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 1.4, fin: ['punto'], color: '#6b7280',
      pista: { en: 'A plastic for pipes and for the cover of electric cables.', es: 'Un plástico para tuberías y para la funda de los cables.' } },
    caucho: { en: 'Rubber (vulcanised natural latex)', es: 'Caucho (de látex natural, vulcanizado)', grupo: 'polimero', mp: { en: 'latex from the rubber tree', es: 'látex del árbol del caucho' }, origen: ['vegetal'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 0.93, fin: ['resto'], color: '#c9a26b',
      nota: { ensayo: 'nat', en: 'Latex is natural, but rubber is vulcanised: a chemical transformation, so it is artificial.', es: 'El látex es natural, pero el caucho está vulcanizado: transformación química, así que es artificial.' },
      pista: { en: 'Stretchy and bouncy. It comes from the latex of a tree.', es: 'Elástico y que rebota. Sale del látex de un árbol.' } },
    goma: { en: 'Eraser rubber (synthetic rubber or PVC)', es: 'Goma de borrar (caucho sintético o PVC)', grupo: 'polimero', mp: { en: 'petroleum', es: 'petróleo' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 1.2, fin: ['resto'], color: '#f29bb0',
      pista: { en: 'Soft and bendy. It rubs out pencil marks.', es: 'Blanda y flexible. Borra el lápiz.' } },
    pino: { en: 'Pine wood', es: 'Madera de pino', grupo: 'madera', mp: { en: 'tree trunk', es: 'tronco del árbol' }, origen: ['vegetal'], natural: false, transf: 'fisica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', porGrosor: true, aplastar: 'resiste', iman: 'no', densidad: 0.5, fin: ['punto', 'reutilizar'], color: '#e0b77a',
      pista: { en: 'Light-coloured wood with lines (the grain).', es: 'Madera clara con vetas.' } },
    contrachapado: { en: 'Plywood (beech)', es: 'Madera contrachapada (de haya)', grupo: 'madera', mp: { en: 'tree trunk', es: 'tronco del árbol' }, origen: ['vegetal'], natural: false, transf: 'fisica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', porGrosor: true, aplastar: 'resiste', iman: 'no', densidad: 0.7, fin: ['punto', 'reutilizar'], color: '#2f8a4c',
      pista: { en: 'Thin sheets of wood glued in layers. Often painted or varnished (for example, green).', es: 'Láminas finas de madera pegadas en capas. Suele ir pintada o barnizada (por ejemplo, de verde).' } },
    corcho: { en: 'Cork', es: 'Corcho', grupo: 'madera', mp: { en: 'cork oak bark', es: 'corteza del alcornoque' }, origen: ['vegetal'], natural: false, transf: 'fisica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'elastico', aplastar: 'deforma', iman: 'no', densidad: 0.24, fin: ['resto', 'reutilizar'], color: '#b98455',
      pista: { en: 'Light and spongy. It is the bark of a tree.', es: 'Ligero y esponjoso. Es la corteza de un árbol.' } },
    carton: { en: 'Cardboard', es: 'Cartón', grupo: 'madera', mp: { en: 'wood cellulose', es: 'celulosa de la madera' }, origen: ['vegetal'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'plastico', aplastar: 'deforma', iman: 'no', densidad: 0.7, fin: ['azul'], color: '#c49a6c',
      nota: { ensayo: 'agua', en: 'It floats, but it soaks up water.', es: 'Flota, pero se empapa.' },
      pista: { en: 'Thick paper for boxes.', es: 'Papel grueso para cajas.' } },
    mina: { en: 'Pencil lead (graphite and clay)', es: 'Mina de lápiz (grafito y arcilla)', grupo: 'compuesto', mp: { en: 'graphite and clay', es: 'grafito y arcilla' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'si', poco: true, dureza: 'facil', doblar: 'fragil', aplastar: 'rompe', iman: 'no', densidad: 2.0, fin: ['resto'], color: '#3a3d40',
      nota: { ensayo: 'conductor', en: 'It conducts, but only a little: the bulb is dim.', es: 'Conduce, pero poco: la bombilla luce poco.' },
      pista: { en: 'The grey part of a pencil that writes.', es: 'La parte gris del lápiz que escribe.' } },
    hormigon: { en: 'Concrete', es: 'Hormigón', grupo: 'compuesto', mp: { en: 'cement, sand, gravel and water', es: 'cemento, arena, grava y agua' }, origen: ['mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'esfuerzo', doblar: 'fragil', noSeDobla: true, aplastar: 'resiste', iman: 'no', densidad: 2.4, fin: ['punto'], color: '#a3a39b',
      pista: { en: 'Grey, heavy and rough. Buildings and pavements.', es: 'Gris, pesado y áspero. Edificios y aceras.' } },
    brik: { en: 'Drink carton (cardboard, polyethylene and aluminium)', es: 'Brik (cartón, polietileno y aluminio)', grupo: 'compuesto', mp: { en: 'cellulose, petroleum and bauxite', es: 'celulosa, petróleo y bauxita' }, origen: ['vegetal', 'mineral'], natural: false, transf: 'quimica',
      luz: 'opaco', conductor: 'no', dureza: 'facil', doblar: 'plastico', aplastar: 'deforma', iman: 'no', densidad: 0.9, fin: ['amarillo'], color: '#e9e4d6',
      nota: { ensayo: 'origen', en: 'Its raw materials are both plant (cellulose) and mineral (petroleum, bauxite).', es: 'Sus materias primas son vegetales (celulosa) y minerales (petróleo, bauxita).' },
      pista: { en: 'Layers of cardboard, plastic and aluminium glued together. Milk and juice.', es: 'Capas de cartón, plástico y aluminio pegadas. Leche y zumos.' } }
  },

  /* ---------------- objetos del catálogo ----------------
     dibujo: nombre del dibujo en juego/bancos.js (DIB) · piezas: id (igual que en el dibujo), nombre, material y lo que cambia */
  objetos: [
    { id: 'lapiz', en: 'Pencil', es: 'Lápiz', piezas: [
      { id: 'cuerpo', en: 'body', es: 'cuerpo', mat: 'pino', fin: ['resto'] },
      { id: 'mina', en: 'lead', es: 'mina', mat: 'mina', fin: ['resto'] },
      { id: 'goma', en: 'eraser', es: 'goma', mat: 'goma', fin: ['resto'] },
      { id: 'anilla', en: 'ferrule', es: 'anilla', mat: 'aluminio', fin: ['resto'] } ] },
    { id: 'botella', en: 'Water bottle', es: 'Botella de agua', piezas: [
      { id: 'botella', en: 'bottle', es: 'botella', mat: 'pet', fin: ['amarillo', 'reutilizar'] },
      { id: 'tapon', en: 'cap', es: 'tapón', mat: 'pp', luz: 'opaco', fin: ['amarillo'] } ] },
    { id: 'lata', en: 'Drink can', es: 'Lata de refresco', piezas: [
      { id: 'lata', en: 'can', es: 'lata', mat: 'aluminio', fin: ['amarillo', 'reutilizar'] } ] },
    { id: 'tijeras', en: 'Scissors', es: 'Tijeras', piezas: [
      { id: 'hojas', en: 'blades', es: 'hojas', mat: 'acero', fin: ['punto', 'resto', 'reutilizar'] },
      { id: 'mangos', en: 'handles', es: 'mangos', mat: 'pp', luz: 'opaco', fin: ['punto', 'resto', 'reutilizar'] } ] },
    { id: 'cable', en: 'Charger cable', es: 'Cable de cargador', piezas: [
      { id: 'hilos', en: 'wires', es: 'hilos', mat: 'cobre', fin: ['punto'] },
      { id: 'funda', en: 'cover', es: 'funda', mat: 'pvc', fin: ['punto'] } ] },
    { id: 'boli', en: 'Ballpoint pen', es: 'Bolígrafo', piezas: [
      { id: 'cuerpo', en: 'body', es: 'cuerpo', mat: 'ps', fin: ['resto'] },
      { id: 'punta', en: 'tip', es: 'punta', mat: 'laton', fin: ['resto'] } ] },
    { id: 'sacapuntas', en: 'Metal pencil sharpener', es: 'Sacapuntas metálico', piezas: [
      { id: 'cuerpo', en: 'body', es: 'cuerpo', mat: 'magnesio', fin: ['resto', 'punto'] },
      { id: 'cuchilla', en: 'blade', es: 'cuchilla', mat: 'acero', fin: ['resto', 'punto'] } ] },
    { id: 'tarro', en: 'Jam jar', es: 'Tarro de mermelada', piezas: [
      { id: 'tarro', en: 'jar', es: 'tarro', mat: 'vidrio', fin: ['verde', 'reutilizar'] },
      { id: 'tapa', en: 'lid', es: 'tapa', mat: 'acero', fin: ['amarillo', 'reutilizar'] } ] },
    { id: 'taza', en: 'Mug', es: 'Taza', piezas: [
      { id: 'taza', en: 'mug', es: 'taza', mat: 'porcelana', fin: ['punto', 'resto', 'reutilizar'] } ] },
    { id: 'brik', en: 'Milk carton', es: 'Brik de leche', piezas: [
      { id: 'envase', en: 'carton', es: 'envase', mat: 'brik', fin: ['amarillo'] },
      { id: 'tapon', en: 'cap', es: 'tapón', mat: 'pp', luz: 'opaco', fin: ['amarillo'] } ] },
    { id: 'silla', en: 'Classroom chair', es: 'Silla del aula', piezas: [
      { id: 'estructura', en: 'frame', es: 'estructura', mat: 'acero', fin: ['punto', 'reutilizar'] },
      { id: 'asiento', en: 'seat and backrest', es: 'asiento y respaldo', mat: 'contrachapado', fin: ['punto', 'reutilizar'] } ] },
    { id: 'bloque', en: 'Concrete block (playground)', es: 'Bloque de hormigón (del patio)', piezas: [
      { id: 'bloque', en: 'block', es: 'bloque', mat: 'hormigon', fin: ['punto', 'reutilizar'] } ] }
  ],

  /* objeto del «Modo proyector» */
  demo: 'tarro',

  /* dibujos para «Mi objeto» */
  emojis: ['🧸', '🎒', '⌚', '🥄', '🔑', '👟', '🎧', '💡', '🪥', '🧴', '📏', '🥤', '🪀', '🧦', '📱', '🖍️', '🍴', '🪴'],

  /* ---------------- ensayos (SM Revuela 2.º, pág. 63) ---------------- */
  ensayos: [
    { id: 'luz', icono: '🔦', en: 'Light', es: 'Luz',
      montaje: { en: 'A torch shines on the piece. Does the light go through?', es: 'Una linterna apunta a la pieza. ¿Pasa la luz?' },
      resultados: [
        { id: 'transparente', en: 'transparent', es: 'transparente', det: { en: 'light goes through and you can see through it', es: 'pasa la luz y se ve a través' } },
        { id: 'translucido', en: 'translucent', es: 'translúcido', det: { en: 'some light goes through, but you can’t see clearly', es: 'pasa algo de luz, pero no se ve bien' } },
        { id: 'opaco', en: 'opaque', es: 'opaco', det: { en: 'no light goes through', es: 'no pasa la luz' } } ] },
    { id: 'conductor', icono: '💡', en: 'Conductivity', es: 'Conductividad',
      montaje: { en: 'The piece closes a circuit with a battery and a bulb.', es: 'La pieza cierra un circuito con pila, cables y bombilla.' },
      resultados: [
        { id: 'si', en: 'the bulb lights up', es: 'la bombilla se enciende', det: { en: 'conductor', es: 'conductor' } },
        { id: 'no', en: 'the bulb stays off', es: 'la bombilla no se enciende', det: { en: 'insulator', es: 'aislante' } } ] },
    { id: 'dureza', icono: '📌', en: 'Hardness', es: 'Dureza',
      montaje: { en: 'A steel point tries to scratch the piece.', es: 'Un punzón de acero intenta rayar la pieza.' },
      resultados: [
        { id: 'facil', en: 'it scratches easily', es: 'se raya fácilmente', det: { en: 'soft', es: 'blando' } },
        { id: 'esfuerzo', en: 'it scratches with effort', es: 'se raya con esfuerzo', det: { en: 'quite hard', es: 'bastante duro' } },
        { id: 'no', en: 'it doesn’t scratch', es: 'no se raya', det: { en: 'very hard', es: 'muy duro' } } ] },
    { id: 'doblar', icono: '🤏', en: 'Bending', es: 'Doblar',
      montaje: { en: 'We bend it a little with our fingers and let go.', es: 'Se dobla un poco con los dedos y se suelta.' },
      resultados: [
        { id: 'elastico', en: 'it goes back to its shape', es: 'vuelve a su forma', det: { en: 'elastic', es: 'elástico' } },
        { id: 'plastico', en: 'it stays bent', es: 'se queda doblado', det: { en: 'plastic', es: 'plástico' } },
        { id: 'rigido', en: 'it doesn’t bend with your fingers', es: 'no se dobla con los dedos', det: { en: 'rigid', es: 'rígido' } },
        { id: 'fragil', en: 'it breaks', es: 'se rompe', det: { en: 'brittle', es: 'frágil' } } ] },
    { id: 'aplastar', icono: '🗜️', en: 'Crushing', es: 'Aplastar',
      montaje: { en: 'A workshop press pushes down with moderate force.', es: 'Una prensa de taller aprieta con fuerza moderada.' },
      resultados: [
        { id: 'resiste', en: 'it resists', es: 'resiste', det: { en: 'strong', es: 'resistente' } },
        { id: 'deforma', en: 'it changes shape', es: 'se deforma', det: { en: 'it is squashed', es: 'se aplasta' } },
        { id: 'rompe', en: 'it breaks', es: 'se rompe', det: { en: 'brittle', es: 'frágil' } } ] },
    { id: 'iman', icono: '🧲', en: 'Magnet', es: 'Imán',
      montaje: { en: 'We bring a magnet close to the piece.', es: 'Se acerca un imán a la pieza.' },
      resultados: [
        { id: 'si', en: 'it attracts it', es: 'lo atrae', det: { en: 'magnetic', es: 'magnético' } },
        { id: 'no', en: 'it doesn’t attract it', es: 'no lo atrae', det: { en: 'not magnetic', es: 'no magnético' } } ] },
    { id: 'agua', icono: '💧', en: 'Water', es: 'Agua',
      montaje: { en: 'We put a small piece of the part in a tank of water.', es: 'Se deja un trozo de la pieza en una cubeta con agua.' },
      resultados: [
        { id: 'flota', en: 'it floats', es: 'flota', det: { en: 'less dense than water', es: 'menos denso que el agua' } },
        { id: 'hunde', en: 'it sinks', es: 'se hunde', det: { en: 'denser than water', es: 'más denso que el agua' } } ] }
  ],

  /* ---------------- propiedades ----------------
     si: lista de alternativas; vale la propiedad si se cumple alguna (todas las condiciones de esa alternativa).
     densidadMax / densidadMin en g/cm³. */
  propiedades: [
    { id: 'conductor', en: 'conductor', es: 'conductor', frase: { en: 'a conductor', es: 'conductor' }, si: [{ conductor: ['si'] }] },
    { id: 'aislante', en: 'insulator', es: 'aislante', frase: { en: 'an insulator', es: 'aislante' }, si: [{ conductor: ['no'] }] },
    { id: 'transparente', en: 'transparent', es: 'transparente', si: [{ luz: ['transparente'] }] },
    { id: 'translucido', en: 'translucent', es: 'translúcido', si: [{ luz: ['translucido'] }] },
    { id: 'opaco', en: 'opaque', es: 'opaco', si: [{ luz: ['opaco'] }] },
    { id: 'duro', en: 'hard', es: 'duro', si: [{ dureza: ['esfuerzo', 'no'] }] },
    { id: 'blando', en: 'soft', es: 'blando', si: [{ dureza: ['facil'] }] },
    { id: 'elastico', en: 'elastic', es: 'elástico', si: [{ doblar: ['elastico'] }] },
    { id: 'plastico', en: 'plastic', es: 'plástico', si: [{ doblar: ['plastico'] }] },
    { id: 'fragil', en: 'brittle', es: 'frágil', si: [{ doblar: ['fragil'] }, { aplastar: ['rompe'] }] },
    { id: 'tenaz', en: 'tough', es: 'tenaz', si: [{ doblar: ['elastico', 'plastico', 'rigido'], aplastar: ['resiste', 'deforma'] }] },
    { id: 'magnetico', en: 'magnetic', es: 'magnético', si: [{ iman: ['si'] }] },
    { id: 'ligero', en: 'light', es: 'ligero', ayuda: { en: 'density less than 3 g/cm³', es: 'densidad menor que 3 g/cm³' }, si: [{ densidadMax: 3 }] },
    { id: 'denso', en: 'dense (heavy)', es: 'denso (pesado)', frase: { en: 'dense', es: 'denso' }, ayuda: { en: 'density more than 5 g/cm³', es: 'densidad mayor que 5 g/cm³' }, si: [{ densidadMin: 5 }] }
  ],

  /* ---------------- fin de vida ---------------- */
  contenedores: [
    { id: 'amarillo', en: 'Yellow container', es: 'Contenedor amarillo', color: '#ffd23f', tinta: '#14201a', icono: '🟡', a: { en: 'the yellow container', es: 'al contenedor amarillo' },
      que: { en: 'plastic packaging, cans and drink cartons', es: 'envases de plástico, latas y briks' } },
    { id: 'azul', en: 'Blue container', es: 'Contenedor azul', color: '#1f5bd0', tinta: '#fff', icono: '🔵', a: { en: 'the blue container', es: 'al contenedor azul' },
      que: { en: 'paper and cardboard', es: 'papel y cartón' } },
    { id: 'verde', en: 'Green container', es: 'Contenedor verde', color: '#1f8a4c', tinta: '#fff', icono: '🟢', a: { en: 'the green container', es: 'al contenedor verde' },
      que: { en: 'glass bottles and jars (no lids)', es: 'botellas y tarros de vidrio (sin tapa)' } },
    { id: 'punto', en: 'Recycling centre', es: 'Punto limpio', color: '#ff6a1f', tinta: '#14201a', icono: '🏭', a: { en: 'the recycling centre', es: 'al punto limpio' },
      que: { en: 'electrical things, metal, furniture, rubble, ceramics…', es: 'aparatos eléctricos, metales, muebles, escombros, cerámica…' } },
    { id: 'resto', en: 'General waste', es: 'Contenedor de resto', color: '#5b6460', tinta: '#fff', icono: '⚫', a: { en: 'the general waste container', es: 'al contenedor de resto' },
      que: { en: 'what can’t be recycled: pens, pencils, erasers…', es: 'lo que no se recicla: bolis, lápices, gomas…' } },
    { id: 'reutilizar', en: 'Reuse it', es: 'Reutilizar', color: '#7fe0a8', tinta: '#14201a', icono: '🔁', a: { en: 'a second life (reuse)', es: 'a una segunda vida (reutilizar)' },
      que: { en: 'give it a second life before throwing it away', es: 'darle una segunda vida antes de tirarlo' } }
  ],

  /* ---------------- pistas generales ---------------- */
  pistas: {
    natural: { en: 'Natural = the raw material as it is (a tree trunk, latex, wool, sand, petroleum). If people have changed it — even just cutting it into boards — it is artificial.',
               es: 'Natural = la materia prima tal cual (un tronco, látex, lana, arena, petróleo). Si el ser humano la ha transformado —aunque solo la corte en tablas—, es artificial.' },
    transf: { en: 'Physical: only the shape changes (cutting, sanding, pressing). Chemical: the substance changes (melting ore, baking clay, making plastic).',
              es: 'Física: solo cambia la forma (cortar, lijar, prensar). Química: cambia la sustancia (fundir el mineral, cocer la arcilla, fabricar plástico).' },
    vida: [
      { en: 'I can use the jar as a pencil holder.', es: 'Puedo usar el tarro como lapicero.' },
      { en: 'I can turn the bottle into a plant pot.', es: 'Puedo convertir la botella en una maceta.' }
    ]
  }
};
