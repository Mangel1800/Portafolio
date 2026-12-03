// Tema claro u oscuro: corre en el <head> antes de pintar la pagina para que no parpadee
// orden: lo que eligio el visitante > lo que tiene su sistema > oscuro
(function(){
  const raiz = document.documentElement;
  const sistemaClaro = window.matchMedia('(prefers-color-scheme: light)').matches;
  let tema = sistemaClaro ? 'light' : 'dark';
  try{
    const guardado = localStorage.getItem('tema');
    if(guardado === 'light' || guardado === 'dark') tema = guardado; //lo que eligio con el boton
  }catch(e){ /* sin localStorage (modo privado) se usa el del sistema */ }

  raiz.setAttribute('data-bs-theme', tema); //bootstrap 5.3 cambia sus colores con este atributo
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute('content', tema === 'light' ? '#FFF4EC' : '#120A21'); //color de la barra del navegador en el celular

  // animaciones al hacer scroll: solo si el navegador las soporta y no se pidio reducir movimiento
  if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    raiz.classList.add('animado');
    //si main.js no carga en 3 segundos se muestra todo, para que nada se quede oculto
    setTimeout(() => { if(!raiz.classList.contains('animado-listo')) raiz.classList.remove('animado'); }, 3000);
  }
})();
