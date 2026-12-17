/* =============================================
   NOCTILUNIO — JS PRINCIPAL
   ============================================= */

/* ============================================
   DATOS CENTRALIZADOS
   Cambiar acá y se actualiza en todo el sitio.
   En el HTML (las claves admiten puntos, ej. "contacto.instagram"):
     <span data-config="clave">valor de respaldo</span>  → pone el texto
     <a data-href="clave" href="...">                    → arma el link según
        el último tramo de la clave (email, instagram, youtube, spotify)
   El HTML conserva los valores escritos como respaldo por si el JS no carga.
   ============================================ */
const CONFIG = {
  alias: 'noctilunio.musica',

  // Redes y contacto de la banda. Solo el dato, sin URL ni @.
  contacto: {
    email:     'noctilunio@gmail.com',
    instagram: 'noctilunio',
    youtube:   'noctilunio',              // handle del canal (youtube.com/@...)
    spotify:   '2kfqK05z2RnKfhaBf6PcAP',  // ID de artista
  },

  // Formulario de Contacto → Web3Forms (los mensajes llegan a noctilunio@gmail.com).
  // La clave NO es secreta: Web3Forms la diseñó para ir visible en el HTML.
  web3forms: {
    clave: '0732615f-966e-4869-afd6-f3abadd6a43d',
  },

  manager: {
    instagram: 'agencia.emme',
  },

  // Merch por categoría.
  //   precio: en pesos, sin puntos.
  //   talles: opcional. Si está, hay que elegir uno para agregar al carrito.
  //   aviso:  opcional. Se muestra en la categoría (<p data-aviso="categoria">),
  //           en el carrito y en el pedido.
  // En el HTML: <span data-precio="categoria">  y
  //             <button class="btn-pedir" data-producto="Nombre" data-categoria="categoria">
  merch: {
    remera:   { precio: 25000, talles: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    totebag:  { precio: 20000, aviso: 'Preventa · Demora estimada: 10 días' },
    fanzine:  { precio: 7000 },
    stickers: { precio: 3000 },
  },
};

const formatoPrecio = n => `$${n.toLocaleString('es-AR')}`;

// Lee una clave con puntos del CONFIG: leerConfig('manager.instagram')
const leerConfig = clave =>
  clave.split('.').reduce((obj, parte) => (obj == null ? undefined : obj[parte]), CONFIG);

// Cómo se arma cada link a partir del dato guardado en CONFIG.
const ARMAR_LINK = {
  email:     v => `mailto:${v}`,
  instagram: v => `https://www.instagram.com/${v}/`,
  youtube:   v => `https://www.youtube.com/@${v}`,
  spotify:   v => `https://open.spotify.com/intl-es/artist/${v}`,
};

function aplicarConfig() {
  document.querySelectorAll('[data-config]').forEach(el => {
    const valor = leerConfig(el.dataset.config);
    if (valor != null) el.textContent = valor;
  });
  document.querySelectorAll('[data-href]').forEach(el => {
    const clave = el.dataset.href;
    const tipo  = clave.split('.').pop();
    const valor = leerConfig(clave);
    if (valor != null && ARMAR_LINK[tipo]) el.href = ARMAR_LINK[tipo](valor);
  });
  document.querySelectorAll('[data-precio]').forEach(el => {
    const cat = CONFIG.merch[el.dataset.precio];
    if (cat) el.textContent = formatoPrecio(cat.precio);
  });
  document.querySelectorAll('[data-aviso]').forEach(el => {
    const aviso = CONFIG.merch[el.dataset.aviso]?.aviso;
    el.textContent = aviso || '';
    el.hidden = !aviso;
  });
}

/* ============================================
   NAVEGACIÓN (SPA)
   ============================================ */
const sections     = document.querySelectorAll('.page-section');
const navLinks     = document.querySelectorAll('[data-section]');
const bgSlideshow  = document.querySelector('.bg-slideshow');
const mainContainer = document.querySelector('.main-container');

// Muestra una sección. Si no existe (por ejemplo, está pausada dentro de un
// <template>), va a "inicio" para no dejar la pantalla vacía.
// Devuelve el id de la sección que quedó visible.
function irA(seccionId) {
  if (![...sections].some(s => s.id === seccionId)) seccionId = 'inicio';

  // Ocultar todas
  sections.forEach(s => s.classList.remove('active'));
  navLinks.forEach(a => a.classList.remove('active'));

  // Mostrar sección target
  document.getElementById(seccionId).classList.add('active');
  mainContainer.scrollTop = 0;

  // Marcar links activos
  document.querySelectorAll(`[data-section="${seccionId}"]`).forEach(a => a.classList.add('active'));

  // Fondo más oscuro cuando no estamos en inicio
  bgSlideshow.classList.toggle('dim', seccionId !== 'inicio');

  // Cerrar menú mobile si está abierto
  closeMobileMenu();

  return seccionId;
}

// Navegación por URL hash al cargar (irA ya resuelve los hash desconocidos)
function handleHash() {
  irA(window.location.hash.replace('#', '') || 'inicio');
}

window.addEventListener('hashchange', handleHash);

// Wiring de todos los links de navegación
document.addEventListener('click', e => {
  const link = e.target.closest('[data-section]');
  if (!link) return;
  e.preventDefault();
  const destino = irA(link.dataset.section);
  history.pushState(null, '', `#${destino}`);
});

/* ============================================
   MENÚ MOBILE (HAMBURGER)
   ============================================ */
const hamburger  = document.getElementById('hamburger');
const navMobile  = document.getElementById('navMobile');

function closeMobileMenu() {
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  navMobile.classList.remove('open');
}

hamburger.addEventListener('click', () => {
  const abierto = hamburger.classList.toggle('open');
  navMobile.classList.toggle('open', abierto);
  hamburger.setAttribute('aria-expanded', String(abierto));
});

/* ============================================
   VENTANAS (galería, visor, carrito y pedido)
   Cada ventana abierta suma un paso al historial: así el botón "atrás" del
   celular y la tecla Escape cierran la de más arriba en vez de cambiar de sección.
   ============================================ */
const ventanas   = [];  // abiertas, de abajo hacia arriba
const focoPrevio = [];  // qué estaba seleccionado antes de abrir cada una

// Con una ventana abierta, el resto de la página no recibe clics ni Tab.
function bloquearFondo() {
  const arriba = ventanas[ventanas.length - 1];
  [...document.body.children].forEach(el => { el.inert = !!arriba && el !== arriba; });
  document.body.style.overflow = arriba ? 'hidden' : '';
}

function abrirVentana(el) {
  if (ventanas.includes(el)) return;
  el.classList.add('open');
  focoPrevio.push(document.activeElement);
  ventanas.push(el);
  bloquearFondo();
  el.querySelector('.cerrar-visor, .btn-volver, .cerrar-modal-merch').focus();
  history.pushState({ ventanas: ventanas.length }, '');
}

function quitarVentana() {
  ventanas.pop().classList.remove('open');
  bloquearFondo();
  focoPrevio.pop()?.focus({ preventScroll: true });
}

// cuantas: cerrar también las que están debajo (2 = esta y la anterior).
function cerrarVentana(el, cuantas = 1) {
  if (ventanas[ventanas.length - 1] !== el) return;
  for (let i = 0; i < cuantas && ventanas.length; i++) quitarVentana();
  // Deshace los pasos del historial que sumaron al abrirse.
  const sobran = (history.state?.ventanas || 0) - ventanas.length;
  if (sobran > 0) history.go(-sobran);
}

window.addEventListener('popstate', () => {
  const quedan = history.state?.ventanas || 0;
  while (ventanas.length > quedan) quitarVentana();
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !ventanas.length) return;
  const arriba = ventanas[ventanas.length - 1];
  if (arriba === modalMerch) cerrarModalMerch();
  else cerrarVentana(arriba);
});

