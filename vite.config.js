import { defineConfig } from 'vite'
import { cpSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * La app es estática y usa <script> clásicos (no módulos ES). Vite sirve
 * perfectamente esos archivos en desarrollo, pero en `build` no los incluye
 * en dist. Este plugin copia `js/`, `css/` y `.htaccess` tal cual para que el
 * resultado de `vite build` siga funcionando igual que en Apache/XAMPP.
 */
function copyStaticFiles() {
  return {
    name: 'copy-static-files',
    apply: 'build',
    closeBundle() {
      const root = process.cwd()
      const out = resolve(root, 'dist')
      // El CSS lo procesa Vite y lo emite hasheado en dist/assets; solo hay
      // que copiar los scripts clásicos y el .htaccess.
      const from = resolve(root, 'js')
      if (existsSync(from)) cpSync(from, resolve(out, 'js'), { recursive: true })
      const htaccess = resolve(root, '.htaccess')
      if (existsSync(htaccess)) cpSync(htaccess, resolve(out, '.htaccess'))
      // Compatibilidad transitoria: el despliegue anterior referenciaba este
      // nombre con hash. Si un navegador guardó ese HTML en caché, seguimos
      // sirviendo el CSS (con el nombre nuevo) para que no quede sin estilos.
      const css = resolve(out, 'assets/index.css')
      if (existsSync(css)) {
        cpSync(css, resolve(out, 'assets/index-A_awthoj.css'))
      }
    }
  }
}

export default defineConfig({
  // Despliegue en GitHub Pages: https://<usuario>.github.io/calorias/
  base: '/calorias/',
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false
  },
  preview: {
    host: '127.0.0.1',
    port: 4173
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Nombre fijo: GitHub Pages cachea el HTML unos minutos; si el CSS
        // llevara hash, un HTML viejo apuntaría a un archivo ya borrado y la
        // página se vería sin estilos. Con nombre estable siempre existe.
        assetFileNames: 'assets/[name][extname]'
      }
    }
  },
  plugins: [copyStaticFiles()]
})
