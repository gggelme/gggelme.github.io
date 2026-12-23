/* ============================================
   JavaScript de la página

   Hace tres cosas:
     1. Pega el contenido de secciones/ (o secciones/en/, en inglés)
        dentro de index.html
     2. Pone el año actual en el pie
     3. Hace que el menú baje suavemente
     (y además: animación al hacer scroll y carpetas de proyectos)
   ============================================ */


/* --------------------------------------------
   0. IDIOMA (español / inglés)
   Las secciones en inglés están en secciones/en/,
   con el mismo nombre de archivo que en español.

   ¿Qué idioma se muestra al entrar?
     1. El que la persona eligió la última vez con ES/EN
        (el navegador lo recuerda en localStorage).
     2. Si nunca eligió: el idioma de su navegador.
        Español -> español. Cualquier otro -> inglés.
   -------------------------------------------- */
const TEXTOS = {
  es: {
    titulo: "Santiago Gelmetti — Currículum",
    descripcion: "Currículum y portfolio de Santiago Gelmetti."
  },
  en: {
    titulo: "Santiago Gelmetti — Resume",
    descripcion: "Resume and portfolio of Santiago Gelmetti."
  }
};

function idiomaInicial() {
  let guardado = null;
  try {
    guardado = localStorage.getItem("idioma");
  } catch (e) {
    // Algunos navegadores en modo privado no dejan usar localStorage
  }
  if (guardado === "es" || guardado === "en") return guardado;

  const delNavegador = navigator.languages || [navigator.language || ""];
  return String(delNavegador[0] || "").toLowerCase().startsWith("es") ? "es" : "en";
}

let idioma = idiomaInicial();

// "secciones/inicio.html" -> "secciones/en/inicio.html" si está en inglés
function rutaSegunIdioma(archivo) {
  return idioma === "en" ? archivo.replace("secciones/", "secciones/en/") : archivo;
}

// Marca cuál de los dos botones (ES / EN) está activo
function marcarIdioma() {
  document.querySelectorAll("[data-idioma]").forEach(function (boton) {
    const activo = boton.getAttribute("data-idioma") === idioma;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

async function cambiarIdioma(nuevo) {
  if (nuevo === idioma) return;
  idioma = nuevo;
  try {
    localStorage.setItem("idioma", nuevo);
  } catch (e) {}

  // Se vuelve a armar la página sin recargarla, quedándose en el
  // mismo lugar y con la misma carpeta de proyectos abierta.
  const posicion = window.scrollY;
  const carpetaAbierta = document.querySelector(".carpeta.activa");
  await armarPagina(carpetaAbierta ? carpetaAbierta.getAttribute("data-carpeta") : null);
  window.scrollTo(0, posicion);
}

// Un solo "escuchador" para toda la página: sirve aunque el menú
// se vuelva a cargar al cambiar de idioma.
document.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-idioma]");
  if (boton) cambiarIdioma(boton.getAttribute("data-idioma"));
});


/* --------------------------------------------
   1. ARMAR LA PÁGINA
   Busca todos los <div data-incluir="..."> y los
   reemplaza por el contenido de ese archivo
   (o de su versión en inglés).
   -------------------------------------------- */
async function incluirSecciones() {
  const huecos = document.querySelectorAll("[data-incluir]");

  // Promise.all = pedir todos los archivos al mismo tiempo, no de a uno
  await Promise.all(
    Array.from(huecos).map(async function (hueco) {
      const archivo = rutaSegunIdioma(hueco.getAttribute("data-incluir"));

      try {
        const respuesta = await fetch(archivo);

        if (!respuesta.ok) {
          throw new Error("No se encontró el archivo (error " + respuesta.status + ")");
        }

        hueco.innerHTML = await respuesta.text();
      } catch (error) {
        hueco.innerHTML =
          '<p style="color:#b91c1c; padding:20px; text-align:center;">' +
          "No se pudo cargar <b>" + archivo + "</b>" +
          "</p>";
        console.error("Falló la carga de " + archivo + ":", error);
      }
    })
  );
}


/* --------------------------------------------
   2. AÑO AUTOMÁTICO EN EL PIE
   Así no lo tenés que actualizar a mano cada 1 de enero.
   -------------------------------------------- */
function ponerAnioActual() {
  const anio = document.getElementById("anio");

  if (anio) {
    anio.textContent = new Date().getFullYear();
  }
}


/* --------------------------------------------
   3. SCROLL SUAVE
   Los links del menú bajan despacio en vez de saltar.
   -------------------------------------------- */