/* ============================================
   GALERÍA DE FOTOS
   ============================================ */
let fotosActuales = [];
let indiceActual  = 0;

const modalGaleria = document.getElementById('modalGaleria');
const gridFotos    = document.getElementById('gridFotos');
const tituloGal    = document.getElementById('tituloGaleria');
const visorGrande  = document.getElementById('visorGrande');
const imgEnVisor   = document.getElementById('imgEnVisor');

function abrirGaleria(titulo, carpeta, cantidad) {
  tituloGal.textContent = titulo;
  gridFotos.innerHTML = '';
  fotosActuales = [];

  for (let i = 1; i <= cantidad; i++) {
    const ruta = `${carpeta}${i}.webp`;
    fotosActuales.push(ruta);

    const img = document.createElement('img');
    img.src     = ruta;
    img.loading = 'lazy';
    img.alt     = `${titulo} — foto ${i}`;
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.onclick   = () => abrirVisor(i - 1);
    img.onkeydown = e => { if (e.key === 'Enter') abrirVisor(i - 1); };
    gridFotos.appendChild(img);
  }

  abrirVentana(modalGaleria);
}

function cerrarGaleria() {
  cerrarVentana(modalGaleria);
}

function abrirVisor(indice) {
  indiceActual = indice;
  imgEnVisor.src = fotosActuales[indiceActual];
  abrirVentana(visorGrande);
}

