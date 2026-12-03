// Acreditaciones y certificaciones (data/acreditaciones.json)
// la que tiene "destacada": true va arriba en grande; las demas se agrupan por "tipo"

// Declaraciones iniciales
const ICONOS_TIPO = {'Tecnología': 'fa-solid fa-microchip', 'Idiomas': 'fa-solid fa-language'}; //los demas tipos usan una medalla
const ORDEN_TIPOS = ['Tecnología', 'Idiomas']; //los tipos que no esten aqui van al final, en el orden del json
const contenedorAcreditaciones = document.getElementById('lista_acreditaciones');
let ACREDITACIONES = []; //contenido de data/acreditaciones.json


function iconoAcreditacion(a){
  return a.icono || ICONOS_TIPO[a.tipo] || 'fa-solid fa-award';
}

// enlace de verificacion y pdf (solo los que existan)
function accionesAcreditacion(a, destacada){
  const donde = a.plataforma ? ' en ' + esc(a.plataforma) : '';
  const nombre = `<span class="visually-hidden">: ${esc(a.titulo)}</span>`;
  let html = enlaceExterno(a.verificacion,
    destacada ? `Verificar${donde}${nombre} <span aria-hidden="true">↗</span>` : `Verificar${nombre} <span aria-hidden="true">↗</span>`,
    destacada ? 'btn-type1' : 'enlace-tarjeta');
  const pdf = urlSegura(a.pdf);
  if(pdf){
    html += `<a class="${destacada ? 'btn-type2' : 'enlace-tarjeta secundario'}" href="${esc(pdf)}" download>
        <i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i> Descargar PDF${nombre}</a>`;
  }
  return html;
}

function tarjetaDestacada(a){
  const acciones = accionesAcreditacion(a, true);
  return `<article class="acreditacion-destacada" data-animar>
      <div class="sello" aria-hidden="true"><i class="${esc(iconoAcreditacion(a))}"></i></div>
      <div>
        <div class="tarjeta-meta"><span>${esc(a.etiqueta || 'Acreditación destacada')}</span>${a.fecha ? `<span>${esc(fechaTexto(a.fecha))}</span>` : ''}</div>
        <h2>${esc(a.titulo)}</h2>
        ${a.emisor ? `<p class="acreditacion-emisor">${esc(a.emisor)}</p>` : ''}
        ${a.descripcion ? `<p>${esc(a.descripcion)}</p>` : ''}
      </div>
      ${acciones ? `<div class="acreditacion-acciones">${acciones}</div>` : ''}
    </article>`;
}

function tarjetaAcreditacion(a){
  const acciones = accionesAcreditacion(a, false);
  return `<article class="acreditacion" data-animar>
      <div class="acreditacion-cabeza">
        <span class="acreditacion-icono" aria-hidden="true"><i class="${esc(iconoAcreditacion(a))}"></i></span>
        <div>
          <h3>${esc(a.titulo)}</h3>
          ${a.emisor ? `<p class="acreditacion-emisor">${esc(a.emisor)}</p>` : ''}
        </div>
      </div>
      ${a.fecha ? `<div class="tarjeta-meta"><span>Obtenida</span><span>${esc(fechaTexto(a.fecha))}</span></div>` : ''}
      ${a.descripcion ? `<p>${esc(a.descripcion)}</p>` : ''}
      ${acciones ? `<div class="tarjeta-enlaces">${acciones}</div>` : ''}
    </article>`;
}

// tipos en el orden de ORDEN_TIPOS y luego los demas
function tiposOrdenados(lista){
  const tipos = [];
  lista.forEach(a => { const t = a.tipo || 'Otras'; if(!tipos.includes(t)) tipos.push(t); });
  return tipos.sort((x, y) => {
    const ix = ORDEN_TIPOS.indexOf(x), iy = ORDEN_TIPOS.indexOf(y);
    return (ix === -1 ? 99 : ix) - (iy === -1 ? 99 : iy);
  });
}

function renderAcreditaciones(){
  const destacadas = ACREDITACIONES.filter(a => a.destacada);
  const resto = ACREDITACIONES.filter(a => !a.destacada);
  let html = destacadas.map(tarjetaDestacada).join('');
  tiposOrdenados(resto).forEach((tipo, k) => {
    const grupo = resto.filter(a => (a.tipo || 'Otras') === tipo);
    html += `<div class="bloque">
        <h2 class="subtitulo"><span class="numero">${String(k + 1).padStart(2, '0')}</span> ${esc(tipo)}</h2>
        <div class="grid-acreditaciones" data-animar-grupo>${grupo.map(tarjetaAcreditacion).join('')}</div>
      </div>`;
  });
  contenedorAcreditaciones.innerHTML = html || '<p class="sin-resultados">Todavía no hay acreditaciones registradas.</p>';
  contenedorAcreditaciones.setAttribute('aria-busy', 'false');
  observarAnimaciones(contenedorAcreditaciones);
}

function cargarAcreditaciones(){
  if(!contenedorAcreditaciones) return;
  cargarJSON('acreditaciones').then(datos => {
    ACREDITACIONES = Array.isArray(datos) ? datos : [];
    renderAcreditaciones();
  }).catch(error => mostrarErrorCarga(contenedorAcreditaciones, error));
}

cargarAcreditaciones();
