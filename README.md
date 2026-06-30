# Garage Pro - Versión JavaScript Vanilla

Esta es la conversión del proyecto React (Vite) a **HTML + CSS + JavaScript puro**, sin frameworks ni paso de build. Se puede abrir directamente en el navegador o subir tal cual a GitHub Pages / Vercel / Netlify.

## Estructura

```
garage-pro/
├── index.html      → Markup (antes JSX en App.jsx)
├── style.css        → Estilos (antes index.css)
├── script.js         → Lógica (antes hooks de React: useState/useEffect)
└── img/
    ├── motor1.jpg
    ├── diagrama-carrito.png
    └── diagrama-clientes.png
```

## Qué cambió respecto a React

- Los `useState` se reemplazaron por variables JS normales (`let carrito = []`, `let listaClientes = ...`).
- Los `useEffect` se reemplazaron por:
  - Una llamada directa a `cargarIndicadores()` al final del script (equivalente al fetch inicial a la API de mindicador.cl).
  - Un `persistirClientes()` que se llama manualmente cada vez que cambia la lista de clientes (equivalente al `useEffect` que sincronizaba con `localStorage`).
- En vez de "re-render" automático de React, hay funciones `renderCarrito()`, `renderClientesTable()` y `renderIndicadores()` que actualizan el DOM manualmente cada vez que cambian los datos.
- Toda la lógica de negocio (validación de RUT chileno, cálculo de edad, "cifrado" del comentario, cálculo del carrito, conversión de divisas) se mantiene **exactamente igual**, solo se tradujo la sintaxis.
- Bootstrap 3, jQuery y los estilos se cargan igual que antes (CDN), no se tocó el diseño.

## Cómo probarlo localmente

No necesitas `npm install` ni build. Basta con abrir `index.html` en el navegador, o servirlo con cualquier servidor estático, por ejemplo:

```bash
npx serve .
# o
python3 -m http.server 8000
```

## Cómo subirlo a GitHub Pages

1. Crea un repositorio nuevo (o usa uno existente) y sube el contenido de esta carpeta a la raíz (o a una carpeta `/docs`).
2. En GitHub: **Settings → Pages → Source**, selecciona la rama y carpeta donde están estos archivos.
3. Listo, GitHub te dará una URL pública.

## Cómo subirlo a Vercel

1. En [vercel.com](https://vercel.com), "Add New Project" → importa el repositorio (o arrastra la carpeta con `vercel --prod` usando la CLI).
2. Como es HTML/CSS/JS estático, no hace falta configurar ningún "Framework Preset" ni comando de build: déjalo en "Other" / sin build command, con "Output Directory" apuntando a la raíz del proyecto.
3. Deploy.

## Mejoras agregadas sobre la conversión base

- **Notificaciones tipo toast**: reemplazan los `alert()` nativos por mensajes deslizables no bloqueantes, con color según el tipo (éxito, advertencia, error, info).
- **Modal de confirmación reutilizable**: reemplaza los `window.confirm()` nativos (vaciar carrito, eliminar cliente) por un modal de Bootstrap más prolijo.
- **Carrito persistente**: el carrito ahora también se guarda en `localStorage` (`garage_carrito`), así no se pierde si refrescas la página — igual que ya pasaba con los clientes.
- **Badge de carrito en el navbar**: el link "TIENDA" muestra un contador con la cantidad de ítems, con una animación de "rebote" al agregar un producto.
- **RUT con formato automático**: mientras escribes en el campo RUT se agregan los puntos y el guión automáticamente, y el borde del input cambia a verde/rojo según si el RUT es válido (sin esperar a enviar el formulario).
- **Indicadores con estado de carga**: mientras se consulta la API de mindicador.cl, los valores de UF/Euro/UTM muestran "Cargando..." en vez de "$0".
- **Animaciones al hacer scroll ("reveal")**: las secciones aparecen con un fade-in + desplazamiento suave cuando entran en el viewport (usando `IntersectionObserver`), respetando `prefers-reduced-motion`.
- **Scrollspy**: el link del navbar correspondiente a la sección visible se resalta en rojo automáticamente mientras navegas la página.
- **Scroll suave**: los links del navbar (`#ventas`, `#contact`, etc.) ahora hacen scroll suave en vez de saltar de golpe.
- **Botón flotante "volver arriba"**: aparece después de bajar un poco y te regresa al inicio con scroll suave.
- **Favicon y meta description**: para que se vea más profesional al desplegarlo (pestaña del navegador y resultados de búsqueda/compartidos).



El carrusel del banner ahora muestra 3 fotos (`motor1.jpg`, `motor2.jpg`, `carroceria.jpg`) con indicadores y flechas izquierda/derecha (carrusel estándar de Bootstrap 3, controlado automáticamente por `bootstrap.min.js` vía `data-ride="carousel"`, sin necesidad de JS adicional). La sección de diagramas usa `diagrama-carrito.png` y `diagrama-clientes.png`.

Si además quieres usar `diagrama-clases.png` o `caso-uso.png`, cópialas a la carpeta `img/` y agrega el `<img>` correspondiente en `index.html`.