function cerrarVisor() {
  cerrarVentana(visorGrande);
}

function cambiarFoto(dir) {
  indiceActual = (indiceActual + dir + fotosActuales.length) % fotosActuales.length;
  imgEnVisor.src = fotosActuales[indiceActual];
}

// Flechas del teclado en el visor (Escape lo maneja VENTANAS)
document.addEventListener('keydown', e => {
  if (!visorGrande.classList.contains('open')) return;
  if (e.key === 'ArrowRight')  cambiarFoto(1);
  if (e.key === 'ArrowLeft')   cambiarFoto(-1);
});

// Exponer funciones globalmente para onclick en HTML
window.abrirGaleria = abrirGaleria;
window.cerrarGaleria = cerrarGaleria;
window.cerrarVisor   = cerrarVisor;
window.cambiarFoto   = cambiarFoto;

/* ============================================
   CARRITO — DATOS
   Los productos salen de los botones del HTML:
     <button class="btn-pedir" data-producto="Nombre" data-categoria="remera">
   Cada ítem guarda { nombre, talle, cantidad }. El precio NO se guarda: se lee
   siempre de CONFIG.merch, así un carrito viejo nunca muestra un precio viejo.
   Queda en el navegador (localStorage) para que no se pierda al recargar.
   ============================================ */
const CARRITO_CLAVE  = 'noctilunio-carrito';
const CARRITO_MAXIMO = 10;  // unidades por producto y talle

// nombre → { categoria, foto }
const productos = new Map();
document.querySelectorAll('.btn-pedir[data-producto]').forEach(btn => {
  const { producto, categoria } = btn.dataset;
  if (!CONFIG.merch[categoria]) {
    console.error(`Merch: "${producto}" tiene una categoría desconocida ("${categoria}")`);
    return;
  }
  const tarjeta = btn.closest('.product-card');
  const foto = tarjeta.querySelector('.foto-producto') || tarjeta.querySelector('img');
  productos.set(producto, { categoria, foto: foto.src });
});

const categoriaDe = nombre => CONFIG.merch[productos.get(nombre).categoria];

let carrito = leerCarrito();

// Lee el carrito guardado y descarta lo que ya no sirve (dato roto, producto o
// talle que no existe más). Si el navegador no deja guardar, arranca vacío.
function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CARRITO_CLAVE));
    if (!Array.isArray(guardado)) return [];
    return guardado.filter(item =>
      item && productos.has(item.nombre) && talleValido(item.nombre, item.talle) &&
      Number.isInteger(item.cantidad) && item.cantidad >= 1 && item.cantidad <= CARRITO_MAXIMO
    );
  } catch {
    return [];
  }
}

function talleValido(nombre, talle) {
  const { talles } = categoriaDe(nombre);
  return talles ? talles.includes(talle) : talle === '';
}

function guardarCarrito() {
  try {
    localStorage.setItem(CARRITO_CLAVE, JSON.stringify(carrito));
  } catch {
    // Sin permiso para guardar: el carrito funciona igual hasta cerrar la página.
  }
  pintarCarrito();
}

// Suma una unidad. Mismo producto y talle = mismo renglón.
function agregarAlCarrito(nombre, talle = '') {
  if (!productos.has(nombre) || !talleValido(nombre, talle)) return;
  const item = carrito.find(i => i.nombre === nombre && i.talle === talle);
  if (!item) carrito.push({ nombre, talle, cantidad: 1 });
  else if (item.cantidad < CARRITO_MAXIMO) item.cantidad++;
  guardarCarrito();
}

