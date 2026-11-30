/* Pavones Natural · colecciones, fichas, bibliografía y navegación. */
(function () {
  'use strict';

  var D = window.DATOS || {};
  var fichas = D.fichas || [];
  var colecciones = D.colecciones || [];
  var CLAVE = 'pavonesnatural_guardadas';
  var CLAVE_TEMA = 'pavonesnatural_tema';
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('grid');
  var filtros = $('filtros');
  var buscar = $('buscar');
  var vacio = $('vacio');
  var resultados = $('resultados');
  var progreso = $('progreso');
  var modal = $('modal');
  var visor = $('visor');
  var visorRuta = '';
  var visorIndice = 0;
  var visorOrigen = null;
  var modalOrigen = null;
  var historialFicha = false;
  var estado = { coleccion: (colecciones[0] && colecciones[0].id) || 'lugares', categoria: 'Todas', soloGuardadas: false, ordenTema: true };
  var actual = null;
  var visiblesActuales = [];
  var seccionesActivas = [];

  /* ---------- utilidades ---------- */
  function escapar(texto) {
    return String(texto == null ? '' : texto).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normalizar(texto) {
    return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function resaltar(texto, tokens) {
    var seguro = escapar(texto);
    var patrones = tokens
      .map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); })
      .filter(Boolean);
    if (!patrones.length) return seguro;
    return seguro.replace(new RegExp('(' + patrones.join('|') + ')', 'gi'), '<mark>$1</mark>');
  }

  function tokens() { return normalizar(buscar.value).split(/\s+/).filter(Boolean); }

  function textoDe(ficha) {
    var extra = (D.contextoLugares && D.contextoLugares[ficha.id]) || {};
    return normalizar([
      ficha.titulo, ficha.nombre, ficha.zona, ficha.categoria, ficha.estado,
      ficha.texto, ficha.historia, ficha.importancia, ficha.curiosidad,
      extra.cultura, extra.queVer, extra.comoLlegar,
      (ficha.detalles || []).join(' '),
      (ficha.especies || []).join(' '),
      (ficha.datos || []).map(function (d) { return d.join(' '); }).join(' '),
      (D.taxonomia && D.taxonomia[ficha.id]
        ? D.taxonomia[ficha.id].map(function (d) { return d.join(' '); }).join(' ')
        : ''),
    ].join(' '));
  }

  function guardadas() {
    try {
      var valor = JSON.parse(localStorage.getItem(CLAVE) || '[]');
      if (!Array.isArray(valor)) return [];
      return valor.filter(function (id, i) {
        return typeof id === 'string' &&
          valor.indexOf(id) === i &&
          fichas.some(function (f) { return f.id === id; });
      });
    } catch (e) { return []; }
  }

  function escribirGuardadas(ids) {
    try { localStorage.setItem(CLAVE, JSON.stringify(ids)); } catch (e) { /* modo privado */ }
  }

  function estaGuardada(id) { return guardadas().indexOf(id) >= 0; }

  function cambiarHash(valor, reemplazar) {
    try {
      history[reemplazar ? 'replaceState' : 'pushState'](null, '', valor);
    } catch (e) {
      try {
        if (valor.charAt(0) === '#') window.location.hash = valor.slice(1);
        else if (window.location.hash) window.location.hash = '';
      } catch (e2) { /* file:// */ }
    }
  }

  function fichasDeColeccion() {
    return fichas.filter(function (f) { return f.coleccion === estado.coleccion; });
  }

  function coleccionActual() {
    return colecciones.filter(function (c) { return c.id === estado.coleccion; })[0] || colecciones[0];
  }

  function rutaImagen(ficha) {
    if (ficha && D.imagenesFicha && D.imagenesFicha[ficha.id]) {
      return D.imagenesFicha[ficha.id];
    }
    var porColeccion = {
      lugares: 'golfo-dulce',
      animales: 'delfin',
      fauna: 'ballena',
      flora: 'manglar',
      rutas: 'sierpe',
      historia: 'corcovado',
    };
    var id = ficha && porColeccion[ficha.coleccion] ? porColeccion[ficha.coleccion] : 'golfo-dulce';
    return 'fotos/' + id + '.jpg';
  }

  function imagenDe(ficha) {
    return 'imagenes/' + rutaImagen(ficha);
  }

  function imagenWebp(ficha, ancho) {
    var archivo = rutaImagen(ficha).split('/').pop().replace(/\.jpe?g$/i, '');
    return 'imagenes/fotos/' + ancho + '/' + archivo + '.webp';
  }

  function webpDeRuta(ruta, ancho) {
    if (!/\.jpe?g$/i.test(ruta)) return ruta;
    var partes = ruta.split('/');
    var archivo = partes.pop().replace(/\.jpe?g$/i, '.webp');
    return partes.join('/') + '/' + ancho + '/' + archivo;
  }

  function actualizarProgreso() {
    var total = guardadas().length;
    progreso.textContent = total + '/' + fichas.length + ' guardadas';
    $('progreso-linea').style.width = (fichas.length ? (total / fichas.length) * 100 : 0) + '%';
  }

  /* ---------- foco y fondo inerte ---------- */
  function aislarFondo(excepto) {
    Array.prototype.forEach.call(
      document.querySelectorAll('body > .saltar, body > header, body > main, body > section, body > footer, body > #modal, body > #visor'),
      function (elemento) { elemento.inert = elemento !== excepto; }
    );
  }

  function liberarFondo() {
    Array.prototype.forEach.call(
      document.querySelectorAll('body > .saltar, body > header, body > main, body > section, body > footer, body > #modal, body > #visor'),
      function (elemento) { elemento.inert = false; }
    );
  }

  function enfocables(contenedor) {
    return Array.prototype.filter.call(
      contenedor.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      function (elemento) { return elemento.getClientRects().length > 0; }
    );
  }

  function atraparFoco(contenedor, evento) {
    if (evento.key !== 'Tab') return;
    var lista = enfocables(contenedor);
    if (!lista.length) {
      evento.preventDefault();
      return;
    }
    var primero = lista[0];
    var ultimo = lista[lista.length - 1];
    if (!contenedor.contains(document.activeElement)) {
      evento.preventDefault();
      primero.focus();
      return;
    }
    if (evento.shiftKey && document.activeElement === primero) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primero.focus();
    }
  }

  /* ---------- navegación de colecciones ---------- */
  function crearColecciones() {
    $('colecciones').innerHTML = '';
    colecciones.forEach(function (coleccion) {
      var cantidad = fichas.filter(function (f) { return f.coleccion === coleccion.id; }).length;
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.setAttribute('data-coleccion', coleccion.id);
      boton.setAttribute('aria-pressed', String(coleccion.id === estado.coleccion));
      boton.innerHTML = '<span aria-hidden="true">' + escapar(coleccion.icono) + '</span> ' +
        escapar(coleccion.titulo) + ' <small>' + cantidad + '</small>';
      $('colecciones').appendChild(boton);
    });
    var actualC = coleccionActual();
    if (actualC) {
      $('coleccion-icono').textContent = actualC.icono;
      $('coleccion-titulo').textContent = actualC.titulo;
      $('coleccion-descripcion').textContent = actualC.descripcion || '';
      $('consejo-coleccion').textContent =
        (D.consejosColeccion && D.consejosColeccion[actualC.id]) || '';
    }
  }

  function elegirColeccion(id) {
    if (!colecciones.some(function (c) { return c.id === id; })) return;
    estado.coleccion = id;
    estado.categoria = 'Todas';
    crearColecciones();
    crearFiltros();
    pintar();
    $('explorar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function crearFiltros() {
    var categorias = ['Todas'];
    fichasDeColeccion().forEach(function (f) {
      if (categorias.indexOf(f.categoria) < 0) categorias.push(f.categoria);
    });
    filtros.innerHTML = '';
    categorias.forEach(function (categoria) {
      var cantidad = categoria === 'Todas'
        ? fichasDeColeccion().length
        : fichasDeColeccion().filter(function (f) { return f.categoria === categoria; }).length;
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.setAttribute('data-categoria', categoria);
      boton.setAttribute('aria-pressed', String(categoria === estado.categoria));
      boton.innerHTML = escapar(categoria) + ' <span class="conteo">' + cantidad + '</span>';
      filtros.appendChild(boton);
    });
  }

  /* ---------- tarjetas ---------- */
  function calculaVisibles() {
    var tokensBusqueda = tokens();
    var lista = fichasDeColeccion().filter(function (ficha) {
      if (estado.categoria !== 'Todas' && ficha.categoria !== estado.categoria) return false;
      if (estado.soloGuardadas && !estaGuardada(ficha.id)) return false;
      return tokensBusqueda.every(function (t) { return textoDe(ficha).indexOf(t) >= 0; });
    });
    if (estado.ordenTema) {
      var orden = [];
      fichasDeColeccion().forEach(function (f) {
        if (orden.indexOf(f.categoria) < 0) orden.push(f.categoria);
      });
      lista.sort(function (a, b) {
        return (orden.indexOf(a.categoria) - orden.indexOf(b.categoria)) ||
          a.titulo.localeCompare(b.titulo, 'es');
      });
    } else {
      lista.sort(function (a, b) { return a.titulo.localeCompare(b.titulo, 'es'); });
    }
    return lista;
  }

  function pintar() {
    visiblesActuales = calculaVisibles();
    var tokensBusqueda = tokens();
    grid.innerHTML = '';

    visiblesActuales.forEach(function (ficha) {
      var guardada = estaGuardada(ficha.id);
      var tarjeta = document.createElement('article');
      tarjeta.className = 'tarjeta';
      tarjeta.setAttribute('data-id', ficha.id);
      tarjeta.innerHTML =
        '<div class="tarjeta-portada">' +
          '<picture class="tarjeta-picture">' +
            '<source type="image/webp" srcset="' + escapar(imagenWebp(ficha, 480)) + ' 480w, ' +
              escapar(imagenWebp(ficha, 960)) + ' 960w" ' +
              'sizes="(min-width: 1100px) 330px, (min-width: 720px) 44vw, 92vw">' +
            '<img class="tarjeta-imagen" src="' + escapar(imagenDe(ficha)) + '" alt="" aria-hidden="true" ' +
              'loading="lazy" decoding="async" width="960" height="720">' +
          '</picture>' +
          '<small>' + escapar(ficha.categoria) + '</small>' +
          '<span aria-hidden="true">' + escapar(ficha.icono) + '</span></div>' +
        '<button type="button" class="tarjeta-corazon' + (guardada ? ' guardado' : '') + '" ' +
          'data-guardar="' + escapar(ficha.id) + '" aria-pressed="' + guardada + '" ' +
          'aria-label="' + (guardada ? 'Quitar de guardadas' : 'Guardar ficha') + ': ' + escapar(ficha.titulo) + '">⭐</button>' +
        '<button type="button" class="tarjeta-zoom' + (imagenesDe(ficha).length > 1 ? ' con-galeria' : '') + '" ' +
          'data-zoom="' + escapar(ficha.id) + '" ' +
          'aria-label="Ver imagen completa: ' + escapar(ficha.titulo) + '">🔍' +
          (imagenesDe(ficha).length > 1 ? '<small>' + imagenesDe(ficha).length + '</small>' : '') +
          '</button>' +
        '<div class="tarjeta-cuerpo">' +
          '<h3>' + resaltar(ficha.titulo, tokensBusqueda) + '</h3>' +
          (ficha.nombre ? '<p class="tarjeta-nombre">' + escapar(ficha.nombre) + '</p>' : '') +
          '<p>' + resaltar(ficha.texto, tokensBusqueda) + '</p>' +
        '</div>' +
        '<div class="tarjeta-pie"><span>Ficha de consulta</span>' +
          '<button type="button" class="tarjeta-leer" data-leer="' + escapar(ficha.id) + '" ' +
            'aria-label="Leer ficha: ' + escapar(ficha.titulo) + '">Leer →</button></div>' +
        '<div class="tarjeta-print"><strong>' + escapar(ficha.titulo) + '</strong>' +
          '<p>' + escapar(ficha.historia || '') + '</p>' +
          '<p>' + escapar(ficha.importancia || '') + '</p>' +
          ((D.contextoLugares && D.contextoLugares[ficha.id]) ? '<p>Cultura: ' + escapar(D.contextoLugares[ficha.id].cultura) + '</p>' : '') +
        '</div>';
      grid.appendChild(tarjeta);
    });

    vacio.hidden = visiblesActuales.length > 0;
    resultados.textContent = visiblesActuales.length + ' de ' + fichasDeColeccion().length +
      ' fichas · ' + (coleccionActual() || {}).titulo +
      (estado.categoria !== 'Todas' ? ' · ' + estado.categoria : '') +
      (estado.soloGuardadas ? ' · solo guardadas' : '');
  }

  /* ---------- secciones dinámicas de la ficha ---------- */
  function tabla(pares) {
    return '<dl class="tabla-datos">' + (pares || []).map(function (par) {
      return '<dt>' + escapar(par[0]) + '</dt><dd>' + escapar(par[1]) + '</dd>';
    }).join('') + '</dl>';
  }

  function lista(items) {
    return '<ul class="modal-detalles">' + (items || []).map(function (item) {
      return '<li>' + escapar(item) + '</li>';
    }).join('') + '</ul>';
  }

  function seccionesPara(ficha) {
    var secciones = [];
    var contexto = (D.contextoLugares && D.contextoLugares[ficha.id]) || null;

    var resumen = '<h3>Lo esencial</h3>' + lista(ficha.detalles) +
      (ficha.curiosidad ? '<div class="curiosidad"><span>💡</span><p>' + escapar(ficha.curiosidad) + '</p></div>' : '');
    secciones.push({ id: 'resumen', titulo: 'Resumen', html: resumen });

    var consejo = (D.consejosColeccion && D.consejosColeccion[ficha.coleccion]) || '';
    secciones.push({ id: 'visita', titulo: 'Visita', html:
      '<h3>En tu visita</h3>' +
      '<div class="dos-col">' +
        '<div><h4>¿Cuándo verla?</h4><p>' + escapar(ficha.cuando || 'Según temporada y condiciones locales.') + '</p></div>' +
        '<div><h4>¿Dónde?</h4><p>' + escapar(ficha.donde || 'Zona sur de Costa Rica.') + '</p></div>' +
      '</div>' +
      (consejo ? '<div class="consejo-visita"><span>🌿</span><p>' + escapar(consejo) + '</p></div>' : '') +
      '<p class="nota-visita">Confirma horarios, permisos y condiciones con un guía local antes de salir.</p>' });

    if (ficha.historia) secciones.push({ id: 'historia', titulo: 'Historia', html: '<h3>Historia</h3><p>' + escapar(ficha.historia) + '</p>' });

    if (contexto) {
      secciones.push({ id: 'cultura', titulo: 'Cultura', html:
        '<h3>Cultura y contexto</h3><p>' + escapar(contexto.cultura || '') + '</p>' +
        '<div class="dos-col">' +
          '<div><h4>Qué ver</h4><p>' + escapar(contexto.queVer || '') + '</p></div>' +
          '<div><h4>Cómo llegar</h4><p>' + escapar(contexto.comoLlegar || '') + '</p></div>' +
        '</div>' });
    }

    if (ficha.especies && ficha.especies.length) {
      secciones.push({ id: 'especies', titulo: 'Especies', html:
        '<h3>Especies relacionadas</h3><p>Selecciona una para abrir su ficha taxonómica.</p>' +
        '<div class="especies-lista">' + ficha.especies.map(function (id) {
          var especie = fichas.filter(function (f) { return f.id === id; })[0];
          if (!especie) return '';
          return '<button type="button" class="especie" data-especie="' + escapar(id) + '">' +
            '<span>' + escapar(especie.icono) + '</span><b>' + escapar(especie.titulo) + '</b>' +
            '<small>' + escapar(especie.nombre || '') + '</small></button>';
        }).join('') + '</div>' });
    }

    var taxonomia = D.taxonomia && D.taxonomia[ficha.id];
    if (taxonomia) {
      secciones.push({ id: 'taxonomia', titulo: 'Taxonomía', html:
        '<h3>Clasificación</h3>' + tabla(taxonomia) +
        (ficha.datos ? '<h4>Ficha rápida</h4>' + tabla(ficha.datos) : '') });
    }

    if (ficha.importancia) secciones.push({ id: 'importancia', titulo: 'Importancia', html: '<h3>Por qué importa</h3><p>' + escapar(ficha.importancia) + '</p>' });

    if (!taxonomia) {
      secciones.push({ id: 'datos', titulo: 'Datos', html: '<h3>Ficha rápida</h3>' + tabla(ficha.datos) });
    }

    return secciones;
  }

  function ponerSeccion(id) {
    $('pestanas').querySelectorAll('button').forEach(function (boton) {
      boton.setAttribute('aria-pressed', String(boton.getAttribute('data-seccion') === id));
    });
    $('seccion-contenido').querySelectorAll('.seccion-panel').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-panel') !== id;
    });
    $('seccion-contenido').scrollTop = 0;
  }

  /* ---------- modal ---------- */
  function abrir(id, sinHistorial, origen) {
    actual = fichas.filter(function (f) { return f.id === id; })[0] || null;
    if (!actual) return;

    var yaAbierto = !modal.hidden;
    if (!yaAbierto) {
      modalOrigen = origen || (document.activeElement !== document.body ? document.activeElement : null);
    }
    $('modal-icono').textContent = actual.icono || '🌿';
    $('modal-imagen').setAttribute('src', imagenWebp(actual, 480));
    $('modal-categoria').textContent = actual.coleccion === 'fauna' ? 'Fauna · ' + actual.categoria : actual.categoria;
    $('modal-titulo').textContent = actual.titulo || '';
    $('modal-nombre').textContent = actual.nombre || '';
    $('modal-estado').textContent = actual.estado || 'Ficha';
    $('modal-zona').textContent = actual.zona || '';
    $('modal-texto').textContent = actual.texto || '';

    seccionesActivas = seccionesPara(actual);
    $('pestanas').innerHTML = seccionesActivas.map(function (seccion, i) {
      return '<button type="button" data-seccion="' + escapar(seccion.id) + '" aria-pressed="' +
        (i === 0) + '">' + escapar(seccion.titulo) + '</button>';
    }).join('');
    $('seccion-contenido').innerHTML = seccionesActivas.map(function (seccion, i) {
      return '<section class="seccion-panel" data-panel="' + escapar(seccion.id) + '"' + (i ? ' hidden' : '') + '>' +
        seccion.html + '</section>';
    }).join('');

    actualizarBotonGuardar();
    modal.hidden = false;
    aislarFondo(modal);
    document.body.style.overflow = 'hidden';
    document.querySelector('.cerrar').focus();
    if (!sinHistorial && window.location.hash !== '#/' + id) {
      cambiarHash('#/' + id, yaAbierto);
      if (!yaAbierto) historialFicha = true;
    }
  }

  function cerrar(sinHistorial) {
    if (modal.hidden) return;
    cerrarVisor();
    var volverAtras = !sinHistorial && historialFicha && window.location.hash.indexOf('#/') === 0;
    modal.hidden = true;
    liberarFondo();
    document.body.style.overflow = '';
    actual = null;
    historialFicha = false;
    if (volverAtras) {
      try { history.back(); }
      catch (e) { cambiarHash(window.location.pathname + window.location.search, true); }
    } else if (!sinHistorial && window.location.hash.indexOf('#/') === 0) {
      cambiarHash(window.location.pathname + window.location.search, true);
    }
    var origen = modalOrigen;
    modalOrigen = null;
    if (origen && document.contains(origen) && origen.focus) origen.focus();
  }

  function navegar(direccion) {
    if (!actual || !visiblesActuales.length) return;
    var indice = -1;
    visiblesActuales.forEach(function (f, i) { if (f.id === actual.id) indice = i; });
    if (indice < 0) return;
    abrir(visiblesActuales[(indice + direccion + visiblesActuales.length) % visiblesActuales.length].id);
  }

  function actualizarBotonGuardar() {
    var boton = $('boton-guardar');
    var si = actual && estaGuardada(actual.id);
    boton.textContent = si ? '⭐ Guardada · quitar' : '⭐ Guardar en mi checklist';
    boton.classList.toggle('guardado', Boolean(si));
  }

  function alternarGuardarId(id) {
    if (!id) return;
    var ids = guardadas();
    var indice = ids.indexOf(id);
    if (indice >= 0) ids.splice(indice, 1);
    else ids.push(id);
    escribirGuardadas(ids);
    if (actual && actual.id === id) actualizarBotonGuardar();
    actualizarProgreso();
    pintar();
  }

  function alternarGuardar() {
    if (actual) alternarGuardarId(actual.id);
  }

  function compartir() {
    if (!actual) return;
    var url = window.location.href.split('#')[0] + '#/' + actual.id;
    var boton = $('boton-compartir');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        boton.textContent = '✓ Enlace copiado';
        window.setTimeout(function () { boton.textContent = '🔗 Compartir'; }, 2200);
      }, function () { window.prompt('Copia este enlace:', url); });
    } else {
      window.prompt('Copia este enlace:', url);
    }
  }

  /* ---------- visor de imagen completa ---------- */
  function imagenesDe(ficha) {
    var galeria = D.galerias && D.galerias[ficha.id];
    var rutas = galeria && galeria.length ? galeria : [imagenDe(ficha)];
    return rutas.map(function (ruta, i) {
      var completa = ruta.indexOf('imagenes/') === 0 ? ruta : 'imagenes/' + ruta;
      return {
        id: ficha.id,
        ruta: webpDeRuta(completa, 960),
        titulo: ficha.titulo + (rutas.length > 1 ? ' · ' + (i + 1) + '/' + rutas.length : ''),
      };
    });
  }

  function imagenesVisibles() {
    var lista = [];
    visiblesActuales.forEach(function (f) {
      imagenesDe(f).forEach(function (imagen) { lista.push(imagen); });
    });
    return lista;
  }

  function abrirVisor(ruta, titulo, indice, origen) {
    visorRuta = ruta;
    visorIndice = indice || 0;
    visorOrigen = origen || null;
    $('visor-imagen').setAttribute('src', ruta);
    $('visor-imagen').setAttribute('alt', titulo);
    $('visor-titulo').textContent = titulo;
    var lista = imagenesVisibles();
    $('visor-contador').textContent = lista.length
      ? (visorIndice + 1) + ' / ' + lista.length + ' imágenes de esta vista'
      : 'Imagen de la ficha';
    $('visor-credito').href = '#creditos-imagenes';
    visor.hidden = false;
    aislarFondo(visor);
    document.body.style.overflow = 'hidden';
    $('visor-cerrar').focus();
  }

  function abrirVisorFicha(id, origen) {
    var ficha = fichas.filter(function (f) { return f.id === id; })[0];
    if (!ficha) return;
    var lista = imagenesVisibles();
    var indice = -1;
    lista.forEach(function (item, i) { if (item.id === id) indice = i; });
    if (indice < 0) {
      lista = imagenesDe(ficha);
      indice = 0;
    }
    abrirVisor(lista[indice].ruta, lista[indice].titulo, indice, origen);
  }

  function cerrarVisor() {
    if (visor.hidden) return;
    visor.hidden = true;
    document.body.style.overflow = modal.hidden ? '' : 'hidden';
    if (modal.hidden) liberarFondo();
    else aislarFondo(modal);
    if (visorOrigen && visorOrigen.focus) visorOrigen.focus();
    visorOrigen = null;
    visorRuta = '';
  }

  function navegarVisor(direccion) {
    var lista = imagenesVisibles();
    if (!lista.length) return;
    var siguiente = (visorIndice + direccion + lista.length) % lista.length;
    abrirVisor(lista[siguiente].ruta, lista[siguiente].titulo, siguiente, null);
  }

  /* ---------- tema claro / noche ---------- */
  function aplicarTema(tema) {
    var oscuro = tema === 'oscuro';
    document.body.classList.toggle('tema-oscuro', oscuro);
    document.documentElement.style.colorScheme = oscuro ? 'dark' : 'light';
    var meta = $('meta-tema');
    if (meta) meta.setAttribute('content', oscuro ? '#0d1c18' : '#0c4436');
    var boton = $('boton-tema');
    boton.textContent = oscuro ? '☀️ Modo día' : '🌙 Modo noche';
    boton.setAttribute('aria-pressed', String(oscuro));
    boton.setAttribute('aria-label', oscuro ? 'Cambiar a modo día' : 'Cambiar a modo noche');
  }

  function guardarTema(tema) {
    try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* modo privado */ }
  }

  /* ---------- eventos ---------- */
  $('boton-tema').addEventListener('click', function () {
    var tema = document.body.classList.contains('tema-oscuro') ? 'claro' : 'oscuro';
    aplicarTema(tema);
    guardarTema(tema);
  });

  $('colecciones').addEventListener('click', function (e) {
    var boton = e.target.closest('button[data-coleccion]');
    if (boton) elegirColeccion(boton.getAttribute('data-coleccion'));
  });

  filtros.addEventListener('click', function (e) {
    var boton = e.target.closest('button[data-categoria]');
    if (!boton) return;
    estado.categoria = boton.getAttribute('data-categoria');
    filtros.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === boton)); });
    pintar();
  });

  buscar.addEventListener('input', pintar);

  document.querySelectorAll('[data-buscar]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      buscar.value = boton.getAttribute('data-buscar');
      estado.categoria = 'Todas';
      crearFiltros();
      pintar();
      buscar.focus();
    });
  });

  $('boton-guardadas').addEventListener('click', function () {
    estado.soloGuardadas = !estado.soloGuardadas;
    this.setAttribute('aria-pressed', String(estado.soloGuardadas));
    pintar();
  });

  $('boton-orden').addEventListener('click', function () {
    estado.ordenTema = !estado.ordenTema;
    this.setAttribute('aria-pressed', String(!estado.ordenTema));
    this.textContent = estado.ordenTema ? '🔤 Orden: tema' : '🔤 Orden: A-Z';
    pintar();
  });

  $('boton-sorprende').addEventListener('click', function () {
    var lista = calculaVisibles();
    var fuente = lista.length ? lista : fichasDeColeccion();
    if (!fuente.length) return;
    abrir(fuente[Math.floor(Math.random() * fuente.length)].id, false, this);
  });

  grid.addEventListener('click', function (e) {
    var zoom = e.target.closest('button[data-zoom]');
    if (zoom) {
      e.stopPropagation();
      abrirVisorFicha(zoom.getAttribute('data-zoom'), zoom);
      return;
    }
    var corazon = e.target.closest('button[data-guardar]');
    if (corazon) {
      e.stopPropagation();
      alternarGuardarId(corazon.getAttribute('data-guardar'));
      return;
    }
    var leer = e.target.closest('button[data-leer]');
    if (leer) {
      abrir(leer.getAttribute('data-leer'), false, leer);
      return;
    }
    var tarjeta = e.target.closest('.tarjeta');
    if (tarjeta) abrir(tarjeta.getAttribute('data-id'), false, tarjeta);
  });

  $('pestanas').addEventListener('click', function (e) {
    var boton = e.target.closest('button[data-seccion]');
    if (boton) ponerSeccion(boton.getAttribute('data-seccion'));
  });

  $('seccion-contenido').addEventListener('click', function (e) {
    var boton = e.target.closest('button[data-especie]');
    if (!boton) return;
    var id = boton.getAttribute('data-especie');
    var especie = fichas.filter(function (f) { return f.id === id; })[0];
    if (especie && especie.coleccion !== estado.coleccion) {
      estado.coleccion = especie.coleccion;
      estado.categoria = 'Todas';
      crearColecciones();
      crearFiltros();
      pintar();
    }
    abrir(id, false, boton);
  });

  modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-cerrar')) cerrar(); });

  $('boton-imagen-modal').addEventListener('click', function () {
    if (actual) abrirVisorFicha(actual.id, this);
  });
  $('visor-cerrar').addEventListener('click', cerrarVisor);
  $('visor-anterior').addEventListener('click', function () { navegarVisor(-1); });
  $('visor-siguiente').addEventListener('click', function () { navegarVisor(1); });
  $('visor-credito').addEventListener('click', function (e) {
    e.preventDefault();
    cerrarVisor();
    if (!modal.hidden) cerrar();
    $('creditos-imagenes').scrollIntoView({ behavior: 'smooth' });
  });
  visor.addEventListener('click', function (e) {
    if (e.target === visor || e.target.classList.contains('visor-inner')) cerrarVisor();
  });

  document.addEventListener('keydown', function (e) {
    if (!visor.hidden) {
      atraparFoco(visor, e);
      if (e.key === 'Escape') {
        e.preventDefault();
        cerrarVisor();
      } else if (e.key === 'ArrowLeft') navegarVisor(-1);
      else if (e.key === 'ArrowRight') navegarVisor(1);
      return;
    }
    if (modal.hidden) return;
    atraparFoco(modal, e);
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'ArrowLeft') navegar(-1);
    else if (e.key === 'ArrowRight') navegar(1);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var botones = Array.prototype.slice.call($('pestanas').querySelectorAll('button'));
      var indice = botones.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      var siguiente = (indice + (e.key === 'ArrowDown' ? 1 : -1) + botones.length) % botones.length;
      ponerSeccion(botones[siguiente].getAttribute('data-seccion'));
      e.preventDefault();
    }
  });

  $('boton-guardar').addEventListener('click', alternarGuardar);
  $('boton-compartir').addEventListener('click', compartir);
  $('boton-anterior').addEventListener('click', function () { navegar(-1); });
  $('boton-siguiente').addEventListener('click', function () { navegar(1); });
  $('boton-imprimir').addEventListener('click', function () { cerrarVisor(); if (!modal.hidden) cerrar(); window.print(); });

  function manejarHash() {
    var id = window.location.hash.replace(/^#\//, '');
    if (!id) {
      if (!modal.hidden) cerrar(true);
      return;
    }
    if (!modal.hidden && actual && actual.id === id) return;
    var ficha = fichas.filter(function (f) { return f.id === id; })[0];
    if (!ficha) return;
    if (ficha.coleccion !== estado.coleccion) {
      estado.coleccion = ficha.coleccion;
      estado.categoria = 'Todas';
      crearColecciones();
      crearFiltros();
      pintar();
    }
    abrir(id, true);
  }

  window.addEventListener('popstate', manejarHash);
  window.addEventListener('hashchange', manejarHash);

  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) {
      actualizarProgreso();
      if (actual) actualizarBotonGuardar();
      pintar();
    } else if (e.key === CLAVE_TEMA && e.newValue) {
      aplicarTema(e.newValue);
    }
  });

  /* ---------- bibliografía APA 7 ---------- */
  function crearBibliografia() {
    var referencias = window.BIBLIOGRAFIA || [];
    $('lista-bibliografia').innerHTML = referencias.map(function (ref) {
      var cita = escapar(ref.autor) + '. (' + escapar(ref.anio) + '). <em>' +
        escapar(ref.titulo) + '</em>. ' + escapar(ref.resto || '');
      if (ref.url) {
        cita += ' <a href="' + escapar(ref.url) + '" target="_blank" rel="noopener noreferrer">' +
          escapar(ref.url) + '</a>';
      }
      return '<li>' + cita + '</li>';
    }).join('');
    $('total-referencias').textContent = referencias.length;
  }

  /* ---------- glosario ---------- */
  function crearGlosario() {
    $('lista-glosario').innerHTML = (D.glosario || []).map(function (entrada) {
      return '<div><dt>' + escapar(entrada.termino) + '</dt><dd>' +
        escapar(entrada.definicion) + '</dd></div>';
    }).join('');
  }

  /* ---------- créditos de imágenes ---------- */
  function crearCreditosImagenes() {
    var creditos = window.CREDITOS_IMAGENES || [];
    $('lista-creditos').innerHTML = creditos.map(function (c) {
      return '<li><strong>' + escapar(c.archivo) + '</strong>: ' + escapar(c.autor) +
        ' (' + escapar(c.fecha) + '). <em>' + escapar(c.titulo) + '</em>. Wikimedia Commons. ' +
        'Licencia <a href="' + escapar(c.licenciaUrl) + '" target="_blank" rel="noopener noreferrer">' +
        escapar(c.licencia) + '</a>. <a href="' + escapar(c.url) +
        '" target="_blank" rel="noopener noreferrer">Ver archivo ↗</a></li>';
    }).join('');
  }

  /* ---------- inicio ---------- */
  var temaGuardado = null;
  try { temaGuardado = localStorage.getItem(CLAVE_TEMA); } catch (e) { /* modo privado */ }
  var prefiereOscuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  aplicarTema(temaGuardado || (prefiereOscuro ? 'oscuro' : 'claro'));
  if (window.matchMedia) {
    var consultaColor = window.matchMedia('(prefers-color-scheme: dark)');
    if (consultaColor.addEventListener) {
      consultaColor.addEventListener('change', function (e) {
        var guardado = null;
        try { guardado = localStorage.getItem(CLAVE_TEMA); } catch (e2) { /* modo privado */ }
        if (!guardado) aplicarTema(e.matches ? 'oscuro' : 'claro');
      });
    }
  }

  $('total-fichas').textContent = fichas.length;
  $('total-categorias').textContent = colecciones.length;
  crearBibliografia();
  crearGlosario();
  crearCreditosImagenes();

  crearColecciones();
  crearFiltros();
  actualizarProgreso();
  pintar();

  var inicial = window.location.hash.replace(/^#\//, '');
  if (inicial) abrir(inicial, true);

  if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js').catch(function () { /* sin PWA en este navegador */ });
    });
  }
})();
