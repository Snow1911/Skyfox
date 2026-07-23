# Assets de marca requeridos

El sitio (`index.html`) referencia estos archivos, que deben ir en esta
carpeta (`client/public/`) para que el build final los sirva desde la raíz:

| Archivo               | Uso                                      | Sugerencia de tamaño |
|------------------------|-------------------------------------------|----------------------|
| `iconoapp.png`         | Favicon (pestaña del navegador)           | 64×64 o 128×128       |
| `logoparamoviles.png`  | Logo dentro de la notificación de oferta  | ~120×120 (cuadrado)   |
| `logocolornegro.png`   | Logo en la barra de navegación (claro)    | Alto ~76px, fondo transparente |
| `logocolorblanco.png`  | Logo en la portada y el footer (oscuro)   | Alto ~180px, fondo transparente |

No los incluí porque no tengo tus archivos de marca reales — inventar un
logo placeholder habría sido peor que dejarlo explícito. Copia aquí los
tuyos con esos nombres exactos y listo; Vite los sirve automáticamente
desde la raíz del sitio (`/iconoapp.png`, etc.) sin ninguna configuración
adicional.