// cambio: +1 o -1. Al llegar a 0, el producto se quita.
function cambiarCantidad(indice, cambio) {
  const item = carrito[indice];
  if (!item) return;
  item.cantidad = Math.min(item.cantidad + cambio, CARRITO_MAXIMO);
  if (item.cantidad < 1) carrito.splice(indice, 1);
  guardarCarrito();
}

function quitarDelCarrito(indice) {
  carrito.splice(indice, 1);
  guardarCarrito();
}

const unidadesCarrito = () => carrito.reduce((n, i) => n + i.cantidad, 0);
const totalCarrito    = () => carrito.reduce((n, i) => n + categoriaDe(i.nombre).precio * i.cantidad, 0);

// "2 × Remera — Parque (M)"
const describirItem = i => `${i.cantidad} × ${i.nombre}${i.talle ? ` (${i.talle})` : ''}`;

/* ============================================
   CARRITO — TARJETAS Y PANEL LATERAL
   ============================================ */
const panelCarrito     = document.getElementById('panelCarrito');
const carritoLista     = document.getElementById('carritoLista');
const carritoContador  = document.getElementById('carritoContador');
const btnCarrito       = document.getElementById('btnCarrito');
const btnCerrarCarrito = document.getElementById('btnCerrarCarrito');
const moldeItem        = document.getElementById('moldeItemCarrito');

function pintarCarrito() {
  const unidades = unidadesCarrito();
  carritoContador.textContent = unidades;
  carritoContador.hidden = !unidades;
  btnCarrito.setAttribute('aria-label', unidades ? `Ver carrito (${unidades})` : 'Ver carrito');
  document.getElementById('carritoVacio').hidden = !!unidades;
  document.getElementById('carritoPie').hidden = !unidades;
  document.getElementById('carritoTotal').textContent = formatoPrecio(totalCarrito());

  carritoLista.replaceChildren(...carrito.map((item, indice) => {
    const li  = moldeItem.content.firstElementChild.cloneNode(true);
    const cat = categoriaDe(item.nombre);
    const poner = (clase, texto) => { li.querySelector(clase).textContent = texto; };
    li.dataset.indice = indice;
    li.querySelector('.carrito-foto').src = productos.get(item.nombre).foto;
    poner('.carrito-nombre', item.nombre);
    poner('.carrito-detalle', [item.talle && `Talle ${item.talle}`, cat.aviso].filter(Boolean).join(' · '));
    poner('.carrito-unidades', item.cantidad);
    poner('.carrito-precio', formatoPrecio(cat.precio * item.cantidad));
    li.querySelector('[data-accion="sumar"]').disabled = item.cantidad >= CARRITO_MAXIMO;
    return li;
  }));
}

const abrirCarrito = () => abrirVentana(panelCarrito);

// Botones de talle en las tarjetas de las categorías que tienen "talles" en CONFIG
document.querySelectorAll('.btn-pedir[data-producto]').forEach(btn => {
  const talles = CONFIG.merch[btn.dataset.categoria]?.talles;
  if (!talles) return;
  const grupo = document.createElement('div');
  grupo.className = 'talles';
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', 'Talle');
  talles.forEach(talle => {
    const b = document.createElement('button');
    b.className = 'talle';
    b.textContent = talle;
    b.setAttribute('aria-pressed', 'false');
    grupo.append(b);
  });
  const error = document.createElement('p');
  error.className = 'form-error talles-error';
  error.setAttribute('role', 'alert');
  error.hidden = true;
  btn.before(grupo, error);
});

