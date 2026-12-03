// Funciones que usan todas las paginas: mis datos de contacto, barra de navegacion, pie de pagina,
// tema claro/oscuro, animaciones y la lectura de los archivos de data/

// Declaraciones iniciales
// mis datos: si algo cambia (correo, LinkedIn, CV) solo se edita aqui
const PERFIL = {
  nombre: 'Ángel Núñez Zamudio',
  correo_trabajo: 'angelnz.dev@gmail.com',
  correo_personal: 'nuzvic123@gmail.com',
  github: 'https://github.com/Mangel1800',
  linkedin: 'https://www.linkedin.com/', //link generico de LinkedIn (provisional): cambialo por la url de tu perfil, por ejemplo 'https://www.linkedin.com/in/tu-usuario/'
  cv: 'assets/files/CV_Angel_Nunez_Zamudio.pdf'
};

// paginas del menu, en orden; para agregar una pagina nueva solo se agrega aqui
const PAGINAS = [
  {id: 'inicio', texto: 'Inicio', url: 'index.html'},
  {id: 'acerca', texto: 'Acerca de mí', url: 'about.html'},
  {id: 'experiencia', texto: 'Experiencia', url: 'experience.html'},
  {id: 'proyectos', texto: 'Proyectos', url: 'projects.html'},
  {id: 'acreditaciones', texto: 'Acreditaciones', url: 'certifications.html'}
];
const CONTACTO = {id: 'contacto', texto: 'Contacto', url: 'contact.html'}; //va como boton al final del menu
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const COLOR_BARRA = {dark: '#120A21', light: '#FFF4EC'}; //color de la barra del navegador en el celular
const pagina = document.body.dataset.pagina || ''; //pagina actual, viene del atributo data-pagina del <body>
let observador = null; //IntersectionObserver de las animaciones


