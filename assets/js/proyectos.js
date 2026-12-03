// Proyectos: tarjetas, filtros por area y detalle de cada proyecto (modal de bootstrap)
// los datos estan en data/proyectos.json; para agregar un proyecto solo se edita ese archivo
// se usa en projects.html (todos los proyectos) y en index.html (solo los destacados)

// Declaraciones iniciales
const SIN_IMAGEN = 'assets/img/proyectos/sin-imagen.svg'; //se muestra si falta la imagen del proyecto
const gridProyectos = document.getElementById('grid_proyectos'); //projects.html
const gridDestacados = document.getElementById('grid_destacados'); //index.html
let PROYECTOS = []; //contenido de data/proyectos.json
let filtroArea = 'todos'; //area elegida en los filtros
let ultimoBoton = null; //boton que abrio el detalle (el foco regresa ahi al cerrar)


// ---------- tarjetas ----------
// botones y enlaces de la parte de abajo de cada tarjeta
function enlacesProyecto(p, conDetalle){
  const e = p.enlaces || {};
  const nombre = `<span class="visually-hidden">: ${esc(p.titulo)}</span>`; //para que los lectores de pantalla distingan cada enlace
  let html = conDetalle
    ? `<button type="button" class="enlace-tarjeta ver-proyecto" data-id="${esc(p.id)}">Ver detalles${nombre} <span aria-hidden="true">+</span></button>`
    : `<a class="enlace-tarjeta" href="projects.html#${encodeURIComponent(p.id)}">Ver detalles${nombre} <span aria-hidden="true">→</span></a>`;
  html += enlaceExterno(e.demo, `Ver demo${nombre} <span aria-hidden="true">↗</span>`, 'enlace-tarjeta');
  html += enlaceExterno(e.codigo, `<i class="fa-brands fa-github" aria-hidden="true"></i> Ver código${nombre}`, 'enlace-tarjeta secundario');
  html += enlaceExterno(e.drive, `<i class="fa-solid fa-folder-open" aria-hidden="true"></i> Ver archivos${nombre}`, 'enlace-tarjeta secundario');
  return html;
}

// i es la posicion del proyecto en el json (el numero no cambia aunque se filtre)
function tarjetaProyecto(p, i, conDetalle){
  const numero = String(i + 1).padStart(2, '0');
  const tecnologias = (p.tecnologias || []).map(t => `<li>${esc(t)}</li>`).join('');
  return `<article class="tarjeta-proyecto" data-animar>
      <div class="tarjeta-imagen">
        <img src="${esc(urlSegura(p.imagen) || SIN_IMAGEN)}" alt="${esc(p.imagen_alt || '')}" width="960" height="600" loading="lazy" decoding="async">
        ${p.institucion ? `<span class="tarjeta-insignia">${esc(p.institucion)}</span>` : ''}
      </div>
      <div class="tarjeta-info">
        <div class="tarjeta-meta"><span>${numero} / ${esc(p.tipo)}</span>${p.anio ? `<span>${esc(p.anio)}</span>` : ''}</div>
        <h3>${esc(p.titulo)}</h3>
        <p>${esc(p.resumen)}</p>
        ${tecnologias ? `<ul class="etiquetas">${tecnologias}</ul>` : ''}
        <div class="tarjeta-enlaces">${enlacesProyecto(p, conDetalle)}</div>
      </div>
    </article>`;
}

// si una imagen no existe se cambia por sin-imagen.svg
function prepararImagenes(contenedor){
  contenedor.querySelectorAll('.tarjeta-imagen img').forEach(img => {
    img.addEventListener('error', () => { img.src = SIN_IMAGEN; }, {once: true});
  });
}


// ---------- filtros por area ----------
// las areas salen de los proyectos: si un proyecto nuevo trae un area nueva, aparece su boton
function areasDisponibles(){
  const areas = [];
  PROYECTOS.forEach(p => (p.areas || []).forEach(a => { if(!areas.includes(a)) areas.push(a); }));
  return areas;
}

function renderFiltros(){
  const contenedor = document.getElementById('filtros_proyectos');
  if(!contenedor) return;
  const botones = [['todos', 'Todos', PROYECTOS.length]]
    .concat(areasDisponibles().map(a => [a, a, PROYECTOS.filter(p => (p.areas || []).includes(a)).length]));
  contenedor.innerHTML = botones.map(([valor, texto, n]) =>
    `<button type="button" class="filtro" data-area="${esc(valor)}" aria-pressed="${valor === filtroArea}">${esc(texto)}
       <span class="cuenta" aria-hidden="true">${n}</span><span class="visually-hidden"> (${n} ${plural(n, 'proyecto', 'proyectos')})</span></button>`).join('');
}

function bindFiltros(){
  const contenedor = document.getElementById('filtros_proyectos');
  if(!contenedor) return;
  contenedor.addEventListener('click', e => {
    const boton = e.target.closest('.filtro');
    if(!boton) return;
    filtroArea = boton.dataset.area;
    contenedor.querySelectorAll('.filtro').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
    renderProyectos();
  });
}


