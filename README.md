# MiBalance · Seguimiento de calorías

Aplicación web para registrar calorías, planificar comidas semanales y calcular
el gasto calórico personal (TMB/TDEE/IMC). Es una app **estática** (HTML + CSS +
JavaScript clásico) sin backend propio; los datos se guardan en `localStorage`.

## Requisitos

- Node.js 20.19 o superior (Vite 8) para el servidor de desarrollo, **o**
- Apache/XAMPP si prefieres servirla como sitio estático (el CSS ya está compilado).

## Desarrollo con Vite

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://127.0.0.1:5173/calorias/`).

`npm run dev` compila antes Tailwind (de `css/tailwind.src.css` a `css/tailwind.css`)
para que los estilos funcionen siempre. Si vas a añadir clases nuevas mientras
desarrollas, ejecuta en otra terminal:

```bash
npm run watch:css
```

## Alternativa con XAMPP/Apache

1. Arranca **Apache** desde el panel de XAMPP.
2. Abre `http://localhost/calorias/`.

Ambos métodos sirven exactamente la misma aplicación y comparten la misma lógica.

## Compilar para producción

```bash
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://127.0.0.1:4173/calorias/
```

`npm run build` compila Tailwind y luego Vite procesa el HTML y el CSS, y copia
`js/` y `.htaccess` a `dist/` tal cual (la app usa `<script>` clásicos, no
módulos ES). Puedes subir el contenido de `dist/` a cualquier hosting estático.

Tailwind se compila en local (sin CDN), así que la app funciona también sin
conexión. Google Fonts sigue cargándose desde su CDN; sin internet se usa la
fuente del sistema.

## Publicar en GitHub Pages

El repo incluye `.github/workflows/deploy.yml`, que compila con Vite y publica
`dist/` automáticamente en cada push a `main`.

1. Sube el proyecto a un repositorio **público** de GitHub.
2. En el repo: **Settings → Pages → Source: GitHub Actions**.
3. Haz push a `main` (o ejecuta el workflow a mano desde **Actions**).
4. La URL será `https://<usuario>.github.io/<repositorio>/`.

`vite.config.js` usa `base: '/calorias/'`, que es la ruta del repo en GitHub
Pages (`https://<usuario>.github.io/calorias/`). Si el repo se llamara de otra
forma, cambia ese valor por el nombre correcto (o usa `'./'` para rutas
relativas).

### A tener en cuenta al compartir la URL

- **Solo archivos estáticos**: GitHub Pages sirve HTML/CSS/JS compilados. No
  ejecuta PHP, así que `tareas/` no funcionará ahí (necesita hosting PHP).
- **Datos locales**: el plan y el perfil viven en el `localStorage` del
  navegador de cada visitante. Compartir el enlace **no comparte tus datos**;
  cada persona empieza con su propio perfil.
- **Rutas**: la app navega con hash (`/#planner`, `/#dashboard`, `/#foods`,
  `/#profile`). Recargar o abrir una de esas URLs funciona sin problemas en
  GitHub Pages.
- **Si algún día migras a rutas reales** (`/dashboard`, sin `#`), GitHub Pages
  devolverá 404 al recargar. Soluciones: usar rutas hash o añadir un `404.html`
  de respaldo. Ojo: el scaffold de `MiBalance/` usa `createWebHistory`, que sí
  fallaría al recargar una ruta interna.
- **Dependencias externas**: Tailwind ya va compilado en local; solo Google
  Fonts se carga por CDN (si falla, se usa la fuente del sistema).
- **`.htaccess`**: GitHub Pages lo ignora (es exclusivo de Apache). No afecta
  al funcionamiento.

## Tests

Las pruebas se ejecutan abriendo estas páginas en el navegador:

- `http://127.0.0.1:5173/calorias/test/test-harness.html`
- `http://127.0.0.1:5173/calorias/test/test-integration.html`
- `http://127.0.0.1:5173/calorias/test/test-e2e.html`

El título de la página queda en `ALL_PASS` o `HAS_FAILURES` según el resultado.

## Estructura

```
index.html            Aplicación (vistas Planificador, Panel, Alimentos, Perfil)
css/tailwind.src.css  Origen de Tailwind (@tailwind base/components/utilities)
css/tailwind.css      Tailwind compilado (generado por `npm run build:css`)
css/styles.css        Estilos base que complementan Tailwind
js/                   Lógica por módulos: utils, data, calculator, store, charts,
                      profile, planner, dashboard, foods y app
test/                 Tests de cálculo, integración y end-to-end
tailwind.config.cjs   Configuración de Tailwind (tema y archivos analizados)
```