// Tarjetas con varias fotos (.product-fotos): en el celular se deslizan con el
// dedo; las flechas son para el mouse y el teclado.
document.querySelectorAll('.product-fotos').forEach(fotos => {
  const marco = document.createElement('div');
  marco.className = 'product-fotos-marco';
  fotos.before(marco);
  marco.append(fotos);

  const mover = dir => {
    const total  = fotos.children.length;
    const actual = Math.round(fotos.scrollLeft / fotos.clientWidth);
    fotos.scrollTo({ left: ((actual + dir + total) % total) * fotos.clientWidth, behavior: 'smooth' });
  };
  [[-1, '‹', 'Foto anterior'], [1, '›', 'Foto siguiente']].forEach(([dir, signo, texto]) => {
    const b = document.createElement('button');
    b.className = `product-flecha product-flecha--${dir < 0 ? 'izq' : 'der'}`;
    b.textContent = signo;
    b.setAttribute('aria-label', texto);
    b.addEventListener('click', () => mover(dir));
    marco.append(b);
  });
});

document.getElementById('merch').addEventListener('click', e => {
  const talle = e.target.closest('.talle');
  if (talle) {
    talle.parentElement.querySelectorAll('.talle').forEach(b => b.setAttribute('aria-pressed', String(b === talle)));
    talle.closest('.product-info').querySelector('.talles-error').hidden = true;
    return;
  }

  const btn = e.target.closest('.btn-pedir[data-producto]');
  if (!btn) return;
  const info   = btn.closest('.product-info');
  const elegido = info.querySelector('.talle[aria-pressed="true"]');
  if (info.querySelector('.talles') && !elegido) {
    const error = info.querySelector('.talles-error');
    error.textContent = 'Elegí un talle.';
    error.hidden = false;
    return;
  }
  agregarAlCarrito(btn.dataset.producto, elegido ? elegido.textContent : '');
  abrirCarrito();
});

carritoLista.addEventListener('click', e => {
  const btn = e.target.closest('[data-accion]');
  if (!btn) return;
  const { accion } = btn.dataset;
  const indice = Number(btn.closest('.carrito-item').dataset.indice);
  if (accion === 'sumar')  cambiarCantidad(indice, 1);
  if (accion === 'restar') cambiarCantidad(indice, -1);
  if (accion === 'quitar') quitarDelCarrito(indice);
  // La lista se vuelve a dibujar: devolver el foco al mismo botón, o al de cerrar.
  (carritoLista.querySelector(`[data-indice="${indice}"] [data-accion="${accion}"]:not(:disabled)`) || btnCerrarCarrito).focus();
});

btnCarrito.addEventListener('click', abrirCarrito);
btnCerrarCarrito.addEventListener('click', () => cerrarVentana(panelCarrito));
panelCarrito.addEventListener('click', e => { if (e.target === panelCarrito) cerrarVentana(panelCarrito); });
document.getElementById('btnContinuar').addEventListener('click', () => abrirPedido());

/* ============================================
   MERCH — MODAL DE PEDIDO
   ============================================ */
const modalMerch      = document.getElementById('modalMerch');
const modalMerchProduct = document.getElementById('modalMerchProduct');
const modalMerchPrice = document.getElementById('modalMerchPrice');
const modalMerchAviso = document.getElementById('modalMerchAviso');
const formMerch       = document.getElementById('formMerch');
const formSuccessMsg  = document.getElementById('formSuccessMsg');
const merchEnvioError = document.getElementById('merch-envio-error');

let enviandoPedido = false;

/* Errores dentro del formulario (reutilizable en cualquier form).
   Cada campo tiene debajo un <p class="form-error" id="<id-del-campo>-error" hidden>. */
function mostrarError(campo, mensaje) {
  const caja = document.getElementById(`${campo.id}-error`);
  campo.classList.add('is-invalid');
  campo.setAttribute('aria-invalid', 'true');
  if (caja) { caja.textContent = mensaje; caja.hidden = false; }
}

function limpiarError(campo) {
  const caja = document.getElementById(`${campo.id}-error`);
  campo.classList.remove('is-invalid');
  campo.removeAttribute('aria-invalid');
  if (caja) { caja.textContent = ''; caja.hidden = true; }
}

function limpiarErrores(form) {
  form.querySelectorAll('.is-invalid').forEach(limpiarError);
  form.querySelectorAll('.form-error').forEach(caja => { caja.textContent = ''; caja.hidden = true; });
}

