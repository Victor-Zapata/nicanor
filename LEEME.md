# Nicanor Multiespacio — web nueva

## Cómo publicarla (Hostinger)
1. Subí **todo el contenido de esta carpeta** (incluido el archivo oculto `.htaccess`)
   al directorio `public_html` por FTP o el Administrador de archivos.
2. Listo. No hay que instalar nada ni configurar nada.
3. Si después de subir cambios ves la versión vieja: es caché. Editá en `index.html`
   los `?v=20260702b` por la fecha del día (ej. `?v=20260715`) y volvé a subir.

## Video del hero
El fondo del hero ya trae un **video de gente celebrando** (`assets/video/hero.mp4`),
puesto de forma sutil detrás del texto. Es un clip de stock con licencia libre
(Pexels, uso comercial sin atribución obligatoria).
- Para cambiarlo por uno propio: reemplazá `assets/video/hero.mp4` por otro clip
  corto (10–20 s, sin audio, horizontal, ideal < 8 MB) con el mismo nombre.
- Si querés que se vea más o menos, se ajusta la intensidad en `styles.css`
  con la variable `--hero-video-op` (día y noche tienen valores distintos).

## Modo día / noche
La web arranca según la preferencia del sistema del visitante y tiene un **botón
sol/luna** en el menú para cambiar entre **modo noche** (oscuro, cinematográfico)
y **modo día** (crema/blanco con el negro y dorado de la marca). La elección
queda guardada en el navegador.

## Logo
El logo real (NICANOR ✦ MULTIESPACIO) está en `assets/img/logo-cream.webp`
(para el modo noche) y `assets/img/logo-ink.webp` (para el modo día). Si tenés
una versión vectorial o en mejor resolución, pasámela y regenero ambas.

## Galería 3D
La galería es un **anillo giratorio en 3D** (estilo Framer): las fotos rotan solas,
se **aceleran cuando hacés scroll** y podés **arrastrarlas** para girarlas (con el
mouse o el dedo). La foto del frente muestra su descripción. En pantallas sin
JavaScript se ve como una grilla simple de fotos.

## Fotos
Las fotos actuales son **de stock con licencia** (créditos en `assets/credits.json`)
y están para que la estructura se vea real. Conviene reemplazarlas por fotos propias:
mismo nombre de archivo, formato `.webp` (o pasámelas y las proceso), en `assets/img/`.
- `espacio-salon / espacio-galeria / espacio-patio / espacio-parque` → los 4 ambientes
- `gal-*` → galería de momentos
- `cumple-*` → tarjetas de fiestas destacadas

## Textos que conviene revisar con el cliente
- **Testimonios**: son de muestra — reemplazar por reseñas reales (en `index.html`,
  sección `id="opiniones"`).
- **Preguntas frecuentes**: revisar que las respuestas coincidan con la operatoria real.
- Datos de contacto centralizados en `lib/manifest.js`.

## Carpetas que podés ignorar
- `tools/`, `assets/photos/source/` y `.claude/` no hacen falta en el hosting.
