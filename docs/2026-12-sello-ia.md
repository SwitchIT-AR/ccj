# Sello de calidad de IA (diciembre 2026)

Pedido del colegio: sumar a la web la acreditación "Sello de calidad de IA, nivel Progreso"
(AI Quality Mark) de Good Future Foundation y Eleva, adjudicada el 15/12/2026.

## Qué se hizo

- **Home, franja de afiliados** (`views/partials/homeAfiliados.hbs`): el escudo del sello como
  cuarto logo de la primera fila, con link al certificado en pestaña nueva. El escudo es oscuro y
  vertical, así que tiene su propio alto máximo (`#afiliados img.sello-ia` en `public/css/main.css`:
  100px en desktop, 40px en mobile).
- **Logo**: `public/img/afiliados/sello-calidad-ia.png`, recortado del PDF (render a 600 dpi,
  fondo transparente, 373x480).
- **Certificado**: `public/docs/sello-calidad-ia-ccj.pdf` (el PDF que mandó el colegio, sin cambios).
- **/informatica** (Mongo, `pages`): párrafo al final de `parrafo1` con link al certificado.
  Script `scripts/2026-12-sello-ia.js` (dry-run por defecto, `--apply` escribe) y test
  `scripts/2026-12-sello-ia.test.js`.

## Orden de despliegue

1. Desplegar el código (el PDF y el logo tienen que existir en el server).
2. Recién después, `node --no-deprecation scripts/2026-12-sello-ia.js --apply`; si no, el link
   "Ver certificado" de /informatica da 404 hasta el deploy.
