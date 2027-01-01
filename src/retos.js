/* ══ Retos de los 6 laboratorios de umh3653: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {vascular: ['itb', 'decision', 'signo', 'afirma'], abdomen: ['decision', 'afirma'], oclusion: ['decision', 'afirma'],
  peritonitis: ['valor', 'grupo', 'afirma'], pia: ['grado', 'ppa', 'estado', 'afirma'], lrinec: ['valor', 'riesgo', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {vascular: _T('vascular', 'V1'), abdomen: _T('abdomen', 'A1'), oclusion: _T('oclusion', 'O1'), peritonitis: _T('peritonitis', 'P1'), pia: _T('pia', 'C1'), lrinec: _T('lrinec', 'I1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
const lista = (txts, vacio) => txts.length ? {j: txts} : vacio;
const minus = x => ({j: [x]});
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
const dePre = (r, ops) => ({tipo: 'om', ...om(r, ops[0], ops.slice(1)), solA: [ops[0]], clave: [ops[0]]});
const deCats = (r, cats, k) => ({tipo: 'om', ...om(r, cats[k], mezcla(Object.keys(cats).filter(x => x !== k), r).slice(0, 3).map(x => cats[x])), solA: [cats[k]], clave: [cats[k]]});
const algunosDe = (r, ks, pmax) => ks.filter(() => r() < pmax);

/* casos coherentes con la categoría pedida */
function casoVascular(r, k) {
  const D = Object.keys(LABS.vascular.signosDuros), brazo = entre(r, 22, 30) * 5;
  const c = {duros: k === 'quirofano' ? [elige(r, D)] : [], brazo, tobillo: 0};
  const lim = k === 'angiotc' ? [0.5, 0.88] : k === 'observar' ? [0.92, 1.2] : [0.4, 1.2];
  for (let i = 0; i < 100; i++) { c.tobillo = Math.round(brazo * (lim[0] + (lim[1] - lim[0]) * r()) / 5) * 5; if (decisionVascular(c) === k) break; }
  return c;
}
function casoAbdomen(r, k) {
  for (let i = 0; i < 300; i++) {
    const c = {estable: r() < 0.5, fast: r() < 0.5, peritonitis: r() < 0.12, evisceracion: r() < 0.08, bala: r() < 0.08};
    if (decisionAbdomen(c) === k) return c;
  }
  return {estable: true, fast: false};
}
function casoOclusion(r, k) {
  const S = Object.keys(LABS.oclusion.signos);
  for (let i = 0; i < 300; i++) {
    const c = {isquemia: r() < 0.3 ? [elige(r, S), ...algunosDe(r, S, 0.12)].filter((x, j, a) => a.indexOf(x) === j) : [], contraste: elige(r, ['pend', 'colon', 'no']), horas: elige(r, [6, 12, 24, 36, 48, 72, 80])};
    if (c.contraste !== 'pend' && c.horas < 24) c.horas = 24;
    if (decisionOclusion(c) === k) return c;
  }
  return {isquemia: [], contraste: 'pend', horas: 12};
}
function casoMPI(r) { const c = {exudado: elige(r, ['claro', 'purulento', 'fecal'])}; Object.keys(MPI_PUNTOS).forEach(k => { c[k] = r() < 0.45; }); return c; }
function txtMPI(c) { const P = LABS.peritonitis, f = Object.keys(MPI_PUNTOS).filter(k => c[k]).map(k => P.factores[k]); return [lista(f, P.sinFactores), minus(P.exudados[c.exudado])]; }
function casoLrinec(r) {
  return {pcr: elige(r, [20, 60, 100, 140, 160, 220, 300]), leuco: elige(r, [9, 12, 16, 21, 24, 27, 31]), hb: elige(r, [9.5, 10.5, 11.5, 12.5, 13.2, 14, 15]),
    na: elige(r, [128, 131, 133, 136, 139, 141]), creat: elige(r, [0.8, 1.1, 1.4, 1.9, 2.4]), gluc: elige(r, [95, 130, 170, 210, 280])};
}