// ---------- utilidades ----------
// escapa un texto antes de meterlo en el html (evita XSS con los textos de los json)
function esc(texto){
  return String(texto ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

// solo deja pasar enlaces http(s) o rutas del propio sitio; lo demas (javascript:, data:) se descarta
function urlSegura(url){
  const u = String(url || '').trim();
  if(/^https?:\/\//i.test(u)) return u;
  if(/^(assets|data)\/[^:]*$/.test(u) || /^[\w-]+\.html(#[\w-]*)?$/.test(u)) return u;
  return '';
}

// 'AAAA-MM' o 'AAAA-MM-DD' -> 'jun 2025'; si solo trae el anio se deja igual
function fechaTexto(iso){
  const m = /^(\d{4})(?:-(\d{2}))?/.exec(iso || '');
  if(!m) return String(iso || '');
  return m[2] ? MESES[Number(m[2]) - 1] + ' ' + m[1] : m[1];
}

// singular o plural segun la cantidad ("1 proyecto", "3 proyectos")
function plural(n, uno, varios){
  return n === 1 ? uno : varios;
}

// enlace que se abre en otra pestana, con aviso para lectores de pantalla
// contenido ya debe venir escapado (puede traer iconos)
function enlaceExterno(url, contenido, clase = ''){
  const u = urlSegura(url);
  if(!u) return '';
  return `<a href="${esc(u)}" class="${clase}" target="_blank" rel="noopener noreferrer">${contenido}<span class="visually-hidden"> (se abre en una pestaña nueva)</span></a>`;
}


// ---------- lectura de los json de data/ ----------
function cargarJSON(nombre){
  return fetch('data/' + nombre + '.json').then(resp => {
    if(!resp.ok) throw new Error(nombre + '.json (' + resp.status + ')');
    return resp.json();
  });
}

// aviso cuando no se pueden leer los json (por ejemplo, al abrir el html con doble clic)
function mostrarErrorCarga(contenedor, error){
  console.warn('No se pudieron leer los datos:', error);
  const local = location.protocol === 'file:';
  contenedor.setAttribute('aria-busy', 'false');
  contenedor.innerHTML = `<div class="aviso-error" role="alert">
      <h3><i class="fa-solid fa-folder-open" aria-hidden="true"></i> No se pudieron leer los archivos de <code>data/</code></h3>
      <p>${local
        ? 'Abriste la página con doble clic y el navegador no deja leer archivos de tu computadora. Ábrela con un servidor local (<code>python -m http.server</code> o Live Server de VS Code) o desde GitHub Pages.'
        : 'Revisa que el archivo exista y que el JSON no tenga errores de formato (comas, comillas o corchetes).'}</p>
    </div>`;
}


// ---------- barra de navegacion ----------
function renderNavbar(){
  const encabezado = document.getElementById('encabezado');
  if(!encabezado) return;
  const enlaces = PAGINAS.map(p => {
    const actual = p.id === pagina;
    return `<li class="nav-item"><a class="nav-link${actual ? ' active' : ''}" href="${p.url}"${actual ? ' aria-current="page"' : ''}>${p.texto}</a></li>`;
  }).join('');
  const enContacto = pagina === CONTACTO.id;

  encabezado.innerHTML = `
    <nav id="navbar" class="navbar navbar-expand-lg fixed-top" aria-label="Navegación principal">
      <div class="navbar-contenedor">
        <a class="marca" href="index.html">
          <span class="marca-nombre">Ángel Núñez<span>.</span></span>
          <span class="marca-texto">INGENIERÍA EN IA / IBERO</span>
          <span class="visually-hidden">, ir al inicio</span>
        </a>
        <div class="navbar-herramientas">
          <button type="button" id="btn_tema" class="btn-tema" aria-pressed="false" aria-label="Modo claro" title="Cambiar entre modo claro y oscuro">
            <i class="fa-solid fa-moon icono-luna" aria-hidden="true"></i>
            <i class="fa-solid fa-sun icono-sol" aria-hidden="true"></i>
          </button>
          <button type="button" class="btn-menu" data-bs-toggle="collapse" data-bs-target="#menu_principal"
                  aria-controls="menu_principal" aria-expanded="false" aria-label="Abrir menú">
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
          </button>
        </div>
        <div class="collapse navbar-collapse" id="menu_principal">
          <ul class="navbar-nav ms-lg-auto">${enlaces}</ul>
          <a class="btn-contacto${enContacto ? ' active' : ''}" href="${CONTACTO.url}"${enContacto ? ' aria-current="page"' : ''}>${CONTACTO.texto} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </nav>`;
}

// menu de celular: texto del boton, fondo de la barra y tecla Escape
function bindMenu(){
  const menu = document.getElementById('menu_principal');
  const boton = document.querySelector('.btn-menu');
  const navbar = document.getElementById('navbar');
  if(!menu || !boton || !navbar) return;
  menu.addEventListener('show.bs.collapse', () => { boton.setAttribute('aria-label', 'Cerrar menú'); navbar.classList.add('menu-abierto'); });
  menu.addEventListener('hidden.bs.collapse', () => { boton.setAttribute('aria-label', 'Abrir menú'); navbar.classList.remove('menu-abierto'); });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.classList.contains('show') && window.bootstrap){
      bootstrap.Collapse.getOrCreateInstance(menu, {toggle: false}).hide();
      boton.focus(); //el foco regresa al boton que abrio el menu
    }
  });
}

// la barra se vuelve solida cuando la pagina ya bajo un poco
function bindScroll(){
  const navbar = document.getElementById('navbar');
  if(!navbar) return;
  let pendiente = false;
  const revisar = () => {
    navbar.classList.toggle('con-scroll', window.scrollY > 10);
    pendiente = false;
  };
  window.addEventListener('scroll', () => {
    if(pendiente) return;
    pendiente = true;
    requestAnimationFrame(revisar); //una revision por cuadro, no una por evento
  }, {passive: true});
  revisar();
}


// ---------- pie de pagina ----------
function renderPie(){
  const pie = document.getElementById('pie');
  if(!pie) return;
  const nav = PAGINAS.concat(CONTACTO).map(p => `<a href="${p.url}"${p.id === pagina ? ' aria-current="page"' : ''}>${p.texto}</a>`).join('');
  pie.innerHTML = `
    <div class="contenedor pie-contenedor">
      <div class="pie-marca">
        <a href="index.html" class="pie-logo">Ángel Núñez<span>.</span><span class="visually-hidden"> Volver al inicio</span></a>
        <p>Estudiante de Ingeniería en Inteligencia Artificial en la Universidad Iberoamericana. Aquí reúno mis proyectos, mi experiencia y mis acreditaciones.</p>
      </div>
      <div class="pie-columna">
        <span class="pie-titulo" id="pie_nav_titulo">NAVEGACIÓN</span>
        <nav aria-labelledby="pie_nav_titulo">${nav}</nav>
      </div>
      <div class="pie-columna">
        <span class="pie-titulo">CONECTA</span>
        <div class="pie-enlaces">
          ${enlaceExterno(PERFIL.github, '<i class="fa-brands fa-github" aria-hidden="true"></i> GitHub')}
          ${enlaceExterno(PERFIL.linkedin, '<i class="fa-brands fa-linkedin" aria-hidden="true"></i> LinkedIn')}
          <a href="mailto:${esc(PERFIL.correo_trabajo)}"><i class="fa-solid fa-envelope" aria-hidden="true"></i> Correo</a>
          <a href="${esc(PERFIL.cv)}" download><i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i> Descargar CV</a>
        </div>
      </div>
    </div>
    <div class="contenedor pie-final">
      <span>© ${new Date().getFullYear()} ${esc(PERFIL.nombre)}.</span>
      <a href="#top" class="pie-arriba">VOLVER ARRIBA <span aria-hidden="true">↑</span></a>
    </div>`;
}

// los enlaces con data-enlace="linkedin" toman la url de PERFIL.linkedin,
// asi al cambiar tu perfil solo se edita arriba y se actualizan todas las paginas
function aplicarEnlaces(){
  const url = urlSegura(PERFIL.linkedin);
  if(!url) return; //si se borra la url se queda el enlace que viene en el html
  document.querySelectorAll('a[data-enlace="linkedin"]').forEach(a => { a.href = url; });
}


// ---------- tema claro / oscuro ----------
function temaGuardado(){
  try{
    const t = localStorage.getItem('tema');
    return t === 'light' || t === 'dark' ? t : null;
  }catch(e){ return null; }
}

function aplicarTema(tema, animar = false){
  const raiz = document.documentElement;
  if(animar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    raiz.classList.add('cambiando-tema'); //transicion de colores solo mientras cambia
    setTimeout(() => raiz.classList.remove('cambiando-tema'), 400);
  }
  raiz.setAttribute('data-bs-theme', tema);
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', COLOR_BARRA[tema]);
  const boton = document.getElementById('btn_tema');
  if(boton) boton.setAttribute('aria-pressed', String(tema === 'light')); //presionado = modo claro
}

function bindTema(){
  const boton = document.getElementById('btn_tema');
  if(!boton) return;
  aplicarTema(document.documentElement.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark'); //sincroniza con lo que decidio tema.js
  boton.addEventListener('click', () => {
    const nuevo = document.documentElement.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light';
    try{ localStorage.setItem('tema', nuevo); }
    catch(e){ /* sin localStorage el cambio solo dura en esta pagina */ }
    aplicarTema(nuevo, true);
  });
  // si el visitante nunca eligio, se sigue el tema de su sistema
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
    if(!temaGuardado()) aplicarTema(e.matches ? 'light' : 'dark', true);
  });
}


// ---------- animaciones al hacer scroll ----------
function prepararAnimaciones(){
  const raiz = document.documentElement;
  if(!raiz.classList.contains('animado')) return; //tema.js decide si hay animaciones
  raiz.classList.add('animado-listo'); //avisa a tema.js que este archivo si cargo
  observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if(!entrada.isIntersecting) return;
      const el = entrada.target;
      observador.unobserve(el); //cada elemento se anima una sola vez
      el.classList.add('visible');
      const retraso = parseFloat(el.style.getPropertyValue('--retraso')) || 0;
      setTimeout(() => { el.removeAttribute('data-animar'); el.style.removeProperty('--retraso'); }, retraso + 800); //quita la transicion para que regresen los efectos de hover
    });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});
  observarAnimaciones(document);
}