function activarScrollSuave() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(function (link) {
    link.addEventListener("click", function (evento) {
      const destino = document.querySelector(link.getAttribute("href"));

      if (destino) {
        evento.preventDefault();
        destino.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}


/* --------------------------------------------
   4. APARECER AL HACER SCROLL
   Cada sección arranca invisible y se muestra cuando
   entra en pantalla.

   IntersectionObserver es un vigilante del navegador:
   le decís qué elementos mirar y te avisa cuando
   aparecen o desaparecen de la pantalla.
   -------------------------------------------- */
function activarAparicion() {
  const objetivos = document.querySelectorAll(".seccion, .hero");

  const vigilante = new IntersectionObserver(
    function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          // Una vez que apareció, dejamos de vigilarlo:
          // no queremos que se esconda al volver a subir
          vigilante.unobserve(entrada.target);
        }
      });
    },
    {
      threshold: 0.08,             // con que se vea un 8% alcanza
      rootMargin: "0px 0px -40px 0px"
    }
  );

  objetivos.forEach(function (elemento) {
    // La clase la agrega el JS, no el HTML. Así, si el JS fallara,
    // el contenido igual se ve en vez de quedar invisible para siempre.
    elemento.classList.add("revelar");
    vigilante.observe(elemento);
  });
}


/* --------------------------------------------
   5. CARPETAS DE PROYECTOS
   Al tocar una carpeta, se muestran solo los proyectos
   y repos extras cuyo data-carpetas incluye ese nombre.
   -------------------------------------------- */
function activarCarpetas(carpetaInicial) {
  const botones = document.querySelectorAll(".carpeta");
  const elementos = document.querySelectorAll("#proyectos [data-carpetas]");
  const tarjetas = document.querySelectorAll("#proyectos article[data-carpetas]");
  const grupoExtras = document.querySelector(".grupo-extras");

  // ¿El elemento pertenece a esta carpeta?
  function esDe(elemento, carpeta) {
    return elemento.getAttribute("data-carpetas").split(" ").includes(carpeta);
  }

  function mostrar(carpeta) {
    botones.forEach(function (boton) {
      const activa = boton.getAttribute("data-carpeta") === carpeta;
      boton.classList.toggle("activa", activa);
      boton.setAttribute("aria-selected", activa);
    });

    let extrasVisibles = 0;

    elementos.forEach(function (elemento) {
      const visible = esDe(elemento, carpeta);
      elemento.hidden = !visible;
      if (visible && elemento.tagName === "LI") extrasVisibles++;
    });

    // Si la carpeta no tiene repos extras, ocultamos el título también
    if (grupoExtras) grupoExtras.hidden = extrasVisibles === 0;
  }

  botones.forEach(function (boton) {
    const carpeta = boton.getAttribute("data-carpeta");

    // Numerito con la cantidad de proyectos de esa carpeta
    const cantidad = Array.from(tarjetas).filter(function (t) { return esDe(t, carpeta); }).length;
    boton.insertAdjacentHTML("beforeend", ' <span class="carpeta-cuenta">' + cantidad + "</span>");

    boton.addEventListener("click", function () {
      mostrar(carpeta);
    });
  });

  // Al entrar se muestra la carpeta marcada como "activa" en el HTML
  // (o la que estaba abierta antes de cambiar de idioma)
  if (carpetaInicial) {
    mostrar(carpetaInicial);
    return;
  }
  const inicial = document.querySelector(".carpeta.activa") || botones[0];
  if (inicial) mostrar(inicial.getAttribute("data-carpeta"));
}


/* --------------------------------------------
   ARRANQUE
   Primero se arma la página, y RECIÉN DESPUÉS se
   configura lo demás. El orden importa: no se le puede
   hablar a un botón que todavía no existe.
   -------------------------------------------- */
async function iniciar() {
  // Aviso claro si abriste el archivo con doble clic
  if (location.protocol === "file:") {
    document.body.innerHTML =
      '<div style="font-family:system-ui; max-width:520px; margin:80px auto; padding:0 20px; line-height:1.6;">' +
      "<h1 style='font-size:1.3rem;'>Abrí la página con Live Server</h1>" +
      "<p>Como el contenido está dividido en varios archivos, el navegador " +
      "no permite cargarlos con doble clic (es una regla de seguridad).</p>" +
      "<p><b>En VS Code:</b> clic derecho sobre <code>index.html</code> " +
      "→ <i>Open with Live Server</i>.</p>" +
      "<p style='color:#666; font-size:0.9rem;'>Si no lo tenés: pestaña de Extensiones " +
      "(Ctrl+Shift+X) → buscá <b>Live Server</b> → Install.</p>" +
      "</div>";
    return;
  }

  await armarPagina();
}

// Se usa al entrar y cada vez que se cambia de idioma
async function armarPagina(carpetaInicial) {
  document.documentElement.lang = idioma;
  document.title = TEXTOS[idioma].titulo;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", TEXTOS[idioma].descripcion);

  await incluirSecciones();

  ponerAnioActual();
  activarScrollSuave();
  activarAparicion();
  activarCarpetas(carpetaInicial);
  marcarIdioma();
}

iniciar();
