/**
 * Test del sello de IA: el script de /informatica (sin base) y el partial de la home.
 *
 * USO:  node scripts/2026-12-sello-ia.test.js
 */
const fs = require("fs");
const path = require("path");
const { PARRAFO_SELLO, CERTIFICADO, calcular } = require("./2026-12-sello-ia");

let ok = 0;
let fallos = 0;
function igual(real, esperado, mensaje) {
  if (real === esperado) ok++;
  else {
    fallos++;
    console.log(`FALLA ${mensaje}\n  esperado: ${JSON.stringify(esperado)}\n  real:     ${JSON.stringify(real)}`);
  }
}

const base = "La propuesta educativa … la privacidad, el impacto social de la tecnología y el uso supervisado de la Inteligencia Artificial.";

// 1) Agrega el párrafo al final.
const r1 = calcular({ ruta: "/informatica", parrafo1: base });
igual(r1.avisos.length, 0, "sin avisos");
igual(r1.set.parrafo1, base + PARRAFO_SELLO, "párrafo agregado al final");

// 2) Idempotente.
const r2 = calcular({ ruta: "/informatica", parrafo1: base + PARRAFO_SELLO });
igual(Object.keys(r2.set).length, 0, "ya aplicado no cambia nada");
igual(r2.avisos.length, 0, "ya aplicado sin avisos");

// 3) Texto editado a mano: no se toca.
const r3 = calcular({ ruta: "/informatica", parrafo1: "Otro texto." });
igual(Object.keys(r3.set).length, 0, "texto inesperado no se toca");
igual(r3.avisos.length, 1, "texto inesperado avisa");

// 4) Link del párrafo: abre en otra pestaña y el PDF existe.
igual(/target="_blank" rel="noopener"/.test(PARRAFO_SELLO), true, "link del párrafo en pestaña nueva");
const raiz = path.join(__dirname, "..");
igual(fs.existsSync(path.join(raiz, "public", CERTIFICADO)), true, "PDF del certificado en public/");

// 5) Partial de la home: logo con link al certificado en pestaña nueva.
const partial = fs.readFileSync(path.join(raiz, "views/partials/homeAfiliados.hbs"), "utf8");
const a = partial.match(/<a [^>]*href="([^"]+)"[^>]*>\s*<img [^>]*src="([^"]+)"/);
igual(!!a, true, "logo envuelto en un link");
if (a) {
  igual(a[1], CERTIFICADO, "link del logo al certificado");
  igual(fs.existsSync(path.join(raiz, "public", a[2])), true, "imagen del logo existe");
  igual(/target="_blank"/.test(a[0]) && /rel="noopener"/.test(a[0]), true, "logo abre en pestaña nueva");
}

console.log(`${ok} ok, ${fallos} fallas`);
process.exit(fallos ? 1 : 0);