// proyectos, acreditaciones y experiencia se dibujan despues de leer los json,
// por eso cada pagina vuelve a llamar esta funcion con su contenedor
function observarAnimaciones(contenedor){
  if(!observador) return;
  const grupos = [...contenedor.querySelectorAll('[data-animar-grupo]')];
  if(contenedor.matches && contenedor.matches('[data-animar-grupo]')) grupos.push(contenedor);
  grupos.forEach(grupo => {
    grupo.querySelectorAll(':scope > [data-animar]').forEach((el, i) => el.style.setProperty('--retraso', Math.min(i * 70, 280) + 'ms')); //aparecen uno tras otro
  });
  contenedor.querySelectorAll('[data-animar]:not(.visible)').forEach(el => observador.observe(el));
}


// ---------- copiar correo ----------
// respaldo para navegadores o paginas sin la API del portapapeles
function copiarRespaldo(texto){
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let copiado = false;
  try{ copiado = document.execCommand('copy'); }
  catch(e){ copiado = false; }
  area.remove();
  return copiado;
}

function bindCopiar(){
  document.querySelectorAll('[data-copiar]').forEach(boton => {
    const etiqueta = boton.querySelector('.texto');
    boton.addEventListener('click', () => {
      const texto = boton.dataset.copiar;
      const avisar = ok => {
        boton.classList.toggle('copiado', ok);
        etiqueta.textContent = ok ? 'Copiado' : 'Cópialo a mano';
        setTimeout(() => { boton.classList.remove('copiado'); etiqueta.textContent = 'Copiar'; }, 2200);
      };
      if(navigator.clipboard && window.isSecureContext){
        navigator.clipboard.writeText(texto).then(() => avisar(true)).catch(() => avisar(copiarRespaldo(texto)));
      }else{
        avisar(copiarRespaldo(texto));
      }
    });
  });
}


// ---------- arranque ----------
// el script va al final del <body>, asi que el html de arriba ya existe
function iniciarSitio(){
  renderNavbar();
  renderPie();
  aplicarEnlaces();
  bindTema();
  bindMenu();
  bindScroll();
  bindCopiar();
  prepararAnimaciones();
}

iniciarSitio();
