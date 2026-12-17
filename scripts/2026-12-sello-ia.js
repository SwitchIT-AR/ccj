/**
 * Pedido 2026-12: Sello de calidad de IA (nivel Progreso) de Good Future Foundation y Eleva,
 * adjudicado al colegio el 15/12/2026.
 *
 * Qué hace: en /informatica agrega un párrafo al final de `parrafo1` (la introducción, que ya
 * termina hablando del uso supervisado de la IA) con link al certificado en PDF, que se abre en
 * otra pestaña. El logo de la home va en código (views/partials/homeAfiliados.hbs), no acá.
 *
 * Idempotente. Dry-run por defecto; `--apply` escribe. Usa process.env.MONGODB_URI.
 * Si el texto no está como se espera (alguien lo editó por /pagesEdit), avisa "inesperado" y
 * no toca el campo.
 *
 *   node --no-deprecation scripts/2026-12-sello-ia.js
 *   node --no-deprecation scripts/2026-12-sello-ia.js --apply
 */
require("dotenv").config();
const mongoose = require("mongoose");

const APPLY = process.argv.includes("--apply");

const CERTIFICADO = "/docs/sello-calidad-ia-ccj.pdf";

const PARRAFO_SELLO =
  "<br><br>En diciembre de 2026, el colegio recibió el <b>Sello de calidad de IA, nivel Progreso</b>, " +
  "que otorgan Good Future Foundation y Eleva a las escuelas que avanzan en el uso responsable de la " +
  `Inteligencia Artificial. <a href="${CERTIFICADO}" target="_blank" rel="noopener">Ver certificado</a>.`;

const CAMBIOS = [
  {
    ruta: "/informatica",
    campo: "parrafo1",
    nombre: "Introducción, párrafo del sello de IA",
    // Fin del texto que tenía la base el 17/12/2026.
    buscar: /el uso supervisado de la Inteligencia Artificial\.$/,
    por: "el uso supervisado de la Inteligencia Artificial." + PARRAFO_SELLO,
    listo: (v) => v.includes(PARRAFO_SELLO),
  },
];

function calcular(doc) {
  const set = {};
  const avisos = [];
  for (const c of CAMBIOS.filter((c) => c.ruta === doc.ruta)) {
    const valor = c.campo in set ? set[c.campo] : doc[c.campo];
    if (typeof valor !== "string") avisos.push(`${doc.ruta} .${c.campo} (${c.nombre}): no existe`);
    else if (c.listo(valor)) continue;
    else if (c.buscar.test(valor.trim())) set[c.campo] = valor.trim().replace(c.buscar, c.por);
    else avisos.push(`${doc.ruta} .${c.campo} (${c.nombre}): inesperado, no se toca`);
  }
  return { set, avisos };
}

module.exports = { CAMBIOS, PARRAFO_SELLO, CERTIFICADO, calcular };

if (require.main === module) {
  (async () => {
    await mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    const col = mongoose.connection.db.collection("pages");
    let campos = 0;
    for (const ruta of [...new Set(CAMBIOS.map((c) => c.ruta))]) {
      const doc = await col.findOne({ ruta });
      if (!doc) throw new Error(`No existe pages con ruta ${ruta}`);
      const { set, avisos } = calcular(doc);
      avisos.forEach((a) => console.log("AVISO", a));
      for (const [campo, nuevo] of Object.entries(set)) {
        console.log(`\n== ${ruta} .${campo}`);
        console.log("antes:  ", JSON.stringify(doc[campo]));
        console.log("después:", JSON.stringify(nuevo));
        campos++;
      }
      if (APPLY && Object.keys(set).length) await col.updateOne({ _id: doc._id }, { $set: set });
    }
    console.log(`\n${campos} campos ${APPLY ? "escritos" : "a cambiar (dry-run, usar --apply para escribir)"}.`);
    if (!campos) console.log("Ya aplicado.");
    await mongoose.disconnect();
  })().catch((e) => { console.error(e.message); process.exit(1); });
}
