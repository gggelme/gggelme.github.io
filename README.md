# Mi página / currículum

Página web estática hecha con HTML, CSS y JavaScript.

## Cómo verla

Abrí `index.html` haciendo doble clic. Se abre en el navegador y listo.

> Consejo: en VS Code instalá la extensión **Live Server**. Después,
> clic derecho sobre `index.html` → "Open with Live Server". Cada vez que
> guardes un archivo, la página se recarga sola.

## Estructura de archivos

```
web_page/
├── index.html          ← el contenido: los textos y secciones
├── css/
│   └── styles.css      ← el aspecto: colores, tamaños, posiciones
├── js/
│   └── main.js         ← el comportamiento: cosas que se mueven o reaccionan
├── assets/
│   ├── img/            ← fotos y capturas de pantalla
│   └── docs/           ← tu CV en PDF
└── README.md
```

## Qué hace cada cosa

| Archivo | Para qué sirve | Cuándo lo tocás |
|---|---|---|
| `index.html` | El esqueleto y el texto | Cuando querés cambiar **qué dice** |
| `css/styles.css` | El diseño | Cuando querés cambiar **cómo se ve** |
| `js/main.js` | La interactividad | Cuando querés que algo **haga** algo |

## Por dónde empezar

1. Abrí `index.html` y reemplazá los textos de ejemplo por los tuyos.
2. Copiá tu foto en `assets/img/` con el nombre `foto-perfil.jpg`.
3. Copiá tu CV en `assets/docs/` con el nombre `cv.pdf`.
4. En `css/styles.css`, el bloque `:root` de arriba de todo tiene los colores.
   Cambiá `--color-acento` y cambia toda la página de golpe.

## Secciones que ya están armadas

- Inicio (foto + presentación)
- Sobre mí
- Habilidades
- Experiencia y formación
- Proyectos (con link a GitHub)
- Contacto

Si alguna no te sirve todavía, borrá el bloque `<section>` entero
(desde `<section ...>` hasta `</section>`) y también su `<li>` del menú.

## Para más adelante

- Publicarla gratis con **GitHub Pages** (subís esta carpeta a un repo y se
  vuelve una web con dirección propia).
- Modo oscuro.
- Un formulario de contacto de verdad.