// ---------- listas ----------
function renderProyectos(){
  const visibles = filtroArea === 'todos' ? PROYECTOS : PROYECTOS.filter(p => (p.areas || []).includes(filtroArea));
  const conteo = document.getElementById('conteo_proyectos');
  if(conteo){
    conteo.textContent = visibles.length === PROYECTOS.length
      ? `${PROYECTOS.length} ${plural(PROYECTOS.length, 'proyecto', 'proyectos')}`
      : `${visibles.length} de ${PROYECTOS.length} proyectos`;
  }
  gridProyectos.innerHTML = visibles.length
    ? visibles.map(p => tarjetaProyecto(p, PROYECTOS.indexOf(p), true)).join('')
    : '<p class="sin-resultados">Todavía no hay proyectos en esta área.</p>';
  gridProyectos.setAttribute('aria-busy', 'false');
  prepararImagenes(gridProyectos);
  observarAnimaciones(gridProyectos);
}

// en el inicio solo van los que tienen "destacado": true
function renderDestacados(){
  const destacados = PROYECTOS.filter(p => p.destacado);
  gridDestacados.innerHTML = destacados.length
    ? destacados.map(p => tarjetaProyecto(p, PROYECTOS.indexOf(p), false)).join('')
    : '<p class="sin-resultados">Pronto agregaré proyectos destacados.</p>';
  gridDestacados.setAttribute('aria-busy', 'false');
  prepararImagenes(gridDestacados);
  observarAnimaciones(gridDestacados);
}


// ---------- detalle del proyecto ----------
function listaHTML(items){
  return (items || []).map(t => `<li>${esc(t)}</li>`).join('');
}

function abrirProyecto(id){
  const p = PROYECTOS.find(x => x.id === id);
  const modal = document.getElementById('modal_proyecto');
  if(!p || !modal || !window.bootstrap) return;
  const e = p.enlaces || {};

  const acciones = [
    enlaceExterno(e.demo, 'Ver demo <span aria-hidden="true">↗</span>', 'btn-type1'),
    enlaceExterno(e.codigo, '<span><i class="fa-brands fa-github" aria-hidden="true"></i> Ver código en GitHub</span> <span aria-hidden="true">↗</span>', 'btn-type2'),
    enlaceExterno(e.drive, '<span><i class="fa-solid fa-folder-open" aria-hidden="true"></i> Ver archivos del proyecto</span> <span aria-hidden="true">↗</span>', 'btn-type2'),
    enlaceExterno(e.documentacion, '<span><i class="fa-solid fa-book-open" aria-hidden="true"></i> Documentación</span> <span aria-hidden="true">↗</span>', 'btn-type2')
  ].join('');

  const puntos = listaHTML(p.puntos);
  const equipo = listaHTML(p.equipo);
  const tecnologias = listaHTML(p.tecnologias);

  document.getElementById('modal_proyecto_meta').textContent = [p.tipo, p.institucion, p.anio].filter(Boolean).join(' · ');
  document.getElementById('modal_proyecto_titulo').textContent = p.titulo;
  document.getElementById('modal_proyecto_cuerpo').innerHTML = `
    <div class="detalle-grid">
      <div class="detalle-texto">
        ${p.subtitulo ? `<p class="detalle-subtitulo">${esc(p.subtitulo)}</p>` : ''}
        ${(p.descripcion || []).map(t => `<p>${esc(t)}</p>`).join('')}
        ${puntos ? `<h3 class="detalle-h">Qué hace</h3><ul class="lista-puntos">${puntos}</ul>` : ''}
      </div>
      <aside class="detalle-lateral" aria-label="Datos del proyecto">
        ${tecnologias ? `<div class="detalle-dato"><span>Tecnologías</span><ul class="etiquetas mb-0">${tecnologias}</ul></div>` : ''}
        ${equipo ? `<div class="detalle-dato"><span>Equipo</span><ul class="lista-limpia">${equipo}</ul></div>` : ''}
        ${acciones ? `<div class="detalle-acciones">${acciones}</div>` : ''}
      </aside>
    </div>`;

  history.replaceState(null, '', '#' + encodeURIComponent(p.id)); //la direccion queda lista para compartir
  bootstrap.Modal.getOrCreateInstance(modal).show();
}

// projects.html#recetario-inteligente abre ese proyecto directo
function abrirDesdeHash(){
  const id = decodeURIComponent(location.hash.slice(1));
  if(id && PROYECTOS.some(p => p.id === id)) abrirProyecto(id);
}

function bindProyectos(){
  document.addEventListener('click', e => {
    const boton = e.target.closest('.ver-proyecto');
    if(!boton) return;
    ultimoBoton = boton;
    abrirProyecto(boton.dataset.id);
  });
  const modal = document.getElementById('modal_proyecto');
  if(modal){
    modal.addEventListener('hidden.bs.modal', () => {
      history.replaceState(null, '', location.pathname + location.search); //quita el #id de la direccion
      if(ultimoBoton && document.body.contains(ultimoBoton)) ultimoBoton.focus();
    });
  }
  window.addEventListener('hashchange', abrirDesdeHash);
}


// ---------- arranque ----------
function cargarProyectos(){
  if(!gridProyectos && !gridDestacados) return;
  cargarJSON('proyectos').then(datos => {
    PROYECTOS = Array.isArray(datos) ? datos : [];
    if(gridProyectos){
      renderFiltros();
      bindFiltros();
      renderProyectos();
      bindProyectos();
      abrirDesdeHash();
    }
    if(gridDestacados) renderDestacados();
  }).catch(error => {
    if(gridProyectos) mostrarErrorCarga(gridProyectos, error);
    if(gridDestacados) mostrarErrorCarga(gridDestacados, error);
  });
}

cargarProyectos();
