// Experiencia: formacion academica y experiencia/actividades (data/experiencia.json)
// el orden del json es el orden en pantalla (lo mas reciente primero)

// Declaraciones iniciales
const LISTAS_EXPERIENCIA = {formacion: 'lista_formacion', actividades: 'lista_actividades'}; //llave del json -> id del contenedor


function tarjetaExperiencia(x, i){
  const numero = String(i + 1).padStart(2, '0');
  const puntos = (x.puntos || []).map(t => `<li>${esc(t)}</li>`).join('');
  const etiquetas = (x.etiquetas || []).map(t => `<li>${esc(t)}</li>`).join('');
  const detalles = (x.detalles || []).map(t => `<li>${esc(t)}</li>`).join('');
  const enfoque = x.enfoque && (x.enfoque.puntos || []).length
    ? `<aside class="exp-enfoque" aria-label="Enfoque: ${esc(x.titulo)}">
        <span class="exp-enfoque-area">${esc(x.enfoque.area)}</span>
        <ul>${x.enfoque.puntos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      </aside>`
    : '';

  return `<article class="tarjeta-exp${enfoque ? '' : ' sin-enfoque'}" data-animar>
      <div class="exp-indice" aria-hidden="true"><span>${numero}</span><div class="exp-linea"></div></div>
      <div class="exp-principal">
        <div class="tarjeta-meta"><span>${esc(x.categoria)}</span>${x.periodo ? `<span>${esc(x.periodo)}</span>` : ''}</div>
        <h3>${esc(x.titulo)}</h3>
        ${x.organizacion ? `<p class="exp-organizacion">${esc(x.organizacion)}</p>` : ''}
        ${x.descripcion ? `<p class="exp-descripcion">${esc(x.descripcion)}</p>` : ''}
        ${puntos ? `<ul class="lista-puntos">${puntos}</ul>` : ''}
        ${etiquetas ? `<ul class="etiquetas">${etiquetas}</ul>` : ''}
        ${detalles ? `<details class="exp-detalles">
            <summary><span>Ver más detalles<span class="visually-hidden"> de ${esc(x.titulo)}</span></span><span class="detalles-icono" aria-hidden="true">+</span></summary>
            <ul class="lista-puntos">${detalles}</ul>
          </details>` : ''}
      </div>
      ${enfoque}
    </article>`;
}

function renderExperiencia(datos){
  for(const [llave, id] of Object.entries(LISTAS_EXPERIENCIA)){
    const contenedor = document.getElementById(id);
    if(!contenedor) continue;
    const lista = Array.isArray(datos[llave]) ? datos[llave] : [];
    contenedor.innerHTML = lista.length
      ? lista.map(tarjetaExperiencia).join('')
      : '<p class="sin-resultados">Pronto agregaré información en esta sección.</p>';
    contenedor.setAttribute('aria-busy', 'false');
    observarAnimaciones(contenedor);
  }
}

function cargarExperiencia(){
  const contenedores = Object.values(LISTAS_EXPERIENCIA).map(id => document.getElementById(id)).filter(Boolean);
  if(!contenedores.length) return;
  cargarJSON('experiencia')
    .then(datos => renderExperiencia(datos || {}))
    .catch(error => contenedores.forEach(c => mostrarErrorCarga(c, error)));
}

cargarExperiencia();