// Datos del comprador. Se abre encima del panel del carrito: al cerrarla se vuelve a él.
// Lo que la persona ya escribió se conserva hasta que el pedido sale bien.
function abrirPedido() {
  if (!carrito.length) return;
  if (!enviandoPedido) {
    modalMerchProduct.textContent = carrito.map(describirItem).join('\n');
    modalMerchPrice.textContent = formatoPrecio(totalCarrito());

    const conAviso = [...new Set(carrito.map(i => productos.get(i.nombre).categoria))].filter(c => CONFIG.merch[c].aviso);
    modalMerchAviso.textContent = conAviso.map(c => `${c}: ${CONFIG.merch[c].aviso}`).join(' / ');
    modalMerchAviso.hidden = !conAviso.length;

    formMerch.style.display = 'block';
    formSuccessMsg.style.display = 'none';
  }
  abrirVentana(modalMerch);
}

function cerrarModalMerch() {
  // Con el pedido ya enviado no tiene sentido volver al carrito vacío: se cierran las dos.
  cerrarVentana(modalMerch, formSuccessMsg.style.display === 'block' ? 2 : 1);
}

// Lleva a Merch con una categoría abierta y a la vista.
// Uso en el HTML: onclick="abrirCategoriaMerch('fanzine')"
// (la categoría es el data-categoria del <details>, igual que en CONFIG.merch)
function abrirCategoriaMerch(categoria) {
  const destino = irA('merch');
  history.pushState(null, '', `#${destino}`);

  const detalle = document.querySelector(`.merch-category[data-categoria="${categoria}"]`);
  if (!detalle) return;
  detalle.open = true;
  // Esperar un cuadro para que el scroll a 0 de irA() no pise este.
  requestAnimationFrame(() => detalle.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

window.cerrarModalMerch    = cerrarModalMerch;
window.abrirCategoriaMerch = abrirCategoriaMerch;

// Al corregir un campo marcado, se borra su error.
['input', 'change'].forEach(tipo =>
  formMerch.addEventListener(tipo, e => {
    if (e.target.classList.contains('is-invalid')) limpiarError(e.target);
  })
);

// Submit del formulario de merch — EmailJS
formMerch.addEventListener('submit', async e => {
  e.preventDefault();
  limpiarErrores(formMerch);

  // VALIDACIÓN: se juntan todos los errores y se muestran a la vez
  const nombre = formMerch.nombre.value.trim();
  const email  = formMerch.email.value.trim();
  const tel    = formMerch.tel.value.trim();

  const errores = [];
  if (!nombre) errores.push([formMerch.nombre, 'Ingresá tu nombre completo.']);
  if (!tel)    errores.push([formMerch.tel, 'Ingresá tu teléfono o WhatsApp.']);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.push([formMerch.email, 'Ingresá un email válido.']);
  }

  if (errores.length) {
    errores.forEach(([campo, mensaje]) => mostrarError(campo, mensaje));
    errores[0][0].focus();
    return;
  }

  const enviados = carrito.map(i => ({ ...i }));
  enviandoPedido = true;

  const btn = formMerch.querySelector('.btn-enviar');
  btn.disabled    = true;
  btn.textContent = 'ENVIANDO...';

  const datos = {
    nombre:   nombre,
    email:    email,
    tel:      tel,
    talle:    'en cada producto',
    producto: enviados.map(describirItem).join(' + '),
    precio:   formatoPrecio(totalCarrito()),
    notas:    formMerch.notas.value.trim() || 'Sin notas',
  };

  try {
    await emailjs.send(
      'service_7sylr4u',   // EmailJS: Gmail que envía (el del usuario)
      'template_rnyji2l',  // plantilla "Nuevo pedido" → noctilunio@gmail.com (copia en plantillas-email/)
      { ...datos, alias: CONFIG.alias }
    );

    // Se saca del carrito solo lo enviado, por si se agregó algo mientras tanto.
    enviados.forEach(e => {
      const item = carrito.find(i => i.nombre === e.nombre && i.talle === e.talle);
      if (item) item.cantidad -= e.cantidad;
    });
    carrito = carrito.filter(i => i.cantidad > 0);
    guardarCarrito();

    formMerch.reset();
    formMerch.style.display      = 'none';
    formSuccessMsg.style.display = 'block';

  } catch (err) {
    console.error('Error al enviar:', err);
    merchEnvioError.textContent =
      `Hubo un error al enviar el pedido. Intentá de nuevo o escribinos por Instagram (@${CONFIG.contacto.instagram}).`;
    merchEnvioError.hidden = false;
  } finally {
    // Siempre se restaura: si salió bien, el form queda oculto y el botón
    // listo para el próximo pedido; si falló, para reintentar.
    enviandoPedido  = false;
    btn.disabled    = false;
    btn.textContent = 'CONFIRMAR PEDIDO';
  }
});

/* ============================================
   FANZINE — VISOR PDF (PDF.js canvas)
   ============================================ */
const FANZINE_TOTAL = 16;
let fanzinePagina   = 1;
let fanzinePdfDoc   = null;
let fanzineRendering = false;

const fanzineCover   = document.getElementById('fanzineCover');
const fanzineReader  = document.getElementById('fanzineReader');
const fanzineCanvas  = document.getElementById('fanzineCanvas');
const fanzineLoading = document.getElementById('fanzineLoading');
const fanzinePageNum = document.getElementById('fanzinePageNum');
const btnPagePrev    = document.getElementById('btnPagePrev');
const btnPageNext    = document.getElementById('btnPageNext');
const btnFanzineOpen  = document.getElementById('btnFanzineOpen');
const btnFanzineClose = document.getElementById('btnFanzineClose');

// Cargar PDF.js dinámicamente cuando el usuario abre el visor
async function iniciarFanzine() {
  fanzineCover.style.display  = 'none';
  fanzineReader.style.display = 'block';

  if (!fanzinePdfDoc) {
    // Cargar PDF.js desde CDN si no está cargado
    if (!window.pdfjsLib) {
      await cargarScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    await cargarPaginaFanzine(1);
  }
}

function cargarScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// Cada página es un PDF aparte. Se guarda lo ya pedido, así se puede ir
// adelantando la página siguiente y volver atrás sin descargar de nuevo.
const paginasFanzine = new Map();

function pedirPaginaFanzine(n) {
  if (!paginasFanzine.has(n)) {
    // isEvalSupported: false → evita que un PDF alterado ejecute código (CVE-2024-4367)
    const pdf = pdfjsLib.getDocument({ url: `fanzine/${n}.pdf`, isEvalSupported: false }).promise;
    pdf.catch(() => paginasFanzine.delete(n));  // si falló, la próxima vez se reintenta
    paginasFanzine.set(n, pdf);
  }
  return paginasFanzine.get(n);
}

async function cargarPaginaFanzine(n) {
  if (fanzineRendering) return;
  fanzineRendering = true;
  fanzinePagina = n;

  fanzineLoading.querySelector('span').textContent = 'Cargando página...';
  fanzineLoading.classList.remove('hidden');
  fanzinePageNum.textContent = `Pág. ${n} / ${FANZINE_TOTAL}`;
  btnPagePrev.disabled = (n <= 1);
  btnPageNext.disabled = (n >= FANZINE_TOTAL);

  try {
    fanzinePdfDoc = await pedirPaginaFanzine(n);

    const page = await fanzinePdfDoc.getPage(1);
    const ctx  = fanzineCanvas.getContext('2d');

    // Escalar al ancho disponible del contenedor
    const containerW = fanzineCanvas.parentElement.clientWidth || 680;
    const viewport0  = page.getViewport({ scale: 1 });
    const scale      = containerW / viewport0.width;
    const viewport   = page.getViewport({ scale });

    fanzineCanvas.width  = viewport.width;
    fanzineCanvas.height = viewport.height;

    await page.render({ canvasContext: ctx, viewport }).promise;

    fanzineLoading.classList.add('hidden');
    if (n < FANZINE_TOTAL) pedirPaginaFanzine(n + 1);
  } catch (err) {
    console.error('Error al cargar PDF:', err);
    fanzineLoading.querySelector('span').textContent = 'Error al cargar la página.';
  }

  fanzineRendering = false;
}

function cerrarFanzine() {
  fanzineReader.style.display = 'none';
  fanzineCover.style.display  = 'flex';
}

btnFanzineOpen?.addEventListener('click', iniciarFanzine);
btnFanzineClose?.addEventListener('click', cerrarFanzine);

btnPagePrev?.addEventListener('click', () => {
  if (fanzinePagina > 1) cargarPaginaFanzine(fanzinePagina - 1);
});
btnPageNext?.addEventListener('click', () => {
  if (fanzinePagina < FANZINE_TOTAL) cargarPaginaFanzine(fanzinePagina + 1);
});

// Teclado en el fanzine
document.addEventListener('keydown', e => {
  if (fanzineReader?.style.display === 'none') return;
  // Solo con el fanzine a la vista (no al escribir en otra sección)
  if (!document.getElementById('fanzine').classList.contains('active')) return;
  if (e.key === 'ArrowRight' && fanzinePagina < FANZINE_TOTAL) cargarPaginaFanzine(fanzinePagina + 1);
  if (e.key === 'ArrowLeft'  && fanzinePagina > 1)             cargarPaginaFanzine(fanzinePagina - 1);
  if (e.key === 'Escape') cerrarFanzine();
});

// Anti-descarga
document.getElementById('fanzineViewer')?.addEventListener('contextmenu', e => e.preventDefault());

/* ============================================
   FORMULARIO DE CONTACTO (Web3Forms)
   ============================================ */
const formContacto   = document.getElementById('formContacto');
const formContactMsg = document.getElementById('formContactMsg');

if (formContacto) {
  const contactEnvioError = document.getElementById('contact-envio-error');

  // Al corregir un campo marcado, se borra su error.
  ['input', 'change'].forEach(tipo =>
    formContacto.addEventListener(tipo, e => {
      if (e.target.classList.contains('is-invalid')) limpiarError(e.target);
    })
  );

  formContacto.addEventListener('submit', async e => {
    e.preventDefault();
    limpiarErrores(formContacto);
    const f = formContacto;

    // VALIDACIÓN: se juntan todos los errores y se muestran a la vez
    const nombre  = f.nombre.value.trim();
    const email   = f.email.value.trim();
    const mensaje = f.mensaje.value.trim();

    const errores = [];
    if (!nombre) errores.push([f.nombre, 'Ingresá tu nombre.']);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errores.push([f.email, 'Ingresá un email válido.']);
    }
    if (!mensaje) errores.push([f.mensaje, 'Escribí tu mensaje.']);

    if (errores.length) {
      errores.forEach(([campo, texto]) => mostrarError(campo, texto));
      errores[0][0].focus();
      return;
    }

    const btn = f.querySelector('.btn-enviar');
    btn.disabled    = true;
    btn.textContent = 'ENVIANDO...';

    // Web3Forms muestra cada campo en el mail con su nombre tal cual,
    // por eso van con mayúscula. "email" queda en minúscula: Web3Forms
    // lo usa como reply-to (al tocar "Responder" le contestás al visitante).
    const datos = {
      access_key: CONFIG.web3forms.clave,
      subject:    'Nuevo mensaje desde noctilunio.musica.ar',
      from_name:  'Sitio Noctilunio',
      Nombre:     nombre,
      email:      email,
      Asunto:     f.asunto.value.trim() || 'Sin asunto',
      Mensaje:    mensaje,
    };

    try {
      const resp = await fetch(formContacto.action, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body:    JSON.stringify(datos),
      });
      const json = await resp.json().catch(() => ({}));

      if (resp.ok && json.success) {
        formContacto.style.display  = 'none';
        formContactMsg.style.display = 'block';
      } else {
        throw new Error('Error en el envío');
      }
    } catch (err) {
      console.error('Error al enviar el contacto:', err);
      contactEnvioError.textContent =
        `Hubo un error al enviar el mensaje. Intentá de nuevo o escribinos directamente a ${CONFIG.contacto.email}.`;
      contactEnvioError.hidden = false;
    } finally {
      // Siempre se restaura, salga bien o mal (mismo arreglo que el merch).
      btn.disabled    = false;
      btn.textContent = 'ENVIAR MENSAJE';
    }
  });
}

/* ============================================
   INIT
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Cargar EmailJS (solo necesario si usás el form de merch)
  // La librería se carga en el HTML con un script tag

  // Datos centralizados (alias, etc.)
  aplicarConfig();
  pintarCarrito();

  // Inicializar navegación
  handleHash();

  // Lazy load imágenes del fondo (ya están en CSS, no hace falta más)
});
