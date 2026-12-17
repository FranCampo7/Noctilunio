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
  //   precio:        en pesos, sin puntos.
  //   requiereTalle: el pedido exige elegir talle.
  //   aviso:         texto opcional que se muestra en la categoría
  //                  (<p data-aviso="categoria">) y en el modal de pedido.
  // En el HTML: <span data-precio="categoria">  y  abrirPedido('Nombre', 'categoria')
  merch: {
    remera:   { precio: 25000, requiereTalle: true },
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
  navMobile.classList.remove('open');
}

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMobile.classList.toggle('open');
});

/* ============================================
   VENTANAS (galería, visor y pedido)
   Cada ventana abierta suma un paso al historial: así el botón "atrás" del
   celular y la tecla Escape cierran la de más arriba en vez de cambiar de sección.
   ============================================ */
const ventanas = [];  // abiertas, de abajo hacia arriba

function abrirVentana(el) {
  if (ventanas.includes(el)) return;
  el.classList.add('open');
  ventanas.push(el);
  document.body.style.overflow = 'hidden';
  history.pushState({ ventanas: ventanas.length }, '');
}

function quitarVentana() {
  ventanas.pop().classList.remove('open');
  if (!ventanas.length) document.body.style.overflow = '';
}

function cerrarVentana(el) {
  if (ventanas[ventanas.length - 1] !== el) return;
  quitarVentana();
  // Deshace el paso del historial que sumó al abrirse.
  if ((history.state?.ventanas || 0) > ventanas.length) history.back();
}

window.addEventListener('popstate', () => {
  const quedan = history.state?.ventanas || 0;
  while (ventanas.length > quedan) quitarVentana();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ventanas.length) cerrarVentana(ventanas[ventanas.length - 1]);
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
    img.onclick = () => abrirVisor(i - 1);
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
   MERCH — MODAL DE PEDIDO
   ============================================ */
const modalMerch      = document.getElementById('modalMerch');
const modalMerchTitle = document.getElementById('modalMerchTitle');
const modalMerchProduct = document.getElementById('modalMerchProduct');
const modalMerchPrice = document.getElementById('modalMerchPrice');
const modalMerchAviso = document.getElementById('modalMerchAviso');
const formMerch       = document.getElementById('formMerch');
const formSuccessMsg  = document.getElementById('formSuccessMsg');
const merchEnvioError = document.getElementById('merch-envio-error');

let productoActual = {};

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

function abrirPedido(nombre, categoria) {
  const cat = CONFIG.merch[categoria];
  if (!cat) {
    console.error(`abrirPedido: categoría desconocida "${categoria}"`);
    return;
  }
  productoActual = { nombre, precio: cat.precio, requiereTalle: !!cat.requiereTalle };
  modalMerchTitle.textContent = 'PEDIDO';
  modalMerchProduct.textContent = nombre;
  modalMerchPrice.textContent = formatoPrecio(cat.precio);
  modalMerchAviso.textContent = cat.aviso || '';
  modalMerchAviso.hidden = !cat.aviso;
  formMerch.reset();
  limpiarErrores(formMerch);
  formMerch.style.display = 'block';
  formSuccessMsg.style.display = 'none';
  abrirVentana(modalMerch);
}

function cerrarModalMerch() {
  cerrarVentana(modalMerch);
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

window.abrirPedido         = abrirPedido;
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
  const talle  = formMerch.talle.value;

  const errores = [];
  if (!nombre) errores.push([formMerch.nombre, 'Ingresá tu nombre completo.']);
  if (!tel)    errores.push([formMerch.tel, 'Ingresá tu teléfono o WhatsApp.']);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.push([formMerch.email, 'Ingresá un email válido.']);
  }
  if (productoActual.requiereTalle && talle === '—') {
    errores.push([formMerch.talle, 'Elegí un talle.']);
  }

  if (errores.length) {
    errores.forEach(([campo, mensaje]) => mostrarError(campo, mensaje));
    errores[0][0].focus();
    return;
  }

  // Si mientras se envía se abre otro producto, el resultado de este
  // pedido no tiene que aparecer en la ventana del otro.
  const pedidoEnviado = productoActual;

  const btn = formMerch.querySelector('.btn-enviar');
  btn.disabled    = true;
  btn.textContent = 'ENVIANDO...';

  const datos = {
    nombre:   nombre,
    email:    email,
    tel:      tel,
    talle:    talle,
    producto: productoActual.nombre,
    precio:   formatoPrecio(productoActual.precio),
    notas:    formMerch.notas.value.trim() || 'Sin notas',
  };

  try {
    await emailjs.send(
      'service_7sylr4u',   // EmailJS: Gmail que envía (el del usuario)
      'template_rnyji2l',  // plantilla "Nuevo pedido" → noctilunio@gmail.com (copia en plantillas-email/)
      { ...datos, alias: CONFIG.alias }
    );

    if (productoActual !== pedidoEnviado) return;
    formMerch.style.display      = 'none';
    formSuccessMsg.style.display = 'block';

  } catch (err) {
    console.error('Error al enviar:', err);
    if (productoActual !== pedidoEnviado) return;
    merchEnvioError.textContent =
      `Hubo un error al enviar el pedido. Intentá de nuevo o escribinos por Instagram (@${CONFIG.contacto.instagram}).`;
    merchEnvioError.hidden = false;
  } finally {
    // Siempre se restaura: si salió bien, el form queda oculto y el botón
    // listo para el próximo pedido; si falló, para reintentar.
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

async function cargarPaginaFanzine(n) {
  if (fanzineRendering) return;
  fanzineRendering = true;
  fanzinePagina = n;

  fanzineLoading.classList.remove('hidden');
  fanzinePageNum.textContent = `Pág. ${n} / ${FANZINE_TOTAL}`;
  btnPagePrev.disabled = (n <= 1);
  btnPageNext.disabled = (n >= FANZINE_TOTAL);

  try {
    // Cada página del fanzine es un PDF separado
    const loadingTask = pdfjsLib.getDocument(`fanzine/${n}.pdf`);
    fanzinePdfDoc = await loadingTask.promise;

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

  // Inicializar navegación
  handleHash();

  // Lazy load imágenes del fondo (ya están en CSS, no hace falta más)
});