const GEN = {
  vascular: {
    pre: r => dePre(r, LABS.vascular.preOps),
    itb: r => { const b = entre(r, 22, 30) * 5, t = entre(r, 12, 32) * 5, v = redondea(itb(t, b), 2); return {tipo: 'num', ok: v, tolAbs: 0.02, unidad: '', a: [tpl(LABS.vascular.itbTxt, t, b)], solA: [t, b, num2(v)], numeros: [v], data: {t, b}}; },
    decision: r => { const V = LABS.vascular, k = elige(r, ['quirofano', 'angiotc', 'observar']), c = casoVascular(r, k), B = algunosDe(r, Object.keys(V.signosBlandos), 0.25).map(x => V.signosBlandos[x]);
      const s = [...c.duros.map(x => V.signosDuros[x]), ...B]; return {...deCats(r, V.decisiones, decisionVascular(c)), a: [tpl(V.casoTxt, s.length ? lista(c.duros.length ? s : [V.sinSignos, ...B]) : V.sinSignos, c.tobillo, c.brazo)], data: {...c, k: decisionVascular(c)}}; },
    signo: r => { const V = LABS.vascular, duro = r() < 0.5, D = duro ? V.signosDuros : V.signosBlandos, k = elige(r, Object.keys(D)); return {tipo: 'vf', ok: duro, a: [tpl(V.signoTxt, minus(D[k]))], solA: [VF(duro)], clave: [], data: {k, duro}}; },
    afirma: r => deAfirma(r, LABS.vascular.afirma)
  },
  abdomen: {
    pre: r => dePre(r, LABS.abdomen.preOps),
    decision: r => { const A = LABS.abdomen, k = elige(r, ['laparotomia', 'otraCausa', 'tc']), c = casoAbdomen(r, k), ras = ['peritonitis', 'evisceracion', 'bala'].filter(x => c[x]).map(x => A.rasgos[x]);
      return {...deCats(r, A.decisiones, decisionAbdomen(c)), a: [tpl(A.casoTxt, c.estable ? A.estTxt.si : A.estTxt.no, c.fast ? A.fastTxt.si : A.fastTxt.no, ras.length ? tpl(A.rasgosTxt, lista(ras)) : '')], data: {...c, k: decisionAbdomen(c)}}; },
    afirma: r => deAfirma(r, LABS.abdomen.afirma)
  },
  oclusion: {
    pre: r => dePre(r, LABS.oclusion.preOps),
    decision: r => { const O = LABS.oclusion, k = elige(r, Object.keys(O.decisiones)), c = casoOclusion(r, k);
      return {...deCats(r, O.decisiones, decisionOclusion(c)), a: [tpl(O.casoTxt, c.isquemia.length ? lista(c.isquemia.map(x => O.signos[x])) : O.sinIsq, minus(O.contrastes[c.contraste]), c.horas)], data: {...c, k: decisionOclusion(c)}}; },
    afirma: r => deAfirma(r, LABS.oclusion.afirma)
  },
  peritonitis: {
    pre: r => dePre(r, LABS.peritonitis.preOps),
    valor: r => { const c = casoMPI(r), v = mpi(c); return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [tpl(LABS.peritonitis.casoTxt, ...txtMPI(c))], solA: [v], numeros: [v], data: c}; },
    grupo: r => { const P = LABS.peritonitis, c = casoMPI(r), v = mpi(c), k = mpiGrupo(v); return {...deCats(r, {...P.grupos, no: P.grupoNo}, k), a: [tpl(P.grupoTxt, ...txtMPI(c))], solA: [v, P.grupos[k]], data: {...c, k}}; },
    afirma: r => deAfirma(r, LABS.peritonitis.afirma)
  },
  pia: {
    pre: r => dePre(r, LABS.pia.preOps),
    grado: r => { const P = LABS.pia, g = entre(r, 0, 4), v = [entre(r, 5, 11), entre(r, 12, 15), entre(r, 16, 20), entre(r, 21, 25), entre(r, 26, 35)][g], k = String(gradoHIA(v));
      return {...deCats(r, P.grados, k), a: [tpl(P.gradoTxt, v)], data: {v, k}}; },
    ppa: r => { const m = entre(r, 50, 100), p = entre(r, 8, 35), v = ppa(m, p); return {tipo: 'num', ok: v, tolAbs: 0, unidad: 'mmHg', a: [tpl(LABS.pia.ppaTxt, m, p)], solA: [m, p, v], numeros: [v], data: {m, p}}; },
    estado: r => { const P = LABS.pia, v = entre(r, 6, 32), d = r() < 0.5, k = estadoPIA(v, d); return {...deCats(r, P.estados, k), a: [tpl(P.estadoTxt, v, d ? P.disfTxt.si : P.disfTxt.no)], data: {v, d, k}}; },
    afirma: r => deAfirma(r, LABS.pia.afirma)
  },
  lrinec: {
    pre: r => dePre(r, LABS.lrinec.preOps),
    valor: r => { const c = casoLrinec(r), v = lrinec(c); return {tipo: 'num', ok: v, tolAbs: 0, unidad: '', a: [tpl(LABS.lrinec.casoTxt, c.pcr, num2(c.leuco), num2(c.hb), c.na, num2(c.creat), c.gluc)], solA: [v], numeros: [v], data: c}; },
    riesgo: r => { const L = LABS.lrinec, v = entre(r, 0, 13), k = lrinecRiesgo(v); return {...deCats(r, {...L.riesgos, no: L.riesgoNo}, k), a: [tpl(L.riesgoTxt, v)], data: {v, k}}; },
    afirma: r => deAfirma(r, LABS.lrinec.afirma)
  }
};

/* ── Simulacro con el formato de la guía: n preguntas de 4 opciones, todas distintas y repartidas entre los temas ── */
const PL_EXAMEN = () => Object.keys(PLANTILLAS).flatMap(l => PLANTILLAS[l].map(p => [l, p])).filter(([l, p]) => { const g = nuevoReto(l, p, 1); return g.tipo === 'om' && g.opc.length === 4; });
function generaExamen(seed, n = 40) {
  const r = prng(seed), pls = PL_EXAMEN(), labs = [...new Set(pls.map(x => x[0]))], vistos = new Set(), out = []; let i = 0, fallos = 0;
  while (out.length < n && fallos < 4000) {
    const l = labs[i % labs.length], mias = pls.filter(x => x[0] === l), [, p] = elige(r, mias), q = nuevoReto(l, p, Math.floor(r() * 4294967295)), k = l + p + JSON.stringify(q.a) + (q.a.length ? '' : JSON.stringify(q.opc[q.ok]));
    if (vistos.has(k)) { fallos++; if (fallos % 25 === 0) i++; continue; } vistos.add(k); out.push({lab: l, pl: p, seed: q.seed}); i++;
  }
  return mezcla(out, r);
}

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh3653-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh3653-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh3653)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, examen'],
  ['eventos[].lab', 'texto', 'Laboratorio (vascular, abdomen, oclusion, peritonitis, pia, lrinec)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (V1, A1, O1, P1, C1, I1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].nota', 'número', 'Nota del simulacro sobre 10 (solo en «examen»)'], ['eventos[].n', 'entero', 'Preguntas del simulacro'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, casoVascular, casoAbdomen, casoOclusion, casoMPI, casoLrinec, generaExamen, PL_EXAMEN, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
