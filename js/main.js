/* ============================================
   JavaScript de la página

   Hace tres cosas:
     1. Pega el contenido de secciones/ dentro de index.html
     2. Pone el año actual en el pie
     3. Hace que el menú baje suavemente
   ============================================ */


/* --------------------------------------------
   1. ARMAR LA PÁGINA
   Busca todos los <div data-incluir="..."> y los
   reemplaza por el contenido de ese archivo.
   -------------------------------------------- */
async function incluirSecciones() {
  const huecos = document.querySelectorAll("[data-incluir]");

  // Promise.all = pedir todos los archivos al mismo tiempo, no de a uno
  await Promise.all(
    Array.from(huecos).map(async function (hueco) {
      const archivo = hueco.getAttribute("data-incluir");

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

  await incluirSecciones();

  ponerAnioActual();
  activarScrollSuave();
  activarAparicion();
}

iniciar();
