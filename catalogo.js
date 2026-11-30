/* Capas adicionales del catálogo: colecciones, fauna por ecosistema,
 * contexto cultural de los lugares y taxonomía de los animales.
 * Se carga después de datos.js y antes de app.js. */
(function () {
  'use strict';
  var D = window.DATOS;
  if (!D) return;

  D.colecciones = [
    { id: 'lugares', icono: '📍', titulo: 'Lugares',
      descripcion: 'Una ficha por destino con historia, cultura, qué importa y cómo visitarlo con responsabilidad.' },
    { id: 'animales', icono: '🧬', titulo: 'Animales',
      descripcion: 'Especies concretas: taxonomía, comportamiento, papel ecológico y estado de conservación.' },
    { id: 'fauna', icono: '🌍', titulo: 'Fauna',
      descripcion: 'Comunidades por ecosistema: quién vive junto al golfo, el manglar, el arrecife y la selva.' },
    { id: 'flora', icono: '🌿', titulo: 'Flora',
      descripcion: 'Plantas y ecosistemas que sostienen la vida costera: manglar, ceiba, cocotero y coral.' },
    { id: 'rutas', icono: '🧭', titulo: 'Rutas',
      descripcion: 'Recorridos para conectar paisaje, fauna y cultura en medio día o un día completo.' },
    { id: 'historia', icono: '📜', titulo: 'Historia',
      descripcion: 'Los hechos que explican por qué esta región se protege y cómo se llegó a ello.' },
  ];

  /* Consejos de visita por colección: información práctica, sin citas inline. */
  D.consejosColeccion = {
    lugares: 'Confirma horarios y permisos con guías locales antes de salir: algunos recorridos dependen de la marea y del clima.',
    animales: 'Observa con distancia, sin alimentar ni reproducir llamados: el bienestar animal va primero.',
    fauna: 'Elige operadores autorizados y mantén silencio durante los avistamientos.',
    flora: 'No toques corales, raíces ni flores; quédate en los senderos y no arranques nada.',
    rutas: 'Lleva agua, protector solar, calzado adecuado y consulta las condiciones del mar el mismo día.',
    historia: 'Entrar con guía y permiso ayuda a proteger el sitio y a comprender lo que se ve.',
  };

  /* Glosario breve para leer las fichas sin interrumpir la narración. */
  D.glosario = [
    { termino: 'Fiordo tropical', definicion: 'Golfo estrecho y profundo formado por un valle inundado por el mar. El Golfo Dulce es el único fiordo tropical conocido de América.' },
    { termino: 'Anoxia', definicion: 'Ausencia de oxígeno disuelto. En la parte profunda del Golfo Dulce esta condición explica una química marina poco común.' },
    { termino: 'IMMA', definicion: 'Área Importante para Mamíferos Marinos: un espacio identificado por su valor para delfines, ballenas y otros mamíferos del mar.' },
    { termino: 'Residente', definicion: 'Población que permanece en un área durante todo el año, en contraste con las especies migratorias que solo pasan por ella.' },
    { termino: 'Endémico', definicion: 'Especie que vive de forma natural en una región determinada y no se encuentra espontáneamente en otra parte.' },
    { termino: 'Manglar', definicion: 'Bosque costero de árboles tolerantes a la sal. Sirve de refugio y criadero de peces, crustáceos y aves.' },
    { termino: 'Arrecife', definicion: 'Estructura submarina formada principalmente por corales y algas calcáreas; ofrece refugio a una gran diversidad de especies.' },
    { termino: 'Bioindicador', definicion: 'Organismo cuya presencia o ausencia ayuda a leer el estado del ecosistema, por ejemplo la calidad del agua.' },
  ];

  /* Fotografías específicas; el resto usa una imagen por colección. */
  D.imagenesFicha = {
    golfito: 'fotos/golfito.jpg',
    'golfo-dulce': 'fotos/golfo-dulce.jpg',
    corcovado: 'fotos/corcovado.jpg',
    'historia-corcovado': 'fotos/corcovado.jpg',
    'isla-del-cano': 'fotos/isla-cano.jpg',
    'historia-cano': 'fotos/isla-cano.jpg',
    'delfin-nariz-botella': 'fotos/delfin.jpg',
    'delfin-manchado': 'fotos/delfin.jpg',
    'ballena-jorobada': 'fotos/ballena.jpg',
    'lapa-roja': 'fotos/lapa.jpg',
    manglar: 'fotos/manglar.jpg',
    'ruta-golfo': 'fotos/sierpe.jpg',
    'ruta-isla': 'fotos/isla-cano.jpg',
    'ruta-costa-sur': 'fotos/corcovado.jpg',

    /* Animales */
    'tortuga-verde': 'fotos/tortuga-verde.jpg',
    'tortuga-carey': 'fotos/tortuga-carey.jpg',
    'raya-manta': 'fotos/raya-manta.jpg',
    pulpo: 'fotos/pulpo.jpg',
    'medusa-luna': 'fotos/medusa-luna.jpg',
    jaguar: 'fotos/jaguar.jpg',
    ocelote: 'fotos/ocelote.jpg',
    'mono-capuchino': 'fotos/mono-capuchino.jpg',
    'mono-aullador': 'fotos/mono-aullador.jpg',
    'oso-hormiguero': 'fotos/oso-hormiguero.jpg',
    tucan: 'fotos/tucan.jpg',
    colibries: 'fotos/colibries.jpg',
    'aves-acuaticas': 'fotos/aves-acuaticas.jpg',

    /* Flora */
    ceiba: 'fotos/ceiba.jpg',
    cocotero: 'fotos/cocotero.jpg',
    arrecifes: 'fotos/arrecifes.jpg',

    /* Comunidades de fauna */
    'fauna-golfo': 'fotos/ballena.jpg',
    'fauna-manglar': 'fotos/manglar.jpg',
    'fauna-arrecife': 'fotos/isla-cano.jpg',
    'fauna-selva': 'fotos/corcovado.jpg',
    'fauna-aves': 'fotos/fauna-aves.jpg',
  };

  /* Galerías por ficha. La primera imagen es la de la tarjeta y el modal. */
  D.galerias = {};

  /* --- Nuevo lugar: Golfito, clave para entender la cultura de la zona --- */
  D.fichas.push({
    id: 'golfito', coleccion: 'lugares', categoria: 'Lugares', icono: '⚓',
    titulo: 'Golfito', nombre: 'Ciudad y puerto del Golfo Dulce',
    zona: 'Golfito, Puntarenas', estado: 'Ciudad portuaria',
    texto: 'Un puerto bananero convertido en puerta del Golfo Dulce: su historia explica mucho de la cultura de la zona sur.',
    historia: 'Golfito fue fundada en 1939 por la United Fruit Company como plataforma de exportación de banano a Estados Unidos. La compañía salió en 1984 y en 1985 el gobierno tomó el control del puerto.',
    importancia: 'Es el centro de servicios más importante del golfo y un ejemplo de cómo una economía de enclave puede transformarse en turismo de naturaleza.',
    curiosidad: 'La transición bananera aparece también en la memoria oral y en la arquitectura del puerto: conviene contratar guías locales para leerla.',
    datos: [['Fundación', '1939 · United Fruit Company'], ['Salida de la compañía', '1984'], ['Traspaso al gobierno', '1985'], ['Rol actual', 'Puerto y centro de servicios']],
    cuando: 'Todo el año; útil como base antes de Zancudo o Piedras Blancas.',
    donde: 'Oriente del Golfo Dulce, cantón de Golfito.',
    detalles: ['Puerto histórico del Pacífico sur.', 'Acceso a Piedras Blancas y al golfo.', 'Memoria bananera presente en la ciudad.'],
  });

  /* --- Fauna como comunidades, no como especies sueltas --- */
  var comunidad = [
    {
      id: 'fauna-golfo', categoria: 'Comunidad marina', icono: '🐬',
      titulo: 'Fauna del Golfo Dulce', nombre: 'Comunidad de aguas profundas',
      zona: 'Golfo Dulce', estado: 'Comunidad marina',
      texto: 'Delfines residentes, ballenas migratorias, mantarrayas y peces comparten el único fiordo tropical de América.',
      historia: 'El golfo es un fiordo tropical único en el continente. En sus aguas conviven delfines residentes y ballenas migratorias; el plan pesquero registra corales y alta diversidad biológica.',
      importancia: 'La coexistencia de residentes y migrantes convierte al golfo en un laboratorio natural: cualquier cambio en la calidad del agua afecta a toda la comunidad.',
      curiosidad: 'Dos especies de delfín son residentes: el nariz de botella y el manchado. Las ballenas, en cambio, llegan y se van.',
      datos: [['Residentes', 'Delfín nariz de botella y manchado'], ['Migrantes', 'Ballena jorobada'], ['Otros', 'Mantarrayas, corales, peces'], ['Condición', 'Fiordo tropical profundo']],
      cuando: 'Todo el año, desde la orilla o con operador autorizado.',
      donde: 'Todo el Golfo Dulce.',
      especies: ['delfin-nariz-botella', 'delfin-manchado', 'ballena-jorobada', 'raya-manta'],
      detalles: ['Población residente de delfines documentada.', 'Ballenas de Pacífico Norte y Sur de paso.', 'Los manglares alimentan esta comunidad.'],
    },
    {
      id: 'fauna-manglar', categoria: 'Ecosistema', icono: '🦀',
      titulo: 'Fauna del manglar', nombre: 'Guardería costera',
      zona: 'Sierpe · Golfo Dulce', estado: 'Ecosistema costero',
      texto: 'Raíces sumergidas que crían peces, conectan el río con el mar y alimentan a delfines y mantas.',
      historia: 'El manglar meándrico de Sierpe es el más grande de Centroamérica. Los manglares del Golfo Dulce son caldo de cultivo de delfines, mantarrayas, anguilas y peces.',
      importancia: 'Es la etapa temprana de muchos peces que luego llegan al arrecife: proteger el manglar protege la pesca y el buceo.',
      curiosidad: 'Las raíces aéreas sirven de refugio a crustáceos y alevines cuando sube la marea.',
      datos: [['Ecosistema', 'Manglar meándrico'], ['Función', 'Guardería y filtro'], ['Fauna', 'Peces, crustáceos, delfines, mantas'], ['Lugar', 'Sierpe y desembocaduras']],
      cuando: 'En marea baja, desde bote o mirador autorizado.',
      donde: 'Sierpe, Bahía Drake y bordes del Golfo Dulce.',
      especies: ['delfin-nariz-botella', 'raya-manta', 'tortuga-verde'],
      detalles: ['Conecta cuenca, selva y mar.', 'Filtra sedimentos antes del arrecife.', 'No rompas raíces ni arrojes basura.'],
    },
    {
      id: 'fauna-arrecife', categoria: 'Ecosistema', icono: '🪸',
      titulo: 'Fauna del arrecife', nombre: 'Comunidad de Isla del Caño',
      zona: 'Reserva Biológica Isla del Caño', estado: 'Área protegida',
      texto: 'Corales, peces, rayas y tortugas en una de las zonas marinas más ricas del Pacífico costarricense.',
      historia: 'Los arrecifes de Isla del Caño destacan por su extensión y riqueza de especies. La reserva protege una flora y fauna marina notable.',
      importancia: 'El arrecife da refugio a peces, sostiene el buceo y protege la costa: es una infraestructura natural viva.',
      curiosidad: 'La observación se hace con operador autorizado y sin tocar el fondo.',
      datos: [['Hábitat', 'Arrecifes de coral'], ['Protección', 'Reserva biológica desde 1978'], ['Fauna', 'Peces, rayas, tortugas, cefalópodos'], ['Regla', 'No tocar ni pisar']],
      cuando: 'Días de mar tranquilo, preferiblemente temporada seca.',
      donde: 'Alrededores de Isla del Caño.',
      especies: ['raya-manta', 'tortuga-verde', 'tortuga-carey', 'pulpo', 'medusa-luna'],
      detalles: ['Alta diversidad de especies.', 'Usa protector solar adecuado para arrecifes.', 'No colectes nada del fondo.'],
    },
    {
      id: 'fauna-selva', categoria: 'Ecosistema', icono: '🐆',
      titulo: 'Fauna de la selva', nombre: 'Comunidad del Golfo Dulce y Osa',
      zona: 'Reservas del Golfo Dulce · Corcovado', estado: 'Área protegida',
      texto: 'Monos, felinos, osos hormigueros y anfibios habitan los bosques que bajan hasta la orilla del golfo.',
      historia: 'En la Reserva Forestal del Golfo Dulce viven capuchinos, monos ardilla y aulladores, osos hormigueros, coatíes, jaguares, ocelotes, oncillas y ranas.',
      importancia: 'La selva conecta con el manglar: los animales mueven semillas y nutrientes entre la ladera y la costa.',
      curiosidad: 'La Reserva Forestal limita con Corcovado y Piedras Blancas: no son islas, forman un corredor.',
      datos: [['Primates', 'Capuchino, ardilla, aullador'], ['Felinos', 'Jaguar, ocelote, oncilla'], ['Otros', 'Oso hormiguero, coatí, ranas'], ['Conexión', 'Corredor con Corcovado']],
      cuando: 'Amanecer y atardecer, con guía local.',
      donde: 'Reserva Forestal del Golfo Dulce, Piedras Blancas y Corcovado.',
      especies: ['jaguar', 'ocelote', 'mono-capuchino', 'mono-aullador', 'oso-hormiguero'],
      detalles: ['Los avistamientos requieren paciencia.', 'Las aves son parte esencial de esta comunidad.', 'No alimentes a los animales.'],
    },
    {
      id: 'fauna-aves', categoria: 'Aves', icono: '🦜',
      titulo: 'Comunidad de aves', nombre: 'Dosel, ríos y costa',
      zona: 'Golfito · Osa', estado: '375 especies en Corcovado',
      texto: 'Colibríes, lapas, tucanes, gavilanes y aves de agua: la fauna más visible y diversa de la región.',
      historia: 'En Golfito y Osa se registran colibríes carablanca y colorado, lapas rojas, tucán pico grande, gavilán blanco, gallito de agua y pava granadera. Corcovado alberga 375 especies de aves, 18 endémicas.',
      importancia: 'Polinizan, dispersan semillas y controlan insectos: sostienen la regeneración del bosque que protege el golfo.',
      curiosidad: 'Las lapas suelen verse en parejas al amanecer.',
      datos: [['Corcovado', '375 especies · 18 endémicas'], ['Golfito', 'Colibríes, lapas, tucanes, gavilán blanco'], ['Aves de agua', 'Gallito de agua'], ['Conservación', 'Protección de árboles viejos']],
      cuando: 'Temprano en la mañana y al atardecer.',
      donde: 'Golfito, Corcovado, bosques y quebradas de Osa.',
      especies: ['lapa-roja', 'tucan', 'colibries', 'aves-acuaticas'],
      detalles: ['Lleva binoculares y cámara sin flash.', 'No uses grabaciones para atraerlas.', 'Contrata guía local para rutas de aves.'],
    },
  ];

  comunidad.forEach(function (f) {
    f.coleccion = 'fauna';
    D.fichas.push(f);
  });

  /* --- Contexto cultural por lugar --- */
  D.contextoLugares = {
    pavones: {
      cultura: 'La ola define la identidad del pueblo: el surf es parte de la vida cotidiana y de la economía local. Su difusión internacional se asocia a surfistas pioneros de los años setenta.',
      queVer: 'La ola desde la orilla, la vegetación tropical y el ambiente de pueblo surfista.',
      comoLlegar: 'Por carretera desde Golfito o desde el sur por Punta Banco; consulta estado de vías en temporada lluviosa.',
    },
    'punta-banco': {
      cultura: 'Comunidad costera pequeña donde conviven pesca, surf y conservación de tortugas a cargo de proyectos locales.',
      queVer: 'Pozas de marea en bajamar, arena oscura y la última curva antes de Panamá.',
      comoLlegar: 'Desde Pavones por la carretera costera hacia el sur.',
    },
    'isla-del-cano': {
      cultura: 'Además de reserva biológica, es sitio arqueológico: las esferas del Diquís conectan la isla con la historia precolombina del sur de Costa Rica.',
      queVer: 'Arrecifes, selva interior, sitios arqueológicos autorizados y aves.',
      comoLlegar: 'En bote desde Drake, Sierpe, Uvita o Dominical, con operador registrado.',
    },
    'playa-zancudo': {
      cultura: 'Pueblo de tradición costera frente al golfo: el estero y los cocoteros forman parte de su paisaje cotidiano.',
      queVer: 'Arena fina, oleaje moderado, estero y palmas.',
      comoLlegar: 'Por carretera desde Golfito o en bote desde Pavones y otros puntos del golfo.',
    },
    'puerto-jimenez': {
      cultura: 'Comunidad de servicios de Osa: guías, alojamiento y transporte conviven con una historia ligada al aprovechamiento forestal y hoy al ecoturismo.',
      queVer: 'Acceso a Corcovado, conexión con Sierpe y vida de pueblo selvático.',
      comoLlegar: 'Por carretera desde Golfito o por vía aérea/fluvial desde Sierpe y Drake.',
    },
    'golfo-dulce': {
      cultura: 'El golfo ha sido durante décadas vía de comunicación entre comunidades costeras; hoy es también destino de navegación y observación de fauna.',
      queVer: 'Delfines, ballenas, manglares y el contraste entre ambas orillas.',
      comoLlegar: 'Desde Pavones, Zancudo, Golfito o Puerto Jiménez.',
    },
    corcovado: {
      cultura: 'Su creación en 1975 refleja una decisión nacional de proteger la última gran selva húmeda del Pacífico sur; hoy es referente de conservación en Latinoamérica.',
      queVer: 'Bosque primario, playas, ríos, aves y mamíferos; siempre con guía.',
      comoLlegar: 'Con permiso previo por Sirepe, Los Patos (desde Puerto Jiménez) o San Pedrillo (desde Drake).',
    },
    'piedras-blancas': {
      cultura: 'Parte del corredor protegido del Golfo Dulce, vinculado al Refugio Nacional de Vida Silvestre Golfito.',
      queVer: 'Selva húmedo, senderos y fauna menos visitada que Corcovado.',
      comoLlegar: 'Desde Golfito por carretera; consulta horarios y accesos.',
    },
    'reserva-golfo-dulce': {
      cultura: 'La reserva protege las laderas boscosas que rodean el golfo: su existencia sostiene el paisaje que ven Pavones y Zancudo.',
      queVer: 'Monos, aves, felinos y bosque húmedo en las laderas.',
      comoLlegar: 'Accesos terrestres desde Golfito y comunidades aledañas, preferiblemente con guía.',
    },
    golfito: {
      cultura: 'La ciudad nació en 1939 alrededor del enclave bananero de la United Fruit Company. La salida de la compañía en 1984 dejó una memoria obrera y portuaria que hoy convive con el turismo.',
      queVer: 'Puerto, memoria bananera, acceso a Piedras Blancas y salida al golfo.',
      comoLlegar: 'Por carretera desde San José o desde el sur por Zancudo; también hay conexión aérea y marítima.',
    },
  };

  /* --- Taxonomía para las fichas de Animales --- */
  D.taxonomia = {
    'delfin-nariz-botella': [['Clase', 'Mammalia'], ['Orden', 'Cetáceos'], ['Familia', 'Delphinidae'], ['Especie', 'Tursiops truncatus']],
    'delfin-manchado': [['Clase', 'Mammalia'], ['Orden', 'Cetáceos'], ['Familia', 'Delphinidae'], ['Especie', 'Stenella attenuata']],
    'ballena-jorobada': [['Clase', 'Mammalia'], ['Orden', 'Cetáceos'], ['Familia', 'Balaenopteridae'], ['Especie', 'Megaptera novaeangliae']],
    'tortuga-verde': [['Clase', 'Reptilia'], ['Orden', 'Testudines'], ['Familia', 'Cheloniidae'], ['Especie', 'Chelonia mydas']],
    'tortuga-carey': [['Clase', 'Reptilia'], ['Orden', 'Testudines'], ['Familia', 'Cheloniidae'], ['Especie', 'Eretmochelys imbricata']],
    'raya-manta': [['Clase', 'Condrictios'], ['Orden', 'Myliobatiformes'], ['Familia', 'Mobulidae'], ['Especie', 'Mobula spp.']],
    pulpo: [['Clase', 'Cefalópodos'], ['Orden', 'Octopoda'], ['Familia', 'Octopodidae'], ['Especie', 'Octopus spp.']],
    'medusa-luna': [['Clase', 'Scyphozoa'], ['Orden', 'Semaeostomeae'], ['Género', 'Aurelia spp.'], ['Nota', 'Plancton gelatinoso']],
    jaguar: [['Clase', 'Mammalia'], ['Orden', 'Carnivora'], ['Familia', 'Felidae'], ['Especie', 'Panthera onca']],
    ocelote: [['Clase', 'Mammalia'], ['Orden', 'Carnivora'], ['Familia', 'Felidae'], ['Especie', 'Leopardus pardalis']],
    'mono-capuchino': [['Clase', 'Mammalia'], ['Orden', 'Primates'], ['Familia', 'Cebidae'], ['Especie', 'Cebus capucinus']],
    'mono-aullador': [['Clase', 'Mammalia'], ['Orden', 'Primates'], ['Género', 'Alouatta'], ['Especie', 'Alouatta palliata']],
    'oso-hormiguero': [['Clase', 'Mammalia'], ['Orden', 'Pilosa'], ['Familia', 'Myrmecophagidae'], ['Especie', 'Myrmecophaga tridactyla']],
    'lapa-roja': [['Clase', 'Aves'], ['Orden', 'Psittaciformes'], ['Familia', 'Psittacidae'], ['Especie', 'Ara macao']],
    tucan: [['Clase', 'Aves'], ['Orden', 'Piciformes'], ['Familia', 'Ramphastidae'], ['Especie', 'Ramphastos spp.']],
    colibries: [['Clase', 'Aves'], ['Orden', 'Apodiformes'], ['Familia', 'Trochilidae'], ['Nota', 'Varias especies']],
    'aves-acuaticas': [['Clase', 'Aves'], ['Géneros', 'Varios'], ['Ejemplos', 'Gavilán blanco · gallito de agua'], ['Nota', 'Registradas en Golfito']],
  };
})();
